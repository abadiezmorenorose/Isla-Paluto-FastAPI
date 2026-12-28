<?php
require_once __DIR__ . '/../auth/check_login.php';
requireRole('customer');
require_once __DIR__ . '/../config/api_client.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit(json_encode(['success' => false, 'message' => 'POST request required.']));
}
$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) $input = $_POST;
$input['customer_id'] = $_SESSION['user_id']; // taken from the session, never from the browser
callApi('POST', '/orders', $input);
