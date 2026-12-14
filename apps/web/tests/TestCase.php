<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use Throwable;

abstract class TestCase extends BaseTestCase
{
    protected function tearDown(): void
    {
        try {
            try {
                $scope = DB::scalar("SELECT current_setting('lm.write_worlds', true)");
            } catch (Throwable) {
                // An aborted transaction cannot report its scope. Preserve the original failure.
                return;
            }

            $this->assertSame('', $scope ?? '');
        } finally {
            parent::tearDown();
        }
    }
}
