
<?php
require_once "../auth/check_login.php";
requireRole("customer");

$customer_id = $_SESSION["user_id"];

$stmt = $conn->prepare(
    "SELECT orders.*,
            users.name AS chef_name
     FROM orders
     JOIN users ON orders.chef_id = users.id
     WHERE orders.customer_id = ?
     ORDER BY orders.created_at DESC"
);

$stmt->execute([$customer_id]);

$orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

$itemStmt = $conn->prepare(
    "SELECT product_name, price, quantity
     FROM order_items
     WHERE order_id = ?"
);
?>

<!DOCTYPE html>
<html>
<head>
    <title>My Orders | Isla Paluto</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #fff8ed;
            padding: 25px;
        }

        .order {
            background: white;
            padding: 20px;
            margin-bottom: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 8px #ddd;
        }

        .status {
            font-weight: bold;
            color: #d97706;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th, td {
            padding: 10px;
            border-bottom: 1px solid #ddd;
            text-align: left;
        }

        button {
            background: #dc3545;
            color: white;
            padding: 8px 15px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
        }
    </style>
</head>

<body>

<h1>My Orders</h1>

<a href="../index.php">Back to Home</a>

<?php if (empty($orders)): ?>

    <p>You haven't placed any orders yet.</p>

<?php else: ?>

    <?php foreach ($orders as $order): ?>

        <div class="order">

            <h2>Order #<?= (int)$order["id"] ?></h2>

            <p>
                Maglutuay:
                <?= htmlspecialchars($order["chef_name"]) ?>
            </p>

            <p>
                Date:
                <?= htmlspecialchars($order["created_at"]) ?>
            </p>

            <p>
                Delivery Address:
                <?= htmlspecialchars($order["delivery_address"]) ?>
            </p>

            <p class="status">
                Status:
                <?= htmlspecialchars($order["order_status"]) ?>
            </p>

            <h3>Ordered Food</h3>

            <table>
                <tr>
                    <th>Food</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                </tr>

                <?php
                $itemStmt->execute([$order["id"]]);
                $orderItems = $itemStmt->fetchAll(PDO::FETCH_ASSOC);
                ?>

                <?php foreach ($orderItems as $item): ?>

                    <tr>
                        <td><?= htmlspecialchars($item["product_name"]) ?></td>

                        <td>
                            ₱<?= number_format($item["price"], 2) ?>
                        </td>

                        <td><?= (int)$item["quantity"] ?></td>

                        <td>
                            ₱<?= number_format(
                                $item["price"] * $item["quantity"], 2
                            ) ?>
                        </td>
                    </tr>

                <?php endforeach; ?>

            </table>

            <h3>
                Total: ₱<?= number_format($order["total_amount"], 2) ?>
            </h3>

            <?php if ($order["order_status"] === "Pending"): ?>

                <form action="cancel_order.php" method="POST"
                      onsubmit="return confirm('Cancel this order?');">

                    <input type="hidden" name="order_id"
                           value="<?= (int)$order["id"] ?>">

                    <button type="submit">
                        Cancel Order
                    </button>

                </form>

            <?php endif; ?>

        </div>

    <?php endforeach; ?>

<?php endif; ?>

</body>
</html>
