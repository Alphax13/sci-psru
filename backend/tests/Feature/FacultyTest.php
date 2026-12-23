<?php

namespace Tests\Feature;

use Database\Seeders\FacultySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FacultyTest extends TestCase
{
    use RefreshDatabase;

    public function test_wordpress_archive_combines_only_public_news_and_preserves_local_pagination(): void
    {
        config(['faculty.wordpress_enabled'=>true]);
        $post = ['id'=>1,'slug'=>'example','title'=>['rendered'=>'<b>Science &amp; News</b>'],
            'link'=>'https://science.psru.ac.th/news/example/','status'=>'publish','date_gmt'=>'2026-01-01T00:00:00',
            'excerpt'=>['protected'=>false,'rendered'=>'<script>hidden</script>Research'],'categories'=>[7],
            '_embedded'=>['wp:term'=>[[['taxonomy'=>'category','id'=>7,'name'=>'Research']]],
                'wp:featuredmedia'=>[['source_url'=>'https://example.org/invalid.jpg']]]];
        $headers=['X-WP-TotalPages'=>'2'];
        Http::fake(['https://science.psru.ac.th/wp-json/wp/v2/posts*'=>Http::sequence()
            ->push([$post,['id'=>2,'status'=>'private']+$post,['id'=>3,'link'=>'https://example.org/']+$post,
                ['id'=>4,'excerpt'=>['protected'=>true]]+$post],200,$headers)
            ->push([['id'=>5,'date_gmt'=>'2025-01-01T00:00:00']+$post],200,$headers)
            ->pushStatus(503)]);
        DB::table('faculty_articles')->insert(['id'=>1,'title'=>'Local','body'=>'Local','category'=>7,
            'state'=>'published','published'=>'2025-06-01 00:00:00']);
        $this->getJson('/api/v1/site')->assertOk()->assertJsonPath('news.pagination.totalItems',3)
            ->assertJsonPath('news.items.0.title','Science & News')->assertJsonPath('news.items.0.image',null)
            ->assertJsonPath('news.items.0.excerpt','Research')->assertJsonPath('researchNews.items.1.id',1);
        $this->getJson('/api/v1/news?q=science&category=7')->assertJsonCount(2,'items');
        $this->admin()->getJson('/api/v1/admin?section=news')->assertJsonCount(3,'items')
            ->assertJsonPath('items.0.id',-1)->assertJsonPath('items.1.id',1);
        $this->assertSame(-5,app(\App\Services\FacultyStore::class)->news(['page'=>3],1)['items'][0]['id']);
        Http::assertSentCount(2);
        $this->travel(20)->minutes();
        $this->getJson('/api/v1/news')->assertJsonCount(3,'items')->assertJsonPath('state','cached')
            ->assertJsonPath('message',fn($message)=>is_string($message));
        $this->admin()->postJson('/api/v1/admin/wordpress/-1',['revision'=>0,'title'=>'Local headline','excerpt'=>'Summary'])->assertOk();
        $this->getJson('/api/v1/news')->assertJsonPath('items.0.title','Local headline');
        $this->postJson('/api/v1/admin/wordpress/-1',['revision'=>1,'remove'=>1])->assertOk();
        $this->getJson('/api/v1/news')->assertJsonMissing(['id'=>-1]);

    }

    public function test_facebook_resolves_only_configured_page_and_uses_its_token(): void
    {
        config(['faculty.facebook_token'=>'user-fixture','faculty.facebook_page_id'=>'123']);
        Http::fake([
            'https://graph.facebook.com/*/me?*'=>Http::response(['error'=>['code'=>12]],400),
            'https://graph.facebook.com/*/123?*'=>Http::response(['id'=>'123','username'=>'science.psru.ac.th','access_token'=>'page-fixture']),
            'https://graph.facebook.com/*/123/published_posts?*'=>Http::response(['data'=>[]]),
        ]);
        $sync=app(\App\Services\FacebookSync::class);
        $this->assertSame('empty',$sync->run(true));
        Http::assertSent(fn ($r)=>str_contains($r->url(),'/123/published_posts?') && $r->hasHeader('Authorization','Bearer page-fixture'));
        $this->assertStringNotContainsString('page-fixture',json_encode($sync->status()));
    }

    public function test_facebook_sync_keeps_only_public_posts_and_withdraws_successful_empty_results(): void
    {
        config(['faculty.facebook_token'=>'fixture-token','faculty.facebook_page_id'=>'123','faculty.facebook_graph_version'=>'v27.0']);
        $post=['id'=>'123_456','message'=>'Public fixture','created_time'=>'2026-12-15T01:00:00+0000','permalink_url'=>'https://www.facebook.com/123/posts/456','full_picture'=>null,'is_published'=>true,'is_hidden'=>false,'privacy'=>['value'=>'EVERYONE']];
        Http::fake(fn($r)=>str_contains($r->url(),'/me?')?Http::response(['id'=>'123','username'=>'science.psru.ac.th']):Http::response(['data'=>[$post]]));
        $sync=app(\App\Services\FacebookSync::class);
        config(['faculty.facebook_auto_sync'=>true]);
        $this->assertSame('success',$sync->run());
        $this->assertSame('busy',$sync->run());
        $this->getJson('/api/v1/facebook')->assertOk()->assertJsonCount(1,'items')
            ->assertJsonPath('items.0.title','Public fixture')->assertJsonPath('automatic',true);
        $this->getJson('/api/v1/site')->assertJsonCount(1,'facebook.items')->assertJsonPath('facebook.items.0.title','Public fixture');
        Http::swap(new \Illuminate\Http\Client\Factory);
        Http::fake(fn($r)=>str_contains($r->url(),'/me?')?Http::response(['id'=>'123','username'=>'science.psru.ac.th']):Http::response(['data'=>[]]));
        $this->assertSame('empty',$sync->run(true));
        $this->getJson('/api/v1/site')->assertJsonCount(0,'facebook.items');
        Http::swap(new \Illuminate\Http\Client\Factory);
        Http::fake(fn()=>Http::response([],403));$this->assertSame('error',$sync->run(true));
        $this->getJson('/api/v1/facebook')->assertJsonPath('failed',true)
            ->assertJsonPath('checkedAt',fn ($date)=>is_string($date));
        $this->getJson('/api/v1/site')->assertJsonCount(0,'facebook.items');
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FacultySeeder::class);
        config(['faculty.admin_hash' => password_hash('test-only-password', PASSWORD_BCRYPT)]);
        Storage::fake('local');
    }

    private function admin(): static
    {
        return $this->withSession(['faculty_admin' => hash('sha256', config('faculty.admin_hash'))]);
    }

    public function test_content_lifecycle_and_public_projection(): void
    {
        config(['faculty.wordpress_enabled'=>false, 'faculty.facebook_enabled'=>true, 'faculty.album_enabled'=>true, 'faculty.programs_enabled'=>true]);
        $this->postJson('/api/v1/admin/remove/pages/131',['revision'=>1])->assertUnauthorized();
        $this->admin();
        $this->postJson('/api/v1/admin/remove/audit/1',['revision'=>0])->assertNotFound();
        foreach (['http://example.org','http://edoc.psru.ac.th.example.org','https://edoc.psru.ac.th/',
            'https://user@example.org','https://example.org:444','javascript:alert(1)'] as $url) {
            $this->postJson('/api/v1/admin/content/services/new',['revision'=>0,'url'=>$url,'name'=>'test','description'=>'test'])->assertUnprocessable();
        }
        foreach ([
            'services'=>['name'=>'test','description'=>'test','url'=>'https://example.org/'],
            'people'=>['name'=>'test','details'=>'test','group'=>'support','unit'=>'test','position'=>'test','structuredRole'=>1],
            'programs'=>['name'=>'test','level'=>'master','year'=>2569,'programForm'=>1,'url'=>'https://reg.psru.ac.th/'],
            'pages'=>['title'=>'test','html'=>'<p>hello</p>'],
            'album'=>['alt'=>'test','photo'=>UploadedFile::fake()->image('test.png',120,80)],
            'facebook'=>['title'=>'test','permalink'=>'https://www.facebook.com/science.psru.ac.th/posts/1234'],
        ] as $section=>$fields) {
            $path='/api/v1/admin/content/'.$section.'/';
            $this->post($path.'new',['revision'=>0]+$fields,['Accept'=>'application/json'])->assertOk();
            $code=DB::table('faculty_content')->where('section',$section)->orderByDesc('id')->value('code');
            unset($fields['photo']);
            $label=array_key_first($fields);
            $fields[$label]='changed';
            if ($section==='services') $fields['url']='http://edoc.psru.ac.th/login?lang=th';
            $this->postJson($path.$code,['revision'=>1]+$fields)->assertOk();
            $list=['services'=>'universityServices','pages'=>'pages.pages','people'=>'personnel.items'][$section] ?? $section.'.items';
            $items=$this->getJson('/api/v1/site')->assertOk()->json($list);
            $this->assertSame('changed',collect($items)->firstWhere('id',$code)[$label],$section);
            if ($section==='services') $this->assertSame($fields['url'],collect($items)->firstWhere('id',$code)['url']);
            $delete='/api/v1/admin/remove/'.$section.'/'.$code;
            $this->postJson($delete,['revision'=>1])->assertConflict();
            $this->postJson($delete,['revision'=>2])->assertOk();
            $this->assertNull(collect($this->getJson('/api/v1/site')->json($list))->firstWhere('id',$code));
            $this->assertDatabaseMissing('faculty_content',['section'=>$section,'code'=>$code]);
        }
        $this->postJson('/api/v1/admin/remove/services/imis',['revision'=>0])->assertOk();
        $this->getJson('/api/v1/site')->assertJsonCount(3,'universityServices');
        $this->postJson('/api/v1/admin/remove/services/asset',['revision'=>1])->assertOk();
        $this->getJson('/api/v1/site')->assertJsonCount(4,'services.items');
    }

    public function test_category_rename_dependency_and_article_removal(): void
    {
        $this->admin()->postJson('/api/v1/admin/categories',['name'=>'Custom'])->assertOk();
        $id=DB::table('faculty_categories')->where('name','Custom')->value('id');
        $this->postJson('/api/v1/admin/categories',['id'=>$id,'name'=>'Renamed','previous'=>'Custom'])->assertOk();
        $this->postJson('/api/v1/admin/news',['category'=>$id,'title'=>'test','body'=>'test','state'=>'draft'])->assertOk();
        $article=DB::table('faculty_articles')->where('category',$id)->value('id');
        $remove='/api/v1/admin/remove/categories/'.$id;
        $this->postJson($remove,['previous'=>'Renamed','revision'=>0])->assertUnprocessable();
        $this->postJson('/api/v1/admin/remove/news/'.$article,['revision'=>1])->assertOk();
        $this->postJson($remove,['previous'=>'Renamed','revision'=>0])->assertOk();
        $this->assertDatabaseMissing('faculty_categories',['id'=>$id]);
    }

    public function test_download_publication_and_access(): void
    {
        $path = '/api/v1/admin/downloads';
        $this->postJson($path)->assertUnauthorized();
        $fields = ['revision'=>0,'title'=>'Test download','category'=>'Test group'];
        $this->admin()->postJson($path, $fields + ['file'=>UploadedFile::fake()->createWithContent('bad.pdf','invalid')])->assertStatus(422);
        $this->postJson($path, $fields + ['file'=>UploadedFile::fake()->createWithContent('test.pdf','%PDF-test')])->assertOk();
        $code = $this->getJson('/api/v1/admin?section=downloads')->assertOk()->json('items.0.code');
        $url = '/api/v1/downloads/'.$code;
        $this->get($url)->assertNotFound();
        $this->getJson('/api/v1/site')->assertJsonCount(0,'downloads');
        $this->postJson($path, ['code'=>$code,'revision'=>1,'published'=>1]+$fields)->assertOk();
        $this->get($url)->assertOk()->assertContent('%PDF-test');
        $this->getJson('/api/v1/site')->assertJsonPath('downloads.0.data.title','Test download');
        $this->postJson($path,['code'=>$code,'revision'=>1,'remove'=>1])->assertStatus(409);
        $this->postJson($path,['code'=>$code,'revision'=>2,'remove'=>1])->assertOk();
        $this->get($url)->assertNotFound();
        $this->postJson($path,['code'=>'ad14ff92a81244ac5be1']+$fields)->assertOk();
        $this->getJson('/api/v1/site')->assertJsonPath('downloads.0.data.title','');
    }

    public function test_health_rejects_incomplete_news_import(): void
    {
        \Illuminate\Support\Facades\Schema::rename('faculty_articles', 'missing_articles');
        $this->getJson('/api/v1/health')->assertStatus(503)
            ->assertExactJson(['status' => 'unavailable', 'database' => 'unavailable']);
    }

    public function test_public_site_excludes_drafts_and_admin_requires_session(): void
    {
        $this->getJson('/api/v1/health')->assertOk()->assertJson(['status' => 'ok']);
        $this->get('/api/v1/sitemap.xml')->assertOk()->assertSee('https://science.psru.ac.th/programs/chemistry/',false)->assertDontSee('/admin/',false);
        $this->getJson('/api/v1/site')->assertOk()->assertJsonCount(12, 'programs.items');
        $this->getJson('/api/v1/admin')->assertUnauthorized();
        $this->postJson('/api/v1/login', ['password' => 'wrong'])->assertUnauthorized();
        $this->postJson('/api/v1/login', ['password' => 'test-only-password'])->assertOk();
        $this->getJson('/api/v1/admin')->assertOk();
        $this->postJson('/api/v1/logout')->assertOk();
        $this->getJson('/api/v1/admin')->assertUnauthorized();
    }

    public function test_news_lifecycle_images_categories_revision_and_plain_text(): void
    {
        $base = ['title' => 'ข่าวทดสอบ', 'body' => 'เนื้อหา <script>fixture</script>', 'category' => 8, 'extra' => [7], 'state' => 'draft', 'alt' => 'ภาพทดสอบ', 'photo' => UploadedFile::fake()->image('photo.png', 40, 30)];
        $r = $this->admin()->post('/api/v1/admin/news', $base, ['Accept' => 'application/json'])->assertOk();
        $id = $r->json('id');
        $this->getJson('/api/v1/news/'.$id)->assertNotFound();
        $this->get('/api/v1/news/'.$id.'/image')->assertNotFound();
        $this->admin()->postJson('/api/v1/admin/news', [...$base, 'photo' => null, 'id' => $id, 'revision' => 1, 'state' => 'published'])->assertOk();
        $this->getJson('/api/v1/news?category=7&q=เนื้อหา')->assertJsonCount(1, 'items');
        $this->getJson('/api/v1/news/'.$id)->assertJsonPath('body', $base['body']);
        $this->get('/api/v1/news/'.$id.'/image')->assertOk()->assertHeader('Content-Type', 'image/webp');
        $this->admin()->postJson('/api/v1/admin/news', [...$base, 'photo' => null, 'id' => $id, 'revision' => 1, 'state' => 'archived'])->assertStatus(409);
        $this->admin()->postJson('/api/v1/admin/news', [...$base, 'photo' => null, 'id' => $id, 'revision' => 2, 'state' => 'archived'])->assertOk();
        $this->get('/api/v1/news/'.$id.'/image')->assertNotFound();
        $this->getJson('/api/v1/news')->assertJsonCount(0, 'items');
    }

    public function test_multilingual_article_filters_html_and_keeps_translations_private_until_publication(): void
    {
        $payload = ['category'=>8, 'state'=>'draft', 'versions'=>[
            'th'=>['title'=>'ข่าวทดสอบ','html'=>'<p><strong>ทดสอบ</strong></p>'],
            'en'=>['title'=>'Sample','html'=>'<p onclick="bad()">Text<script>alert(1)</script></p>'],
            'zh-CN'=>['title'=>'新闻','html'=>'<h2>科学</h2>'],
        ]];
        $id = $this->admin()->postJson('/api/v1/admin/news', $payload)->assertOk()->json('id');
        $this->getJson('/api/v1/news/'.$id)->assertNotFound();
        $this->admin()->getJson('/api/v1/admin?section=news&edit='.$id)
            ->assertJsonPath('items.0.versions.en.html', '<p>Text</p>');
        $this->admin()->postJson('/api/v1/admin/news', [...$payload,'id'=>$id,'revision'=>1,'state'=>'published'])->assertOk();
        $this->getJson('/api/v1/news/'.$id)->assertJsonPath('versions.zh-CN.html','<h2>科学</h2>');
        $this->getJson('/api/v1/news?q=Sample')->assertJsonPath('items.0.versions.en.title','Sample')
            ->assertJsonMissingPath('items.0.versions.en.html');
    }

    public function test_program_details_and_staff_fields_are_shared_with_public_directory(): void
    {
        $admin=$this->admin();
        $rows=$admin->getJson('/api/v1/admin?section=programs')->assertOk()->json('items');
        $row=collect($rows)->firstWhere('code','u1');
        $p=$row['data'];
        $doc=$p['document'];
        $data=['revision'=>$row['revision'],'programForm'=>1,'level'=>$p['level'],'year'=>$p['year'],'name'=>$p['name'],
            'url'=>$p['url'],'overview'=>'Test overview','careerPaths'=>"First\nSecond",'credits'=>123,'duration'=>'Test duration',
            'viewerUrl'=>$doc['viewerUrl'],'directPdf'=>$doc['pdfUrl'],'documentTitle'=>$doc['title']];
        $admin->postJson('/api/v1/admin/content/programs/u1',['viewerUrl'=>'https://example.org/test']+$data)->assertStatus(422);
        $admin->postJson('/api/v1/admin/content/programs/u1',$data)->assertOk();
        $admin->postJson('/api/v1/admin/content/programs/u1',$data)->assertStatus(409);
        $admin->postJson('/api/v1/admin/content/people/support-1',[
            'revision'=>1,'structuredRole'=>1,'name'=>'Test','position'=>'Staff','rank'=>'Senior','details'=>'',
        ])->assertOk();
        $site=$this->getJson('/api/v1/site')->assertOk()->json();
        $actual=collect($site['programs']['items'])->firstWhere('id','u1');
        $this->assertSame(['First','Second'],$actual['careerPaths']);
        $this->assertSame(123,$actual['credits']);
        $this->assertSame('checked',$actual['document']['status']);
        $person=collect($site['personnel']['items'])->firstWhere('id','support-1');
        $this->assertSame(['ตำแหน่ง : Staff','ระดับ : Senior'],$person['details']);
    }

    public function test_invalid_image_preserves_database_and_does_not_publish(): void
    {
        $this->admin()->post('/api/v1/admin/news', ['title' => 'invalid', 'body' => 'body', 'category' => 8, 'state' => 'published', 'alt' => 'image', 'photo' => UploadedFile::fake()->createWithContent('bad.png', 'not an image')], ['Accept' => 'application/json'])->assertStatus(422);
        $this->assertDatabaseCount('faculty_articles', 0);
    }

    public function test_content_edits_are_validated_audited_and_html_is_sanitized(): void
    {
        $row = DB::table('faculty_content')->where('section', 'pages')->first();
        $this->admin()->postJson('/api/v1/admin/content/pages/'.$row->code, ['revision' => 1, 'title' => 'Updated', 'html' => '<p>Allowed</p><script>alert(1)</script>'])->assertOk();
        $payload = json_decode(DB::table('faculty_content')->where('id', $row->id)->value('payload'), true);
        $this->assertStringNotContainsString('<script', $payload['html']);
        $this->assertStringContainsString('Allowed', $payload['html']);
        $this->assertDatabaseHas('faculty_audit', ['target' => 'pages/'.$row->code]);
        $this->admin()->postJson('/api/v1/admin/content/pages/'.$row->code, ['revision' => 1, 'title' => 'Stale', 'html' => 'stale'])->assertStatus(409);
    }

    public function test_tqf_never_exposes_unverified_records_and_research_excludes_contacts(): void
    {
        Http::fake(['sciplatform.psru.ac.th/*' => Http::response(['data' => [['private' => 'fixture']], 'pagination' => []])]);
        $this->getJson('/api/v1/tqf')->assertJsonPath('state', 'unavailable')->assertJsonCount(0, 'items');
        $html = '<h1>ผลงานวิจัย</h1><form><input name="q"><select name="year"><option value="2026">2026</option></select><select name="index"><option value="TCI1">TCI กลุ่ม 1</option></select></form><a href="/research/cmtest00000000000000000001"><div><span>TCI กลุ่ม 1</span><span>2026</span></div><h3>Public title</h3><p>Journal</p><div>private@example.invalid</div></a>';
        $html = '<template id="B:0"></template><div hidden id="S:0"><template id="P:1"></template></div>'
            .'<div hidden id="S:1">'.$html.'</div><script>$RS("S:1","P:1");$RC("B:0","S:0")</script>'
            .'<div hidden><a href="/research/cmtest00000000000000000002"><h3>Hidden</h3></a></div>';
        Http::fake(['sci-tech-research-portal.vercel.app/*' => Http::response($html,200,['Content-Type'=>'text/html; charset=utf-8'])]);
        $response = $this->getJson('/api/v1/research')->assertOk()->assertJsonPath('items.0.title','Public title');
        $response->assertJsonCount(1,'items');
        $this->assertStringNotContainsString('private@example.invalid',$response->getContent());
    }
}
