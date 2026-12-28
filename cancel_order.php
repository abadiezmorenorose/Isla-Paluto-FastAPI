
<?php
require_once "../auth/check_login.php";
requireRole("customer");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    exit("Invalid request.");
}

$order_id = (int)($_POST["order_id"] ?? 0);
$customer_id = $_SESSION["user_id"];

if ($order_id <= 0) {
    exit("Invalid order ID.");
}

$stmt = $conn->prepare(
    "UPDATE orders
     SET order_status = 'Cancelled'
     WHERE id = ?
     AND customer_id = ?
     AND order_status = 'Pending'"
);

$stmt->execute([
    $order_id,
    $customer_id
]);

if ($stmt->rowCount() > 0) {

    header("Location: my_orders.php?message=cancelled");
    exit();

} else {

    header("Location: my_orders.php?message=not_cancelled");
    exit();

}
?>
