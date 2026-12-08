<?php
    header("Access-Control-Allow-Origin: http://localhost:3000"); // For production change * to your frontend domain
    header("Access-Control-Allow-Methods: GET,POST,OPTIONS");
    header("Content-Type: application/json; charset=UTF-8 ");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-with");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') 
    {
        http_response_code(200);
        exit();
    }

    // Database Configuration 
    $DbHost = "localhost";
    $DbUsername = "root";
    $DbPassword = "";
    $DbName = "linka";

    $Conn = mysqli_connect($DbHost, $DbUsername, $DbPassword, $DbName);
    
    // Check Connection
    if(!$Conn)
    {
        die(json_encode(['status' => 'error', 'message' => 'Database connection failed']));
    }  

    $Conn->set_charset("utf8mb4");
?>