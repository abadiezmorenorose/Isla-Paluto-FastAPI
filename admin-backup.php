<?php
declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, private");
header("X-Content-Type-Options: nosniff");

require_once __DIR__ . "/../config/database.php";

function adminBackupRespond(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function adminBackupUser(PDO $conn): array
{
    if (!isset($_SESSION["user_id"])) {
        adminBackupRespond(401, ["success" => false, "message" => "Please sign in to continue."]);
    }

    $stmt = $conn->prepare("SELECT id, role, status FROM users WHERE id = ?");
    $stmt->execute([$_SESSION["user_id"]]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user || $user["status"] !== "active") {
        $_SESSION = [];
        session_destroy();
        adminBackupRespond(401, ["success" => false, "message" => "Your account is not active. Please sign in again."]);
    }
    if ($user["role"] !== "admin") {
        adminBackupRespond(403, ["success" => false, "message" => "Your account cannot access this action."]);
    }
    return $user;
}

function adminBackupTables(PDO $conn): array
{
    $stmt = $conn->query(
        "SELECT TABLE_NAME FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'
         ORDER BY TABLE_NAME"
    );
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}

function adminBackupColumns(PDO $conn, string $table): array
{
    $quotedTable = "`" . str_replace("`", "``", $table) . "`";
    $stmt = $conn->query("SHOW COLUMNS FROM $quotedTable");
    return $stmt->fetchAll(PDO::FETCH_COLUMN, 0);
}

function adminBackupQuoteIdentifier(string $identifier): string
{
    return "`" . str_replace("`", "``", $identifier) . "`";
}

function adminBackupIsAllowedMediaPath(string $path): bool
{
    if (!preg_match('#^(?:assets/uploads/[^/]+|uploads/(?:chefs|products)/[^/]+)$#D', $path)) {
        return false;
    }

    $filename = basename($path);
    return $filename !== "." && $filename !== ".." &&
        preg_match('/\.(?:jpe?g|png|webp)$/i', $filename) === 1;
}

function adminBackupIsValidImage(string $path, string $contents): bool
{
    $extensions = [
        "jpg" => "image/jpeg",
        "jpeg" => "image/jpeg",
        "png" => "image/png",
        "webp" => "image/webp",
    ];
    $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    if (!isset($extensions[$extension])) {
        return false;
    }

    $mime = (new finfo(FILEINFO_MIME_TYPE))->buffer($contents);
    return $mime === $extensions[$extension] &&
        @getimagesizefromstring($contents) !== false;
}

function adminBackupUploadedFiles(): array
{
    $root = dirname(__DIR__);
    $directories = ["assets/uploads", "uploads/chefs", "uploads/products"];
    $files = [];

    foreach ($directories as $relativeDirectory) {
        $directory = $root . DIRECTORY_SEPARATOR .
            str_replace("/", DIRECTORY_SEPARATOR, $relativeDirectory);
        if (!is_dir($directory)) {
            continue;
        }
        if (is_link($directory)) {
            throw new RuntimeException("An uploaded media directory is a symbolic link.");
        }

        foreach (new DirectoryIterator($directory) as $entry) {
            if ($entry->isDot()) {
                continue;
            }
            if ($entry->isLink()) {
                throw new RuntimeException("An uploaded media file is a symbolic link.");
            }
            if (!$entry->isFile()) {
                continue;
            }

            $relativePath = $relativeDirectory . "/" . $entry->getFilename();
            if (!adminBackupIsAllowedMediaPath($relativePath)) {
                throw new RuntimeException("An uploaded media file has an unsupported path or type.");
            }
            $contents = file_get_contents($entry->getPathname());
            if ($contents === false || !adminBackupIsValidImage($relativePath, $contents)) {
                throw new RuntimeException("An uploaded media file could not be read or is not a supported image.");
            }
            $files[$relativePath] = base64_encode($contents);
        }
    }

    ksort($files);
    return $files;
}

try {
    adminBackupUser($conn);

    $method = $_SERVER["REQUEST_METHOD"] ?? "GET";
    $action = $_GET["action"] ?? $_POST["action"] ?? "";
    $database = (string)$conn->query("SELECT DATABASE()")->fetchColumn();

    if ($method === "GET" && $action === "token") {
        $_SESSION["admin_backup_csrf"] = bin2hex(random_bytes(32));
        adminBackupRespond(200, [
            "success" => true,
            "csrf_token" => $_SESSION["admin_backup_csrf"],
        ]);
    }

    if ($method === "GET" && $action === "download") {
        $backupTables = [];
        foreach (adminBackupTables($conn) as $table) {
            $columns = adminBackupColumns($conn, $table);
            $quotedTable = adminBackupQuoteIdentifier($table);
            $stmt = $conn->query("SELECT * FROM $quotedTable");
            $backupTables[$table] = [
                "columns" => $columns,
                "rows" => $stmt->fetchAll(PDO::FETCH_ASSOC),
            ];
        }

        $backup = json_encode([
            "format" => "isla-paluto-database",
            "version" => 2,
            "database" => $database,
            "created_at" => date(DATE_ATOM),
            "tables" => $backupTables,
            "files" => adminBackupUploadedFiles(),
        ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        if ($backup === false) {
            throw new RuntimeException("The database backup could not be encoded.");
        }
        if (strlen($backup) > 30 * 1024 * 1024) {
            adminBackupRespond(413, [
                "success" => false,
                "message" => "The backup is larger than 30 MB and cannot be safely downloaded and restored.",
            ]);
        }

        header("Content-Type: application/json; charset=utf-8");
        header("Content-Disposition: attachment; filename=\"isla-paluto-backup-" . date("Ymd-His") . ".json\"");
        header("Content-Length: " . strlen($backup));
        echo $backup;
        exit;
    }

    if ($method !== "POST" || $action !== "restore") {
        adminBackupRespond(405, ["success" => false, "message" => "This request is not supported."]);
    }

    $sessionToken = $_SESSION["admin_backup_csrf"] ?? "";
    $submittedToken = $_POST["csrf_token"] ?? "";
    if (!is_string($sessionToken) || $sessionToken === "" ||
        !is_string($submittedToken) || !hash_equals($sessionToken, $submittedToken)) {
        adminBackupRespond(403, ["success" => false, "message" => "Your session expired. Refresh the page and try again."]);
    }

    if (!isset($_FILES["backup_file"]) ||
        $_FILES["backup_file"]["error"] !== UPLOAD_ERR_OK ||
        $_FILES["backup_file"]["size"] > 30 * 1024 * 1024) {
        adminBackupRespond(422, ["success" => false, "message" => "Choose a valid backup file smaller than 30 MB."]);
    }

    $contents = file_get_contents($_FILES["backup_file"]["tmp_name"]);
    if ($contents === false) {
        adminBackupRespond(422, ["success" => false, "message" => "The selected backup could not be read."]);
    }
    $backup = json_decode($contents, true);
    if (!is_array($backup) || json_last_error() !== JSON_ERROR_NONE ||
        ($backup["format"] ?? null) !== "isla-paluto-database" ||
        !in_array($backup["version"] ?? null, [1, 2], true) ||
        ($backup["database"] ?? null) !== $database ||
        !isset($backup["tables"]) || !is_array($backup["tables"])) {
        adminBackupRespond(422, ["success" => false, "message" => "This is not a valid backup for the current database."]);
    }

    $restoreFiles = [];
    if (($backup["version"] ?? null) === 2) {
        if (!isset($backup["files"]) || !is_array($backup["files"])) {
            adminBackupRespond(422, ["success" => false, "message" => "The backup media section is invalid."]);
        }
        foreach ($backup["files"] as $path => $encodedContents) {
            if (!is_string($path) || !adminBackupIsAllowedMediaPath($path) ||
                !is_string($encodedContents)) {
                adminBackupRespond(422, ["success" => false, "message" => "The backup contains an invalid media file."]);
            }
            $contents = base64_decode($encodedContents, true);
            if ($contents === false || !adminBackupIsValidImage($path, $contents)) {
                adminBackupRespond(422, ["success" => false, "message" => "The backup contains an invalid media file."]);
            }
            $restoreFiles[$path] = $contents;
        }
    }

    $currentTables = adminBackupTables($conn);
    $backupTableNames = array_keys($backup["tables"]);
    sort($backupTableNames);
    $sortedCurrentTables = $currentTables;
    sort($sortedCurrentTables);
    if ($backupTableNames !== $sortedCurrentTables) {
        adminBackupRespond(422, ["success" => false, "message" => "The backup database structure does not match the current database."]);
    }

    foreach ($currentTables as $table) {
        $tableBackup = $backup["tables"][$table] ?? null;
        $currentColumns = adminBackupColumns($conn, $table);
        if (!is_array($tableBackup) ||
            ($tableBackup["columns"] ?? null) !== $currentColumns ||
            !isset($tableBackup["rows"]) || !is_array($tableBackup["rows"])) {
            adminBackupRespond(422, ["success" => false, "message" => "The backup database structure does not match the current database."]);
        }
        foreach ($tableBackup["rows"] as $row) {
            if (!is_array($row) || array_keys($row) !== $currentColumns) {
                adminBackupRespond(422, ["success" => false, "message" => "The backup contains invalid database records."]);
            }
        }
    }

    $mediaRoot = dirname(__DIR__);
    $fileStates = [];
    foreach ($restoreFiles as $relativePath => $contents) {
        $target = $mediaRoot . DIRECTORY_SEPARATOR .
            str_replace("/", DIRECTORY_SEPARATOR, $relativePath);
        $directory = dirname($target);
        if (is_link($directory) || is_link($target)) {
            adminBackupRespond(500, ["success" => false, "message" => "An uploaded media path cannot be safely restored."]);
        }
        if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
            adminBackupRespond(500, ["success" => false, "message" => "An uploaded media directory could not be created."]);
        }
        if (file_exists($target) && !is_file($target)) {
            adminBackupRespond(500, ["success" => false, "message" => "An uploaded media path cannot be safely restored."]);
        }
        $previousContents = file_exists($target) ? file_get_contents($target) : null;
        if ($previousContents === false) {
            adminBackupRespond(500, ["success" => false, "message" => "An existing uploaded media file could not be read."]);
        }
        $fileStates[$relativePath] = [
            "contents" => $contents,
            "previous" => $previousContents,
        ];
    }

    $appliedMediaPaths = [];
    $conn->exec("SET FOREIGN_KEY_CHECKS = 0");
    try {
        $conn->beginTransaction();
        foreach ($currentTables as $table) {
            $conn->exec("DELETE FROM " . adminBackupQuoteIdentifier($table));
        }
        foreach ($currentTables as $table) {
            $columns = $backup["tables"][$table]["columns"];
            if (!$columns || !$backup["tables"][$table]["rows"]) {
                continue;
            }
            $quotedColumns = array_map("adminBackupQuoteIdentifier", $columns);
            $placeholders = implode(", ", array_fill(0, count($columns), "?"));
            $insert = $conn->prepare(
                "INSERT INTO " . adminBackupQuoteIdentifier($table) .
                " (" . implode(", ", $quotedColumns) . ") VALUES ($placeholders)"
            );
            foreach ($backup["tables"][$table]["rows"] as $row) {
                $insert->execute(array_values($row));
            }
        }
        foreach ($fileStates as $relativePath => $fileState) {
            $target = $mediaRoot . DIRECTORY_SEPARATOR .
                str_replace("/", DIRECTORY_SEPARATOR, $relativePath);
            $appliedMediaPaths[] = $relativePath;
            $writtenBytes = file_put_contents($target, $fileState["contents"], LOCK_EX);
            if ($writtenBytes !== strlen($fileState["contents"])) {
                throw new RuntimeException("An uploaded media file could not be restored.");
            }
        }
        $conn->exec("SET FOREIGN_KEY_CHECKS = 1");
        $conn->commit();
    } catch (Throwable $error) {
        if ($conn->inTransaction()) {
            try {
                $conn->rollBack();
            } catch (Throwable $rollbackError) {
                error_log("Admin database restore rollback failed: " . $rollbackError->getMessage());
            }
        }
        foreach (array_reverse($appliedMediaPaths) as $relativePath) {
            $target = $mediaRoot . DIRECTORY_SEPARATOR .
                str_replace("/", DIRECTORY_SEPARATOR, $relativePath);
            $previousContents = $fileStates[$relativePath]["previous"];
            if ($previousContents === null) {
                if (file_exists($target) && !unlink($target)) {
                    error_log("Admin media restore rollback could not remove " . $relativePath);
                }
            } else {
                $writtenBytes = file_put_contents($target, $previousContents, LOCK_EX);
                if ($writtenBytes !== strlen($previousContents)) {
                    error_log("Admin media restore rollback could not restore " . $relativePath);
                }
            }
        }
        try {
            $conn->exec("SET FOREIGN_KEY_CHECKS = 1");
        } catch (Throwable $foreignKeyError) {
            error_log("Admin database restore could not re-enable foreign key checks: " . $foreignKeyError->getMessage());
        }
        throw $error;
    }

    unset($_SESSION["admin_backup_csrf"]);
    adminBackupRespond(200, [
        "success" => true,
        "message" => ($backup["version"] === 1)
            ? "Database restore completed. This older backup does not include uploaded media."
            : "Database and " . count($restoreFiles) . " uploaded media file(s) restored successfully.",
    ]);
} catch (Throwable $error) {
    error_log("Admin database backup/restore failed: " . $error->getMessage());
    adminBackupRespond(500, [
        "success" => false,
        "message" => "The database operation failed. Check the server error log before trying again.",
    ]);
}
