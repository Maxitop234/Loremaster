<?php

use App\Support\Database\WorldWrite;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Process\Process;
use Tests\Support\WorldRows;

function startWriter(string $map, array $worlds, int $rounds): Process
{
    $db = DB::connection()->getConfig();
    $process = new Process([PHP_BINARY, base_path('tests/Support/writer.php'), $map, $rounds, implode(',', $worlds)], base_path(), [
        'APP_ENV' => 'testing',
        'DB_CONNECTION' => 'pgsql',
        'DB_URL' => '',
        'DB_HOST' => $db['host'],
        'DB_PORT' => $db['port'],
        'DB_DATABASE' => $db['database'],
        'DB_USERNAME' => $db['username'],
        'DB_PASSWORD' => $db['password'],
    ]);
    $process->start();

    return $process;
}

function awaitCounterWait(Process $process): void
{
    $deadline = hrtime(true) + 10_000_000_000;
    do {
        if (! $process->isRunning()) {
            throw new RuntimeException('Writer exited before blocking: '.$process->getErrorOutput().$process->getOutput());
        }
        $output = $process->getOutput();
        if (str_contains($output, "\n") && DB::scalar(<<<'SQL'
            SELECT EXISTS (
                SELECT FROM pg_locks l
                WHERE l.pid = ? AND NOT l.granted
                AND EXISTS (
                    SELECT FROM pg_locks held WHERE held.pid = l.pid
                    AND held.relation = 'world_sync_state'::regclass
                    AND held.mode = 'RowExclusiveLock' AND held.granted
                )
            )
            SQL, [(int) $output])) {
            return;
        }
    } while (hrtime(true) < $deadline);

    throw new RuntimeException('No counter lock wait observed');
}

it('serialises counter writers before they lock domain rows', function (int $count, int $rounds, bool $reverse) {
    $rows = new WorldRows;
    $map = $rows->add('maps', ['name' => 'Initial']);
    $worlds = [$rows->world];
    if ($reverse) {
        $worlds[] = (new WorldRows)->world;
        sort($worlds);
    }

    $workers = [];
    try {
        $first = WorldWrite::transaction($worlds, function () use ($count, $rounds, $worlds, $map, &$workers) {
            for ($i = 0; $i < $count; $i++) {
                $workers[] = startWriter($map, array_reverse($worlds), $rounds);
            }
            foreach ($workers as $worker) {
                awaitCounterWait($worker);
            }
            DB::statement("SET LOCAL lock_timeout = '250ms'");
            // All competitors are blocked. A premature domain lock would time out here.
            $row = fn () => DB::table('maps')->where('id', $map);
            expect($row()->update(['name' => 'First']))->toBe(1);

            return $row()->value('sync_version');
        });

        // Each writer reads its predecessor under the counter lock. Follow that
        // chain instead of relying on process exit order or dense versions.
        $next = [];
        foreach ($workers as $worker) {
            expect($worker->wait())->toBe(0, $worker->getErrorOutput().$worker->getOutput());
            $lines = explode("\n", trim($worker->getOutput()));
            array_shift($lines);
            expect($lines)->toHaveCount($rounds);
            foreach ($lines as $line) {
                [$previous, $version] = json_decode($line, true, flags: JSON_THROW_ON_ERROR);
                expect($version)->toBeGreaterThan($previous);
                $next[$previous] = $version;
            }
        }
        expect($next)->toHaveCount($rounds * $count);
        $cursor = $first;
        for ($i = 0; $i < $rounds * $count; $i++) {
            $cursor = $next[$cursor];
        }
        expect(DB::table('maps')->find($map)->sync_version)->toBe($cursor);
    } finally {
        foreach ($workers as $worker) {
            $worker->stop(0);
        }
    }
})->with([
    'one world' => [1, 1, false],
    'opposite order' => [1, 1, true],
    'parallel stress' => [4, 15, true],
]);

it('waits on the smaller UUID before taking the larger counter even with reversed input', function () {
    $rows = new WorldRows;
    $map = $rows->add('maps', ['name' => 'Initial']);
    $ids = [$rows->world, (new WorldRows)->world];
    sort($ids);
    [$low, $high] = $ids;

    $worker = null;
    try {
        WorldWrite::transaction([$low], function () use ($low, $high, $map, &$worker) {
            $worker = startWriter($map, [$high, $low], 1);
            awaitCounterWait($worker);
            // If the writer took its first input first, this probe would fail.
            expect(DB::scalar('SELECT world_id FROM world_sync_state WHERE world_id = ? FOR UPDATE NOWAIT', [$high]))
                ->toBe($high);
        });
        expect($worker->wait())->toBe(0, $worker->getErrorOutput().$worker->getOutput());
    } finally {
        $worker?->stop(0);
    }
});
