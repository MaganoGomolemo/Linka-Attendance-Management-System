<?php

    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') 
    {
        echo json_encode(["status" => "error", "message" => "Invalid request"]);
        exit();
    }
        // Support both Employee and Admin
        $User_ID = null;
        $EmployeeName = "";
        //$userType = '';

        if (isset($_SESSION['EMP_ID']) && !empty($_SESSION['EMP_ID'])) // chnaged || to &&
        {
            $User_ID = (int)$_SESSION['EMP_ID'];
            //$userType = 'employee';
            $nameSql = "SELECT NAME FROM employees WHERE EMP_ID = ?";
        }
        else if(isset($_SESSION['ADMIN_ID']) && !empty($_SESSION['ADMIN_ID']))
        {
            $User_ID = (int)$_SESSION['ADMIN_ID'];
            //$userType = 'admin';
            $nameSql = "SELECT NAME FROM employees WHERE EMP_ID = ?"; // Changed ID to EMP_ID
            //$nameSql = "SELECT NAME FROM employer WHERE ID = ?";
        }
        else
        {
            echo json_encode(["status" => "error", "message" => "User Not Logged In"]);
            exit();
        }
            // Fetch Name
            $stmtEmp = mysqli_prepare($Conn, $nameSql);
            mysqli_stmt_bind_param($stmtEmp, "i", $User_ID);
            mysqli_stmt_execute($stmtEmp);
            $rowName = mysqli_fetch_assoc(mysqli_stmt_get_result($stmtEmp));

            //$EmployeeName = $rowEmp['NAME'] ?? 'Unknown User';
            $EmployeeName = $rowName['NAME'] ?? 'Unknown User';

            $data = json_decode(file_get_contents("php://input"), true);

            $LeaveType = trim($data['Dep']['leavetype'] ?? '');
            $StartDate = $data['Dep']['startdate'] ?? '';
            $EndDate = $data['Dep']['enddate'] ?? '';
            $AppliedDate = $data['Dep']['applieddate'] ?? ''; // Today's Date
            $Duration = (int)($data['Dep']['duration'] ?? 0);

            $errors = [];
            if (empty($LeaveType) || empty($StartDate) || empty($EndDate) || empty($AppliedDate)) 
            {
                echo json_encode(["status" => "invalid", "message" => "All Fields Required"]);
                exit();
            }

            // validation - Only allow these exact values
            $allowedLeaveTypes = ['Annual Leave','Sick Leave','Family Responsibility','Maternity Leave','Paternity Leave','Other'];
            
            if(!in_array($LeaveType, $allowedLeaveTypes, true)) 
            {
                echo json_encode(["status" => "invalid", "message" => "Invalid Leave Type"]);
                exit();
            }
            
            // Prevent multiple leave per day
            $checkSql = "SELECT * FROM leaves WHERE EMP_ID = ? AND PENDING = 'Waiting For Approval'";

            $checkStmt = mysqli_prepare($Conn, $checkSql);
            mysqli_stmt_bind_param($checkStmt, "i", $User_ID);
            mysqli_stmt_execute($checkStmt);
            mysqli_stmt_store_result($checkStmt);

            // Checking If User Already Applied For Leave
            if (mysqli_stmt_num_rows($checkStmt) > 0) 
            {
                echo json_encode(["status" => "error", "message" => "You already have a pending leave request. Please wait for approval"]);
                exit();
            }

            // validate date format (YYYY-MM-DD)
            function isValidDate($date, $format = 'Y-m-d') 
            {
                $d = DateTime::createFromFormat($format, $date);
                return $d && $d->format($format) === $date;
            }

            if (!isValidDate($StartDate) || !isValidDate($EndDate) || !isValidDate($AppliedDate)) 
            {
                echo json_encode(["status" => "error", "message" => "Invalid date format (YYYY-MM-DD)"]);
                exit();
            }
            if($Duration <=0)
            {
                echo json_encode(["status" => "error", "message" => "Invalid duration"]);
                exit();
            }

            // Control & Validations
            if(empty($errors)) 
            {
                $start = new DateTime($StartDate);
                $end   = new DateTime($EndDate);
                $applied = new DateTime($AppliedDate);
                $today = new DateTime('today');   // Current date without time

                // Start date should not be in the past (or allow today)
                if ($start < $today) 
                {
                    echo json_encode(["status" => "error", "message" => "Start date cannot be in the past"]);
                    exit();
                }

                // End date must be greater than or equal to Start date
                if ($end < $start) 
                {
                    echo json_encode(["status" => "error", "message" => "End date must be after or equal to start date"]);
                    exit();
                }

                // Applied date should be today or in the past (not in future)
                if ($applied > $today) 
                {
                    echo json_encode(["status" => "error", "message" => "Applied date cannot be in the future"]);
                    exit();
                }

                // Recalculate duration on server (more secure)
                $calculatedDuration = (int)$start->diff($end)->days + 1;
                if ($calculatedDuration !== $Duration) 
                {
                    echo json_encode(["status" => "error", "message" => "Duration mismatch"]);
                    exit();
                }

                if ($Duration > 30) 
                {
                    echo json_encode(["status" => "error", "message" => "Maximum leave duration is 30 days"]);
                    exit();
                }

                // Start date should not be too far in future (e.g., max 1 year)
                $oneYearLater = (new DateTime('today'))->modify('+1 year');
                if ($start > $oneYearLater) 
                {
                    echo json_encode(["status" => "error", "message" => "Start Date cannot be more than 1 year in advance."]);
                    exit();
                }

                // Admin / employee can't apply For A leave in the same week

                $weekNumber = $start->format("W");
                $yearNumber = $start->format("Y");

                $weekSql = "SELECT LEAVE_ID FROM leaves WHERE EMP_ID = ? AND WEEK(START_DATE, 1) = ? AND YEAR(START_DATE) = ?";

                $weekStmt = mysqli_prepare($Conn, $weekSql);

                mysqli_stmt_bind_param($weekStmt, "iii", $User_ID, $weekNumber, $yearNumber);

                mysqli_stmt_execute($weekStmt);

                mysqli_stmt_store_result($weekStmt);

                if (mysqli_stmt_num_rows($weekStmt) > 0)
                {
                    echo json_encode(["status" => "error", "message" => "You already applied for leave in this week"]);
                    exit();
                }
            }

            // Show message
            if (!empty($errors)) 
            {
                echo json_encode(["status" => "error","message" => "Validation failed","errors" => $errors]);
                exit();
            }

            // Insert Into Database
            $sql = "insert into leaves(EMP_ID, EMPLOYEE_NAME, START_DATE, END_DATE, APPLIED_DATE, DURATION, LEAVE_TYPE, PENDING) 
                   values (?,?,?,?,?,?,?, 'Waiting For Approval')";
            
            $stmt = mysqli_prepare($Conn, $sql);

            mysqli_stmt_bind_param($stmt, "issssis", $User_ID, $EmployeeName, $StartDate, $EndDate, $AppliedDate, $Duration, $LeaveType);  
                    
            if (mysqli_stmt_execute($stmt)) 
            {  
                echo json_encode(["status" => "success", "message" => "Leave Request Submitted Successfully"]);
            } 
            else 
            {
                echo json_encode(["status" => "error", "message" => "Failed To Save Leave Request"]); 
            }  
?>