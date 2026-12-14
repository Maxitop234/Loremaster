<?php

namespace Tests\Support;

use App\Support\Database\WorldWrite;
use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class WorldFactory
{
    public static function create(?Closure $afterInsert = null): string
    {
        return WorldWrite::forNewWorld(function () use ($afterInsert) {
            $id = (string) Str::uuid7();
            DB::table('worlds')->insert(['id' => $id, 'name' => 'Atlas']);

            $afterInsert?->__invoke($id);

            return $id;
        });
    }
}
