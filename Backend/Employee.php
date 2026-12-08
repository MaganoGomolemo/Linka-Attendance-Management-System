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

        $name = trim($data['name'] ?? '');
        $email = trim($data['email'] ?? '');
        $phone = ($data['phone'] ?? '');
        $department = ($data['department'] ?? '');
        $address = ($data['address'] ?? '');
        $password = $data['password'] ?? '';

        if (empty($name) || empty($email) || empty($phone) || empty($department) || empty($address) || empty($password)) 
        {
            echo json_encode(["status" => "invalid", "message" => "All fields required"]);
            exit();
        }

        else if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match("/^[a-zA-Z0-9]*$/",$name))
        {
            echo json_encode(["status" => "invalid", "message" => "Invalid email & Name"]);
            exit();
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL))
        {
            echo json_encode(["status" => "invalid", "message" => "Invalid email"]);
            exit();
        }

        if (!preg_match("/^[a-zA-Z0-9]*$/",$name))
        {
            echo json_encode(["status" => "invalid", "message" => "Invalid name"]);
            exit();
        }

        if (!preg_match("/^(\\+27|0)[6-8][0-9]{8}$/", $phone)) 
        {
            echo json_encode(["status" => "invalid", "message" => "Invalid SA phone number"]);
            exit();
        }

        if (strlen($address) < 5 || strlen($address) > 500) 
        {
            echo json_encode(["status" => "invalid", "message" => "Message must be 5-500 characters"]);
            exit();
        }

        if (empty($password)) 
        {
            echo json_encode(["status" => "invalid", "message" => "Password is required"]);
            exit();
        }

        // Searching On Database
        $sql = "SELECT EMAIL FROM employees WHERE EMAIL = ?";
        $stmt = mysqli_prepare($Conn, $sql);

        if ($stmt) 
        {
            mysqli_stmt_bind_param($stmt, "s", $email);
            mysqli_stmt_execute($stmt);
            mysqli_stmt_store_result($stmt);

            if (mysqli_stmt_num_rows($stmt) > 0) 
            {
                echo json_encode(["status" => "invalid", "message" => "Email Already Taken"]);
                exit();
            }
        } 
        else 
        {
            echo json_encode(["status" => "invalid", "message" => "SQL error"]);
            exit();
        }

        //Hashing Password
        $HashedPwd = password_hash($password, PASSWORD_DEFAULT);
        
        // Insert Into Database
        $sql = "insert into employees (NAME,EMAIL,PHONENUMBER,DEPARTMENT,ADDRESS) values (?,?,?,?,?)";
        $stmt = mysqli_prepare($Conn, $sql);

        mysqli_stmt_bind_param($stmt, "ssiss", $name, $email,$phone,$department,$address);  
                 
        if (mysqli_stmt_execute($stmt)) 
        {
            echo json_encode(["status" => "valid", "message" => "Employee Added successfully"]);
        } 
        else 
        {
            echo json_encode(["status" => "invalid", "message" => "Employee Not Added successfully"]); 
        }
    }
?>