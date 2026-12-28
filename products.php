<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/api_client.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    exit(json_encode(['success' => false, 'message' => 'GET request required.']));
}
$action = $_GET['action'] ?? '';
if ($action === 'chefs') callApi('GET', '/chefs');
if ($action === 'chef_menu') callApi('GET', '/chef-menu?' . http_build_query(['chef_id' => $_GET['chef_id'] ?? '']));
if ($action === 'product_reviews') callApi('GET', '/product-reviews?' . http_build_query(['product_id' => $_GET['product_id'] ?? '']));
callApi('GET', '/products');
