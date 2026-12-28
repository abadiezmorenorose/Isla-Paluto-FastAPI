<?php
require_once "../auth/check_login.php";
requireRole("admin");

$users = $conn->query(
    "SELECT id,name,email,role,status FROM users ORDER BY id DESC"
)->fetchAll(PDO::FETCH_ASSOC);
?>

<h2>Manage Users</h2>

<table border="1" cellpadding="10">
<tr>
    <th>Name</th>
    <th>Email</th>
    <th>Role</th>
    <th>Status</th>
</tr>

<?php foreach ($users as $user): ?>
<tr>
    <td><?= htmlspecialchars($user["name"]) ?></td>
    <td><?= htmlspecialchars($user["email"]) ?></td>
    <td><?= htmlspecialchars($user["role"]) ?></td>
    <td><?= htmlspecialchars($user["status"]) ?></td>
</tr>
<?php endforeach; ?>

</table>