<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class FacebookSync
{
    public function available(): bool
    {
        return (bool) config('faculty.facebook_token') && config('faculty.facebook_enabled');
    }

    public function status(): array
    {
        return json_decode(DB::table('faculty_settings')->where('name', 'facebook_sync')->value('payload') ?? '{}', true);
    }

    private function statusWrite(array $status): void
    {
        $status['lastSuccess'] = in_array($status['result'], ['success', 'empty'], true)
            ? $status['attempt'] : ($this->status()['lastSuccess'] ?? null);
        DB::table('faculty_settings')->updateOrInsert(['name' => 'facebook_sync'], ['payload' => json_encode($status)]);
    }

    private function read($response, int $max): string
    {
        if (! $response->successful() || (int) $response->header('Content-Length') > $max) {
            throw new \RuntimeException('Source unavailable');
        }
        $body = $response->toPsrResponse()->getBody();
        $data = '';
        try {
            while (! $body->eof()) {
                $data .= $body->read(8192);
                if (strlen($data) > $max) {
                    throw new \RuntimeException('Oversized source');
                }
            }
        } finally {
            $body->close();
        }

return $data;
    }

    private function options(int $limit): array
    {
        return [
            'allow_redirects' => false,
            'curl' => PHP_OS_FAMILY === 'Windows' ? [CURLOPT_SSL_OPTIONS => CURLSSLOPT_NATIVE_CA] : [],
            'progress' => static function ($total, $received) use ($limit) {
                if (max($total, $received) > $limit) {
                    throw new \RuntimeException('Oversized response');
                }
            },
        ];
    }

    private function graph(string $path, array $params, ?string $token = null): array
    {
        $version = config('faculty.facebook_graph_version');
        if (! preg_match('/^v\d{1,3}\.\d+$/', $version)) {
            throw new \RuntimeException('Invalid version');
        }
        $response = Http::withToken($token ?? config('faculty.facebook_token'))->acceptJson()->timeout(12)->connectTimeout(5)
            ->withOptions($this->options(2000000))->get('https://graph.facebook.com/'.$version.'/'.$path, $params);
        // A user token cannot read username on /me. Resolve only the configured Page.
        $configured = (string) config('faculty.facebook_page_id');
        if ($path === 'me' && $response->status() === 400 && $response->json('error.code') === 12 && ctype_digit($configured)) {
            $page = $this->graph($configured, ['fields' => 'id,username,access_token']);
            if (!is_string($page['access_token'] ?? null) || $page['access_token'] === '') {
                throw new \RuntimeException('Page token unavailable');
            }
            return $page;
        }

        return json_decode($this->read($response, 2000000), true, 512, JSON_THROW_ON_ERROR);
    }

    private function photo(string $url): array
    {
        $p = parse_url($url);
        if (($p['scheme'] ?? '') !== 'https' || ! str_ends_with($p['host'] ?? '', '.fbcdn.net') || (isset($p['user']) || isset($p['pass'])) || isset($p['port'])) {
            throw new \RuntimeException('Unsafe media');
        }
        $response = Http::timeout(8)->connectTimeout(4)->withOptions($this->options(6000000))->get($url);
        $bytes = $this->read($response, 6000000);
        $meta = @getimagesizefromstring($bytes);
        if (! $meta || $meta[0] * $meta[1] > 24000000 || ! in_array($meta[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP])) {
            throw new \RuntimeException('Invalid media');
        }
        $input = @imagecreatefromstring($bytes);
        if (! $input) {
            throw new \RuntimeException('Invalid media');
        }$ratio = min(1, 960 / $meta[0], 960 / $meta[1]);
        $width = max(1, (int) round($meta[0] * $ratio));
        $height = max(1, (int) round($meta[1] * $ratio));
        $output = imagescale($input, $width, $height);
        $path = 'media/'.Str::uuid().'.webp';
        FacultyMedia::save($path, $output, 82);
        imagedestroy($input);
        imagedestroy($output);

        return compact('path', 'width', 'height');
    }

    public function run(bool $manual = false): string
    {
        if (! $this->available() || (! $manual && ! config('faculty.facebook_auto_sync'))) {
            return 'disabled';
        }
        $lock = Cache::lock('faculty_facebook_sync', 180);
        if (! $lock->get()) {
            return 'busy';
        }$newFiles = [];
        try {
            $previous = $this->status();
            if (! $manual && time() - ($previous['attempt'] ?? 0) < 120) {
                return 'busy';
            }$attempt = time();
            $this->statusWrite(['attempt' => $attempt, 'result' => 'running']);
            $page = $this->graph('me', ['fields' => 'id,username']);
            $pageId = (string) ($page['id'] ?? '');
            if (! preg_match('/^\d+$/', $pageId) || strtolower($page['username'] ?? '') !== 'science.psru.ac.th' || (config('faculty.facebook_page_id') && config('faculty.facebook_page_id') !== $pageId)) {
                throw new \RuntimeException('Wrong page');
            }
            $response = $this->graph($pageId.'/published_posts', ['fields' => 'id,message,story,created_time,permalink_url,full_picture,is_published,is_hidden,privacy', 'limit' => 10], $page['access_token'] ?? null);
            $data = $response['data'] ?? null;
            if (! is_array($data) || ! array_is_list($data) || count($data) > 10) {
                throw new \RuntimeException('Invalid response');
            }$seen = [];
            $updates = [];
            $old = app(FacultyStore::class)->map('facebook');
            $removed = app(FacultyStore::class)->map('removed_facebook');
            $missing = 0;
            foreach ($data as $post) {
                $id = $post['id'] ?? '';
                $url = $post['permalink_url'] ?? '';
                $parts = parse_url($url);
                if (! preg_match('/^'.preg_quote($pageId, '/').'_\d+$/', $id) || isset($seen[$id]) || ($parts['scheme'] ?? '') !== 'https' || ($parts['host'] ?? '') !== 'www.facebook.com' || isset($parts['user']) || isset($parts['pass']) || isset($parts['port']) || str_contains($parts['query'] ?? '', 'access_token') || ! is_bool($post['is_published'] ?? null) || ! is_bool($post['is_hidden'] ?? null) || ! is_string($post['privacy']['value'] ?? null) || strtotime($post['created_time'] ?? '') === false) {
                    throw new \RuntimeException('Invalid record');
                }$seen[$id] = true;
                if (! $post['is_published'] || $post['is_hidden'] || $post['privacy']['value'] !== 'EVERYONE') {
                    continue;
                }
                $code = substr(hash('sha256', $id), 0, 20);
                if (isset($removed[$code])) continue;
                $photo = null;
                $photoKey = !empty($post['full_picture']) ? hash('sha256', explode('?', $post['full_picture'])[0]) : null;
                if ($photoKey && (empty($old[$code]['image']) || ($old[$code]['photoKey'] ?? null) !== $photoKey)) {
                    try {
                        $photo = $this->photo($post['full_picture']);
                        $newFiles[] = $photo['path'];
                    } catch (\Throwable $e) {
                        $missing++;
                    }
                }
                $previousPost = $old[$code] ?? [];
                $image = $photo ? ['url' => app(FacultyStore::class)->endpoint('media/facebook-'.$code), 'alt' => '', 'width' => $photo['width'], 'height' => $photo['height']] : (! empty($post['full_picture']) ? ($previousPost['image'] ?? null) : null);
                $updates[$code] = ['photo' => $photo, 'payload' => ['id' => $code, 'title' => ! empty($previousPost['customTitle']) ? $previousPost['title'] : mb_substr(trim($post['message'] ?? $post['story'] ?? 'โพสต์จาก Facebook คณะ'), 0, 1500), 'customTitle' => ! empty($previousPost['customTitle']), 'hidden' => ! empty($previousPost['hidden']), 'source' => 'https://www.facebook.com/science.psru.ac.th/', 'permalink' => !empty($previousPost['customLink']) ? $previousPost['permalink'] : $url, 'customLink'=>!empty($previousPost['customLink']), 'publishedAt' => gmdate('Y-m-d\TH:i:s.000\Z', strtotime($post['created_time'])), 'observedTimeLabel' => null, 'image' => $image]];
                $updates[$code]['payload']['photoKey'] = $photo || !$photoKey ? $photoKey : ($previousPost['photoKey'] ?? null);
            }
            DB::transaction(function () use ($old, $updates, $attempt, $missing, $manual) {
                $paths = DB::table('faculty_media')->where('code', 'like', 'facebook-%')->pluck('path', 'code');
                foreach ($old as $code => $payload) {
                    if (!empty($payload['manual'])) continue;
                    $path = $paths['facebook-'.$code] ?? null;
                    if ($path && (!isset($updates[$code]) || $updates[$code]['photo'] || !$updates[$code]['payload']['image'])) {
                        FacultyMedia::delete($path);
                    }
                    if (! isset($updates[$code]) && empty($payload['inactive'])) {
                        $payload['inactive'] = true;
                        $payload['image'] = null;
                        DB::table('faculty_content')->where('section', 'facebook')->where('code', $code)->update(['payload' => json_encode($payload), 'revision' => DB::raw('revision+1'), 'updated_at' => now()]);
                        DB::table('faculty_media')->where('code', 'facebook-'.$code)->delete();
                    }
                }
                foreach ($updates as $code => $u) {
                    if (!$u['photo'] && ($old[$code] ?? null) === $u['payload']) {
                        continue;
                    }
                    DB::table('faculty_content')->updateOrInsert(['section' => 'facebook', 'code' => $code], ['payload' => json_encode($u['payload'], JSON_UNESCAPED_UNICODE), 'revision' => (DB::table('faculty_content')->where('section', 'facebook')->where('code', $code)->value('revision') ?? 0) + 1, 'updated_at' => now()]);
                    if ($u['photo']) {
                        DB::table('faculty_media')->updateOrInsert(['code' => 'facebook-'.$code], ['path' => $u['photo']['path'], 'mime' => 'image/webp']);
                    } elseif (! $u['payload']['image']) {
                        DB::table('faculty_media')->where('code', 'facebook-'.$code)->delete();
                    }
                }
                $this->statusWrite(['attempt' => $attempt, 'result' => $updates ? 'success' : 'empty', 'count' => count($updates), 'missing' => $missing]);
                DB::table('faculty_audit')->insert(['action' => $manual ? 'sync' : 'auto-sync', 'target' => 'facebook', 'at' => now()]);
            });

            return $updates ? 'success' : 'empty';
        } catch (\Throwable $e) {
            foreach ($newFiles as $path) {
                FacultyMedia::delete($path);
            }$this->statusWrite(['attempt' => time(), 'result' => 'error']);

            return 'error';
        } finally {
            $lock->release();
        }
    }
}
