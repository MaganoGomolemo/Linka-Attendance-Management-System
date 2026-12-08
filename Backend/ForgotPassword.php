<?php
    require_once "Connect.php";
    //require_once "Session.php"; 

    header("Content-Type: application/json");
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Methods: POST");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $data = json_decode(file_get_contents("php://input"), true);
        $email = trim($data['email'] ?? '');

        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) 
        {
            echo json_encode(["status" => "error", "message" => "Valid email is required"]);
            exit();
        }

        // Check in both tables
        $sql = "SELECT ID as user_id, EMAIL, NAME, 'employer' as user_type FROM employer WHERE EMAIL = ?
                UNION
                SELECT EMP_ID as user_id, EMAIL, NAME, 'employee' as user_type FROM employees WHERE EMAIL = ?";
        
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "ss", $email, $email);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        if ($row = mysqli_fetch_assoc($result)) 
        {
            
            // Generate secure reset token
            $token = bin2hex(random_bytes(32));
            $expiry = date("Y-m-d H:i:s", strtotime("+1 hour"));

            // Save token
            if ($row['user_type'] === 'employer') 
            {
                $update = "UPDATE employer SET RESET_TOKEN = ?, RESET_EXPIRY = ? WHERE ID = ?";
                $stmt2 = mysqli_prepare($Conn, $update);
                mysqli_stmt_bind_param($stmt2, "ssi", $token, $expiry, $row['user_id']);
            } 
            else
            {
                $update = "UPDATE employees SET RESET_TOKEN = ?, RESET_EXPIRY = ? WHERE EMP_ID = ?";
                $stmt2 = mysqli_prepare($Conn, $update);
                mysqli_stmt_bind_param($stmt2, "ssi", $token, $expiry, $row['user_id']);
            }

            mysqli_stmt_execute($stmt2);

            // Reset Link (change domain in production)
            $resetLink = "http://localhost:3000/reset-password?token=" . $token . "&email=" . urlencode($row['EMAIL']);

            // Send Email
            $to = $row['EMAIL'];
            $subject = "Password Reset Request - Linka";
            $message = "
            <html>
            <head> <title> Password Reset </title> </head>
            <body>
                <h2>Hello {$row['NAME']},</h2>
                <p>You requested a password reset.</p>
                <p><a href='{$resetLink}' style='background:#7c3aed;color:white;padding:12px 20px;text-decoration:none;border-radius:8px;'>Reset My Password</a></p>
                <p>This link will expire in 1 hour.</p>
                <p>If you didn't request this, ignore this email.</p>
            </body>
            </html>";

            $headers = "MIME-Version: 1.0" . "\r\n";
            $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
            $headers .= "From: no-reply@yourdomain.com" . "\r\n";

            if (mail($to, $subject, $message, $headers)) 
            {
                echo json_encode(["status" => "success", "message" => "Reset link has been sent to your email."]);
            } 
            else 
            {
                echo json_encode(["status" => "error", "message" => "Failed to send email. Try again later."]);
            }
        } 
        else 
        {
            echo json_encode(["status" => "success", "message" => "If an account exists with this email, a reset link has been sent."]);
        }
    } 
    else 
    {
        echo json_encode(["status" => "error", "message" => "Invalid request method"]);
    }
?>