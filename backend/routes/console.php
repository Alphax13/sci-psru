<?php

use App\Services\FacebookSync;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\DB;

Artisan::command('faculty:password', function () {
    if (!config('faculty.database_admin')) {
        $this->error('Enable CMS_DATABASE_ADMIN first.');
        return 1;
    }
    $password = stream_isatty(STDIN) ? $this->secret('CMS password') : rtrim(fgets(STDIN), "\r\n");
    if (strlen((string) $password) < 12 || strlen($password) > 72) {
        $this->error('Use 12–72 bytes.');
        return 1;
    }
    DB::table('faculty_settings')->updateOrInsert(['name' => 'admin_hash'], [
        'payload' => password_hash($password, PASSWORD_BCRYPT),
    ]);
    $this->info('CMS password updated.');
});

Schedule::call(fn () => app(FacebookSync::class)->run())->name('faculty-facebook-sync')->everyMinute()->withoutOverlapping(5);
Artisan::command('faculty:facebook-sync', function () {
    $this->info(app(FacebookSync::class)->run(true));
});

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
