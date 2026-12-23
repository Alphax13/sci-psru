<?php

namespace App\Http\Controllers;

use App\Services\FacebookSync;
use App\Services\FacultyStore;
use App\Services\ArticleText;
use App\Services\ProgramEditor;
use App\Services\WordPressNews;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Services\FacultyMedia;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class FacultyController extends Controller
{
    use ManagesDownloads, ManagesRecords;

    public function __construct(private FacultyStore $store) {}

    private function adminMode(): string
    {
        return match (config('faculty.database_admin')) {
            true, 1, '1', 'true' => 'database',
            false, 0, '0', 'false' => 'env',
            default => 'invalid',
        };
    }

    private function adminHash(): string
    {
        $value = match ($this->adminMode()) {
            'database' => DB::table('faculty_settings')->where('name', 'admin_hash')->value('payload'),
            'env' => config('faculty.admin_hash'),
            default => null,
        };

        return is_string($value) ? trim($value, " \t\r\n") : '';
    }

    private function logVerification(#[\SensitiveParameter] string $hash, bool $verified): void
    {
        $mode = $this->adminMode();
        try {
            Log::build([
                'driver' => 'single',
                'path' => storage_path('logs/auth-diagnostics.log'),
                'permission' => 0600,
                'locking' => true,
            ])->withoutContext()->info('cms.login', [
                'hash_source' => match ($mode) {
                    'database' => 'faculty_settings.admin_hash',
                    'env' => 'CMS_ADMIN_PASSWORD_HASH',
                    default => 'none',
                },
                'hash_present' => $hash !== '',
                'hash_length' => strlen($hash),
                'hash_algorithm' => password_get_info($hash)['algoName'],
                'config_mode' => $mode,
                'password_verify' => $verified,
            ]);
        } catch (\Throwable) {
            // A log write failure must never change the authentication decision.
        }
    }

    private function guard(Request $r): void
    {
        $hash = $this->adminHash();
        abort_unless($hash !== '' && $r->session()->get('faculty_admin') === hash('sha256', $hash), 401);
    }

    public function health()
    {
        try {
            foreach (['faculty_articles', 'faculty_categories', 'faculty_article_categories', 'faculty_content', 'faculty_media', 'faculty_audit'] as $table) {
                DB::table($table)->limit(1)->exists();
            }
            if(!DB::table('faculty_settings')->where('name','baseline')->exists())throw new \RuntimeException('CMS not initialized');

            return response()->json(['status' => 'ok', 'database' => 'ok'])->header('Cache-Control', 'no-store');
        } catch (\Throwable $e) {
            return response()->json(['status' => 'unavailable', 'database' => 'unavailable'], 503);
        }
    }

    public function state()
    {
        return response()->json($this->store->state())->header('Cache-Control', 'no-store');
    }

    public function facebook(FacebookSync $sync)
    {
        // Local preview has no cron. The sync service locks and limits attempts across tabs.
        if (app()->environment('local')) {
            $sync->run();
        }
        return response()->json($this->store->facebook())->header('Cache-Control', 'no-store');
    }

    public function categories()
    {
        return $this->store->publicCategories();
    }

    public function sitemap()
    {
        $state=$this->store->state();$origin=rtrim(config('faculty.frontend_url'),'/');
        $paths=['/','/news/','/programs/','/research/','/services/','/personnel/','/gallery/','/accessibility/'];
        foreach($state['pages']['pages'] as $page)$paths[]=$page['path'];
        foreach($state['programs']['items'] as $program)$paths[]=str_starts_with($program['slug'],'cms-') ? '/programs/detail/?slug='.$program['slug'] : '/programs/'.$program['slug'].'/';
        foreach(DB::table('faculty_articles')->where('state','published')->pluck('id') as $id)$paths[]='/news/detail/?id='.$id;
        $xml=new \DOMDocument('1.0','UTF-8');$root=$xml->createElementNS('http://www.sitemaps.org/schemas/sitemap/0.9','urlset');$xml->appendChild($root);
        foreach(array_unique($paths) as $path){$url=$xml->createElement('url');$loc=$xml->createElement('loc');$loc->appendChild($xml->createTextNode($origin.$path));$url->appendChild($loc);$root->appendChild($url);}
        return response($xml->saveXML())->header('Content-Type','application/xml; charset=utf-8');
    }

    public function news(Request $r)
    {
        $q = $r->validate(['q' => 'nullable|string|max:120', 'page' => 'nullable|integer|min:1|max:10000', 'category' => 'nullable|integer|min:1']);

        return $this->store->news($q);
    }

    public function article(string $id)
    {
        if (str_starts_with($id, '-')) {
            return app(\App\Services\WordPressNews::class)->article(-(int) $id);
        }
        $row = DB::table('faculty_articles')->where('state', 'published')->find($id);
        abort_unless($row, 404);

        return $this->store->item($row, true);
    }

    public function image(string $id)
    {
        $row = DB::table('faculty_articles')->where('state', 'published')->find($id);
        abort_unless($row?->image_path, 404);

        return FacultyMedia::response($row->image_path, 'image/webp');
    }

    public function previewImage(Request $r, string $id)
    {
        $this->guard($r);
        $path = DB::table('faculty_articles')->where('id', $id)->value('image_path');
        abort_unless($path, 404);
        return FacultyMedia::response($path, 'image/webp')->header('Cache-Control', 'private, no-store');
    }

    public function media(string $code)
    {
        if (str_starts_with($code,'facebook-')) {
            $payload=DB::table('faculty_content')->where('section','facebook')->where('code',substr($code,9))->value('payload');
            $post=$payload?json_decode($payload,true):null;
            abort_unless($post && empty($post['hidden']) && empty($post['inactive']),404);
        }
        $m = DB::table('faculty_media')->where('code', $code)->first();
        abort_unless($m, 404);

        return FacultyMedia::response($m->path, $m->mime);
    }

    public function csrf(Request $r)
    {
        return ['token' => csrf_token()];
    }

    public function sync(Request $r, FacebookSync $sync)
    {
        $this->guard($r);

        return ['result' => $sync->run(true)];
    }

    public function login(Request $r)
    {
        $r->validate(['password' => 'required|string|max:256']);
        $password = $r->input('password');
        abort_if(strlen($password) > 72 || str_contains($password, "\0"), 422, 'รูปแบบรหัสผ่านไม่ถูกต้อง');
        try {
            $hash = $this->adminHash();
        } catch (QueryException $e) {
            if ((int) ($e->errorInfo[1] ?? $e->getCode()) !== 1045) {
                throw $e;
            }
            Log::error('CMS login unavailable: database access denied (1045)');

            return response()->json([
                'message' => 'ระบบเชื่อมต่อฐานข้อมูลไม่ได้ กรุณาแจ้งผู้ดูแลระบบเพื่อตรวจสอบการเชื่อมต่อ',
            ], 503);
        }
        $verified = password_get_info($hash)['algo'] !== null && password_verify($password, $hash);
        $this->logVerification($hash, $verified);
        abort_unless($verified, 401, 'เข้าสู่ระบบไม่สำเร็จ');
        $r->session()->regenerate();
        $r->session()->put('faculty_admin', hash('sha256', $hash));

        return ['ok' => true];
    }

    public function logout(Request $r)
    {
        $r->session()->invalidate();
        $r->session()->regenerateToken();

        return ['ok' => true];
    }

    public function admin(Request $r)
    {
        $this->guard($r);
        $section = $r->query('section', 'news');
        $q = mb_substr((string) $r->query('q', ''), 0, 200);
        if ($section === 'news') {
            $edit = $r->integer('edit');
            $items = DB::table('faculty_articles')->when($edit, fn ($query) => $query->where('id', $edit))->orderByDesc('id')->get()->map(function ($a) use ($edit) {
                $a->extra = DB::table('faculty_article_categories')->where('article', $a->id)->pluck('category')->all();
                $a->photo = (bool) $a->image_path;
                $a->updated_at ??= $a->published ?? $a->created_at;
                $a->category_names=DB::table('faculty_categories')->whereIn('id',array_merge([$a->category],$a->extra))->pluck('name')->all();
                unset($a->image_path);
                if ($edit) {
                    $a->versions = ArticleText::read($a->id);
                } else {
                    unset($a->body);
                }

                return $a;
            })->all();
            if (!$r->filled('edit') || $edit<0) {
                $versions=DB::table('faculty_content')->where('section','wp_override')->pluck('revision','code');
                $archive = app(WordPressNews::class)->read();
                foreach ($archive['items'] as $post) {
                    if ($edit && $post['id']!==$edit) continue;
                    $items[] = (object) [
                        'revision'=>$versions[$post['id']] ?? 0, 'excerpt'=>$post['excerpt'], 'id' => $post['id'], 'title' => $post['title'], 'state' => 'published',
                        'category_names' => array_column($post['categories'], 'name'),
                        'thumbnail' => $post['image']['url'] ?? null, 'updated_at' => $post['date'],
                    ];
                }
                usort($items, fn ($a, $b) => strtotime($b->updated_at) <=> strtotime($a->updated_at));
            }
        } elseif ($section === 'downloads') {
            $items = $this->store->rows('downloads');
        } elseif ($section === 'categories') {
            $items = $this->store->publicCategories()['items'];
        } elseif ($section === 'audit') {
            $items = DB::table('faculty_audit')->orderByDesc('id')->limit(100)->get()->all();
        } else {
            abort_unless(in_array($section, ['pages', 'people', 'programs', 'services', 'facebook', 'album']), 404);
            $items = $section === 'programs' ? ProgramEditor::rows($this->store) : $this->store->rows($section);
        }
        if ($q !== '') {
            $items = array_values(array_filter($items, fn ($v) => mb_stripos(json_encode($v, JSON_UNESCAPED_UNICODE), $q) !== false));
        }

        return ['items' => $items, 'notice' => $archive['message'] ?? null, 'categories' => $this->store->categories(), 'sync' => ['enabled' => app(FacebookSync::class)->available(), 'status' => app(FacebookSync::class)->status()]];
    }

    private function photo(Request $r, string $field, bool $portrait = false): ?string
    {
        if (! $r->hasFile($field)) {
            return null;
        }
        $r->validate([$field => 'file|max:4096|mimetypes:image/jpeg,image/png,image/webp']);
        $bytes = file_get_contents($r->file($field)->getRealPath());
        $meta = @getimagesizefromstring($bytes);
        abort_unless($meta && $meta[0] * $meta[1] <= 24000000 && in_array($meta[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP]), 422, 'รูปภาพไม่ถูกต้อง');
        abort_if($meta[2] === IMAGETYPE_WEBP && str_contains(substr($bytes, 0, 200), 'ANIM'), 422, 'ไม่รองรับภาพเคลื่อนไหว');
        $image = @imagecreatefromstring($bytes);
        abort_unless($image, 422);
        $ratio = min(1, ($portrait ? 720 : 1600) / $meta[0], ($portrait ? 960 : 1600) / $meta[1]);
        $output = imagescale($image, max(1, (int) round($meta[0] * $ratio)), max(1, (int) round($meta[1] * $ratio)));
        $path = 'media/'.Str::uuid().'.webp';
        FacultyMedia::save($path, $output, 84);
        imagedestroy($output);
        imagedestroy($image);

        return $path;
    }

    public function saveArticle(Request $r)
    {
        $this->guard($r);
        $versions = $r->has('versions') ? ArticleText::fromRequest($r) : [];
        if ($versions) {
            $primary = $versions['th'] ?? reset($versions);
            $r->merge(['title' => $primary['title'], 'body' => $primary['text']]);
        }
        $data = $r->validate(['id' => 'nullable|integer|min:1', 'revision' => 'nullable|integer|min:0', 'title' => 'required|string|max:300', 'body' => 'required|string|max:80000', 'category' => 'required|integer|exists:faculty_categories,id', 'state' => ['required', Rule::in(['draft', 'published', 'archived'])], 'alt' => 'nullable|string|max:300', 'extra' => 'nullable|array|max:100', 'extra.*' => 'integer|exists:faculty_categories,id']);
        $photo = $this->photo($r, 'photo');
        try {
            $id = DB::transaction(function () use ($r, $data, $photo, $versions) {
                $id = $data['id'] ?? null;
                $old = $id ? DB::table('faculty_articles')->where('id', $id)->lockForUpdate()->first() : null;
                if ($id) {
                    abort_unless($old && $old->revision == ($data['revision'] ?? 0), 409, 'ข้อมูลถูกแก้ไขแล้ว');
                }
                $image = $photo ?? ($r->boolean('remove') ? null : ($old->image_path ?? null));
                abort_if($image && empty($data['alt']), 422, 'โปรดระบุคำอธิบายภาพ');
                $row = ['title' => $data['title'], 'body' => $data['body'], 'category' => $data['category'], 'state' => $data['state'], 'alt' => $data['alt'] ?? '',
                    'image_path' => $image, 'published' => $old->published ?? ($data['state'] === 'published' ? now() : null), 'updated_at' => now(), 'revision' => ($old->revision ?? 0) + 1];
                if ($id) {
                    DB::table('faculty_articles')->where('id', $id)->update($row);
                } else {
                    $id = DB::table('faculty_articles')->insertGetId([...$row, 'created_at' => now()]);
                }
                if ($versions) {
                    DB::table('faculty_content')->updateOrInsert(['section'=>'news_versions','code'=>(string)$id], [
                        'payload'=>json_encode($versions, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                        'updated_at'=>now(), 'revision'=>$row['revision'],
                    ]);
                } elseif (ArticleText::read($id)) {
                    abort(409, 'กรุณาเปิดตัวแก้ไขหลายภาษาเพื่อบันทึกข่าวนี้');
                }
                DB::table('faculty_article_categories')->where('article', $id)->delete();
                foreach (array_unique($data['extra'] ?? []) as $cat) {
                    if ($cat != $data['category']) {
                        DB::table('faculty_article_categories')->insert(['article' => $id, 'category' => $cat]);
                    }
                }
                DB::table('faculty_audit')->insert(['action' => $data['state'], 'target' => 'news/'.$id, 'at' => now()]);

                return $id;
            });
        } catch (\Throwable $e) {
            if ($photo) {
                FacultyMedia::delete($photo);
            } throw $e;
        }

        return ['ok' => true, 'id' => $id];
    }

    public function saveRecord(Request $r, string $section, string $code)
    {
        $this->guard($r);
        $fields = ['pages' => ['title', 'html'], 'people' => ['name', 'email', 'details'], 'programs' => ['name', 'level', 'year'], 'services' => ['name', 'description'], 'facebook' => ['title'], 'album' => ['alt']];
        abort_unless(isset($fields[$section]), 404);
        $new = $code==='new';
        if ($new) $code='cms-'.Str::lower(Str::random(16));
        $rules = ['revision' => 'required|integer|min:0'];
        foreach ($fields[$section] as $field) {
            $rules[$field] = match ($field) {
                'html' => 'present|nullable|string|max:900000','email' => 'nullable|email|max:200','details' => 'present|nullable|string|max:20000','year' => 'required|integer|min:2400|max:2700','level' => 'required|in:bachelor,master,doctoral',default => 'required|string|max:'.($section==='facebook'?1500:200)
            };
        }
        if ($section === 'people' && $r->has('structuredRole')) {
            $rules += ['position'=>'nullable|string|max:300','rank'=>'nullable|string|max:150','branch'=>'nullable|string|max:300'];
        }
        $data = $r->validate($rules);
        $portrait = $section === 'people' ? $this->photo($r, 'portrait', true) : ($section==='album' ? $this->photo($r,'photo') : null);
        try {
            DB::transaction(function () use ($r, $section, $code, $fields, $data, $portrait, $new) {
                $row = DB::table('faculty_content')->where(compact('section', 'code'))->lockForUpdate()->first();
                $preset = $section==='services' ? (FacultyStore::university()[$code] ?? null) : null;
                if ($preset && !$row) abort_if(isset($this->store->map('removed_service')[$code]),409);
                abort_unless(($row || $new || $preset) && ($row->revision ?? 0)==$data['revision'],409,'ข้อมูลถูกแก้ไขแล้ว');
                $payload = $row ? json_decode($row->payload,true) : ($preset ?? ['id'=>$code]);
                foreach ($fields[$section] as $field) {
                    $payload[$field] = $data[$field] ?? null;
                }
                $this->extraFields($r,$section,$code,$payload,$new,$portrait);
                if ($section === 'programs' && $r->has('programForm')) {
                    ProgramEditor::save($r, $code, $payload);
                }
                if ($section === 'pages') {
                    $config = \HTMLPurifier_Config::createDefault();
                    $config->set('Cache.SerializerPath', storage_path('framework/cache'));
                    $payload['html'] = (new \HTMLPurifier($config))->purify((string)($data['html']??''));
                }
                if ($section === 'people') {
                    $payload['details'] = array_values(array_filter(preg_split('/\R/', (string)($data['details']??''))));
                    if ($r->has('structuredRole')) {
                        $position = $data['position'] ?? null;
                        $rank = $data['rank'] ?? null;
                        $branch = $data['branch'] ?? null;
                        $academic = in_array($payload['group'], ['academic','chairs'], true);
                        abort_if($academic && !$branch, 422, 'กรุณาระบุสาขาวิชา');
                        abort_if(!$academic && !$position, 422, 'กรุณาระบุตำแหน่ง');
                        $payload['position'] = $position;
                        $payload['rank'] = $rank;
                        $payload['details'] = array_values(array_filter([
                            $academic ? $branch : null,
                            $position ? ($payload['group']==='executive' ? $position : 'ตำแหน่ง : '.$position) : null,
                            $rank ? 'ระดับ : '.$rank : null,
                            ...$payload['details'],
                        ]));
                    }
                    abort_if(count($payload['details'])>20||array_filter($payload['details'],fn($line)=>mb_strlen($line)>1000),422,'รายละเอียดเกินขอบเขต');
                    if ($portrait) {
                        $mediaCode = 'portrait-'.$code;
                        DB::table('faculty_media')->updateOrInsert(['code' => $mediaCode], ['path' => $portrait, 'mime' => 'image/webp']);
                        $payload['image'] = $this->store->endpoint('media/'.$mediaCode).'?v='.($data['revision'] + 1);
                    } elseif ($r->boolean('removePortrait')) {
                        DB::table('faculty_media')->where('code', 'portrait-'.$code)->delete();
                        $payload['image'] = null;
                    }
                }
                if ($section === 'facebook') {
                    $payload['customTitle'] = true;
                }
                $values=['payload'=>json_encode($payload,JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), 'revision'=>$data['revision']+1,'updated_at'=>now()];
                if ($row) DB::table('faculty_content')->where('id',$row->id)->update($values);
                else DB::table('faculty_content')->insert(compact('section','code')+$values+['created_at'=>now()]);
                $this->auditChange($new?'create':'edit',$section.'/'.$code);
            });
        } catch (\Throwable $e) {
            if ($portrait) {
                FacultyMedia::delete($portrait);
            } throw $e;
        }

        return ['ok' => true];
    }

    public function toggle(Request $r, string $code)
    {
        $this->guard($r);
        $d = $r->validate(['hidden' => 'required|boolean']);
        DB::transaction(function () use ($r,$code, $d) {
            $row = DB::table('faculty_content')->where('section', 'facebook')->where('code', $code)->lockForUpdate()->first();
            abort_unless($row, 404);
            abort_if($r->has('revision') && $r->integer('revision')!=$row->revision,409,'ข้อมูลถูกแก้ไขแล้ว');
            $p = json_decode($row->payload, true);
            $p['hidden'] = $d['hidden'];
            DB::table('faculty_content')->where('id',$row->id)->update(['payload' => json_encode($p), 'revision' => $row->revision + 1]);
            DB::table('faculty_audit')->insert(['action' => $d['hidden'] ? 'hide' : 'show', 'target' => 'facebook/'.$code, 'at' => now()]);
        });

        return ['ok' => true];
    }
}
