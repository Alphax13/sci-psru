<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FacultySeeder extends Seeder
{
    public function run(): void
    {
        $seed = json_decode(file_get_contents(database_path('seed-data.json')), true, 512, JSON_THROW_ON_ERROR);
        DB::transaction(function () use ($seed) {
            DB::table('faculty_settings')->insertOrIgnore(['name' => 'baseline', 'payload' => json_encode($seed['state'], JSON_UNESCAPED_UNICODE)]);
            foreach ($seed['categories'] as $c) {
                DB::table('faculty_categories')->insertOrIgnore(['id' => $c['id'], 'name' => $c['name']]);
            }
            foreach ($seed['content'] as $r) {
                DB::table('faculty_content')->insertOrIgnore(['section' => $r['section'], 'code' => $r['code'], 'payload' => json_encode($r['payload'], JSON_UNESCAPED_UNICODE), 'revision' => 1, 'created_at' => now(), 'updated_at' => now()]);
            }
        });
    }
}
