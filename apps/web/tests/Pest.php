<?php

use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

$writeScope = __DIR__.'/Feature/WriteScope';
$features = array_diff(glob(__DIR__.'/Feature/*'), [$writeScope]);

pest()->extend(TestCase::class)->use(RefreshDatabase::class)->in(...$features);
pest()->extend(TestCase::class)->use(DatabaseTruncation::class)
    ->afterEach(function () {
        // RefreshDatabase assumes there are no committed fixtures from previous tests.
        $this->truncateTablesForAllConnections();
    })->in($writeScope);
