<?php

use App\Support\Database\WorldWrite;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

[, $map, $rounds, $ids] = $argv;
$worlds = explode(',', $ids);
$attempts = 0;
DB::beforeExecuting(function (string $sql) use (&$attempts) {
    if (str_contains($sql, 'lm_lock_worlds')) {
        $attempts++;
    }
});

echo DB::scalar('SELECT pg_backend_pid()')."\n";
for ($i = 0; $i < (int) $rounds; $i++) {
    $pair = WorldWrite::transaction($worlds, function () use ($map) {
        $row = fn () => DB::table('maps')->where('id', $map);
        $previous = $row()->value('sync_version');
        $row()->update(['name' => 'Updated']);

        return [$previous, $row()->value('sync_version')];
    });
    echo json_encode($pair)."\n";
}

// Fail even if a retry masked a deadlock or timeout.
if ($attempts !== (int) $rounds) {
    throw new RuntimeException("Expected $rounds locks, saw $attempts");
}
