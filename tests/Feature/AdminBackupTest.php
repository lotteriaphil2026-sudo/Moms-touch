<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use ZipArchive;

class AdminBackupTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_administrators_can_download_a_full_backup(): void
    {
        $member = User::factory()->create();

        $this->getJson('/portal/admin/backup')->assertUnauthorized();
        $this->actingAs($member)->getJson('/portal/admin/backup')->assertForbidden();
    }

    public function test_administrator_backup_contains_database_tables_and_stored_files(): void
    {
        if (! class_exists(ZipArchive::class)) {
            $this->markTestSkipped('The PHP zip extension is required.');
        }

        Storage::fake('local');
        Storage::fake('public');
        Storage::disk('local')->put('deposit-receipts/backup-receipt.txt', 'receipt-data');
        Storage::disk('public')->put('member-files/member-photo.txt', 'member-file-data');

        $member = User::factory()->create();
        $admin = User::factory()->create(['is_admin' => true]);
        $response = $this->actingAs($admin)->get('/portal/admin/backup');

        $response->assertOk()->assertDownload();
        $zipPath = $response->baseResponse->getFile()->getPathname();
        $archive = new ZipArchive();

        try {
            $this->assertSame(true, $archive->open($zipPath));
            $users = $archive->getFromName('database/tables/table-users.json');
            $this->assertIsString($users);
            $this->assertStringContainsString($member->email, $users);
            $this->assertStringContainsString('wallets', $archive->getFromName('manifest.json'));
            $this->assertSame('receipt-data', $archive->getFromName('storage/local/deposit-receipts/backup-receipt.txt'));
            $this->assertSame('member-file-data', $archive->getFromName('storage/public/member-files/member-photo.txt'));
        } finally {
            $archive->close();
            if (is_file($zipPath)) {
                unlink($zipPath);
            }
        }
    }
}
