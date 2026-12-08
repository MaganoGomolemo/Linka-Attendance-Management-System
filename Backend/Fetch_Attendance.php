<?php

    require "Connect.php";

    require "Session.php"; // no session

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);
        $emp_id = $data['EMP_ID'] ?? null;

        if (!$emp_id) 
        {
            echo json_encode(["status" => "error", "message" => "EMP_ID is required"]);
            exit();
        }

        $sql = "SELECT ATTENDANCE_ID, ACTUAL_DATE, CLOCK_IN, CLOCK_OUT, STATE FROM markattendance WHERE EMP_ID = ? ORDER BY ACTUAL_DATE DESC";

        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $emp_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        $records = [];

        while ($row = mysqli_fetch_assoc($result)) 
        {
            $records[] = $row;
        }
        
        echo json_encode($records);
    }
?>