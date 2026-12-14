<?php

use App\Jobs\PurgeWorldTombstones;
use Illuminate\Support\Facades\DB;
use Tests\Support\WorldRows;

it('purges old direct roots and includes re-stamped descendants in the horizon', function () {
    $rows = new WorldRows;
    $old = $rows->add('maps', ['name' => 'Old']);
    $live = $rows->add('maps', ['name' => 'Live', 'parent_map_id' => $old]);
    $layer = $rows->add('map_layers', ['map_id' => $old, 'name' => 'Roads']);
    $young = $rows->add('maps', ['name' => 'Young']);
    $pin = $rows->add('map_pins', ['map_id' => $young, 'x' => 0, 'y' => 0]);
    $rows->delete('maps', $old, 61);
    $rows->change('map_layers', $layer, ['name' => 'Retitled']);
    $highest = $rows->version();
    $rows->delete('maps', $young, 59);
    // An old cascaded-only tombstone cannot be selected separately from its root.
    $rows->delete('map_pins', $pin, 90);

    $job = new PurgeWorldTombstones($rows->world);
    expect(config('loremaster.tombstone_retention_days'))->toBe(60)
        ->and($job->handle())->toBe($highest)
        ->and(DB::table('maps')->find($old))->toBeNull()
        ->and(DB::table('map_layers')->find($layer))->toBeNull()
        ->and(DB::table('maps')->find($young)->deleted_at)->not->toBeNull()
        ->and(DB::table('map_pins')->find($pin)->deleted_cascade_root)->toBe($young)
        ->and(DB::table('maps')->find($live))->toMatchArray([
            'parent_map_id' => null, 'deleted_at' => null, 'sync_version' => $rows->version(),
        ]);

    $minimum = fn () => DB::table('world_sync_state')->where('world_id', $rows->world)->value('min_valid_version');
    expect($minimum())->toBe($highest)->and($job->handle())->toBeNull()->and($minimum())->toBe($highest);
});
