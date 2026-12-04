<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class VisitorVerificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'app.url' => 'https://portal.example.test',
            'portal.visitor_verification.site_key' => 'test-site-key',
            'portal.visitor_verification.secret_key' => 'test-secret-key',
        ]);
    }

    public function test_gate_is_disabled_when_turnstile_keys_are_not_configured(): void
    {
        config([
            'portal.visitor_verification.site_key' => null,
            'portal.visitor_verification.secret_key' => null,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertDontSee('id="visitor-verification"', false)
            ->assertDontSee('challenges.cloudflare.com')
            ->assertSee('/assets/legacy/app.js?v=', false)
            ->assertSee('/assets/legacy/admin.js?v=', false);
    }

    public function test_new_ip_must_verify_before_the_splash_and_verified_ip_is_remembered(): void
    {
        $ip = '203.0.113.42';
        $page = $this->withServerVariables(['REMOTE_ADDR' => $ip])->get('/');
        $page->assertOk()
            ->assertSee('id="visitor-verification"', false)
            ->assertSee('id="portal-loader" class="portal-loader"', false)
            ->assertSee('https://challenges.cloudflare.com/turnstile/v0/api.js', false);
        $content = $page->getContent();
        $this->assertTrue(strpos($content, 'id="visitor-verification"') < strpos($content, 'id="portal-loader"'));
        $this->assertMatchesRegularExpression('/<div id="portal-loader"[^>]*\shidden(?:\s|>)/', $content);
        $this->assertMatchesRegularExpression('/<div id="app"\s+hidden\s*>/', $content);
        $this->assertStringContainsString('https://challenges.cloudflare.com', $page->headers->get('Content-Security-Policy'));

        Http::fake([
            'https://challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response([
                'success' => true,
                'hostname' => 'portal.example.test',
            ]),
        ]);

        $this->postJson('/portal/visitor-verification', ['token' => 'valid-turnstile-token'])
            ->assertOk()
            ->assertJsonPath('verified', true);
        Http::assertSent(fn (ClientRequest $request): bool => $request['remoteip'] === $ip);

        $ipHash = hash_hmac('sha256', $ip, (string) config('app.key'));
        $this->assertDatabaseHas('visitor_ip_verifications', [
            'ip_hash' => $ipHash,
        ]);
        $expiresAt = Carbon::parse(DB::table('visitor_ip_verifications')->where('ip_hash', $ipHash)->value('expires_at'));
        $this->assertTrue($expiresAt->between(now()->addDays(29), now()->addDays(31)));
        $this->assertDatabaseMissing('visitor_ip_verifications', ['ip_hash' => $ip]);

        $this->get('/')
            ->assertOk()
            ->assertDontSee('id="visitor-verification"', false);

        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.43'])
            ->get('/')
            ->assertOk()
            ->assertSee('id="visitor-verification"', false);
    }

    public function test_invalid_or_wrong_host_turnstile_token_is_not_remembered(): void
    {
        Http::fake([
            'https://challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response([
                'success' => true,
                'hostname' => 'other.example.test',
            ]),
        ]);

        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.44'])
            ->postJson('/portal/visitor-verification', ['token' => 'wrong-host-token'])
            ->assertUnprocessable();

        $this->assertDatabaseCount('visitor_ip_verifications', 0);
    }

    public function test_portal_api_requires_the_ip_to_pass_the_gate_first(): void
    {
        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.46'])
            ->getJson('/portal/state')
            ->assertForbidden();

        Http::fake([
            'https://challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response([
                'success' => true,
                'hostname' => 'portal.example.test',
            ]),
        ]);

        $this->postJson('/portal/visitor-verification', ['token' => 'valid-turnstile-token'])
            ->assertOk();
        $this->getJson('/portal/state')->assertOk();
    }

    public function test_expired_ip_verification_requires_a_new_challenge(): void
    {
        $ip = '203.0.113.45';
        $ipHash = hash_hmac('sha256', $ip, (string) config('app.key'));
        DB::table('visitor_ip_verifications')->insert([
            'ip_hash' => $ipHash,
            'verified_at' => now()->subDays(31),
            'expires_at' => now()->subSecond(),
            'created_at' => now()->subDays(31),
            'updated_at' => now()->subDays(31),
        ]);

        $this->withServerVariables(['REMOTE_ADDR' => $ip])
            ->get('/')
            ->assertOk()
            ->assertSee('id="visitor-verification"', false);
    }

    public function test_prune_command_deletes_only_expired_ip_verifications(): void
    {
        DB::table('visitor_ip_verifications')->insert([
            [
                'ip_hash' => str_repeat('a', 64),
                'verified_at' => now()->subDays(31),
                'expires_at' => now()->subSecond(),
                'created_at' => now()->subDays(31),
                'updated_at' => now()->subDays(31),
            ],
            [
                'ip_hash' => str_repeat('b', 64),
                'verified_at' => now(),
                'expires_at' => now()->addDays(30),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        $this->artisan('portal:prune-visitor-verifications')
            ->expectsOutputToContain('Deleted 1 expired visitor verification records.')
            ->assertExitCode(0);

        $this->assertDatabaseCount('visitor_ip_verifications', 1);
        $this->assertDatabaseHas('visitor_ip_verifications', ['ip_hash' => str_repeat('b', 64)]);
    }
}
