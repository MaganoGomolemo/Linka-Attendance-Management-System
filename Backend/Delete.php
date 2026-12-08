<?php

    require "Connect.php";

    require "Session.php";

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);

        $id = $data['id'];

        if (!isset($data['id'])) 
        {
            echo json_encode(["status" => "Invalid ID"]);
            exit;
        }

        $sql = "DELETE FROM department WHERE ID=?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $id);

        if(mysqli_stmt_execute($stmt))
        {
            echo json_encode(["status" => "Record Deleted"]);
        }
        else
        {
            echo json_encode(["status" => "Record Is Not Deleted"]);
        }
    }
?>