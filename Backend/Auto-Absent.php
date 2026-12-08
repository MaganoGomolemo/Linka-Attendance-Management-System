<?php

    require "Connect.php";

    date_default_timezone_set("Africa/Johannesburg");

    /* Yesterday's date */
    $yesterday = date('Y-m-d', strtotime('-1 day'));

    /* Skip weekends if required */
    $day = date('N', strtotime($yesterday));

    if ($day >= 6)
    {
        exit();
    }

    /* Get all employees */
    $employees = mysqli_query($Conn, "SELECT EMP_ID FROM employees"); // UNION SELECT EMP_ID AS EMP_ID FROM employees");

    while ($emp = mysqli_fetch_assoc($employees))
    {
        $emp_id = $emp['EMP_ID'];

        /* Check if attendance already exists */
        $check = mysqli_prepare($Conn, "SELECT ATTENDANCE_ID FROM markattendance WHERE EMP_ID = ? AND ACTUAL_DATE = ?");

        mysqli_stmt_bind_param($check, "is", $emp_id, $yesterday );

        mysqli_stmt_execute($check);

        mysqli_stmt_store_result($check);

        if (mysqli_stmt_num_rows($check) == 0)
        {
            /* No attendance record found => Mark absent */

            $insert = mysqli_prepare( $Conn, "INSERT INTO markattendance (EMP_ID, ACTUAL_DATE, CLOCK_IN, CLOCK_OUT, STATE, IS_LATE, IS_HALF_DAY) 
            VALUES (?,?, '00:00:00', '00:00:00', 'Absent', 0, 0)");

            mysqli_stmt_bind_param($insert, "is", $emp_id, $yesterday);

            mysqli_stmt_execute($insert);
        }
    }

    echo "Absent records inserted successfully.";

?>