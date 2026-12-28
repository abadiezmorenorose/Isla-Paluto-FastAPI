<?php
require_once "../auth/check_login.php";
requireRole("admin");

$totalUsers = $conn->query(
    "SELECT COUNT(*) FROM users"
)->fetchColumn();

$totalChefs = $conn->query(
    "SELECT COUNT(*) FROM users WHERE role='chef'"
)->fetchColumn();

$totalProducts = $conn->query(
    "SELECT COUNT(*) FROM products"
)->fetchColumn();

$totalOrders = $conn->query(
    "SELECT COUNT(*) FROM orders"
)->fetchColumn();

$totalSales = $conn->query(
    "SELECT COALESCE(SUM(total_amount),0)
     FROM orders WHERE order_status='Completed'"
)->fetchColumn();
?>

<h1>Isla Paluto Admin Dashboard</h1>

<p>Total Users: <?= $totalUsers ?></p>
<p>Total Maglutuay: <?= $totalChefs ?></p>
<p>Total Products: <?= $totalProducts ?></p>
<p>Total Orders: <?= $totalOrders ?></p>
<p>Total Completed Sales: ₱<?= number_format($totalSales,2) ?></p>

<a href="manage_users.php">Manage Users</a>
<br>
<a href="../admin-dashboard.php">Open full admin dashboard (reports and backup/restore)</a>
<br>
<a href="../auth/logout.php">Logout</a>