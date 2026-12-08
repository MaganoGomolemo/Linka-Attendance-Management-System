<?php

    require "Connect.php";

    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if(!isset($_SESSION['SUPER_ADMIN_ID']))
    {
        echo json_encode(["status" => "error", "message" => "Access Denied"]);
        exit();
    }

       // SUperAdmin Must not be abl to change his or her role

       $currentSuperId = (int)$_SESSION['SUPER_ADMIN_ID'];   // Get current super admin ID
    
        $sql = "SELECT EMP_ID as id, NAME as name, EMAIL as email, ROLE as role FROM employees WHERE ROLE != 'super-admin'
                UNION SELECT ID as id, NAME as name, EMAIL as email, ROLE as role FROM employer WHERE ROLE != 'super-admin' AND ID !=?";

        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $currentSuperId);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);        

        $Fetch = [];

        while($row = mysqli_fetch_assoc($result)) 
        {
            $Fetch[] = $row;
        }

        echo json_encode(["status" => "success", "users" => $Fetch]);
        
        exit();  
?>