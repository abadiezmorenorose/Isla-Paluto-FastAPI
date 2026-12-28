<?php
// CONNECTION TO FASTAPI: PHP sends requests to the Python service here.
function callApi(string $method, string $path, ?array $body = null): void
{
    $base = getenv('API_URL') ?: 'http://127.0.0.1:8000';
    $key = getenv('API_KEY') ?: 'isla-dev-key';
    $context = stream_context_create(['http' => [
        'method' => $method,
        'header' => "Content-Type: application/json\r\nX-API-Key: $key\r\n",
        'content' => $body === null ? '' : json_encode($body),
        'ignore_errors' => true,
        'timeout' => 15,
    ]]);
    $result = @file_get_contents($base . $path, false, $context);
    header('Content-Type: application/json; charset=utf-8');
    if ($result === false || !preg_match('/\s(\d{3})/', $http_response_header[0] ?? '', $match)) {
        http_response_code(503);
        echo json_encode(['success' => false, 'message' => 'The Python API is not running.']);
        exit;
    }
    http_response_code((int)$match[1]);
    echo $result;
    exit;
}
