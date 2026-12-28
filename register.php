<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $name = trim($_POST["name"] ?? "");
    $email = strtolower(trim($_POST["email"] ?? ""));
    $password = $_POST["password"] ?? "";
    $role = $_POST["role"] ?? "customer";

    if ($name === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || strlen($password) < 8
        || !in_array($role, ["customer", "chef"], true)) {
        die("Invalid registration information.");
    }
    if (($_POST["policy_accept"] ?? "") !== "1" || ($_POST["policy_role"] ?? "") !== $role) {
        http_response_code(422);
        die("Please accept the policy for your selected account type to continue.");
    }

    $status = "active";

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    try {
        $conn->beginTransaction();
        $sql = "INSERT INTO users
                (name,email,password,role,status,policy_accepted_at,policy_version)
                VALUES (?,?,?,?,?,CURRENT_TIMESTAMP,?)";

        $stmt = $conn->prepare($sql);

        $stmt->execute([
            $name,
            $email,
            $hashedPassword,
            $role,
            $status,
            $role === "chef" ? "chef-2026-12-08" : "customer-2026-12-08"
        ]);
        $userId = (int)$conn->lastInsertId();
        $activity = $conn->prepare(
            "INSERT INTO user_activity (user_id,activity_type) VALUES (?,'signup')"
        );
        $activity->execute([$userId]);
        if ($role === "chef") {
            $profile = $conn->prepare(
                "INSERT INTO chefs (user_id,kitchen_name,specialty) VALUES (?,?,?)"
            );
            $profile->execute([$userId, $name . "'s Kitchen", "Seafood & island favorites"]);
        } else {
            $profile = $conn->prepare("INSERT INTO customers (user_id) VALUES (?)");
            $profile->execute([$userId]);
        }
        $conn->commit();

        echo "Registration successful! You can now login.";

    } catch(PDOException $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        error_log("Legacy account registration failed: " . $e->getMessage());
        echo "Email already exists or registration failed.";
    }
}
?>