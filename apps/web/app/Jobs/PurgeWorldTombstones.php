<?php

namespace App\Jobs;

use App\Support\Database\WorldWrite;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;

class PurgeWorldTombstones implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly string $worldId) {}

    public function handle(): ?int
    {
        return WorldWrite::transaction([$this->worldId], fn () => DB::scalar(
            'SELECT lm_purge_world(?, now() - make_interval(days => ?))',
            [$this->worldId, config('loremaster.tombstone_retention_days')],
        ));
    }
}
