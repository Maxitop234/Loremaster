<?php

use App\Models\User;
use App\Support\Database\WorldWrite;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\Support\WorldFactory;

it('stores Sanctum tokens for UUID users', function () {
    $user = User::factory()->create();
    $token = $user->createToken('device')->accessToken;
    expect($user->id)->toBeUuid()
        ->and($token->refresh()->tokenable_id)->toBe($user->id);
});

it('restores the outer scope after nested success and SQL failure', function () {
    $a = WorldFactory::create();
    $b = WorldFactory::create();
    $scope = fn () => DB::scalar("SELECT current_setting('lm.write_worlds', true)");
    WorldWrite::transaction([$a, $b], function () use ($a, $b, $scope) {
        $outer = $scope();
        expect(WorldWrite::transaction([$a], $scope))->toBe($a)
            ->and($scope())->toBe($outer);
        expect(fn () => WorldWrite::transaction([$a], fn () => DB::update('UPDATE worlds SET name = name WHERE id = ?', [$b])))
            ->toThrow(QueryException::class, 'written without lm_lock_worlds');
        expect($scope())->toBe($outer);
        expect(DB::table('worlds')->where('id', $b)->update(['name' => 'Allowed']))->toBe(1);
    });
});

it('adds a new world to the held set while restoring nested write scopes', function () {
    $a = WorldFactory::create();
    WorldWrite::transaction([$a], function () use ($a) {
        $b = WorldFactory::create(function (string $id) use ($a) {
            expect(DB::scalar("SELECT current_setting('lm.write_worlds')"))->toBe("$a,$id");
            DB::table('worlds')->where('id', $id)->update(['name' => 'Created']);
        });
        expect(DB::scalar("SELECT current_setting('lm.locked_worlds')"))->toBe("$a,$b")
            ->and(DB::scalar("SELECT current_setting('lm.write_worlds')"))->toBe($a);
        WorldWrite::transaction([$b], fn () => DB::table('worlds')->where('id', $b)->update(['name' => 'New']));
        expect(DB::table('worlds')->find($b)->sync_version)->toBe(1);
    });
});

it('leaves an enclosing test transaction unscoped after arranging a new world', function () {
    expect(DB::transactionLevel())->toBe(1);
    $world = WorldFactory::create();
    expect(DB::scalar("SELECT current_setting('lm.write_worlds', true)"))->toBe('');
    expect(fn () => WorldFactory::create(function () {
        throw new RuntimeException('cancel creation');
    }))->toThrow(RuntimeException::class, 'cancel creation');
    expect(DB::scalar("SELECT current_setting('lm.write_worlds', true)"))->toBe('')
        ->and(DB::table('worlds')->pluck('id')->all())->toBe([$world]);
});
