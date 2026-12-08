<?php
    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Content-Type: application/json");
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Credentials: true");

    if (!isset($_SESSION['SUPER_ADMIN_ID'])) 
    {
        echo json_encode(["status" => "error", "message" => "Super Admin not logged in"]);
        exit();
    }

    $sql = "SELECT l.*, COALESCE(e.NAME, em.NAME) as EMPLOYEE_NAME, COALESCE(e.ROLE, em.ROLE) as USER_ROLE FROM leaves l LEFT JOIN employees e ON l.EMP_ID = e.EMP_ID
        LEFT JOIN employer em ON l.EMP_ID = em.ID ORDER BY l.APPLIED_DATE DESC";

    $result = mysqli_query($Conn, $sql);
    
    $leaves = [];

    while ($row = mysqli_fetch_assoc($result)) 
    {
        $leaves[] = $row;
    }

    echo json_encode($leaves);
?>