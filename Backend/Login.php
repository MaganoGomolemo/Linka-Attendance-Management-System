<?php

    require_once "Connect.php";
    require_once "Session.php";

    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);

        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';
        $remember = $data['remember'] ?? false;
        
        if (empty($email) || empty($password)) 
        {
            echo json_encode(["status" => "invalid", "message" => "All Fields Are Required"]);
            exit();
        }

        // Login the superadmin first
        $sql = "SELECT ID, NAME, EMAIL, PASS as PASSWORD, ROLE FROM employer WHERE EMAIL = ?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "s", $email);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        if ($row = mysqli_fetch_assoc($result)) 
        {
            if (password_verify($password, $row['PASSWORD'])) 
            {
                $_SESSION['SUPER_ADMIN_ID'] = $row['ID'];
                $_SESSION['NAME']    = $row['NAME'];
                $_SESSION['EMAIL'] = $row['EMAIL'];
                $_SESSION['ROLE']    = $row['ROLE'];

                if($remember)
                {
                    $token = bin2hex(random_bytes(32));
                    $expiry = date("Y-m-d H:i:s", strtotime("+7 days"));

                    // Save token in DB
                    $update = "UPDATE employer SET REMEMBER_TOKEN=?, TOKEN_EXPIRY=? WHERE ID=?";
                    $stmt = mysqli_prepare($Conn, $update);
                    mysqli_stmt_bind_param($stmt, "ssi", $token, $expiry, $row['ID']);
                    mysqli_stmt_execute($stmt);

                    // Set cookie
                     setcookie("remember_token", $token, [
                        'expires' => time() + (7 * 24 * 60 * 60),
                        'path' => '/',
                        'secure' => false, // true if HTTPS
                        'httponly' => true,
                        'samesite' => 'Lax'
                        ]);
                }

                echo json_encode(["status" => "valid", "role" => "super-admin", "name" => $row['NAME'],
                "emp_id" => $row['ID'],
                "message" => "Login Successful"]);           
                exit();
            }
        }

        // Try employees table or admin
        $sql = "SELECT EMP_ID, NAME, EMAIL, PASSWORD, ROLE FROM employees WHERE EMAIL = ?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "s", $email);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        if($row = mysqli_fetch_assoc($result)) 
        {
            if (password_verify($password, $row['PASSWORD'])) 
            {
                if($row['ROLE'] === 'admin')
                    {
                        $_SESSION['ADMIN_ID'] = $row['EMP_ID'];
                    }
                    else{
                        $_SESSION['EMP_ID'] = $row['EMP_ID'];
                    }

                $_SESSION['NAME']    = $row['NAME'];
                $_SESSION['EMAIL'] = $row['EMAIL'];
                $_SESSION['ROLE']    = $row['ROLE'];

                if($remember)
                {
                    $token = bin2hex(random_bytes(32));
                    $expiry = date("Y-m-d H:i:s", strtotime("+7 days"));

                    // Save token in DB
                    $update = "UPDATE employees SET REMEMBER_TOKEN=?, TOKEN_EXPIRY=? WHERE EMP_ID=?";
                    $stmt = mysqli_prepare($Conn, $update);
                    mysqli_stmt_bind_param($stmt, "ssi", $token, $expiry, $row['EMP_ID']);
                    mysqli_stmt_execute($stmt);

                    setcookie("remember_token", $token, [
                        'expires' => time() + (7 * 24 * 60 * 60),
                        'path' => '/',
                        'secure' => false, // true if HTTPS
                        'httponly' => true,
                        'samesite' => 'Lax'
                        ]);
                }

                echo json_encode(["status" => "valid", "role" => $row['ROLE'], "name" => $row['NAME'], 
                "emp_id" => $row['EMP_ID'],
                "message" => "Login Successful"]);
                
                exit();
            }
        }
         echo json_encode(["status" => "invalid", "message" => "Invalid Credentials"]);
    }
?>