<?php

    require "Connect.php";
    
    require "Session.php";

    header("Content-Type: application/json");
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') 
    {
        http_response_code(200);
        exit();
    }

        // ADD SESSION CHECK
    if (!isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['SUPER_ADMIN_ID'])) {
        echo json_encode([
            "status" => "error", 
            "message" => "Unauthorized"
        ]);
        exit();
    }

    if(isset($_SESSION['ADMIN_ID']))
    {
        $sql = "
        SELECT 
            l.LEAVE_ID,
            l.EMP_ID,
            e.NAME as EMPLOYEE_NAME,
            l.START_DATE,
            l.END_DATE,
            l.APPLIED_DATE,
            l.DURATION,
            l.LEAVE_TYPE,
            l.PENDING,
            l.MESSAGE,
            l.APPROVED_BY,
            l.ACTION_DATE
        FROM leaves l
        INNER JOIN employees e ON l.EMP_ID = e.EMP_ID
        WHERE e.ROLE IN ('employee', 'admin') 
        ORDER BY l.APPLIED_DATE DESC
        ";
    }

else
    {
        // Super-admin see's everything
        $sql = "
    SELECT 
        l.LEAVE_ID,
        l.EMP_ID,
        COALESCE(e.NAME, em.NAME) as EMPLOYEE_NAME,
        l.START_DATE,
        l.END_DATE,
        l.APPLIED_DATE,
        l.DURATYPE,
        l.PENDING,
        l.MESSAGE,
        l.APPROVEDTION,
        l.LEAVE__BY,
        l.ACTION_DATE
    FROM leaves l
    LEFT JOIN employees e ON l.EMP_ID = e.EMP_ID
    LEFT JOIN employer em ON l.EMP_ID = em.ID
    ORDER BY l.APPLIED_DATE DESC
    ";
    }

    $result = mysqli_query($Conn, $sql);

    if (!$result)
    {
    echo json_encode([
        "status" => "error",
        "message" => mysqli_error($Conn)
    ]);

    exit();
    }

    $leaves = [];

    while ($row = mysqli_fetch_assoc($result)) 
    {
        $leaves[] = $row;
    }

    echo json_encode($leaves);
?>