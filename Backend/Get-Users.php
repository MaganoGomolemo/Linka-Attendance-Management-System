<?php

    require_once 'Connect.php';
    require "Session.php";
    //session_start();

    if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'super-admin') 
    {
        echo json_encode(["status" => "error", "message" => "Unauthorized"]);
        exit();
    }

    $sql = "SELECT EMP_ID as id, NAME as name, EMAIL as email, ROLE as role FROM employees UNION SELECT ID as id, NAME as name, 
            EMAIL as email, ROLE as role FROM employer WHERE ROLE != 'super-admin'";

    $result = mysqli_query($Conn, $sql);
    $users = [];

    while ($row = mysqli_fetch_assoc($result)) 
    {
        $users[] = $row;
    }

    echo json_encode(["status" => "success", "users" => $users]);
?>