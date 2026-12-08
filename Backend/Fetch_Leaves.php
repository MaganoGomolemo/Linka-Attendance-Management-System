<?php

    require "Connect.php";

    //session_start();

    require "Session.php";

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if(!isset($_SESSION['EMP_ID']) &&  !isset($_SESSION['ADMIN_ID']) &&
     !isset($_SESSION['SUPER_ADMIN_ID'])) 
    {
        echo json_encode(["status" => "error", "message" => "User not logged in"]);
        exit();
    } 

       if (isset($_SESSION['EMP_ID']))
        {
            $emp_id = (int)$_SESSION['EMP_ID'];
        }
        else if (isset($_SESSION['ADMIN_ID']))
        {
            $emp_id = (int)$_SESSION['ADMIN_ID'];
        }
        else
        {
            $emp_id = (int)$_SESSION['SUPER_ADMIN_ID'];
        }

        $sql = "
SELECT 
    LEAVE_ID,
    EMPLOYEE_NAME,
    START_DATE,
    END_DATE,
    APPLIED_DATE,
    DURATION,
    LEAVE_TYPE,
    PENDING,
    MESSAGE,
    APPROVED_BY,
    ACTION_DATE
FROM leaves
WHERE EMP_ID = ?
ORDER BY APPLIED_DATE DESC
";

        $stmt = mysqli_prepare($Conn, $sql);

        if (!$stmt)
        {
            echo json_encode([
                "status" => "error",
                "message" => mysqli_error($Conn)
            ]);
            exit();
        }

        mysqli_stmt_bind_param($stmt, "i", $emp_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        $leaves = [];

        while($row = mysqli_fetch_assoc($result)) 
        {
            $leaves[] = $row;
        }

        echo json_encode($leaves);
?>