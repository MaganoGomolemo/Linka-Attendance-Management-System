<?php

    require "Connect.php";
    require "Session.php"; // remove anytime

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");
    
    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);

        $id = $data['id'];
        $name = $data['name'];
        $description = $data['description'];

        $sql = "UPDATE department SET NAME=?, DESCRIPTION=? WHERE ID=?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "ssi", $name, $description, $id);

        if(mysqli_stmt_execute($stmt))
        {
            echo json_encode(["status" => "updated"]);
        }
    }
?>