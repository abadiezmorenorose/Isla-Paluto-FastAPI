<?php
require_once "../auth/check_login.php";
requireRole("chef");

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $name = trim($_POST["product_name"] ?? "");
    $description = trim($_POST["description"] ?? "");
    $category = trim($_POST["category"] ?? "");
    $price = (float)($_POST["price"] ?? 0);

    if ($name === "" || $price <= 0) {
        exit("Enter a valid product name and price.");
    }

    $stmt = $conn->prepare(
        "INSERT INTO products
        (chef_id,product_name,description,category,price)
        VALUES (?,?,?,?,?)"
    );

    $stmt->execute([
        $_SESSION["user_id"],
        $name,
        $description,
        $category,
        $price
    ]);

    echo "Food product successfully added!";
}
?>

<form method="POST">
    <h2>Add Food Product</h2>

    <input type="text" name="product_name"
           placeholder="Food Name" required>

    <textarea name="description"
              placeholder="Food Description"></textarea>

    <input type="text" name="category"
           placeholder="Food Category">

    <input type="number" name="price"
           placeholder="Price" min="0.01"
           step="0.01" required>

    <button type="submit">Add Product</button>
</form>