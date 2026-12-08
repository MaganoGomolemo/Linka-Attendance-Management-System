<?php

    require "Connect.php";
    require "Session.php";

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if (!isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['SUPER_ADMIN_ID']))
    {
        echo json_encode(["status" => "error","message" => "Unauthorized"]);
        exit();
    }

    $currentMonth = date('m');
    $currentYear = date('Y');

    $sql = "SELECT e.EMP_ID, e.NAME, e.ROLE, 
    
    COALESCE(SUM(CASE WHEN ma.STATE IN ('Present', 'Late', 'Half-Day') THEN 1 ELSE 0 END), 0 ) AS PRESENT_DAYS,

    COALESCE(SUM(CASE WHEN ma.STATE = 'Absent' THEN 1 ELSE 0 END), 0 )  AS ABSENT_DAYS,  

    COALESCE(SUM(CASE WHEN ma.IS_LATE=1 THEN 1 ELSE 0 END), 0) AS LATE_DAYS,

    COALESCE(SUM(CASE WHEN ma.IS_HALF_DAY=1 THEN 1 ELSE 0 END), 0) AS HALF_DAYS 
             
             FROM employees e 
             LEFT JOIN markattendance ma
            ON e.EMP_ID = ma.EMP_ID
             AND MONTH(ma.ACTUAL_DATE) = ?
             AND YEAR(ma.ACTUAL_DATE) = ?

             GROUP BY e.EMP_ID, e.NAME, e.ROLE ORDER BY PRESENT_DAYS DESC";

    $stmt = mysqli_prepare($Conn, $sql);

    mysqli_stmt_bind_param($stmt, "ii", $currentMonth, $currentYear);

    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);

    $output = [];

    while ($row = mysqli_fetch_assoc($result))
    {

        $output[] =
        [
            "EMP_ID" => $row['EMP_ID'],
            "NAME" => $row['NAME'],
            "ROLE" => $row['ROLE'],
            "PRESENT_DAYS" => (int)$row['PRESENT_DAYS'],
            "ABSENT_DAYS" => (int)$row['ABSENT_DAYS'],
            "LATE_DAYS" => (int)$row['LATE_DAYS'],
            "HALF_DAYS" => (int)$row['HALF_DAYS']
        ];
    }

    echo json_encode($output);

?>