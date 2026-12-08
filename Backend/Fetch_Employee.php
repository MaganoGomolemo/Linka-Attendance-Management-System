<?php

    require "Connect.php";

    //session_start();

    require "Session.php";
    
    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    {
        $sql = "SELECT EMP_ID, NAME, EMAIL, PHONENUMBER, DEPARTMENT, ADDRESS FROM employees"; 
        
        $result = mysqli_query($Conn, $sql); 
        
        $data = [];

        while($row = mysqli_fetch_assoc($result))
        {
            $data[] = $row;
        }
        echo json_encode($data);
    }
?>