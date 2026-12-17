<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class FacultyMedia
{
    public static function save(string $path, \GdImage $image, int $quality): void
    {
        ob_start();
        try {
            if (!imagewebp($image, null, $quality) || !ob_get_length()) {
                throw new \RuntimeException('WebP encoding failed');
            }
            $payload = base64_encode(ob_get_contents());
        } finally {
            ob_end_clean();
        }
        DB::table('faculty_settings')->insert(['name' => 'blob:'.$path, 'payload' => $payload]);
    }

    public static function response(string $path, string $mime)
    {
        $headers = ['Content-Type' => $mime, 'Cache-Control' => 'no-cache', 'X-Content-Type-Options' => 'nosniff'];
        $payload = DB::table('faculty_settings')->where('name', 'blob:'.$path)->value('payload');
        if ($payload !== null) {
            $bytes = base64_decode($payload, true);
            abort_if($bytes === false, 500);
            return response($bytes, 200, $headers);
        }

        // Older installations keep uploads on disk.
        $disk = Storage::disk('local');
        abort_unless($disk->exists($path), 404);
        return response()->file($disk->path($path), $headers);
    }

    public static function delete(string $path): void
    {
        DB::table('faculty_settings')->where('name', 'blob:'.$path)->delete();
    }
}
