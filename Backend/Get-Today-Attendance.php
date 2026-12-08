<?php

    require "Connect.php";
    
    require "Session.php";

    header("Content-Type: application/json");

    if(isset($_SESSION['EMP_ID']))
    {
        $emp_id = $_SESSION['EMP_ID'];
    }
    else if(isset($_SESSION['ADMIN_ID']))
    {
        $emp_id = $_SESSION['ADMIN_ID'];
    }
    else
    {
        echo json_encode(["status" => "Not Logged In"]);
        exit();
    }

    $today = date('Y-m-d');

    $sql = "SELECT * FROM markattendance WHERE EMP_ID = ? AND ACTUAL_DATE = ? LIMIT 1";

    $stmt = mysqli_prepare($Conn, $sql);
    mysqli_stmt_bind_param($stmt, "is", $emp_id, $today);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);

    if($row = mysqli_fetch_assoc($result))
    {
        echo json_encode(["status"=>"success","record"=>$row]);
    }
    else
    {
        echo json_encode(["status"=>"Not Found"]);
    }

    // This code is for temprorary since i am using xammpp| When a website on a live server, removing the below and use the code on that is on 
    // Auto-Check-Out.php via cron or linux server so that it can run automatically 

    /*$currentTime = date('H:i:s');

    if($currentTime >= '16:30:01')
    {
        mysqli_query($Conn,"UPDATE markattendance SET CLOCK_OUT='16:30:01' WHERE ACTUAL_DATE=CURDATE() AND CLOCK_IN IS NOT NULL AND CLOCK_OUT IS NULL");
    }*/
?>