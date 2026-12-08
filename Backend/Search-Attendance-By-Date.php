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

    // OPTIONAL SESSION CHECK

    if (!isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['SUPER_ADMIN_ID']))
    {
        echo json_encode(["status" => "error","message" => "Unauthorized"]);
        exit();
    }
    
    $data = json_decode(file_get_contents("php://input"), true);

    $emp_id = (int)($data['emp_id'] ?? 0);

    $fromDate = $data['fromDate'] ?? '';

    $toDate = $data['toDate'] ?? '';

    error_log("EMP_ID: " . $emp_id);
    error_log("FROM: " . $fromDate);
    error_log("TO: " . $toDate);

    if (!$emp_id || empty($fromDate) || empty($toDate))
    {
        echo json_encode(["status" => "error","message" => "No Information Found"]);
        exit();
    }

    $sql = "SELECT ATTENDANCE_ID, EMP_ID, ACTUAL_DATE, CLOCK_IN, CLOCK_OUT, STATE FROM markattendance WHERE EMP_ID = ? 
            AND ACTUAL_DATE BETWEEN ? AND ? ORDER BY ACTUAL_DATE DESC";

    $stmt = mysqli_prepare($Conn, $sql);

    if (!$stmt)
    {
    echo json_encode([
        "status" => "error",
        "message" => mysqli_error($Conn)
    ]);
    exit();
    }

    mysqli_stmt_bind_param($stmt, "iss", $emp_id, $fromDate, $toDate);

    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);

    $output = [];

    while ($row = mysqli_fetch_assoc($result))
    {
        $output[] = $row;
    }

    if (empty($output))
{
    echo json_encode(["status" => "empty", "message" => "No Attendance Found", "emp_id" => $emp_id, "from" => $fromDate, "to" => $toDate]);
    exit();
}
    echo json_encode($output);
?>