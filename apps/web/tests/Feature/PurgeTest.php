<?php

use App\Jobs\PurgeWorldTombstones;
use App\Support\Database\WorldWrite;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\Support\WorldRows;

it('applies configured retention to only the requested world', function () {
    $a = new WorldRows;
    $b = new WorldRows;
    foreach ([$a, $b] as $rows) {
        $rows->delete('maps', $rows->add('maps', ['name' => 'Old']), 15);
    }
    config(['loremaster.tombstone_retention_days' => 14]);
    (new PurgeWorldTombstones($a->world))->handle();
    expect(DB::table('maps')->pluck('world_id')->all())->toBe([$b->world]);
});

it('rejects purge outside the current write scope', function () {
    $rows = new WorldRows;
    $other = new WorldRows;
    expect(fn () => WorldWrite::transaction([$other->world],
        fn () => DB::scalar('SELECT lm_purge_world(?, now())', [$rows->world])))
        ->toThrow(QueryException::class, 'is not locked by this transaction');
});
