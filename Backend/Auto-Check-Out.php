<?php

    // RUns the following code when you are using a server, cron job.
    require "Connect.php";

    date_default_timezone_set("Africa/Johannesburg");

    $sql = "UPDATE markattendance 
    SET CLOCK_OUT = '16:30:00'
    WHERE ACTUAL_DATE = CURDATE() 
    AND CLOCK_IN IS NOT NULL AND CLOCK_OUT IS NULL";
    
    mysqli_query($Conn, $sql);

    echo "Auto CheckOut Completed";

?>