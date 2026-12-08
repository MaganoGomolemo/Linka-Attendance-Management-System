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
        $id = $data['id'];
        $name = $data['name'];
        $email = $data['email'];
        $phonenumber = $data['phonenumber'];
        $department = $data['department'];
        $address = $data['address'];

        $sql = "UPDATE employees SET NAME=?, EMAIL=?, PHONENUMBER=?, DEPARTMENT=?, ADDRESS=? WHERE EMP_ID=?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "sssssi", $name, $email, $phonenumber, $department, $address, $id);
         
        if(mysqli_stmt_execute($stmt))
        {
            echo json_encode(["status" => "Updated"]);
            exit;
        }
        else
        {
            echo json_encode(["status" => "Not Updated"]);
        }
    }
?>