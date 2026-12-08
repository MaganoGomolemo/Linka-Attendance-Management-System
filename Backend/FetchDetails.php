<?php

    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'GET') 
    {   
        if (!isset($_SESSION['EMP_ID'])) 
        {
            echo json_encode(["status" => "error", "message" => "Not logged in"]);
            exit();
        }

        $data = json_decode(file_get_contents("php://input"), true);

        $Emp_ID = $_SESSION['EMP_ID'];

        $sql = "SELECT NAME, EMAIL FROM employees WHERE EMP_ID = ?";

        $stmt = mysqli_prepare($Conn, $sql);

        mysqli_stmt_bind_param($stmt, "i", $Emp_ID);

        mysqli_stmt_execute($stmt);

        $result = mysqli_stmt_get_result($stmt);

        $user = mysqli_fetch_assoc($result);

        if($user)
        {
            echo json_encode(["status" => "success","user" => $user]);
        }
        else
        {
            echo json_encode(["status" => "error","message" => "Admin not found"]);
        }
    }
?>