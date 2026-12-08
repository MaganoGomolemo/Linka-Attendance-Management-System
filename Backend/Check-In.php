<?php

    require "Connect.php";

    require "Session.php";

    //ini_set('display_errors', 1);
    //error_reporting(E_ALL);

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    date_default_timezone_set("Africa/Johannesburg");

    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);

        if(isset($_SESSION['EMP_ID']))
        {
            $emp_id = $_SESSION['EMP_ID'];
        }
        else if(isset($_SESSION['ADMIN_ID']))
        {
            $emp_id = $_SESSION['ADMIN_ID'];
        }
        else
        {
            echo json_encode(["status"=>"error", "message"=>"Not logged in"]);
            exit();
        }

        $Actual_Date = date('Y-m-d');
        $Clock_In = date('H:i:s');

        // Monday to Friday check
        $Day = date("N", strtotime($Actual_Date));

        if($Day >= 6) 
        {
            echo json_encode(["status" => "error", "message" => "Check-in only allowed Monday to Friday"]);
            exit();
        }

        // Time window check
        $time = strtotime($Clock_In);

        // if ($time < strtotime("07:30:00") || $time > strtotime("16:30:00")) 
        if($time < strtotime("07:30:00") || $time > strtotime("16:30:00")) 
        {
            echo json_encode(["status" => "error", "message" => "Check-in only allowed between 07:30 and 16:30"]);
            exit();
        }

        // Implement Late
        if ($Clock_In > '08:00:01')
        {
            $state = 'Late';
        }
        else
        {
            $state = 'Present';
        }

        //$state = 'Present';
         //$isHalfDay = $row['IS_HALF_DAY'];
        //$isLate = ($Clock_In > '08:00:01') ? 1 : 0;

        $isLate = ($Clock_In > '08:00:01') ? 1 : 0;

        // Check if employee exists
        $empCheckSql = "SELECT EMP_ID FROM employees WHERE EMP_ID = ?";
        $checkEmpStmt = mysqli_prepare($Conn, $empCheckSql);
        mysqli_stmt_bind_param($checkEmpStmt, "i", $emp_id);
        mysqli_stmt_execute($checkEmpStmt);
        mysqli_stmt_store_result($checkEmpStmt);

        if (mysqli_stmt_num_rows($checkEmpStmt) === 0) 
        {
            echo json_encode(["status" => "error", "message" => "Employee ID $emp_id does not exist"]);
            exit();
        }      

        // Prevent multiple check-ins
        $checkSql = "SELECT ATTENDANCE_ID, STATE, CLOCK_IN, CLOCK_OUT FROM markattendance WHERE EMP_ID = ? AND ACTUAL_DATE = ? LIMIT 1";
        $checkStmt = mysqli_prepare($Conn, $checkSql);
        mysqli_stmt_bind_param($checkStmt, "is", $emp_id, $Actual_Date);
        mysqli_stmt_execute($checkStmt);
        $result = mysqli_stmt_get_result($checkStmt);

        if($ExistingRecord = mysqli_fetch_assoc($result))
        {
            /* Existing attendance record found */

            // If today's record was auto-marked absent

            if($ExistingRecord['STATE'] === 'Absent' && $ExistingRecord['CLOCK_IN'] === '00:00:00' && $ExistingRecord['CLOCK_OUT'] === '00:00:00')
            {
                $attendanceId = $ExistingRecord['ATTENDANCE_ID'];

                $updateSql = "UPDATE markattendance SET CLOCK_IN = ?, CLOCK_OUT = NULL, STATE = ?, IS_LATE = ? WHERE ATTENDANCE_ID = ?";

                $updateStmt = mysqli_prepare($Conn, $updateSql);

                mysqli_stmt_bind_param($updateStmt, "ssii", $Clock_In, $state, $isLate, $attendanceId);

                if(mysqli_stmt_execute($updateStmt))
                {
                    echo json_encode(["status" => "success", "attendance_id" => $attendanceId, "message" => "Absent record converted to Present"]);
                }
                else
                {
                    echo json_encode(["status" => "error", "message" => mysqli_error($Conn)]);
                }

                exit();
            }

            // Any other record means employee already checked in
            echo json_encode(["status" => "error", "message" => "Already checked-in today"]);

            exit();
    }

        // Insert new record
        $sql = "INSERT INTO markattendance(EMP_ID, ACTUAL_DATE, CLOCK_IN, STATE, IS_LATE) VALUES (?,?,?,?,?)";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "isssi", $emp_id, $Actual_Date, $Clock_In, $state, $isLate);
                    
        if (mysqli_stmt_execute($stmt)) 
        {
            echo json_encode([
            "status" => "success", 
            "attendance_id" => mysqli_insert_id($Conn), 
            "attendance_state" => $state, 
            "is_late" => $isLate,
            "message" => "Checked in successfully"]);
        } 
        else 
        {
            echo json_encode(["status" => "error", "message" => mysqli_error($Conn)]); 
        }
    }

?>