<?php

    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");
    
    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);

        $_SESSION['ID']  = $row['ID'];
        $Name = $data['name'];
        $Email = trim($data['email'] ?? '');
        $CurrentPass = $data['password'] ?? '';
        $NewPass = $data['password'] ?? '';
        $ConfirmPass = $data['password'] ?? '';

        $sql = "UPDATE employer SET NAME=?, DESCRIPTION=? WHERE ID=?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "ssi", $Name, $Email, $CurrentPass, $NewPass, $ConfirmPass, $ID);

        if(mysqli_stmt_execute($stmt))
        {
            echo json_encode(["status" => "Updated"]);
        }
    }
?>