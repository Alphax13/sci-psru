<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

trait ManagesDownloads
{
    public function download(string $code)
    {
        $row = DB::table('faculty_content')->where(['section'=>'downloads','code'=>$code])->first();
        abort_unless($row, 404);
        $meta = json_decode($row->payload, true);
        abort_unless($meta['published'] && $meta['ext'], 404);
        $bytes = DB::table('faculty_settings')->where('name','download:'.$code)->value('payload');
        abort_unless($bytes, 404);
        return response(base64_decode($bytes), 200, [
            'Content-Type'=>'application/octet-stream',
            'Content-Disposition'=>"attachment; filename=\"document.{$meta['ext']}\"; filename*=UTF-8''".rawurlencode($meta['title']).'.'.$meta['ext'],
            'X-Content-Type-Options'=>'nosniff',
            'Cache-Control'=>'private, no-store',
        ]);
    }

    public function saveDownload(Request $r)
    {
        $this->guard($r);
        $r->validate([
            'code'=>'nullable|alpha_dash:ascii|max:40', 'revision'=>'required|integer|min:0',
            'title'=>'required_unless:remove,1|string|max:200',
            'category'=>'required_unless:remove,1|string|max:80',
            'file'=>'nullable|file|max:2048',
        ]);
        $code = $r->input('code') ?: (string) Str::uuid();
        $page = $this->store->map('pages')[1000] ?? collect(json_decode(DB::table('faculty_settings')->where('name','baseline')->value('payload'),true)['pages']['pages'])->firstWhere('path','/downloads');
        $original = collect($page['documents'] ?? [])->contains(fn($d)=>str_starts_with($d['url'] ?? '', '/files/faculty/'.$code.'.'));
        $file = $r->file('file');
        if ($file) {
            $ext = strtolower($file->getClientOriginalExtension());
            $bytes = $file->get();
            abort_unless(($ext === 'pdf' && str_starts_with($bytes,'%PDF')) ||
                (in_array($ext,['docx','xlsx'],true) && str_starts_with($bytes,"PK\x03\x04")
                && str_contains($bytes,'[Content_Types].xml')
                && str_contains($bytes,$ext === 'docx' ? 'word/document.xml' : 'xl/workbook.xml')),422,'รูปแบบไฟล์ไม่ถูกต้อง');
        }

        return DB::transaction(function () use ($code,$r,$original,$file) {
            $key = ['section'=>'downloads','code'=>$code];
            $row = DB::table('faculty_content')->where($key)->lockForUpdate()->first();
            abort_if(($row->revision ?? 0) != $r->integer('revision'),409,'ข้อมูลเปลี่ยนแปลงแล้ว กรุณาโหลดหน้าใหม่');
            $blob = ['name'=>'download:'.$code];
            $remove = $r->boolean('remove');
            if ($remove) {
                abort_unless($row || $original,422);
                if ($original) {
                    DB::table('faculty_content')->updateOrInsert($key,[
                        'revision'=>$r->integer('revision')+1,'updated_at'=>now(),
                        'payload'=>json_encode(['removed'=>true,'published'=>false,'title'=>'','category'=>'','ext'=>'','size'=>0]),
                    ]);
                } else DB::table('faculty_content')->where($key)->delete();
                DB::table('faculty_settings')->where($blob)->delete();
            } else {
                abort_if(!$row && !$original && ($r->filled('code') || !$file),422,'กรุณาเลือกไฟล์');
                $meta = json_decode($row->payload ?? '{}', true);
                if ($file) {
                    $meta['ext'] = strtolower($file->getClientOriginalExtension());
                    $meta['size'] = $file->getSize();
                    DB::table('faculty_settings')->updateOrInsert($blob,['payload'=>base64_encode($file->get())]);
                }
                $meta += ['ext'=>'','size'=>0];
                $meta['title'] = $r->input('title');
                $meta['category'] = $r->input('category');
                $meta['published'] = $r->boolean('published');
                DB::table('faculty_content')->updateOrInsert($key,[
                    'revision'=>$r->integer('revision')+1, 'payload'=>json_encode($meta,JSON_THROW_ON_ERROR),'updated_at'=>now(),
                ]);
            }
            DB::table('faculty_audit')->insert(['action'=>$remove?'delete':'save','target'=>'downloads/'.$code,'at'=>now()]);
            return ['ok'=>true];
        });
    }
}
