<?php

namespace Tests\Support;

use App\Support\Database\WorldWrite;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class WorldRows
{
    public readonly string $world;

    public function __construct()
    {
        $this->world = WorldFactory::create();
    }

    public function add(string $table, array $values): string
    {
        $id = (string) Str::uuid7();
        WorldWrite::transaction([$this->world], fn () => DB::table($table)->insert(
            ['world_id' => $this->world, 'id' => $id] + $values
        ));

        return $id;
    }

    public function change(string $table, string $id, array $values): void
    {
        WorldWrite::transaction([$this->world], fn () => DB::table($table)->where('id', $id)->update($values));
    }

    public function delete(string $table, string $id, int $days = 0): void
    {
        $this->change($table, $id, ['deleted_at' => DB::raw("now() - make_interval(days => $days)")]);
    }

    public function restore(string $table, string $id): void
    {
        $this->change($table, $id, ['deleted_at' => null]);
    }

    public function version(): int
    {
        return DB::table('world_sync_state')->where('world_id', $this->world)->value('current_version');
    }
}
