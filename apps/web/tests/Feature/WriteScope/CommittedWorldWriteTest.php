<?php

use App\Support\Database\WorldWrite;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\Support\WorldFactory;
use Tests\Support\WorldRows;

it('rejects unwrapped updates and writes to another world', function () {
    $a = WorldFactory::create();
    $b = WorldFactory::create();
    $write = fn () => DB::update("UPDATE worlds SET name = 'New' WHERE id = ?", [$b]);
    expect($write)->toThrow(QueryException::class, 'written without lm_lock_worlds');
    expect(fn () => WorldWrite::transaction([$a], $write))
        ->toThrow(QueryException::class, 'written without lm_lock_worlds');
    expect(fn () => WorldWrite::transaction([$a], fn () => WorldWrite::transaction([$a, $b], fn () => null)))
        ->toThrow(QueryException::class, 'already locked worlds');
});

it('stamps each world once per transaction and advances across commits', function () {
    $a = new WorldRows;
    $b = new WorldRows;
    $a->add('maps', ['name' => 'First']);
    $before = [$a->version(), $b->version()];
    WorldWrite::transaction([$b->world, $a->world, $b->world], function () use ($a, $b) {
        expect(DB::scalar('SHOW lock_timeout'))->toBe('5s');
        foreach ([$a, $b] as $rows) {
            $rows->add('maps', ['name' => 'Second', 'sync_version' => 999]);
            $rows->change('worlds', $rows->world, ['name' => 'Updated']);
            DB::table('maps')->where('world_id', $rows->world)->update(['name' => 'Updated']);
        }
    });
    foreach ([$a, $b] as $index => $rows) {
        $version = $rows->version();
        expect($version)->toBe($before[$index] + 1)
            ->and(DB::table('worlds')->find($rows->world)->sync_version)->toBe($version)
            ->and(DB::table('maps')->where('world_id', $rows->world)->distinct()->pluck('sync_version')->all())->toBe([$version]);
        $id = $rows->add('maps', ['name' => 'Next']);
        expect(DB::table('maps')->find($id)->sync_version)->toBeGreaterThan($version);
    }
});

it('retries only the outer transaction for eligible SQLSTATEs', function (string $state, int $attempts) {
    $world = WorldFactory::create();
    $outer = $inner = 0;
    try {
        WorldWrite::transaction([$world], function () use ($world, $state, &$outer, &$inner) {
            $outer++;
            WorldWrite::transaction([$world], function () use ($state, &$inner) {
                $inner++;
                DB::unprepared("DO $$ BEGIN RAISE EXCEPTION 'test' USING ERRCODE = '$state'; END $$");
            });
        });
        $this->fail('Expected a database exception');
    } catch (Exception $error) {
        while ($error->getPrevious()) {
            $error = $error->getPrevious();
        }
        expect($error)->toBeInstanceOf(PDOException::class)
            ->and($error->errorInfo[0])->toBe($state);
    }
    expect([$outer, $inner])->toBe([$attempts, $attempts]);
})->with([['40P01', 3], ['40001', 3], ['55P03', 3], ['23505', 1], ['57014', 1], ['40003', 1]]);

it('rolls back failed attempts before returning a successful result', function () {
    $rows = new WorldRows;
    $attempts = 0;
    $result = WorldWrite::transaction([$rows->world], function () use (&$attempts) {
        if (++$attempts < 3) {
            DB::unprepared("DO $$ BEGIN RAISE EXCEPTION 'busy' USING ERRCODE = '55P03'; END $$");
        }

        return 'done';
    });
    expect($result)->toBe('done')->and($attempts)->toBe(3)->and($rows->version())->toBe(2);
});

it('re-stamps cascaded children on a later restore commit', function () {
    $rows = new WorldRows;
    $map = $rows->add('maps', ['name' => 'North']);
    $layer = $rows->add('map_layers', ['map_id' => $map, 'name' => 'Roads']);
    $rows->delete('maps', $map);
    $deletedVersion = DB::table('map_layers')->find($layer)->sync_version;
    expect($deletedVersion)->toBe($rows->version());

    $rows->restore('maps', $map);
    expect(DB::table('map_layers')->find($layer)->sync_version)
        ->toBe($rows->version())->toBeGreaterThan($deletedVersion);
});
