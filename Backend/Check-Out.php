<?php
    require "Connect.php";

    require "Session.php";

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    date_default_timezone_set("Africa/Johannesburg");

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') 
    {
        echo json_encode(["status" => "error", "message" => "Invalid method"]);
        exit();
    }        
    
        $data = json_decode(file_get_contents("php://input"), true);

        $ATTENDANCE_ID = $data['ATTENDANCE_ID'] ?? null;

        if (!$ATTENDANCE_ID) 
        {
            echo json_encode(["status" => "error", "message" => "ATTENDANCE_ID is missing"]);
            exit();
        }

        $Clock_Out = date('H:i:s'); // Use server time
        
        // Time validation using server time
        $time = strtotime($Clock_Out);

         // Check Time From 07:30 To 16:30

        if ($time < strtotime("07:30:00"))  
        {
            echo json_encode(["status" => "error", "message" => "Too Early To Check-Out"]);
            exit();
        }

        // Fetch current record
        $checkSql = "SELECT CLOCK_OUT, STATE, IS_LATE FROM markattendance WHERE ATTENDANCE_ID = ?";
        $checkStmt = mysqli_prepare($Conn, $checkSql);
        mysqli_stmt_bind_param($checkStmt, "i", $ATTENDANCE_ID);
        mysqli_stmt_execute($checkStmt);
        $row = mysqli_fetch_assoc(mysqli_stmt_get_result($checkStmt ));

        if (!$row) 
        {
            echo json_encode(["status" => "error", "message" => "Invalid ATTENDANCE_ID"]);
            exit();
        }

        if ($row['CLOCK_OUT'] !== null) 
        {
            echo json_encode(["status" => "error", "message" => "Already checked-out"]);
            exit();
        }

        $isHalfDay = ($Clock_Out < '12:00:00') ? 1 : 0;

        $isLate = (int)$row['IS_LATE']; // Preserve Late from Check-In

        if($isHalfDay)
        {
            $state = 'Half-Day'; // You can make 'Late-Half-Day' later if you want
        }
        elseif($isLate === 1)
        {
            $state = 'Late';
        }
        else
        {
            $state = 'Present';
        }    
        
        $sql = "UPDATE markattendance SET CLOCK_OUT = ?, STATE = ?, IS_HALF_DAY = ? WHERE ATTENDANCE_ID = ?";

        $stmt = mysqli_prepare($Conn, $sql);

        mysqli_stmt_bind_param($stmt, "ssii", $Clock_Out, $state, $isHalfDay, $ATTENDANCE_ID);
                 
        if (mysqli_stmt_execute($stmt)) 
        {
            echo json_encode([
            "status" => "success", 
            "attendance_state" => $state, 
            "is_late" => $isLate,
            "is_half_day" => $isHalfDay,
            "message" => "Checked out successfully"]);
        } 
        else 
        {
            echo json_encode(["status" => "error", "message" => mysqli_error($Conn)]); 
        }

?>