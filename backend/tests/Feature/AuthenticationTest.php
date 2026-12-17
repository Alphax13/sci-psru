<?php

namespace Tests\Feature;

use Dotenv\Dotenv;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    private string $log;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'app.key' => 'base64:'.base64_encode(random_bytes(32)),
            'database.default' => 'auth_test',
            'database.connections.auth_test' => ['driver' => 'sqlite', 'database' => ':memory:'],
            'session.driver' => 'array',
            'cache.default' => 'array',
        ]);
        DB::statement('CREATE TABLE faculty_settings (name TEXT PRIMARY KEY, payload TEXT NOT NULL)');
        $this->app->useStoragePath(sys_get_temp_dir().'/sci-auth-'.bin2hex(random_bytes(8)));
        $this->log = storage_path('logs/auth-diagnostics.log');
    }

    protected function tearDown(): void
    {
        if (isset($this->log)) {
            app('files')->deleteDirectory(dirname(dirname($this->log)));
        }
        parent::tearDown();
    }

    private function loadAdminConfig(string $dotenv): void
    {
        $savedEnv = $_ENV;
        $savedServer = $_SERVER;
        try {
            foreach (Dotenv::parse($dotenv) as $key => $value) {
                $_ENV[$key] = $_SERVER[$key] = $value;
            }
            config(['faculty' => require config_path('faculty.php')]);
        } finally {
            $_ENV = $savedEnv;
            $_SERVER = $savedServer;
        }
    }

    public function test_env_bcrypt_preserves_password_bytes_and_limits_log_fields(): void
    {
        $password = '  ไทย+$%&=  ';
        $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 4]);
        foreach (["'", '"', ''] as $quote) {
            $this->loadAdminConfig("CMS_DATABASE_ADMIN=false\nCMS_ADMIN_PASSWORD_HASH={$quote}{$hash}{$quote}");
            $this->assertTrue(config('faculty.admin_hash') === $hash);
            $this->assertFalse(config('faculty.database_admin'));
        }
        $this->postJson('/api/v1/login', ['password' => trim($password)])->assertUnauthorized();
        $this->post('/api/v1/login', compact('password'))->assertOk()->assertSessionHas('faculty_admin', hash('sha256', $hash));
        $lines = file($this->log, FILE_IGNORE_NEW_LINES);
        $this->assertCount(2, $lines);
        foreach ($lines as $i => $line) {
            $this->assertStringNotContainsString($hash, $line);
            $this->assertStringNotContainsString(trim($password), $line);
            $this->assertMatchesRegularExpression('/cms\.login (\{.*\})\s*$/', $line);
            $this->assertSame([
                'hash_source' => 'CMS_ADMIN_PASSWORD_HASH', 'hash_present' => true,
                'hash_length' => 60, 'hash_algorithm' => 'bcrypt', 'config_mode' => 'env',
                'password_verify' => $i === 1,
            ], json_decode(trim(explode('cms.login ', $line)[1]), true));
        }
    }

    public function test_database_never_falls_back_to_env(): void
    {
        $env = password_hash('env-test', PASSWORD_BCRYPT, ['cost' => 4]);
        $this->loadAdminConfig("CMS_DATABASE_ADMIN=true\nCMS_ADMIN_PASSWORD_HASH='{$env}'");
        $this->assertTrue(config('faculty.database_admin'));
        $this->postJson('/api/v1/login', ['password' => 'env-test'])->assertUnauthorized();
        $hash = password_hash('db-test', PASSWORD_BCRYPT, ['cost' => 4]);
        DB::table('faculty_settings')->insert(['name' => 'admin_hash', 'payload' => $hash."\r\n"]);
        $this->postJson('/api/v1/login', ['password' => 'env-test'])->assertUnauthorized();
        $this->postJson('/api/v1/login', ['password' => 'db-test'])->assertOk()->assertSessionHas('faculty_admin', hash('sha256', $hash));
        $this->assertStringContainsString('faculty_settings.admin_hash', file_get_contents($this->log));
    }

    public function test_invalid_mode_missing_env_and_invalid_input_fail_closed(): void
    {
        $hash = password_hash('test', PASSWORD_BCRYPT, ['cost' => 4]);
        DB::table('faculty_settings')->insert(['name' => 'admin_hash', 'payload' => $hash]);
        config(['faculty.database_admin' => 'typo', 'faculty.admin_hash' => $hash]);
        $this->postJson('/api/v1/login', ['password' => 'test'])->assertUnauthorized();
        config(['faculty.database_admin' => false, 'faculty.admin_hash' => '']);
        $this->postJson('/api/v1/login', ['password' => 'test'])->assertUnauthorized();
        foreach (["test\0extra", str_repeat('ก', 25), ['test']] as $password) {
            $this->postJson('/api/v1/login', compact('password'))->assertStatus(422);
        }
    }
}
