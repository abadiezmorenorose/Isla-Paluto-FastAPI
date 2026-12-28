<?php
declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");

function respond(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function accountPolicyVersion(string $role): string
{
    return $role === "chef" ? "chef-2026-12-08" : "customer-2026-12-08";
}

function requireSignedInUser(PDO $conn): array
{
    if (!isset($_SESSION["user_id"])) {
        respond(401, ["success" => false, "message" => "Please sign in to continue."]);
    }

    $stmt = $conn->prepare(
        "SELECT id, name, email, role, status FROM users WHERE id = ?"
    );
    $stmt->execute([$_SESSION["user_id"]]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || $user["status"] !== "active") {
        $_SESSION = [];
        session_destroy();
        respond(401, ["success" => false, "message" => "Your account is not active. Please sign in again."]);
    }

    $_SESSION["name"] = $user["name"];
    $_SESSION["role"] = $user["role"];
    return $user;
}

function accountUploadImage(string $field): ?string
{
    if (!isset($_FILES[$field]) || $_FILES[$field]["error"] === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    $file = $_FILES[$field];
    if ($file["error"] !== UPLOAD_ERR_OK || $file["size"] > 5 * 1024 * 1024) {
        respond(422, ["success" => false, "message" => "Choose an image smaller than 5 MB."]);
    }

    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file["tmp_name"]);
    $extensions = ["image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp"];
    if (!isset($extensions[$mime]) || @getimagesize($file["tmp_name"]) === false) {
        respond(422, ["success" => false, "message" => "Use a JPG, PNG, or WebP image."]);
    }

    $directory = dirname(__DIR__) . DIRECTORY_SEPARATOR . "assets" . DIRECTORY_SEPARATOR . "uploads";
    if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
        respond(500, ["success" => false, "message" => "The profile image could not be saved."]);
    }

    $filename = bin2hex(random_bytes(16)) . "." . $extensions[$mime];
    if (!move_uploaded_file($file["tmp_name"], $directory . DIRECTORY_SEPARATOR . $filename)) {
        respond(500, ["success" => false, "message" => "The profile image could not be saved."]);
    }

    return "assets/uploads/" . $filename;
}

try {
    require_once __DIR__ . "/../config/database.php";

    $method = $_SERVER["REQUEST_METHOD"] ?? "GET";
    $action = $_GET["action"] ?? $_POST["action"] ?? "";

    if ($method === "GET" && $action === "session") {
        if (!isset($_SESSION["user_id"])) {
            respond(200, ["success" => true, "authenticated" => false]);
        }

        $user = requireSignedInUser($conn);
        respond(200, [
            "success" => true,
            "authenticated" => true,
            "id" => (int)$user["id"],
            "name" => $user["name"],
            "email" => $user["email"],
            "role" => $user["role"],
        ]);
    }

    if ($method === "GET" && $action === "profile") {
        $user = requireSignedInUser($conn);
        if ($user["role"] === "customer") {
            $stmt = $conn->prepare(
                "SELECT u.id, u.name, u.email, u.role, c.phone, c.area, c.address,
                        c.order_updates, c.chef_messages, c.profile_image
                 FROM users u LEFT JOIN customers c ON c.user_id = u.id
                 WHERE u.id = ?"
            );
        } elseif ($user["role"] === "chef") {
            $stmt = $conn->prepare(
                "SELECT u.id, u.name, u.email, u.role, c.phone, c.area, c.address,
                        c.kitchen_name, c.specialty, c.profile_image, c.daily_rate, c.accepting_orders
                 FROM users u LEFT JOIN chefs c ON c.user_id = u.id
                 WHERE u.id = ?"
            );
        } else {
            respond(200, ["success" => true, "profile" => $user]);
        }

        $stmt->execute([$user["id"]]);
        respond(200, ["success" => true, "profile" => $stmt->fetch(PDO::FETCH_ASSOC) ?: $user]);
    }

    if ($method !== "POST") {
        respond(405, ["success" => false, "message" => "This request method is not supported."]);
    }

    if ($action === "register") {
        $name = trim($_POST["name"] ?? "");
        $email = strtolower(trim($_POST["email"] ?? ""));
        $password = $_POST["password"] ?? "";
        $role = $_POST["role"] ?? "customer";

        if ($name === "" || strlen($name) > 100 || !filter_var($email, FILTER_VALIDATE_EMAIL)
            || strlen($email) > 150 || strlen($password) < 8
            || !in_array($role, ["customer", "chef"], true)) {
            respond(422, ["success" => false, "message" => "Enter a valid name, email, password, and account type."]);
        }
        if (($_POST["policy_accept"] ?? "") !== "1" || ($_POST["policy_role"] ?? "") !== $role) {
            respond(422, ["success" => false, "message" => "Please accept the policy for your selected account type to continue."]);
        }

        $conn->beginTransaction();
        $stmt = $conn->prepare(
            "INSERT INTO users
             (name, email, password, role, status, policy_accepted_at, policy_version)
             VALUES (?, ?, ?, ?, 'active', CURRENT_TIMESTAMP, ?)"
        );
        $stmt->execute([
            $name,
            $email,
            password_hash($password, PASSWORD_DEFAULT),
            $role,
            accountPolicyVersion($role),
        ]);
        $userId = (int)$conn->lastInsertId();

        if ($role === "chef") {
            $profile = $conn->prepare(
                "INSERT INTO chefs (user_id, kitchen_name, specialty) VALUES (?, ?, ?)"
            );
            $profile->execute([$userId, $name . "'s Kitchen", "Seafood & island favorites"]);
        } else {
            $profile = $conn->prepare("INSERT INTO customers (user_id) VALUES (?)");
            $profile->execute([$userId]);
        }

        $activity = $conn->prepare(
            "INSERT INTO user_activity (user_id, activity_type) VALUES (?, 'signup')"
        );
        $activity->execute([$userId]);
        $conn->commit();

        respond(201, ["success" => true, "message" => "Account created. Please sign in."]);
    }

    if ($action === "login") {
        $email = strtolower(trim($_POST["email"] ?? ""));
        $password = $_POST["password"] ?? "";
        $requestedRole = $_POST["role"] ?? "";

        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "") {
            respond(422, ["success" => false, "message" => "Enter your email and password."]);
        }

        $stmt = $conn->prepare(
            "SELECT id, name, email, password, role, status FROM users WHERE email = ? LIMIT 1"
        );
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($password, $user["password"])) {
            respond(401, ["success" => false, "message" => "Incorrect email or password."]);
        }
        if ($requestedRole !== "" && $requestedRole !== $user["role"]) {
            respond(403, ["success" => false, "message" => "This account does not match the selected sign-in type."]);
        }
        if ($user["status"] !== "active") {
            respond(403, ["success" => false, "message" => "This account is suspended."]);
        }
        $conn->beginTransaction();
        $update = $conn->prepare("UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?");
        $update->execute([$user["id"]]);
        $activity = $conn->prepare(
            "INSERT INTO user_activity (user_id, activity_type) VALUES (?, 'login')"
        );
        $activity->execute([$user["id"]]);
        $conn->commit();

        session_regenerate_id(true);
        $_SESSION["user_id"] = (int)$user["id"];
        $_SESSION["name"] = $user["name"];
        $_SESSION["role"] = $user["role"];

        respond(200, [
            "success" => true,
            "id" => (int)$user["id"],
            "name" => $user["name"],
            "email" => $user["email"],
            "role" => $user["role"],
        ]);
    }

    if ($action === "logout") {
        if (isset($_SESSION["user_id"])) {
            $activity = $conn->prepare(
                "INSERT INTO user_activity (user_id, activity_type) VALUES (?, 'logout')"
            );
            $activity->execute([$_SESSION["user_id"]]);
        }

        $_SESSION = [];
        if (ini_get("session.use_cookies")) {
            $cookie = session_get_cookie_params();
            setcookie(session_name(), "", time() - 42000, $cookie["path"], $cookie["domain"], $cookie["secure"], $cookie["httponly"]);
        }
        session_destroy();
        respond(200, ["success" => true]);
    }

    if ($action === "update_profile") {
        if ($method !== "POST") {
            respond(405, ["success" => false, "message" => "POST request required."]);
        }
        $user = requireSignedInUser($conn);
        if (!in_array($user["role"], ["customer", "chef"], true)) {
            respond(403, ["success" => false, "message" => "This account profile cannot be edited here."]);
        }

        $name = trim($_POST["name"] ?? "");
        $email = strtolower(trim($_POST["email"] ?? ""));
        if ($name === "" || strlen($name) > 100 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
            respond(422, ["success" => false, "message" => "Enter a valid name and email address."]);
        }

        $conn->beginTransaction();
        $updateUser = $conn->prepare("UPDATE users SET name = ?, email = ? WHERE id = ?");
        $updateUser->execute([$name, $email, $user["id"]]);
        $_SESSION["name"] = $name;

        if ($user["role"] === "customer") {
            $phone = trim($_POST["phone"] ?? "");
            $area = trim($_POST["area"] ?? "");
            $address = trim($_POST["address"] ?? "");
            if (strlen($phone) > 30 || strlen($area) > 100 || strlen($address) > 500) {
                respond(422, ["success" => false, "message" => "Check the phone, area, and address fields."]);
            }
            $profileImage = accountUploadImage("profile_image");
            if ($profileImage === null) {
                $current = $conn->prepare("SELECT profile_image FROM customers WHERE user_id = ?");
                $current->execute([$user["id"]]);
                $profileImage = $current->fetchColumn() ?: null;
            }
            $profile = $conn->prepare(
                "UPDATE customers SET phone = ?, area = ?, address = ?,
                    order_updates = ?, chef_messages = ?, profile_image = ? WHERE user_id = ?"
            );
            $profile->execute([
                $phone,
                $area,
                $address,
                !empty($_POST["order_updates"]) ? 1 : 0,
                !empty($_POST["chef_messages"]) ? 1 : 0,
                $profileImage,
                $user["id"],
            ]);
            if (!$profile->rowCount()) {
                $exists = $conn->prepare("SELECT user_id FROM customers WHERE user_id = ?");
                $exists->execute([$user["id"]]);
                if (!$exists->fetchColumn()) {
                    $create = $conn->prepare(
                        "INSERT INTO customers (user_id, phone, area, address, profile_image)
                         VALUES (?, ?, ?, ?, ?)"
                    );
                    $create->execute([$user["id"], $phone, $area, $address, $profileImage]);
                }
            }
        } else {
            $kitchenName = trim($_POST["kitchen_name"] ?? "");
            $specialty = trim($_POST["specialty"] ?? "");
            $phone = trim($_POST["phone"] ?? "");
            $area = trim($_POST["area"] ?? "");
            $address = trim($_POST["address"] ?? "");
            $acceptingOrders = !empty($_POST["accepting_orders"]) ? 1 : 0;
            $dailyRate = filter_var($_POST["daily_rate"] ?? "0", FILTER_VALIDATE_FLOAT);
            if ($kitchenName === "" || strlen($kitchenName) > 150 || strlen($specialty) > 100
                || strlen($phone) > 30 || strlen($area) > 100 || strlen($address) > 500
                || $dailyRate === false || $dailyRate < 0 || $dailyRate > 99999999.99) {
                respond(422, ["success" => false, "message" => "Check your kitchen profile fields and daily rate."]);
            }
            $profileImage = accountUploadImage("profile_image");
            if ($profileImage === null) {
                $current = $conn->prepare("SELECT profile_image FROM chefs WHERE user_id = ?");
                $current->execute([$user["id"]]);
                $profileImage = $current->fetchColumn() ?: null;
            }
            $profile = $conn->prepare(
                "INSERT INTO chefs
                    (user_id, phone, area, address, kitchen_name, specialty, profile_image, daily_rate, accepting_orders)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE phone = VALUES(phone), area = VALUES(area),
                    address = VALUES(address), kitchen_name = VALUES(kitchen_name),
                    specialty = VALUES(specialty), profile_image = VALUES(profile_image),
                    daily_rate = VALUES(daily_rate),
                    accepting_orders = VALUES(accepting_orders)"
            );
            $profile->execute([
                $user["id"], $phone, $area, $address, $kitchenName, $specialty, $profileImage, $dailyRate, $acceptingOrders,
            ]);
        }

        $activity = $conn->prepare(
            "INSERT INTO user_activity (user_id, activity_type) VALUES (?, 'profile_update')"
        );
        $activity->execute([$user["id"]]);
        $conn->commit();
        respond(200, ["success" => true, "profile_image" => $profileImage]);
    }

    respond(400, ["success" => false, "message" => "Unknown account action."]);
} catch (PDOException $error) {
    if (isset($conn) && $conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Account API database error: " . $error->getMessage());
    if ($error->getCode() === "23000") {
        respond(409, ["success" => false, "message" => "An account with this email already exists."]);
    }
    respond(500, ["success" => false, "message" => "The account service could not complete the request. Please try again."]);
} catch (Throwable $error) {
    if (isset($conn) && $conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Account API error: " . $error->getMessage());
    respond(500, ["success" => false, "message" => "The account service could not complete the request. Please try again."]);
}
