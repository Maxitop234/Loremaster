<?php

namespace App\Support\Database;

use Closure;
use Illuminate\Support\Facades\DB;
use PDOException;
use Throwable;

final class WorldWrite
{
    /** @param list<string> $worldIds */
    public static function transaction(array $worldIds, Closure $fn): mixed
    {
        return self::run(function () use ($worldIds, $fn) {
            $bindings = array_fill(0, count($worldIds), '?');
            DB::select('SELECT lm_lock_worlds(VARIADIC ARRAY['.implode(',', $bindings).']::uuid[])', array_values($worldIds));

            return $fn();
        });
    }

    public static function forNewWorld(Closure $fn): mixed
    {
        // The world's insert trigger initializes its counter and adds it to the scope.
        return self::run($fn);
    }

    private static function run(Closure $fn): mixed
    {
        $nested = DB::transactionLevel() > 0;
        for ($attempt = 1; ; $attempt++) {
            try {
                return DB::transaction(function () use ($fn, $nested) {
                    DB::statement("SET LOCAL lock_timeout = '5s'");
                    if (! $nested) {
                        return $fn();
                    }

                    $previous = DB::scalar("SELECT current_setting('lm.write_worlds', true)");
                    $result = $fn();

                    // On failure Laravel rolls back to the savepoint, restoring LOCAL
                    // settings even when PostgreSQL rejects further SQL. On success
                    // they survive the savepoint, so restore the caller's scope here.
                    DB::select("SELECT set_config('lm.write_worlds', ?, true)", [$previous ?? '']);

                    return $result;
                });
            } catch (Throwable $error) {
                if ($nested || $attempt >= 3 || ! self::retryable($error)) {
                    throw $error;
                }
            }
        }
    }

    private static function retryable(Throwable $error): bool
    {
        do {
            if ($error instanceof PDOException) {
                $state = $error->errorInfo[0] ?? (string) $error->getCode();
                if (in_array($state, ['40P01', '40001', '55P03'], true)) {
                    return true;
                }
            }
        } while ($error = $error->getPrevious());

        return false;
    }
}
