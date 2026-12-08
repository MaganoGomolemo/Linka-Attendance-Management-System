<?php

    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");
  
    if(isset($_SESSION['ID']) && !empty($_SESSION['ID'])) 
    {
        $sql = "UPDATE employer SET REMEMBER_TOKEN=NULL, TOKEN_EXPIRY=NULL WHERE ID=?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $_SESSION['ID']);
        mysqli_stmt_execute($stmt);
    }

    if(isset($_SESSION['EMP_ID']) && !empty($_SESSION['EMP_ID'])) 
    {
        $sql = "UPDATE employees SET REMEMBER_TOKEN=NULL, TOKEN_EXPIRY=NULL WHERE EMP_ID=?";
        $stmt = mysqli_prepare($Conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $_SESSION['EMP_ID']);
        mysqli_stmt_execute($stmt);
    }

    // Destroy Session
    session_unset();
    
    session_destroy();

    // Delete Cookie
    setcookie("remember_token", "", time() - 3600, "/", "",false,true); // deletes token

    // Message
    echo json_encode(["status" => "success", "message" => "You have Successfully Sign-Out"]);
?>