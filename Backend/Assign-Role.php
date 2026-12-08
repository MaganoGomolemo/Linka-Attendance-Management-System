<?php
    require_once 'Connect.php';
    
    require "Session.php";

    if($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        if (!isset($_SESSION['SUPER_ADMIN_ID'])) // check For Super Admin 
        {
            echo json_encode(["status" => "error", "message" => "Super Admin Access Only"]);
            exit();
        }

        $data = json_decode(file_get_contents("php://input"), true);

        $user_id = (int)($data['user_id'] ?? 0);

        $new_role = trim($data['role'] ?? '');

        if (!in_array($new_role, ['admin', 'employee'])) 
        {
            echo json_encode(["status" => "error", "message" => "Invalid Role"]);
            exit();
        }

        $Updated = false;

        //Employees table
        $stmt = mysqli_prepare($Conn, "UPDATE employees SET ROLE = ? WHERE EMP_ID = ?");
        mysqli_stmt_bind_param($stmt, "si", $new_role, $user_id);
        mysqli_stmt_execute($stmt);

        if(mysqli_stmt_affected_rows($stmt) > 0) 
        {
            $Updated = true;
        }
        else
        {    
            // Try employer
            $stmt = mysqli_prepare($Conn, "UPDATE employer SET ROLE=? WHERE ID=?");
            mysqli_stmt_bind_param($stmt, "si", $new_role, $user_id);
            mysqli_stmt_execute($stmt);

            if(mysqli_stmt_affected_rows($stmt) > 0)
            {
                $Updated = true;
            }
        }

        if($Updated)
        {
            echo json_encode(["status" => "success", "message" => "Role Updated Successfully"]);
        }
        else
        {
            echo json_encode(["status" => "error", "message" => "User not found or no change made"]);
        } 
    }
    else
    {
        echo json_encode(["status" => "success", "message" => "Invalid Request"]);
    }    
?>