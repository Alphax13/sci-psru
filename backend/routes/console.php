<?php

use App\Services\FacebookSync;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Schedule::call(fn () => app(FacebookSync::class)->run())->name('faculty-facebook-sync')->everyThirtyMinutes()->withoutOverlapping();
Artisan::command('faculty:facebook-sync', function () {
    $this->info(app(FacebookSync::class)->run(true));
});

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
