<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: text/plain; charset=utf-8');

try {
    $conn->query('SELECT 1')->fetchColumn();

    echo "DATABASE CONNECTION: SUCCESS\n";
    echo "The application can connect to its configured database.\n";
} catch (Throwable $e) {
    http_response_code(500);
    echo "DATABASE CONNECTION: FAILED\n";
}
