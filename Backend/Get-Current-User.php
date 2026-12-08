<?php
    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

   // $User_ID = null; // just added

    $response = ["success" => false, "name" => "", "role" => ""];

    if (isset($_SESSION['EMP_ID']) && !empty($_SESSION['EMP_ID'])) 
    {
        $ID = (int)$_SESSION['EMP_ID'];
        $sql = "SELECT NAME FROM employees WHERE EMP_ID = ?";
        $response['role'] = 'employee';
    }
    else if(isset($_SESSION['ADMIN_ID']) && !empty($_SESSION['ADMIN_ID']))
    {
        $ID = (int)$_SESSION['ADMIN_ID'];
        $sql = "SELECT NAME FROM employees WHERE EMP_ID = ?";
        //$sql = "SELECT NAME FROM employer WHERE ID = ?";   // ← Fixed
        $response['role'] = 'admin';
    }
    else if (isset($_SESSION['SUPER_ADMIN_ID']) && !empty($_SESSION['SUPER_ADMIN_ID']))
    {
        $ID = (int)$_SESSION['SUPER_ADMIN_ID'];
        $sql = "SELECT NAME FROM employer WHERE ID = ?";
        $response['role'] = 'super-admin';
    }
    else
    {
        echo json_encode(["success" => false, "message" => "Not Signed-In"]);
        exit();
    }

        $stmtEmp = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmtEmp, "i", $ID);
        mysqli_stmt_execute($stmtEmp);
        $result =  mysqli_stmt_get_result($stmtEmp);

        if($row = mysqli_fetch_assoc($result))
        {
            $response = 
            [
                "success" => true,
                "name"    => $row['NAME'],
                "role"    => $response['role']
            ];
        }
         echo json_encode($response); 
?>