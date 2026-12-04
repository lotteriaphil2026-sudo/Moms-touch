<?php

namespace Tests\Unit;

use App\Services\AdminTotpService;
use Tests\TestCase;

class AdminTotpServiceTest extends TestCase
{
    public function test_totp_matches_the_rfc_6238_sha1_vector(): void
    {
        $totp = new AdminTotpService();
        $secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

        $this->assertTrue($totp->verifyCode($secret, '287082', 59));
        $this->assertSame(1, $totp->matchingCounter($secret, '287082', 59));
        $this->assertFalse($totp->verifyCode($secret, '287083', 59));
        $this->assertFalse($totp->verifyCode($secret, '28A082', 59));
    }
}
