<?php
    require "Connect.php";

    require "Session.php";
    
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");

    if (!isset($_SESSION['EMP_ID']) && !isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['SUPER_ADMIN_ID'])) 
    {
        echo json_encode(["status" => "invalid"]);
        exit();
    }

    $user = null;
    $role = null;
    $name = "";
    $email = "";

    if (isset($_SESSION['SUPER_ADMIN_ID'])) 
    {
        $role = "super-admin";
        
        $id = $_SESSION['SUPER_ADMIN_ID'];

        $sql = "SELECT NAME, EMAIL FROM employer WHERE ID = ?";

        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        if ($row = mysqli_fetch_assoc($result))
        {
            $name = $row['NAME'];
            $email = $row['EMAIL'];
        }
    } 
    else if (isset($_SESSION['ADMIN_ID'])) 
    {
        $role = "admin";
        $id = $_SESSION['ADMIN_ID'];
        $sql = "SELECT NAME, EMAIL FROM employees WHERE EMP_ID = ? AND ROLE = 'admin'";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
            
        if ($row = mysqli_fetch_assoc($result)) 
        {
            $name = $row['NAME'];
            $email = $row['EMAIL'];
        }
    } 
    else if (isset($_SESSION['EMP_ID'])) 
    {
        $role = "employee";
        $id = $_SESSION['EMP_ID'];
        $sql = "SELECT NAME, EMAIL FROM employees WHERE EMP_ID = ?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        if ($row = mysqli_fetch_assoc($result)) 
        {
            $name = $row['NAME'];
            $email = $row['EMAIL'];
        }
    }

    echo json_encode(["status" => "valid", "role" => $role, "name" => $name, "email" => $email]);

?>