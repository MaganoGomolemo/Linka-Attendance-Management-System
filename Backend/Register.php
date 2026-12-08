<?php

    require "Connect.php";
    require "Session.php";
    //session_start();

    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);
        
        $name = trim($data['name'] ?? '');
        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';
        $confirm_password = $data['confirm_password'] ?? '';

        if (empty($name) || empty($email) || empty($password) || empty($confirm_password)) 
        {
            echo json_encode(["status" => "invalid", "message" => "All Fields Are Required"]);
            exit();
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL))
        {
            echo json_encode(["status" => "invalid", "message" => "Invalid Email"]);
            exit();
        }

        if (!preg_match("/^[a-zA-Z\s'-]+$/",$name))
        {
            echo json_encode(["status" => "invalid", "message" => "Invalid Name"]);
            exit();
        }

        if ($password !== $confirm_password)
        {
            echo json_encode(["status" => "invalid", "message" => "Passwords Do Not Match"]);
            exit();
        }
        
        // Searching On Database
        $sql = "SELECT EMAIL FROM employer WHERE EMAIL = ? UNION SELECT EMAIL FROM employees WHERE EMAIL = ?";
        
        $stmt = mysqli_prepare($Conn, $sql);
       
        mysqli_stmt_bind_param($stmt, "ss", $email, $email);
        mysqli_stmt_execute($stmt);
        mysqli_stmt_store_result($stmt);

        if (mysqli_stmt_num_rows($stmt) > 0) 
        {
            echo json_encode(["status" => "invalid", "message" => "Email Already Exists"]);
            exit();
        }
             
            // Determine if this is the FIRST user in the system
            $count_employer = mysqli_fetch_assoc(mysqli_query($Conn, "SELECT COUNT(*) as total FROM employer"))['total'];
            $count_employee = mysqli_fetch_assoc(mysqli_query($Conn, "SELECT COUNT(*) as total FROM employees"))['total'];

            $isFirstUser = ($count_employer + $count_employee === 0);
            $role = $isFirstUser ? 'super-admin' : 'employee';

            $HashedPwd = password_hash($password, PASSWORD_DEFAULT);

            if ($role === 'super-admin') 
            {
                $sql = "INSERT INTO employer (NAME, EMAIL, PASS, CONFIRM_PASS, ROLE) VALUES (?, ?, ?, ?, ?)";
                $stmt = mysqli_prepare($Conn, $sql);
                mysqli_stmt_bind_param($stmt, "sssss", $name, $email, $HashedPwd, $HashedPwd, $role);
            } 
            else 
            {
                $sql = "INSERT INTO employees (NAME, EMAIL, PASSWORD, CONFIRM_PASSWORD, ROLE) VALUES (?, ?, ?, ?, ?)";
                $stmt = mysqli_prepare($Conn, $sql);
                mysqli_stmt_bind_param($stmt, "sssss", $name, $email, $HashedPwd, $HashedPwd, $role);
            }

            if (mysqli_stmt_execute($stmt)) 
            {
                $message = $isFirstUser 
                ? "Registration Successful! You Are Now The Super Admin." : "Registration Successful! Waiting For Role Assignment By Super Admin.";

                echo json_encode(["status" => "valid", "message" => $message, "role" => $role]);
            } 
            else 
            {
                echo json_encode(["status" => "invalid", "message" => "Registration Failed"]);
            }
    }
?>