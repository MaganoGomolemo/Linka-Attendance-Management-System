<?php
    require "Connect.php";
    require "Session.php"; // remove anytime
    
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'GET') 
    {
        $attendance_id = $_GET['attendance_id'] ?? null;

        if (!$attendance_id) 
        {
            echo json_encode(["status" => "error", "message" => "attendance_id is required"]);
            exit();
        }

        $sql = "SELECT * FROM markattendance WHERE ATTENDANCE_ID = ?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $attendance_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $record = mysqli_fetch_assoc($result);

        if ($record) 
        {
            echo json_encode(["status" => "success","record" => $record]);
        } 
        else 
        {
            echo json_encode(["status" => "error","message" => "Attendance record not found"]);
        }
    }
?>