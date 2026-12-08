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

        if (!isset($_SESSION['SUPER_ADMIN_ID'])) 
        {
            echo json_encode(["status" => "Unauthorized"]);
            exit();
        }

        $ID = $_SESSION['SUPER_ADMIN_ID'];

        $name = $data['name'];
        $email = $data['email'];
        $phonenumber = $data['phonenumber'];
        $address = $data['address'];
        $currentPassword = $data['currentPassword'];
        $newPassword = $data['newPassword'];
        $confirmPassword = $data['confirmNewPassword'];
        
        // Check if passwords match
        if ($newPassword !== $confirmPassword) 
        {
            echo json_encode(["status" => "Passwords Do Not Match"]);
            exit();
        }

        // Fetch current password from Database table
        $checkSql = "SELECT PASS FROM employer WHERE ID = ?";
        $stmt = mysqli_prepare($Conn, $checkSql);
        mysqli_stmt_bind_param($stmt, "i", $ID);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $row = mysqli_fetch_assoc($result);

        // Verify Password
        if (!$row || !password_verify($currentPassword, $row['PASS']))  
        {
            echo json_encode(["status" => "Current Password Is Incorrect"]);
            exit();
        }

        // Hashing New Password
        $HashedPwd = password_hash($newPassword, PASSWORD_DEFAULT);
        
        $sql = "UPDATE employer SET NAME=?, EMAIL=?, PHONENUMBER=?, ADDRESS=?, PASS=? WHERE ID=?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "sssssi", $name, $email, $phonenumber, $address, $HashedPwd, $ID);

        if(mysqli_stmt_execute($stmt))
        {   
            // Updating session values
            $_SESSION['NAME'] = $name;
            $_SESSION['EMAIL'] = $email;

            echo json_encode(["status" => "Updated Successfully"]);
        }
        else
        {
            echo json_encode(["status" => "Update Failed", "error" => mysqli_error($Conn)]);
        }     
    }
?>