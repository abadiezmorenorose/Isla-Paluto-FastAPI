<?php
declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Pragma: no-cache");
require_once __DIR__ . "/../config/database.php";

function maglutuayRespond(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function maglutuayUser(PDO $conn): array
{
    if (!isset($_SESSION["user_id"])) {
        maglutuayRespond(401, ["success" => false, "message" => "Please sign in to continue."]);
    }

    $stmt = $conn->prepare("SELECT id, role, status FROM users WHERE id = ?");
    $stmt->execute([$_SESSION["user_id"]]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user || $user["status"] !== "active") {
        maglutuayRespond(401, ["success" => false, "message" => "Your account is not active. Please sign in again."]);
    }
    return $user;
}

try {
    $method = $_SERVER["REQUEST_METHOD"] ?? "GET";
    $action = $_GET["action"] ?? $_POST["action"] ?? "";
    if ($method === "GET") {
        if ($action === "availability") {
            $chefId = filter_var($_GET["chef_id"] ?? null, FILTER_VALIDATE_INT, ["options" => ["min_range" => 1]]);
            $bookingDateInput = $_GET["booking_date"] ?? "";
            $bookingDate = is_string($bookingDateInput) ? trim($bookingDateInput) : "";
            $parsedDate = DateTimeImmutable::createFromFormat("!Y-m-d", $bookingDate);
            if ($chefId === false || !$parsedDate || $parsedDate->format("Y-m-d") !== $bookingDate) {
                maglutuayRespond(422, ["success" => false, "message" => "Choose a valid Maglutuay and date."]);
            }

            $chefStmt = $conn->prepare("SELECT id FROM users WHERE id = ? AND role = 'chef' AND status = 'active'");
            $chefStmt->execute([(int)$chefId]);
            if (!$chefStmt->fetchColumn()) {
                maglutuayRespond(404, ["success" => false, "message" => "That Maglutuay is not available."]);
            }

            $today = $conn->query("SELECT CURRENT_DATE")->fetchColumn();
            if ($bookingDate < $today) {
                maglutuayRespond(422, ["success" => false, "message" => "Choose today or a future date."]);
            }

            $bookingStmt = $conn->prepare(
                "SELECT 1 FROM maglutuay_bookings
                 WHERE chef_id = ? AND booking_date = ? AND status IN ('Pending', 'Confirmed')
                 LIMIT 1"
            );
            $bookingStmt->execute([(int)$chefId, $bookingDate]);
            maglutuayRespond(200, ["success" => true, "available" => !$bookingStmt->fetchColumn()]);
        }

        if ($action === "bookings") {
            $user = maglutuayUser($conn);
            if (!in_array($user["role"], ["customer", "chef"], true)) {
                maglutuayRespond(403, ["success" => false, "message" => "This account cannot view celebration bookings."]);
            }
            $ownerColumn = $user["role"] === "chef" ? "b.chef_id" : "b.customer_id";
            $customerVisibility = $user["role"] === "customer" ? " AND b.customer_hidden_at IS NULL" : "";
            $stmt = $conn->prepare(
                "SELECT b.id, b.customer_id, b.chef_id, b.booking_date, b.daily_rate,
                        b.celebration_details, b.status, b.created_at,
                        customer.name AS customer_name, customer.email AS customer_email,
                        chef.name AS chef_name, c.kitchen_name
                 FROM maglutuay_bookings b
                 JOIN users customer ON customer.id = b.customer_id
                 JOIN users chef ON chef.id = b.chef_id
                 LEFT JOIN chefs c ON c.user_id = b.chef_id
                 WHERE $ownerColumn = ?$customerVisibility
                 ORDER BY b.booking_date, b.created_at, b.id"
            );
            $stmt->execute([(int)$user["id"]]);
            $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($bookings as &$booking) {
                $booking["id"] = (int)$booking["id"];
                $booking["customer_id"] = (int)$booking["customer_id"];
                $booking["chef_id"] = (int)$booking["chef_id"];
                $booking["daily_rate"] = (float)$booking["daily_rate"];
            }
            unset($booking);
            maglutuayRespond(200, ["success" => true, "items" => $bookings]);
        }

        $stmt = $conn->query(
            "SELECT u.id, u.name, c.kitchen_name, c.specialty, c.area,
                    c.profile_image, c.daily_rate
             FROM users u
             JOIN chefs c ON c.user_id = u.id
             WHERE u.role = 'chef' AND u.status = 'active'
             ORDER BY c.kitchen_name, u.name"
        );
        $maglutuays = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $bookedDates = [];
        $dateStmt = $conn->query(
            "SELECT chef_id, DATE_FORMAT(booking_date, '%Y-%m-%d') AS booking_date
             FROM maglutuay_bookings
             WHERE booking_date >= CURRENT_DATE AND status IN ('Pending', 'Confirmed')
             ORDER BY booking_date"
        );
        foreach ($dateStmt->fetchAll(PDO::FETCH_ASSOC) as $booking) {
            $bookedDates[(int)$booking["chef_id"]][] = $booking["booking_date"];
        }
        foreach ($maglutuays as &$maglutuay) {
            $id = (int)$maglutuay["id"];
            $maglutuay["id"] = $id;
            $maglutuay["daily_rate"] = (float)$maglutuay["daily_rate"];
            $maglutuay["booked_dates"] = $bookedDates[$id] ?? [];
        }
        unset($maglutuay);
        maglutuayRespond(200, ["success" => true, "items" => $maglutuays]);
    }

    if ($method !== "POST") {
        maglutuayRespond(405, ["success" => false, "message" => "This request method is not supported."]);
    }

    $user = maglutuayUser($conn);
    if ($action === "hide_cancelled_booking") {
        if ($user["role"] !== "customer") {
            maglutuayRespond(403, ["success" => false, "message" => "Only customers can remove cancelled bookings from their history."]);
        }
        $bookingId = filter_var($_POST["booking_id"] ?? null, FILTER_VALIDATE_INT, ["options" => ["min_range" => 1]]);
        if ($bookingId === false) {
            maglutuayRespond(422, ["success" => false, "message" => "Choose a valid cancelled booking."]);
        }
        $hide = $conn->prepare(
            "UPDATE maglutuay_bookings SET customer_hidden_at = CURRENT_TIMESTAMP
             WHERE id = ? AND customer_id = ? AND status = 'Cancelled' AND customer_hidden_at IS NULL"
        );
        $hide->execute([(int)$bookingId, (int)$user["id"]]);
        if (!$hide->rowCount()) {
            maglutuayRespond(409, ["success" => false, "message" => "Only your cancelled bookings can be removed from your history."]);
        }
        maglutuayRespond(200, ["success" => true]);
    }

    if ($action === "update_booking") {
        if ($user["role"] !== "chef") {
            maglutuayRespond(403, ["success" => false, "message" => "Only Maglutuay accounts can manage celebration bookings."]);
        }
        $bookingId = filter_var($_POST["booking_id"] ?? null, FILTER_VALIDATE_INT, ["options" => ["min_range" => 1]]);
        $nextStatus = $_POST["status"] ?? "";
        if ($bookingId === false || !in_array($nextStatus, ["Confirmed", "Cancelled"], true)) {
            maglutuayRespond(422, ["success" => false, "message" => "Choose a valid booking and status."]);
        }

        $conn->beginTransaction();
        $lockChef = $conn->prepare("SELECT id FROM users WHERE id = ? AND role = 'chef' FOR UPDATE");
        $lockChef->execute([(int)$user["id"]]);
        if (!$lockChef->fetchColumn()) {
            $conn->rollBack();
            maglutuayRespond(403, ["success" => false, "message" => "Only Maglutuay accounts can manage celebration bookings."]);
        }
        $bookingStmt = $conn->prepare(
            "SELECT status FROM maglutuay_bookings WHERE id = ? AND chef_id = ? FOR UPDATE"
        );
        $bookingStmt->execute([(int)$bookingId, (int)$user["id"]]);
        $currentStatus = $bookingStmt->fetchColumn();
        if ($currentStatus === false) {
            $conn->rollBack();
            maglutuayRespond(404, ["success" => false, "message" => "That celebration booking was not found."]);
        }
        $allowedStatuses = [
            "Pending" => ["Confirmed", "Cancelled"],
            "Confirmed" => ["Cancelled"],
            "Cancelled" => [],
        ];
        if (!in_array($nextStatus, $allowedStatuses[$currentStatus] ?? [], true)) {
            $conn->rollBack();
            maglutuayRespond(409, ["success" => false, "message" => "That booking can no longer be updated."]);
        }
        $update = $conn->prepare(
            "UPDATE maglutuay_bookings SET status = ? WHERE id = ? AND chef_id = ?"
        );
        $update->execute([$nextStatus, (int)$bookingId, (int)$user["id"]]);
        $conn->commit();
        maglutuayRespond(200, ["success" => true, "status" => $nextStatus]);
    }

    if ($action !== "" && $action !== "book") {
        maglutuayRespond(400, ["success" => false, "message" => "Unknown celebration booking action."]);
    }
    if ($user["role"] !== "customer") {
        maglutuayRespond(403, ["success" => false, "message" => "Only customer accounts can book a Maglutuay."]);
    }
    $chefId = filter_var($_POST["chef_id"] ?? null, FILTER_VALIDATE_INT, ["options" => ["min_range" => 1]]);
    $bookingDateInput = $_POST["booking_date"] ?? "";
    $detailsInput = $_POST["celebration_details"] ?? "";
    $bookingDate = is_string($bookingDateInput) ? trim($bookingDateInput) : "";
    $details = is_string($detailsInput) ? trim($detailsInput) : "";
    $detailsLength = preg_match_all('/./us', $details);
    $parsedDate = DateTimeImmutable::createFromFormat("!Y-m-d", $bookingDate);
    if ($chefId === false || !$parsedDate || $parsedDate->format("Y-m-d") !== $bookingDate
        || $details === "" || $detailsLength === false || $detailsLength > 500) {
        maglutuayRespond(422, ["success" => false, "message" => "Choose a valid date and enter celebration details (up to 500 characters)."]);
    }

    $conn->beginTransaction();
    $chefStmt = $conn->prepare(
        "SELECT c.daily_rate
         FROM users u JOIN chefs c ON c.user_id = u.id
         WHERE u.id = ? AND u.role = 'chef' AND u.status = 'active'
         FOR UPDATE"
    );
    $chefStmt->execute([(int)$chefId]);
    $chef = $chefStmt->fetch(PDO::FETCH_ASSOC);
    if (!$chef) {
        $conn->rollBack();
        maglutuayRespond(404, ["success" => false, "message" => "That Maglutuay is not available."]);
    }
    $dailyRate = (float)$chef["daily_rate"];
    if ($dailyRate <= 0) {
        $conn->rollBack();
        maglutuayRespond(409, ["success" => false, "message" => "This Maglutuay has not set a daily rate yet."]);
    }

    $today = $conn->query("SELECT CURRENT_DATE")->fetchColumn();
    if ($bookingDate < $today) {
        $conn->rollBack();
        maglutuayRespond(422, ["success" => false, "message" => "Choose today or a future date."]);
    }

    $existing = $conn->prepare(
        "SELECT id FROM maglutuay_bookings
         WHERE chef_id = ? AND booking_date = ? AND status IN ('Pending', 'Confirmed')
         FOR UPDATE"
    );
    $existing->execute([(int)$chefId, $bookingDate]);
    if ($existing->fetchColumn()) {
        $conn->rollBack();
        maglutuayRespond(409, ["success" => false, "message" => "That date already has a booking and is not available."]);
    }

    $insert = $conn->prepare(
        "INSERT INTO maglutuay_bookings
            (customer_id, chef_id, booking_date, daily_rate, celebration_details)
         VALUES (?, ?, ?, ?, ?)"
    );
    $insert->execute([(int)$user["id"], (int)$chefId, $bookingDate, $dailyRate, $details]);
    $bookingId = (int)$conn->lastInsertId();
    $conn->commit();
    maglutuayRespond(201, [
        "success" => true,
        "booking_id" => $bookingId,
        "booking_date" => $bookingDate,
        "daily_rate" => $dailyRate,
        "message" => "Booking request received. The selected date is now unavailable to other customers.",
    ]);
} catch (PDOException $error) {
    if (isset($conn) && $conn->inTransaction()) {
        $conn->rollBack();
    }
    error_log("Maglutuay API database error: " . $error->getMessage());
    maglutuayRespond(500, ["success" => false, "message" => "The booking could not be completed. Please try again."]);
}
