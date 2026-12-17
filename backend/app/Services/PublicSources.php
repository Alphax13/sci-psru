<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class PublicSources
{
    private function read(string $url, int $limit, string $accept): string
    {
        $response = Http::accept($accept)->timeout(12)->connectTimeout(5)->withOptions([
            'allow_redirects' => false,
            'curl' => PHP_OS_FAMILY === 'Windows' ? [CURLOPT_SSL_OPTIONS => CURLSSLOPT_NATIVE_CA] : [],
            'progress' => static function ($total, $received) use ($limit) {
                if (max($total, $received) > $limit) {
                    throw new \RuntimeException('Oversized source');
                }
            },
        ])->get($url);
        if (! $response->successful()) {
            throw new \RuntimeException('Unavailable source');
        }
        $mime=$accept==='application/json'?'~^application/json(?:\s*;|$)~i':'~^text/html(?:\s*;|$)~i';
        if(!preg_match($mime,$response->header('Content-Type')??''))throw new \RuntimeException('Unexpected content type');
        if ((int) $response->header('Content-Length') > $limit) {
            throw new \RuntimeException('Oversized source');
        }
        $stream = $response->toPsrResponse()->getBody();
        $body = '';
        try {
            while (! $stream->eof()) {
                $body .= $stream->read(8192);
                if (strlen($body) > $limit) {
                    throw new \RuntimeException('Oversized source');
                }
            }
        } finally {
            $stream->close();
        }

        if(!mb_check_encoding($body,'UTF-8'))throw new \RuntimeException('Invalid UTF-8');
        return $body;
    }

    public function tqf(): array
    {
        if(!config('faculty.tqf_enabled'))return ['state'=>'unavailable','items'=>[],'source'=>'https://sciplatform.psru.ac.th/','checkedAt'=>null,'message'=>'ปิดการอ่านเอกสารสาธารณะอยู่'];
        return Cache::remember('faculty_public_tqf',config('faculty.cache_seconds'),fn()=>$this->readTqf());
    }

    private function readTqf(): array
    {
        $source = 'https://sciplatform.psru.ac.th/api/public/tqf/documents';
        $base = ['source' => $source, 'items' => [], 'checkedAt' => null];
        try {
            $data = json_decode($this->read($source, 262144, 'application/json'), true, 512, JSON_THROW_ON_ERROR);
            if (! isset($data['data'],$data['pagination']) || $data['data'] !== [] || ($data['pagination']['totalItems'] ?? null) !== 0 || ($data['pagination']['page']??null)!==1 || ($data['pagination']['pageSize']??null)!==20 || ($data['pagination']['totalPages']??null)!==1) {
                throw new \RuntimeException('Unverified documents');
            }

            return [...$base, 'state' => 'cached', 'checkedAt' => gmdate('c'), 'message' => 'แหล่งข้อมูลสาธารณะยังไม่ส่งรายการเอกสารกลับมา'];
        } catch (\Throwable $e) {
            return [...$base, 'state' => 'unavailable', 'message' => 'ไม่สามารถยืนยันข้อมูลเอกสารสาธารณะได้ในขณะนี้ กรุณาตรวจสอบผ่าน SCI SMART'];
        }
    }

    public function research(array $q): array
    {
        if(!config('faculty.research_enabled'))return ['state'=>'unavailable','items'=>[],'source'=>'https://sci-tech-research-portal.vercel.app/research','checkedAt'=>null,'message'=>'ปิดการอ่านผลงานวิจัยอยู่','filters'=>['years'=>[],'indexes'=>[]],'page'=>(int)($q['page']??1),'pages'=>[],'outOfRange'=>false];
        ksort($q);
        $key = 'faculty_public_research_v3_'.hash('sha256',json_encode($q));
        if ($cached = Cache::get($key)) {
            return $cached;
        }
        $result = $this->readResearch($q);
        Cache::put($key, $result, $result['state'] === 'unavailable' ? 60 : config('faculty.cache_seconds'));
        return $result;
    }

    private function readResearch(array $q): array
    {
        $origin = 'https://sci-tech-research-portal.vercel.app';
        $url = $origin.'/research?'.http_build_query($q);
        $base = ['source' => $url, 'items' => [], 'checkedAt' => null, 'filters' => ['years' => [], 'indexes' => []], 'page' => (int) ($q['page'] ?? 1), 'pages' => [], 'outOfRange' => false];
        try {
            $html = $this->read($url, 2000000, 'text/html');
            $dom = new \DOMDocument;
            @$dom->loadHTML('<?xml encoding="utf-8" ?>'.$html);
            $xp = new \DOMXPath($dom);
            // Restore only declarative stream moves. Never execute script content.
            preg_match_all('/\$RS\("([A-Za-z0-9:_-]+)","([A-Za-z0-9:_-]+)"\)/', $html, $moves, PREG_SET_ORDER);
            foreach (array_slice($moves, 0, 200) as $move) {
                $from = $xp->query('//*[@id="'.$move[1].'"]')->item(0);
                $to = $xp->query('//*[@id="'.$move[2].'"]')->item(0);
                if ($from && $to && $to->parentNode) {
                    foreach (iterator_to_array($from->childNodes) as $child) {
                        $to->parentNode->insertBefore($child, $to);
                    }$to->parentNode->removeChild($to);
                }
            }
            // Completed React boundaries are sent in hidden S containers after their placeholders.
            preg_match_all('/\$RC\("B:([a-f0-9]+)","S:\1"\)/', $html, $completed);
            foreach (array_slice($completed[1], 0, 200) as $id) {
                $target = $xp->query('//template[@id="B:'.$id.'"]')->item(0);
                $content = $xp->query('//div[@hidden and @id="S:'.$id.'"]')->item(0);
                if ($target && $content && $target->parentNode) {
                    foreach (iterator_to_array($content->childNodes) as $child) {
                        $target->parentNode->insertBefore($child, $target);
                    }
                }
            }
            $years = [];
            $indexes = [];
            foreach ($xp->query('//form//select[@name="year"]/option') as $n) {
                $v = $n->getAttribute('value');
                if (preg_match('/^20\d{2}$/', $v)) {
                    $years[] = (int) $v;
                }
            }
            foreach ($xp->query('//form//select[@name="index"]/option') as $n) {
                $v = $n->getAttribute('value');
                if (preg_match('/^[A-Z][A-Z0-9_]{0,40}$/', $v)) {
                    $indexes[] = ['value' => $v, 'label' => trim($n->textContent)];
                }
            }
            if (! $xp->query('//form//input[@name="q"]')->length || ! $xp->query('//form//select[@name="year"]')->length || ! $xp->query('//form//select[@name="index"]')->length) {
                throw new \RuntimeException('Changed source');
            }
            $items = [];
            $pages = [];
            foreach ($xp->query('//a[@href]') as $a) {
                $href = $a->getAttribute('href');
                if ($xp->query('ancestor-or-self::*[@hidden or @aria-hidden="true" or self::template or self::script or contains(translate(@style,"ABCDEFGHIJKLMNOPQRSTUVWXYZ ","abcdefghijklmnopqrstuvwxyz"),"display:none")]', $a)->length) {
                    continue;
                }
                if (preg_match('~^(?:'.preg_quote($origin, '~').')?/research/([a-z0-9]{20,40})$~', $href, $m)) {
                    $h = $xp->query('.//h3', $a)->item(0);
                    if (! $h) {
                        continue;
                    }$spans = $xp->query('./div[1]/span', $a);
                    $year = null;
                    $label = null;
                    foreach ($spans as $s) {
                        $text = trim($s->textContent);
                        if (preg_match('/^20\d{2}$/', $text)) {
                            $year = (int) $text;
                        } elseif ($text !== '' && mb_strlen($text) <= 100 && $label === null) {
                            $label = $text;
                        }
                    }
                    $p = $xp->query('./p', $a)->item(0);
                    if(!in_array($label,array_column($indexes,'label'),true))$label=null;
                    $items[$m[1]] = ['id' => $m[1], 'title' => mb_substr(trim($h->textContent), 0, 1000), 'year' => $year, 'indexLabel' => $label, 'journal' => $p ? mb_substr(trim($p->textContent), 0, 300) : null, 'url' => $origin.'/research/'.$m[1]];
                } elseif (preg_match('~^(?:'.preg_quote($origin, '~').')?/research\?~', $href)) {
                    parse_str(parse_url($href, PHP_URL_QUERY), $query);
                    $page = (int) ($query['page'] ?? 0);
                    if ($page >= 1 && $page <= 1000) {
                        $pages[] = $page;
                    }
                }
            }
            if (! $items && ! str_contains($html, 'ไม่พบผลงานวิจัย')) {
                throw new \RuntimeException('Changed records');
            }

            return [...$base, 'state' => 'cached', 'message' => null, 'items' => array_values($items), 'filters' => ['years' => array_values(array_unique($years)), 'indexes' => $indexes], 'pages' => array_values(array_unique($pages)), 'checkedAt' => gmdate('c')];
        } catch (\Throwable $e) {
            return [...$base, 'state' => 'unavailable', 'message' => 'ขณะนี้ไม่สามารถโหลดผลงานจากพอร์ทัลคณะได้ กรุณาสืบค้นจากเว็บไซต์ต้นทาง'];
        }
    }
}
