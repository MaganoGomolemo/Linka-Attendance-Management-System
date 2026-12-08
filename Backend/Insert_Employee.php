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

        $name = ($data['name']);
        $email = $data['email'];
        $phonenumber = $data['phonenumber'];
        $department = $data['department'];
        $address = $data['address'];
        $password = $data['password'];

        if (empty($name) || empty($email) || empty($phonenumber) || empty($department) || empty($address) || empty($password)) 
        {
            echo json_encode(["status" => "All Are Fields Required"]); 
            exit();
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL))
        {
            echo json_encode(["status" => "Invalid Email"]);
            exit();
        }

        if (!preg_match("/^[a-zA-Z\s'-]+$/",$name))
        {
            echo json_encode(["status" => "Invalid Name"]);
            exit();
        }

        if (!preg_match("/^0[6-8][0-9]{8}$/", $phonenumber)) 
        {
            echo json_encode(["status" => "Phone number must be a valid 10-digit South African number"]); 
            exit();
        }

        if (strlen($address) < 5 || strlen($address) > 500) 
        {
            echo json_encode(["status" => "Message must be 5-500 characters"]); 
            exit();
        }

        if (empty($password)) 
        {
            echo json_encode(["status" => "Password is required"]);
            exit();
        }

        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

        // Searching On Database
        $sql = "SELECT NAME FROM employees WHERE NAME = ?";
        $stmt = mysqli_prepare($Conn, $sql);
        if ($stmt) 
        {
            mysqli_stmt_bind_param($stmt, "s", $name);
            mysqli_stmt_execute($stmt);
            mysqli_stmt_store_result($stmt);

            if (mysqli_stmt_num_rows($stmt) > 0) 
            {
                echo json_encode(["status" => "Employee Exists"]); 
                exit();
            }
        } 
        else 
        {
            echo json_encode(["status" => "Something Went Wrong"]); 
            exit();
        }
        
        // Insert Into Database
        $sql = "insert into employees(NAME,EMAIL,PHONENUMBER,DEPARTMENT,ADDRESS,PASSWORD) values (?,?,?,?,?,?)";
        $stmt = mysqli_prepare($Conn, $sql);

        mysqli_stmt_bind_param($stmt, "ssssss", $name, $email, $phonenumber, $department, $address, $hashedPassword);  
                 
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