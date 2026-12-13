<?php

use App\Support\Database\WorldWrite;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\Support\WorldRows;

function assertCascade(WorldRows $rows, array $children, ?string $root): void
{
    foreach ($children as $table => $id) {
        $row = DB::table($table)->find($id);
        expect($row)->not->toBeNull()
            ->and($row->deleted_at === null)->toBe($root === null)
            ->and($row->deleted_cascade_root)->toBe($root)
            ->and($row->sync_version)->toBe($rows->version());
    }
}

it('restores only map children deleted by the map', function () {
    $rows = new WorldRows;
    $map = $rows->add('maps', ['name' => 'North']);
    $pin = ['map_id' => $map, 'x' => 0, 'y' => 1];
    $direct = $rows->add('map_pins', $pin);
    $children = [
        'map_pins' => $rows->add('map_pins', $pin),
        'map_layers' => $rows->add('map_layers', ['map_id' => $map, 'name' => 'Roads']),
    ];
    $rows->delete('map_pins', $direct);
    $version = $rows->version();
    $rows->delete('maps', $map);
    assertCascade($rows, $children, $map);
    $rows->restore('maps', $map);
    assertCascade($rows, $children, null);
    expect(DB::table('map_pins')->find($direct))->toMatchArray([
        'deleted_cascade_root' => null, 'sync_version' => $version,
    ]);
    expect(DB::table('map_pins')->find($direct)->deleted_at)->not->toBeNull();
});

it('stores a pin under a dead map until restore', function (string $operation) {
    $rows = new WorldRows;
    $map = $rows->add('maps', ['name' => 'North']);
    $other = $rows->add('maps', ['name' => 'South']);
    $pin = ['map_id' => $map, 'x' => 0, 'y' => 0];
    if ($operation === 'restore') {
        $id = $rows->add('map_pins', $pin);
        $rows->delete('map_pins', $id);
    }
    $rows->delete('maps', $map);
    if ($operation === 'insert') {
        $id = $rows->add('map_pins', $pin);
    } elseif ($operation === 'update') {
        $id = $rows->add('map_pins', ['map_id' => $other] + $pin);
        $rows->change('map_pins', $id, ['map_id' => $map]);
    } else {
        $rows->restore('map_pins', $id);
    }
    assertCascade($rows, ['map_pins' => $id], $map);
    $rows->restore('maps', $map);
    assertCascade($rows, ['map_pins' => $id], null);
})->with(['insert', 'update', 'restore']);

it('cascades through the calendar and re-roots a refused timeline restore', function (bool $refused) {
    $rows = new WorldRows;
    $calendar = $rows->add('calendars', ['name' => 'Era', 'definition' => '{}']);
    $timeline = $rows->add('timelines', ['calendar_id' => $calendar, 'name' => 'History']);
    $track = $rows->add('timeline_tracks', ['timeline_id' => $timeline, 'name' => 'Wars']);
    $event = $rows->add('timeline_events', ['track_id' => $track, 'start_tick' => 1, 'start_parts' => '{}']);
    $children = ['timeline_tracks' => $track, 'timeline_events' => $event];
    if ($refused) {
        $rows->delete('timelines', $timeline);
        assertCascade($rows, $children, $timeline);
    }
    $rows->delete('calendars', $calendar);
    if ($refused) {
        $rows->restore('timelines', $timeline);
    }
    $children['timelines'] = $timeline;
    assertCascade($rows, $children, $calendar);
    $rows->restore('calendars', $calendar);
    assertCascade($rows, $children, null);
})->with([true, false]);

it('requires the template, both endpoints and the type for a live relationship', function (string $parent) {
    $rows = new WorldRows;
    $template = $rows->add('entity_templates', ['name' => 'Clan', 'base_kind' => 'custom']);
    $source = $rows->add('entities', ['title' => 'A', 'slug' => 'a', 'kind' => 'custom', 'template_id' => $template]);
    $target = $rows->add('entities', ['title' => 'B', 'slug' => 'b', 'kind' => 'character']);
    $type = $rows->add('relationship_types', ['name' => 'Ally']);
    $link = $rows->add('entity_relationships', [
        'source_entity_id' => $source, 'target_entity_id' => $target, 'relationship_type_id' => $type,
    ]);
    [$table, $root] = match ($parent) {
        'template' => ['entity_templates', $template],
        'source' => ['entities', $source],
        'target' => ['entities', $target],
        'type' => ['relationship_types', $type],
    };
    $children = ['entity_relationships' => $link];
    if ($parent === 'template') {
        $children['entities'] = $source;
    }
    $rows->delete($table, $root);
    assertCascade($rows, $children, $root);
    $rows->restore($table, $root);
    assertCascade($rows, $children, null);
})->with(['template', 'source', 'target', 'type']);

it('rejects tenant changes and cross-world parent references', function () {
    $a = new WorldRows;
    $b = new WorldRows;
    $map = $a->add('maps', ['name' => 'North']);
    expect(fn () => WorldWrite::transaction([$a->world, $b->world],
        fn () => $a->change('maps', $map, ['world_id' => $b->world])))
        ->toThrow(QueryException::class, 'world_id is immutable');
    expect(fn () => $b->add('map_layers', ['map_id' => $map, 'name' => 'Foreign']))
        ->toThrow(QueryException::class, 'map_layers_map_fk');
});

it('keeps world tombstones separate from domain cascades', function () {
    $rows = new WorldRows;
    $map = $rows->add('maps', ['name' => 'North']);
    $version = $rows->version();
    $rows->delete('worlds', $rows->world);
    expect(DB::table('maps')->find($map))->toMatchArray(['deleted_at' => null, 'sync_version' => $version]);
});
