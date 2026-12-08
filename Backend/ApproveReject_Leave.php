<?php

    require "Connect.php";
    require "Session.php";

    header("Content-Type: application/json");
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST, OPTIONS");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS')
    {
        http_response_code(200);
        exit();
    }

    if (!isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['SUPER_ADMIN_ID']))
    {
        echo json_encode(["status" => "error", "message" => "Unauthorized"]);
        exit();
    }

    $data = json_decode(file_get_contents("php://input"), true);

    $leave_id = $data['leave_id'] ?? null;
    $action = $data['action'] ?? null;
    $message = trim($data['message'] ?? '');

    if (!$leave_id || !$action || !$message)
    {
        echo json_encode(["status" => "error", "message" => "Missing data"]);
        exit();
    }

    $status = ($action === "Approve") ? "Approved" : "Rejected";

    // GET LEAVE OWNER
    $sql = "SELECT l.EMP_ID, e.ROLE FROM leaves l LEFT JOIN employees e ON l.EMP_ID = e.EMP_ID WHERE l.LEAVE_ID = ?";

    $stmt = mysqli_prepare($Conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $leave_id);
    
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $leave = mysqli_fetch_assoc($result);

    if (!$leave)
    {
        echo json_encode(["status" => "error", "message" => "Leave not found"]);
        exit();
    }

    $leaveOwnerId = $leave['EMP_ID'];
    $leaveOwnerRole = $leave['ROLE'] ?? 'super-admin';

    // ===== ADMIN RULES =====

    if (isset($_SESSION['ADMIN_ID']))
    {
        $adminId = $_SESSION['ADMIN_ID'];

        // Admin cannot approve/reject own leave
        if ($leaveOwnerId == $adminId)
        {
            echo json_encode(["status" => "error","message" => "Admins cannot approve/reject their own leave"]);
            exit();
        }

        // Admin cannot approve another admin leave
        if ($leaveOwnerRole === 'admin')
        {
            echo json_encode(["status" => "error","message" => "Only super-admin can approve admin leave"]);
            exit();
        }

        $approvedBy = "Admin";
    }

    // ===== SUPER ADMIN =====

    if (isset($_SESSION['SUPER_ADMIN_ID']))
    {
        $approvedBy = "Super Admin";
    }

    // UPDATE LEAVE
    $update = "UPDATE leaves SET PENDING = ?, APPROVED_BY = ?, MESSAGE = ?, ACTION_DATE = NOW() WHERE LEAVE_ID = ?";

    $stmt = mysqli_prepare($Conn, $update);

    mysqli_stmt_bind_param($stmt,"sssi", $status, $approvedBy, $message, $leave_id);

    if (mysqli_stmt_execute($stmt))
    {
        echo json_encode(["status" => "success","message" => "Leave updated successfully"]);
    }
    else
    {
        echo json_encode(["status" => "error", "message" => "Database update failed"]);
    }
?>