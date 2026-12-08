<?php

    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");
    
    $Emp_ID = $_SESSION['EMP_ID'];

    $sql = "SELECT NAME FROM employees WHERE EMP_ID = ?";
    $stmt = mysqli_prepare($Conn, $sql);
    mysqli_stmt_bind_param($stmt, "i", $Emp_ID);
    mysqli_stmt_execute($stmt);
    $res = mysqli_stmt_get_result($stmt);

    $row = mysqli_fetch_assoc($res);

    echo json_encode($row);
?>