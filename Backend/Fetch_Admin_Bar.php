<?php

    require "Connect.php";

    //session_start();

    require "Session.php";

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'GET') 
    {   
        if (!isset($_SESSION['ID'])) 
        {
            echo json_encode(["status" => "error", "message" => "Not signed up"]);
            exit();
        }

        $data = json_decode(file_get_contents("php://input"), true);

        $ID = $_SESSION['ID'];

        $sql = "SELECT NAME, EMAIL FROM employer WHERE ID = ?";

        $stmt = mysqli_prepare($Conn, $sql);

        mysqli_stmt_bind_param($stmt, "i", $ID);

        mysqli_stmt_execute($stmt);

        $result = mysqli_stmt_get_result($stmt);

        $admin = mysqli_fetch_assoc($result);

       if($admin)
       {
            echo json_encode(["status" => "success", "admin" => $admin]);
       }
       else
       {
            echo json_encode(["status" => "error", "message" => "Admin not found"]);
       }
    }
?>