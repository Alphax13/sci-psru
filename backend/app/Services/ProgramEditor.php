<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class ProgramEditor
{
    public static function rows(FacultyStore $store): array
    {
        $details = $store->map('details');
        $documents = $store->map('documents');
        $rows = $store->rows('programs');
        foreach ($rows as &$row) {
            $id = $row['code'];
            $row['data'] = array_merge($row['data'], $details[$id] ?? [], ['document'=>$documents[$id] ?? null]);
        }
        return $rows;
    }

    private static function savePart(string $section, string $code, array $data): void
    {
        $revision = DB::table('faculty_content')->where(compact('section','code'))->value('revision');
        DB::table('faculty_content')->updateOrInsert(compact('section','code'), [
            'payload'=>json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            'revision'=>($revision ?? 0) + 1, 'updated_at'=>now(),
        ]);
    }

    public static function save(Request $r, string $code, array &$program): void
    {
        $d = $r->validate([
            'englishName'=>'nullable|string|max:300', 'degree'=>'nullable|string|max:300',
            'credits'=>'nullable|integer|min:1|max:999', 'duration'=>'nullable|string|max:100',
            'overview'=>'nullable|string|max:10000', 'careerPaths'=>'nullable|string|max:6000',
            'eligibility'=>'nullable|string|max:4000', 'contact'=>'nullable|string|max:1000',
            'overviewPage'=>'nullable|integer|min:1|max:9999', 'careersPage'=>'nullable|integer|min:1|max:9999',
            'url'=>'required|url:https|max:1500', 'viewerUrl'=>'nullable|url:https|max:1500',
            'directPdf'=>'nullable|url:https|max:1500','documentTitle'=>'nullable|string|max:300',
            'documentNote'=>'nullable|string|max:1500',
        ]);
        foreach (['url','viewerUrl','directPdf'] as $key) {
            if (empty($d[$key])) continue;
            $u = parse_url($d[$key]);
            $host = strtolower($u['host'] ?? '');
            $official = $host === 'psru.ac.th' || str_ends_with($host,'.psru.ac.th');
            $drive = $key === 'viewerUrl' && $host === 'drive.google.com'
                && preg_match('~^/file/d/[\w-]{20,100}/view$~', $u['path'] ?? '');
            $download = $key === 'directPdf' && $host === 'drive.usercontent.google.com' && ($u['path'] ?? '') === '/uc';
            abort_if(isset($u['user']) || isset($u['port']) || str_contains($d[$key], '\\') || !($official || $drive || $download), 422, 'ใช้ลิงก์ HTTPS ของมหาวิทยาลัย หรือเอกสาร Google Drive ของหลักสูตร');
        }
        $parts = DB::table('faculty_content')->where('code',$code)->whereIn('section',['details','documents'])->lockForUpdate()->pluck('payload','section');
        $info = json_decode($parts['details'] ?? '{}',true);
        foreach (['englishName','degree','duration','overview','eligibility','contact'] as $key) {
            $info[$key] = $d[$key] ?? null;
        }
        foreach (['credits','overviewPage','careersPage'] as $key) {
            $info[$key] = !empty($d[$key]) ? (int)$d[$key] : null;
        }
        $paths = array_values(array_unique(array_filter(array_map('trim',preg_split('/\R/', $d['careerPaths'] ?? '')))));
        $info['careerPaths'] = $paths ?: null;
        $program['url'] = $d['url'];
        $viewer = $d['viewerUrl'] ?? null;
        if (!$viewer) {
            abort_if(isset($parts['documents']) && !$r->boolean('removeDocument'),422,'ยืนยันการนำเอกสารออกก่อนบันทึก');
            abort_if(!empty($d['directPdf']) || !empty($d['documentTitle']) || !empty($d['documentNote']) || $info['overviewPage'] || $info['careersPage'], 422, 'โปรดระบุลิงก์เอกสารอ้างอิงด้วย');
            DB::table('faculty_content')->where(['section'=>'documents','code'=>$code])->delete();
            $program['pdfUrl'] = null;
        } else {
            abort_if(empty($d['documentTitle']),422,'กรุณาระบุชื่อเอกสาร');
            $doc = json_decode($parts['documents'] ?? '{}',true);
            $pdf = $d['directPdf'] ?? null;
            if ($pdf && parse_url($pdf, PHP_URL_HOST) === 'drive.usercontent.google.com') {
                parse_str(parse_url($pdf, PHP_URL_QUERY) ?? '', $params);
                abort_unless(preg_match('~/file/d/([\w-]+)/view~',$viewer,$match) && ($params['id'] ?? null) === $match[1],422,'ลิงก์ PDF ต้องเป็นไฟล์เดียวกับเอกสารอ้างอิง');
            }
            if (($doc['viewerUrl'] ?? null) !== $viewer || ($doc['pdfUrl'] ?? null) !== $pdf) {
                $doc = ['status'=>'review-required','checkedAt'=>null,'bytes'=>null];
            }
            $program['pdfUrl'] = $doc['status'] === 'checked' ? $viewer : null;
            self::savePart('documents',$code,array_merge($doc,[
                'title'=>$d['documentTitle'],'viewerUrl'=>$viewer,'pdfUrl'=>$pdf,'note'=>$d['documentNote'] ?? null,
            ]));
        }
        self::savePart('details',$code,$info);
    }
}
