<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class FacultyStore
{
    public function __construct(private WordPressNews $wordpress) {}

    public function publicCategories(): array
    {
        $remote = $this->wordpress->read();
        $categories = array_column($this->categories(), null, 'id');
        foreach ($remote['items'] as $item) {
            foreach ($item['categories'] as $category) {
                $id = $category['id'];
                $categories[$id] ??= $category + ['count' => 0, 'slug' => (string) $id];
                $categories[$id]['count']++;
            }
        }

        return ['state' => $remote['checkedAt'] ? 'cached' : 'live', 'items' => array_values($categories),
            'checkedAt' => $remote['checkedAt'], 'message' => $remote['message'], 'source' => '/news'];
    }

    public function rows(string $section): array
    {
        return DB::table('faculty_content')->where('section', $section)->orderBy('id')->get()->map(fn ($r) => ['code' => $r->code, 'data' => json_decode($r->payload, true, 512, JSON_THROW_ON_ERROR), 'revision' => $r->revision])->all();
    }

    public function map(string $section): array
    {
        $out = [];
        foreach ($this->rows($section) as $r) {
            $out[$r['code']] = $r['data'];
        }

        return $out;
    }

    public function endpoint(string $path): string
    {
        return rtrim(config('faculty.api_prefix'), '/').'/api/v1/'.$path;
    }

    public function categories(): array
    {
        return DB::table('faculty_categories')->orderBy('id')->get()->map(function ($c) {
            $count = $this->query(['category' => $c->id])->count();

            return ['id' => (int) $c->id, 'name' => $c->name, 'slug' => (string) $c->id, 'count' => $count];
        })->all();
    }

    public function query(array $q)
    {
        $query = DB::table('faculty_articles')->where('state', 'published');
        if (! empty($q['category'])) {
            $query->where(function ($b) use ($q) {
                $b->where('category', $q['category'])->orWhereIn('id', DB::table('faculty_article_categories')->select('article')->where('category', $q['category']));
            });
        }
        if (! empty($q['q'])) {
            $query->where(function ($b) use ($q) {
                // Literal substring matching: escape LIKE wildcards supplied by users.
                $term = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $q['q']).'%';
                $b->whereRaw("LOWER(title) LIKE LOWER(?) ESCAPE '!'", [$term])->orWhereRaw("LOWER(body) LIKE LOWER(?) ESCAPE '!'", [$term]);
            });
        }

        return $query;
    }

    public function item(object $r, bool $body = false): array
    {
        $cat = DB::table('faculty_categories')->find($r->category);
        $extra = DB::table('faculty_categories')->whereIn('id', DB::table('faculty_article_categories')->select('category')->where('article', $r->id))->where('id', '<>', $r->category)->get();
        $categories = [['id' => (int) $cat->id, 'name' => $cat->name]];
        foreach ($extra as $c) {
            $categories[] = ['id' => (int) $c->id, 'name' => $c->name];
        }

        return ['id' => (int) $r->id, 'title' => $r->title, 'excerpt' => mb_substr($r->body, 0, 200), 'date' => Carbon::parse($r->published, 'UTC')->toIso8601String(),
            'slug' => (string) $r->id, 'url' => '/news/detail/?id='.$r->id, 'categories' => $categories,
            'image' => $r->image_path ? ['url' => $this->endpoint('news/'.$r->id.'/image').'?v='.$r->revision, 'alt' => $r->alt] : null,
            ...($body ? ['body' => $r->body] : [])];
    }

    public function news(array $q = [], int $perPage = 9): array
    {
        $page = max(1, min(10000, (int) ($q['page'] ?? 1)));
        $query = $this->query($q);
        $remote = $this->wordpress->read();
        $items = array_values(array_filter($remote['items'], static function ($item) use ($q) {
            if (! empty($q['category']) && ! in_array((int) $q['category'], array_column($item['categories'], 'id'), true)) {
                return false;
            }

            return mb_stripos($item['title'].' '.$item['excerpt'], $q['q'] ?? '') !== false;
        }));
        $count = (clone $query)->count() + count($items);
        $offset = ($page - 1) * $perPage;
        // A local row can move down by at most the number of matching WP posts.
        $skip = max(0, $offset - count($items));
        $local = $query->orderByDesc('published')->orderByDesc('id')->offset($skip)
            ->limit($offset - $skip + $perPage)->get(['id', 'published'])->all();
        foreach ($local as $row) {
            $items[] = ['id' => $row->id, 'date' => Carbon::parse($row->published, 'UTC')->toIso8601String()];
        }
        usort($items, static fn ($a, $b) => strtotime($b['date']) <=> strtotime($a['date']) ?: $b['id'] <=> $a['id']);
        $items = array_slice($items, $offset - $skip, $perPage);
        $rows = DB::table('faculty_articles')->where('state', 'published')->whereIn('id', array_filter(array_column($items, 'id'), fn ($id) => $id > 0))->get()->keyBy('id');
        $state = $remote['checkedAt'] ? 'cached' : ($remote['message'] && ! $count ? 'unavailable' : 'live');

        return ['state' => $state, 'source' => '/news', 'checkedAt' => $remote['checkedAt'], 'message' => $remote['message'], 'outOfRange' => $page > max(1, (int) ceil($count / $perPage)),
            'pagination' => ['page' => $page, 'perPage' => $perPage, 'totalItems' => $count, 'totalPages' => (int) ceil($count / $perPage)],
            'items' => array_values(array_filter(array_map(fn ($item) => $item['id'] < 0 ? $item : (isset($rows[$item['id']]) ? $this->item($rows[$item['id']]) : null), $items)))];
    }

    public function state(): array
    {
        $base = json_decode(DB::table('faculty_settings')->where('name', 'baseline')->value('payload') ?? 'null', true);
        abort_unless(is_array($base), 503, 'Faculty data unavailable');
        foreach (['programs' => 'programs', 'personnel' => 'people', 'facebook' => 'facebook', 'album' => 'album', 'services' => 'services'] as $key => $section) {
            $current = $this->map($section);
            $items = array_map(fn ($item) => array_merge($item, $current[(string) $item['id']] ?? []), $base[$key]['items']);
            if ($key === 'facebook') {
                foreach ($current as $code => $item) {
                    if (! in_array($code, array_column($items, 'id'), true)) {
                        $items[] = $item;
                    }
                }
                $items = array_values(array_filter($items, fn ($p) => empty($p['hidden']) && empty($p['inactive'])));
                usort($items, fn ($a, $b) => strcmp($b['publishedAt'] ?? '', $a['publishedAt'] ?? ''));
                $items = array_slice($items, 0, 5);
            }
            $base[$key]['items'] = $items;
        }
        $current = $this->map('pages');
        $base['pages']['pages'] = array_map(fn ($p) => array_merge($p, $current[(string) $p['id']] ?? []), $base['pages']['pages']);
        $base['news'] = $this->news([], 24);
        $base['researchNews'] = $this->news(['category' => 7], 24);
        $base['categories'] = $this->publicCategories();
        $sync = json_decode(DB::table('faculty_settings')->where('name', 'facebook_sync')->value('payload') ?? '{}', true);
        $meta = $this->map('meta');
        if (! empty($meta['facebook']['checkedAt'])) {
            $base['facebook']['checkedAt'] = $meta['facebook']['checkedAt'];
        }
        if (in_array($sync['result'] ?? null, ['success', 'empty'], true)) {
            $base['facebook']['checkedAt'] = gmdate('c', $sync['attempt']);
        }

        foreach (['programs' => 'programs_enabled', 'facebook' => 'facebook_enabled', 'album' => 'album_enabled'] as $key => $flag) {
            if (! config('faculty.'.$flag)) {
                $base[$key]['state'] = 'unavailable';
                $base[$key]['items'] = [];
                $base[$key]['message'] = 'ปิดการแสดงข้อมูลส่วนนี้อยู่';
            }
        }

        return $base;
    }
}
