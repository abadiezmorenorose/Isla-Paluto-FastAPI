<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $email = strtolower(trim($_POST["email"] ?? ""));
    $password = $_POST["password"] ?? "";

    $stmt = $conn->prepare(
        "SELECT * FROM users WHERE email = ?"
    );

    $stmt->execute([$email]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user && password_verify($password, $user["password"])) {

        if ($user["status"] !== "active") {
            die("This account is suspended.");
        }
        try {
            $conn->beginTransaction();
            $login = $conn->prepare("UPDATE users SET last_login_at=CURRENT_TIMESTAMP WHERE id=?");
            $login->execute([$user["id"]]);
            $activity = $conn->prepare(
                "INSERT INTO user_activity (user_id,activity_type) VALUES (?,'login')"
            );
            $activity->execute([$user["id"]]);
            $conn->commit();
        } catch (PDOException $e) {
            if ($conn->inTransaction()) {
                $conn->rollBack();
            }
            error_log("Legacy login activity could not be recorded: " . $e->getMessage());
            http_response_code(500);
            exit("Could not save your login activity. Please try again.");
        }

        session_regenerate_id(true);

        $_SESSION["user_id"] = $user["id"];
        $_SESSION["name"] = $user["name"];
        $_SESSION["role"] = $user["role"];

        switch ($user["role"]) {
            case "admin":
                header("Location: ../admin/dashboard.php");
                break;

            case "chef":
                header("Location: ../maglutuay-dashboard.php");
                break;

            default:
                header("Location: ../customer/my_orders.php");
        }

        exit();

    } else {
        echo "Incorrect email or password.";
    }
}
?>