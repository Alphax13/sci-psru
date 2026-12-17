<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class ArticleText
{
    public static function fromRequest(Request $request): array
    {
        $input = $request->validate([
            'versions' => 'required|array:th,en,zh-CN',
            'versions.*' => 'array:title,html',
            'versions.*.title' => 'nullable|string|max:300',
            'versions.*.html' => 'nullable|string|max:80000',
        ])['versions'];
        $config = \HTMLPurifier_Config::createDefault();
        $config->set('Cache.SerializerPath', storage_path('framework/cache'));
        $config->set('HTML.Allowed', 'p,br,strong,b,em,i,u,s,del,h2,h3,ul,ol,li,blockquote,a[href]');
        $config->set('URI.AllowedSchemes', ['http'=>true, 'https'=>true, 'mailto'=>true]);
        $cleaner = new \HTMLPurifier($config);
        $versions = [];
        foreach ($input as $lang => $value) {
            $title = trim($value['title'] ?? '');
            $html = $cleaner->purify($value['html'] ?? '');
            $text = trim(html_entity_decode(strip_tags(preg_replace('~<br\s*/?>|</(?:p|li|h[23])>~i', "\n", $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
            if ($title === '' && $text === '') {
                continue;
            }
            abort_if($title === '' || !preg_match('/\S/u', $text), 422, "กรุณากรอกหัวข้อและเนื้อหาให้ครบ ($lang)");
            $versions[$lang] = compact('title', 'html', 'text');
        }
        abort_unless($versions, 422, 'กรุณากรอกข่าวอย่างน้อยหนึ่งภาษา');
        return $versions;
    }

    public static function read(int $id): array
    {
        $payload = DB::table('faculty_content')->where('section', 'news_versions')->where('code', (string)$id)->value('payload');
        return json_decode($payload ?? '{}', true, 16, JSON_THROW_ON_ERROR);
    }
}
