<?php
require_once "../auth/check_login.php";
requireRole("chef");

$stmt = $conn->prepare(
    "SELECT * FROM products WHERE chef_id = ?"
);

$stmt->execute([$_SESSION["user_id"]]);

$products = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>

<h2>My Food Products</h2>

<a href="add_product.php">Add New Food</a>

<table border="1" cellpadding="10">
<tr>
    <th>Food</th>
    <th>Category</th>
    <th>Price</th>
    <th>Status</th>
</tr>

<?php foreach ($products as $product): ?>
<tr>
    <td><?= htmlspecialchars($product["product_name"]) ?></td>
    <td><?= htmlspecialchars($product["category"]) ?></td>
    <td>₱<?= number_format($product["price"], 2) ?></td>
    <td><?= htmlspecialchars($product["status"]) ?></td>
</tr>
<?php endforeach; ?>

</table>