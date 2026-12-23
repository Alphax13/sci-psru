<?php

namespace App\Http\Controllers;

use App\Services\FacultyMedia;
use App\Services\FacultyStore;
use App\Services\WordPressNews;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

trait ManagesRecords
{
    private function auditChange(string $action, string $target): void
    {
        DB::table('faculty_audit')->insert(compact('action','target') + ['at'=>now()]);
    }

    public function saveCategory(Request $r)
    {
        $this->guard($r);
        $id = $r->integer('id');
        $r->validate(['id'=>'nullable|integer|min:1','name'=>['required','string','max:80',Rule::unique('faculty_categories')->ignore($id)]]);
        $external = $id && !DB::table('faculty_categories')->where('id',$id)->exists()
            ? collect($this->store->publicCategories()['items'])->firstWhere('id',$id) : null;
        return DB::transaction(function () use ($r,$id,$external) {
            if ($external) {
                abort_unless($external['name']===$r->input('previous'),409);
                DB::table('faculty_categories')->insert(['id'=>$id]+$r->only('name'));
            } elseif ($id) {
                $row = DB::table('faculty_categories')->lockForUpdate()->find($id);
                abort_unless($row && $row->name === $r->input('previous'),409,'ชื่อหมวดเปลี่ยนแล้ว กรุณาโหลดใหม่');
                DB::table('faculty_categories')->where('id',$id)->update($r->only('name'));
            } else {
                $id = DB::table('faculty_categories')->insertGetId($r->only('name'));
            }
            $this->auditChange($r->filled('id')?'edit':'create','category/'.$id);
            return ['ok'=>true];
        });
    }

    private function markRemoved(string $section, string $code): void
    {
        DB::table('faculty_content')->updateOrInsert(compact('section','code'),[
            'payload'=>'{"removed":true}', 'updated_at'=>now(),
        ]);
    }

    public function wordpressChange(Request $r, string $code)
    {
        $this->guard($r);
        $post = collect(app(WordPressNews::class)->read()['items'])->firstWhere('id',(int)$code);
        abort_unless($post,404);
        $payload = $r->boolean('remove') ? ['removed'=>true] :
            $r->validate(['title'=>'required|string|max:500','excerpt'=>'present|nullable|string|max:6000']);
        if (isset($payload['title'])) $payload['excerpt'] ??= '';
        return DB::transaction(function () use ($r,$payload,$code) {
            $key = ['section'=>'wp_override','code'=>$code];
            $row = DB::table('faculty_content')->where($key)->lockForUpdate()->first();
            abort_unless(($row->revision ?? 0) == $r->integer('revision'),409,'ข่าวเปลี่ยนแล้ว กรุณาโหลดใหม่');
            DB::table('faculty_content')->updateOrInsert($key,[
                'payload'=>json_encode($payload,JSON_THROW_ON_ERROR),'revision'=>$r->integer('revision')+1,'updated_at'=>now(),
            ]);
            $this->auditChange($r->boolean('remove')?'delete':'edit','wordpress/'.$code);
            return ['ok'=>true];
        });
    }

    public function removeRecord(Request $r,string $section,string $code)
    {
        $this->guard($r);
        abort_unless(in_array($section,['news','categories','services','people','pages','programs','album','facebook'],true),404);
        $r->validate(['revision'=>'required|integer|min:0']);
        $external = $section==='categories' && ctype_digit($code) && !DB::table('faculty_categories')->where('id',$code)->exists()
            ? collect($this->store->publicCategories()['items'])->firstWhere('id',(int)$code) : null;
        return DB::transaction(function () use ($r,$section,$code,$external) {
            if (in_array($section,['categories','news'],true)) {
                abort_unless(ctype_digit($code),404);
                $query = DB::table($section==='news'?'faculty_articles':'faculty_categories')->where('id',$code);
            } else {
                $query = DB::table('faculty_content')->where(compact('section','code'));
            }
            $row = (clone $query)->lockForUpdate()->first();
            $preset = $section==='services' && isset(FacultyStore::university()[$code]);
            abort_unless($row || $preset || $external,404);
            abort_unless(($row->revision ?? 0)==$r->integer('revision'),409,'ข้อมูลเปลี่ยนแล้ว กรุณาโหลดใหม่');
            if ($section==='categories') {
                abort_unless(($row->name ?? $external['name'] ?? null)===$r->input('previous'),409,'ชื่อหมวดเปลี่ยนแล้ว');
                abort_if(DB::table('faculty_articles')->where('category',$code)->exists() ||
                    DB::table('faculty_article_categories')->where('category',$code)->exists(),422,'ย้ายข่าวออกจากหมวดนี้ก่อนลบ รวมถึงฉบับร่างและข่าวในคลัง');
            }
            if ($section==='news') {
                DB::table('faculty_article_categories')->where('article',$code)->delete();
                DB::table('faculty_content')->where(['section'=>'news_versions','code'=>$code])->delete();
                if ($row->image_path) FacultyMedia::delete($row->image_path);
            }
            if ($section==='programs') {
                DB::table('faculty_content')->where('code',$code)->whereIn('section',['details','documents'])->delete();
            }
            $prefix = ['people'=>'portrait','facebook'=>'facebook','album'=>'album'][$section] ?? null;
            if ($prefix) {
                $media = DB::table('faculty_media')->where('code',$prefix.'-'.$code);
                $path = $media->value('path');
                $media->delete();
                if ($path) FacultyMedia::delete($path);
            }
            if ($section==='categories') $this->markRemoved('removed_category',$code);
            if ($preset) $this->markRemoved('removed_service',$code);
            if ($section==='facebook') $this->markRemoved('removed_facebook',$code);
            $query->delete();
            $this->auditChange('delete',$section.'/'.$code);
            return ['ok'=>true];
        });
    }

    private function extraFields(Request $r,string $section,string $code,array &$payload,bool $new,?string $photo): void
    {
        if ($section==='pages' && $new) {
            $payload += ['path'=>'/faculty-page/?id='.$code,'kind'=>'page','documents'=>[],'source'=>null,'date'=>null];
        }
        if ($section==='people' && ($new || $r->has('group'))) {
            $payload += ['source'=>null,'sourceImage'=>null,'image'=>null];
            $d = $r->validate(['group'=>'required|in:academic,chairs,executive,support','unit'=>'required|string|max:200']);
            $payload['group']=$d['group'];
            $payload['section']=$d['unit'];
        }
        if ($section==='programs') {
            abort_if($new && !$r->boolean('programForm'),422);
            $payload += ['admissionStatus'=>'unknown','slug'=>$code,'pdfUrl'=>null];
            $payload['year']=(int)$payload['year'];
        }
        if ($section==='services' && ($new || $r->filled('url'))) {
            $url = $r->validate(['url'=>'required|url:http,https|max:1500'])['url'];
            $parts = parse_url($url);
            $host = strtolower($parts['host'] ?? '');
            abort_if($host==='' || isset($parts['user']) || isset($parts['port']) || str_contains($url,'\\'),
                422,'กรุณาใช้ลิงก์ที่ไม่มีข้อมูลผู้ใช้ หมายเลขพอร์ต หรือเครื่องหมายแบ็กสแลช');
            $edoc = $host===parse_url(FacultyStore::university()['edoc']['url'], PHP_URL_HOST);
            abort_unless(strtolower($parts['scheme'])===($edoc ? 'http' : 'https'),422,
                $edoc ? 'กรุณาใช้ http://edoc.psru.ac.th/ สำหรับ e-Document' : 'กรุณาใช้ HTTPS ยกเว้น e-Document ที่ edoc.psru.ac.th');
            $payload['url']=$url;
            $payload['university']=($host !== 'sciplatform.psru.ac.th');
        }
        if ($section==='facebook' && ($new || $r->filled('permalink'))) {
            $url = $r->validate(['permalink'=>'required|url:https|max:1500'])['permalink'];
            abort_unless(preg_match('~^https://(www\.|m\.)?facebook\.com/[^\\\\]+$~i',$url),422,'กรุณาระบุลิงก์โพสต์ Facebook');
            if (!$new && $payload['permalink'] !== $url) $payload['customLink']=true;
            $payload['permalink']=$url;
            $payload += ['source'=>$url,'publishedAt'=>now()->toISOString(),'image'=>null,'observedTimeLabel'=>null,'manual'=>true];
        }
        if ($section==='album') {
            abort_if($new && !$photo,422,'กรุณาเลือกภาพกิจกรรม');
            if ($photo) {
                $key=['code'=>'album-'.$code];
                $old=DB::table('faculty_media')->where($key)->value('path');
                DB::table('faculty_media')->updateOrInsert($key,['mime'=>'image/webp','path'=>$photo]);
                if ($old) FacultyMedia::delete($old);
                [$w,$h]=getimagesize($r->file('photo')->getRealPath());
                $scale=min(1,1600/max($w,$h));
                $payload['width']=max(1,(int)round($w*$scale));
                $payload['height']=max(1,(int)round($h*$scale));
                $payload['url']=$this->store->endpoint('media/album-'.$code).'?v='.($r->integer('revision')+1);
                $payload['source']=$payload['url'];
            }
        }
    }
}
