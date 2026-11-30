<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;
use ZipArchive;

class AdminBackupController extends Controller
{
    public function download(Request $request)
    {
        abort_unless($request->user()?->is_admin === true, 403, 'Administrator access is required.');
        abort_unless(class_exists(ZipArchive::class), 503, 'ZIP backup support is not available on this server.');

        $zipPath = tempnam(sys_get_temp_dir(), 'moms-touch-backup-');
        if ($zipPath === false) {
            throw new RuntimeException('A temporary backup file could not be created.');
        }

        $workDirectory = $zipPath.'-contents';
        if (! mkdir($workDirectory, 0700)) {
            unlink($zipPath);
            throw new RuntimeException('A temporary backup directory could not be created.');
        }

        $backupCreated = false;
        try {
            $manifest = $this->createArchive($zipPath, $workDirectory);
            $backupCreated = true;
        } finally {
            $cleanupFailed = is_dir($workDirectory) && ! File::deleteDirectory($workDirectory);
            if (! $backupCreated || $cleanupFailed) {
                if (is_file($zipPath) && ! unlink($zipPath)) {
                    $cleanupFailed = true;
                }
            }

            if ($cleanupFailed) {
                throw new RuntimeException('Temporary backup files could not be cleaned up.');
            }
        }

        Log::info('Administrator downloaded a full application backup.', [
            'admin_id' => $request->user()->id,
            'table_count' => count($manifest['tables']),
            'row_count' => array_sum(array_column($manifest['tables'], 'rows')),
            'stored_file_count' => count($manifest['stored_files']),
        ]);

        return response()->download(
            $zipPath,
            'moms-touch-backup-'.now()->format('Ymd-His').'.zip',
            [
                'Content-Type' => 'application/zip',
                'Cache-Control' => 'private, no-store, no-cache, must-revalidate, max-age=0',
                'Pragma' => 'no-cache',
                'X-Content-Type-Options' => 'nosniff',
            ]
        )->deleteFileAfterSend(true);
    }

    private function createArchive(string $zipPath, string $workDirectory): array
    {
        $archive = new ZipArchive();
        if ($archive->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException('The ZIP backup archive could not be opened.');
        }

        try {
            [$tables, $tableFiles] = $this->exportDatabaseTables($workDirectory);
            foreach ($tableFiles as $tableFile) {
                if (! $archive->addFile($tableFile['path'], $tableFile['archive_path'])) {
                    throw new RuntimeException('A database table could not be added to the backup archive.');
                }
            }

            $storedFiles = $this->addStoredFiles($archive);
            $manifest = [
                'format' => 'moms-touch-full-backup',
                'format_version' => 1,
                'created_at' => now()->toIso8601String(),
                'database_connection' => DB::connection()->getName(),
                'database_driver' => DB::connection()->getDriverName(),
                'tables' => $tables,
                'stored_files' => $storedFiles,
                'contents_note' => 'Includes all tables on the active database connection and files from the local and public storage disks. Does not include application code, environment secrets, or files on remote disks.',
            ];
            $manifestJson = json_encode(
                $manifest,
                JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR
            );
            if (! $archive->addFromString('manifest.json', $manifestJson)) {
                throw new RuntimeException('The backup manifest could not be added to the archive.');
            }
        } catch (Throwable $exception) {
            $archive->close();
            throw $exception;
        }

        if (! $archive->close()) {
            throw new RuntimeException('The ZIP backup archive could not be finalized.');
        }

        return $manifest;
    }

    private function exportDatabaseTables(string $workDirectory): array
    {
        $connection = DB::connection();
        $tablesDirectory = $workDirectory.DIRECTORY_SEPARATOR.'database-tables';
        if (! mkdir($tablesDirectory, 0700) && ! is_dir($tablesDirectory)) {
            throw new RuntimeException('A temporary directory for database exports could not be created.');
        }

        return $connection->transaction(function () use ($connection, $tablesDirectory): array {
            $tableNames = $connection->getSchemaBuilder()->getTableListing(null, false);
            sort($tableNames, SORT_STRING);

            $tables = [];
            $tableFiles = [];
            foreach ($tableNames as $tableName) {
                $fileName = 'table-'.rawurlencode($tableName).'.json';
                $filePath = $tablesDirectory.DIRECTORY_SEPARATOR.$fileName;
                $stream = fopen($filePath, 'wb');
                if ($stream === false) {
                    throw new RuntimeException('A temporary database export file could not be created.');
                }

                $rowCount = 0;
                try {
                    $this->writeAll($stream, '[');
                    foreach ($connection->table($tableName)->cursor() as $row) {
                        if ($rowCount > 0) {
                            $this->writeAll($stream, ',');
                        }

                        $rowJson = json_encode(
                            $row,
                            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR
                        );
                        $this->writeAll($stream, $rowJson);
                        $rowCount++;
                    }
                    $this->writeAll($stream, ']');
                } finally {
                    fclose($stream);
                }

                $archivePath = 'database/tables/'.$fileName;
                $tables[] = ['name' => $tableName, 'file' => $archivePath, 'rows' => $rowCount];
                $tableFiles[] = ['path' => $filePath, 'archive_path' => $archivePath];
            }

            return [$tables, $tableFiles];
        });
    }

    private function addStoredFiles(ZipArchive $archive): array
    {
        $storedFiles = [];
        foreach (['local', 'public'] as $diskName) {
            $disk = Storage::disk($diskName);
            if (! is_dir($disk->path(''))) {
                continue;
            }
            $rootPath = realpath($disk->path(''));
            if ($rootPath === false) {
                throw new RuntimeException('A configured storage directory could not be located.');
            }
            $rootPrefix = rtrim($rootPath, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR;

            foreach ($disk->allFiles() as $path) {
                $relativePath = str_replace('\\', '/', $path);
                $segments = explode('/', $relativePath);
                if (in_array('', $segments, true) || in_array('.', $segments, true) || in_array('..', $segments, true)) {
                    throw new RuntimeException('A stored file has an invalid path and could not be backed up.');
                }

                $sourcePath = realpath($disk->path($path));
                if ($sourcePath === false
                    || ! is_file($sourcePath)
                    || ! str_starts_with($sourcePath, $rootPrefix)) {
                    throw new RuntimeException('A stored file could not be safely located for backup.');
                }

                $archivePath = 'storage/'.$diskName.'/'.$relativePath;
                if (! $archive->addFile($sourcePath, $archivePath)) {
                    throw new RuntimeException('A stored file could not be added to the backup archive.');
                }

                $storedFiles[] = ['disk' => $diskName, 'path' => $relativePath, 'file' => $archivePath];
            }
        }

        return $storedFiles;
    }

    private function writeAll($stream, string $contents): void
    {
        while ($contents !== '') {
            $written = fwrite($stream, $contents);
            if ($written === false || $written === 0) {
                throw new RuntimeException('A database export could not be written completely.');
            }

            $contents = substr($contents, $written);
        }
    }
}
