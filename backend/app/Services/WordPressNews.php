<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class WordPressNews
{
    private const KEY = 'faculty.wordpress.v1';

    private const ORIGIN = 'https://science.psru.ac.th';

    public function read(): array
    {
        $empty = ['items' => [], 'checkedAt' => null, 'message' => null];
        if (! config('faculty.wordpress_enabled')) {
            return $empty;
        }
        $cached = Cache::get(self::KEY);
        if ($cached && $cached['until'] > now()->timestamp) {
            return $cached;
        }
        $lock = Cache::lock(self::KEY.'.lock', 65);
        if (! $lock->get()) {
            return $cached ?? ['message' => 'กำลังโหลดข่าว WordPress'] + $empty;
        }
        try {
            $data = ['items' => $this->fetch(), 'checkedAt' => now()->toIso8601String(), 'message' => null,
                'until' => now()->timestamp + config('faculty.cache_seconds')];
            Cache::put(self::KEY, $data, 172800);

            return $data;
        } catch (\Throwable $e) {
            Log::warning('WordPress news unavailable', ['reason' => get_class($e)]);
            $data = $cached ?? $empty;
            $data['until'] = now()->timestamp + 60;
            $data['message'] = $data['checkedAt'] ? 'WordPress ขัดข้อง แสดงข่าวที่บันทึกไว้ล่าสุด' : 'ยังโหลดข่าวจาก WordPress ไม่ได้';
            $expires = $data['checkedAt'] ? strtotime($data['checkedAt']) + 172800 : now()->timestamp + 60;
            Cache::put(self::KEY, $data, max(1, $expires - now()->timestamp));

            return $data;
        } finally {
            $lock->release();
        }
    }

    private function fetch(): array
    {
        $items = [];
        $deadline = microtime(true) + 24;
        for ($page = 1; $page <= 10; $page++) {
            $remaining = (int) ($deadline - microtime(true));
            if ($remaining < 1) {
                throw new RuntimeException('Timeout');
            }
            $response = Http::acceptJson()->withoutRedirecting()->connectTimeout(4)->timeout(min(12, $remaining))
                ->withOptions(['curl' => PHP_OS_FAMILY === 'Windows' ? [CURLOPT_SSL_OPTIONS => CURLSSLOPT_NATIVE_CA] : [],
                    'progress' => static function ($total, $received) {
                        if (max($total, $received) > 4194304) {
                            throw new RuntimeException('Oversized response');
                        }
                    }])
                ->get(self::ORIGIN.'/wp-json/wp/v2/posts', [
                    'status' => 'publish', 'per_page' => 100, 'page' => $page,
                    '_embed' => 'wp:featuredmedia,wp:term',
                    '_fields' => 'id,title,link,date_gmt,status,excerpt,categories,slug,featured_media,_links,_embedded',
                ]);
            $pages = filter_var($response->header('X-WP-TotalPages'), FILTER_VALIDATE_INT);
            if (! $response->ok() || ! preg_match('~^application/json(?:;|$)~i', $response->header('Content-Type') ?? '')
                || $pages === false || $pages < 0 || $pages > 10 || strlen($response->body()) > 4194304) {
                throw new RuntimeException('Invalid archive');
            }
            $posts = json_decode($response->body(), false, 64, JSON_THROW_ON_ERROR);
            if (! is_array($posts) || count($posts) > 100 || (! $posts && $pages > 0)) {
                throw new RuntimeException('Invalid posts');
            }
            foreach ($posts as $post) {
                if (($post->status ?? null) !== 'publish' || ($post->excerpt->protected ?? true) !== false) {
                    continue;
                }
                $title = $this->text($post->title->rendered ?? '');
                $date = \DateTimeImmutable::createFromFormat('!Y-m-d\TH:i:s', $post->date_gmt ?? '', new \DateTimeZone('UTC'));
                if (! $title || ! is_int($post->id ?? null) || $post->id < 1 || ! $date || $date->format('Y-m-d\TH:i:s') !== $post->date_gmt
                    || ! $this->validUrl($post->link ?? '')) {
                    continue;
                }
                $categories = [];
                foreach ($post->_embedded->{'wp:term'} ?? [] as $terms) {
                    foreach ($terms as $term) {
                        if (($term->taxonomy ?? '') === 'category' && is_int($term->id) && in_array($term->id, $post->categories, true)) {
                            $categories[] = ['id' => $term->id, 'name' => $this->text($term->name)];
                        }
                    }
                }
                $media = $post->_embedded->{'wp:featuredmedia'}[0] ?? null;
                $src = $media->media_details->sizes->medium_large->source_url ?? $media->source_url ?? '';
                // Negative IDs keep the two sources disjoint in React lists.
                $items[$post->id] = ['id' => -$post->id, 'slug' => (string) $post->slug, 'url' => $post->link,
                    'title' => $title, 'excerpt' => $this->text($post->excerpt->rendered), 'date' => $date->format(DATE_ATOM),
                    'categories' => $categories, 'image' => $this->validUrl($src, '/wp-content/uploads/')
                        ? ['url' => $src, 'alt' => $this->text($media->alt_text ?? '')] : null];
            }
            if ($page >= $pages) {
                break;
            }
        }

        return array_values($items);
    }

    private function validUrl(string $url, string $path = '/'): bool
    {
        return str_starts_with($url, self::ORIGIN.$path) && ! str_contains($url, '\\')
            && ! preg_match('~(?:/|%2f)(?:\.|%2e){2}(?:/|%2f|$)~i', $url) && filter_var($url, FILTER_VALIDATE_URL);
    }

    private function text(string $html): string
    {
        $plain = strip_tags(preg_replace('~<(script|style)\b[^>]*>.*?</\1>~is', '', $html));

        return trim(html_entity_decode($plain,ENT_QUOTES | ENT_HTML5,'UTF-8'));
    }
}
