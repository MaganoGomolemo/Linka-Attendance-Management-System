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

        $name = ($data['name']);
        $description = ($data['description']);

        if (empty($name) || empty($description)) 
        {
            echo json_encode(["status" => "invalid", "message" => "All fields required"]);
            exit();
        }
        
        // Searching On Database
        $sql = "SELECT NAME FROM department WHERE NAME = ?";
        $stmt = mysqli_prepare($Conn, $sql);
        
        if ($stmt) 
        {
            mysqli_stmt_bind_param($stmt, "s", $name);
            mysqli_stmt_execute($stmt);
            mysqli_stmt_store_result($stmt);

            if (mysqli_stmt_num_rows($stmt) > 0) 
            {
                echo json_encode(["status" => "Department Exists"]);
                exit();
            }
        } 
        else 
        {
            echo json_encode(["status" => "Something Went Wrong"]);
            exit();
        }
        
        // Insert Into Database
        $sql = "insert into department(NAME,DESCRIPTION) values (?,?)";
        $stmt = mysqli_prepare($Conn, $sql);

        mysqli_stmt_bind_param($stmt, "ss", $name, $description);  
                 
        if (mysqli_stmt_execute($stmt)) 
        {
            echo json_encode(["status" => "Saved Successfully"]); 
        } 
        else 
        {
            echo json_encode(["status" => "Not Saved"]);
        }
    }
?>    