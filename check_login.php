<?php
require_once __DIR__ . "/../config/database.php";

if (!isset($_SESSION["user_id"])) {
    $authenticatedJsonRequest = strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false;
    if ($authenticatedJsonRequest) {
        header("Content-Type: application/json");
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Please sign in to continue."]);
    } else {
        header("Location: ../index.php");
    }
    exit();
}

$sessionUserStmt = $conn->prepare("SELECT id,name,role,status FROM users WHERE id=?");
$sessionUserStmt->execute([$_SESSION["user_id"]]);
$sessionUser = $sessionUserStmt->fetch(PDO::FETCH_ASSOC);
if (!$sessionUser || $sessionUser["status"] !== "active") {
    unset($_SESSION["user_id"], $_SESSION["name"], $_SESSION["role"]);
    $authenticatedJsonRequest = strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false;
    if ($authenticatedJsonRequest) {
        header("Content-Type: application/json");
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Your account is not active. Please contact Isla Paluto support."]);
    } else {
        header("Location: ../index.php");
    }
    exit();
}

$_SESSION["name"] = $sessionUser["name"];
$_SESSION["role"] = $sessionUser["role"];

function requireRole($role) {
    if (!isset($_SESSION["role"]) ||
        $_SESSION["role"] !== $role) {
        http_response_code(403);
        if (strpos($_SERVER["HTTP_ACCEPT"] ?? "", "application/json") !== false) {
            header("Content-Type: application/json");
            echo json_encode(["success" => false, "message" => "Your account cannot access this action."]);
        } else {
            echo "Access denied.";
        }
        exit();
    }
}
?>