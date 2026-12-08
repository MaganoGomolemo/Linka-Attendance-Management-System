<?php

    require_once "Connect.php";

    require_once "Session.php";

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Credentials: true");
    header("Content-Type: application/json");

    if (isset($_SESSION['NAME'])) 
    {
        echo json_encode(["status" => "success","name" => $_SESSION['NAME'], 'role' => $_SESSION['ROLE']]);
    }
    else if (isset($_SESSION['NAMES'])) 
    {
        echo json_encode(["status" => "success","names" => $_SESSION['NAMES']]);
    }
    else
    {
        echo json_encode(["status" => "not_logged_in"]);
    }
?>