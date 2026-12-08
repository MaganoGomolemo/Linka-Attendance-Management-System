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

        $search = $data['search'] ?? '';

        // Check If The Name Exists In Db

        $sql = "SELECT NAME, EMAIL, PHONENUMBER, DEPARTMENT, ADDRESS FROM employees WHERE NAME LIKE ?";

        $stmt = mysqli_prepare($Conn, $sql);
    
        $Searching = "%" .$search . "%";

        mysqli_stmt_bind_param($stmt, "s", $Searching);

        mysqli_stmt_execute($stmt);

        $result = mysqli_stmt_get_result($stmt);

        $output = [];

        while ($row = mysqli_fetch_assoc($result)) 
        {
            $output[] = $row;
        }
        
        echo json_encode($output);
    }
?>