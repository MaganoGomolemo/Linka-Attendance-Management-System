<?php

    require "Connect.php";
    
    require "Session.php";

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: GET, OPTIONS");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') 
    {
        http_response_code(200);
        exit();
    }

    if (!isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['SUPER_ADMIN_ID']))
    {
        echo json_encode(["status" => "error", "message" => "Unauthorized"]);
        exit();
    }

    try
    {
        $currentMonth = date('m');
        $currentYear = date('Y');

       /* $startDate = date('Y-m-01'); // Replace = date('Y-m-01') with date('Y-m-t')
        $endDate = date('Y-m-t');

        $sqlEmployees = "SELECT EMP_ID, NAME, ROLE, JOIN_DATE FROM employees";

        $resultEmployees = mysqli_query($Conn, $sqlEmployees);

        $output = [];*/

        /*while ($employee = mysqli_fetch_assoc($resultEmployees))
        {*/
           /* $empId = $employee['EMP_ID'];

            $joinDate = $employee['JOIN_DATE'];

            $absentDays = 0;

            $joinDate = !empty($employee['JOIN_DATE']) ? $employee['JOIN_DATE'] : $startDate;

            $periodStart = new DateTime(max($startDate, $joinDate));

            $periodEnd = new DateTime($endDate);*/

           /* while ($periodStart <= $periodEnd)
            {*/
                //$date = $periodStart->format('Y-m-d');

               // $dayOfWeek = $periodStart->format('N');

                /* SKIP WEEKENDS */
               /* if ($dayOfWeek >= 6)
                {
                    $periodStart->modify('+1 day');
                    continue;
                }*/

                /* SKIP HOLIDAYS */
                /*$holidaySql = "SELECT HOLIDAY_ID FROM holidays WHERE HOLIDAY_DATE = ?";

                $holidayStmt = mysqli_prepare($Conn, $holidaySql);

                mysqli_stmt_bind_param($holidayStmt, "s", $date);

                mysqli_stmt_execute($holidayStmt);

                mysqli_stmt_store_result($holidayStmt);

                if (mysqli_stmt_num_rows($holidayStmt) > 0)
                {
                    mysqli_stmt_close($holidayStmt);

                    $periodStart->modify('+1 day');
                    continue;
                }*/

               // mysqli_stmt_close($holidayStmt);

                /* SKIP APPROVED LEAVE */
                /*$leaveSql = "SELECT LEAVE_ID FROM leaves WHERE EMP_ID = ? AND PENDING = 'Approved' AND DATE(?) BETWEEN DATE(START_DATE) 
                AND DATE(END_DATE)";

                $leaveStmt = mysqli_prepare($Conn, $leaveSql);

                mysqli_stmt_bind_param($leaveStmt, "is", $empId, $date);

                mysqli_stmt_execute($leaveStmt);

                mysqli_stmt_store_result($leaveStmt);*/

               /* if (mysqli_stmt_num_rows($leaveStmt) > 0)
                {
                    mysqli_stmt_close($leaveStmt);

                    $periodStart->modify('+1 day');
                    continue;
                }*/

               // mysqli_stmt_close($leaveStmt);

                /* CHECK ATTENDANCE */
                $attendanceSql = "SELECT  e.EMP_ID,
                    e.NAME,
                    e.ROLE,
                    COUNT(ma.ATTENDANCE_ID) AS ABSENT_DAYS
                FROM employees e
                LEFT JOIN markattendance ma
                    ON e.EMP_ID = ma.EMP_ID
                    AND ma.STATE = 'Absent'
                    AND MONTH(ma.ACTUAL_DATE) = ?
                    AND YEAR(ma.ACTUAL_DATE) = ?
                GROUP BY e.EMP_ID, e.NAME, e.ROLE
                HAVING ABSENT_DAYS >= 3
                ORDER BY ABSENT_DAYS DESC
                ";

                $attendanceStmt = mysqli_prepare($Conn, $attendanceSql);

                mysqli_stmt_bind_param($attendanceStmt, "ii", $currentMonth, $currentYear);

                mysqli_stmt_execute($attendanceStmt);

                $result = mysqli_stmt_get_result($attendanceStmt);

                $output = [];

                while($row = mysqli_fetch_assoc($result))
                {
                    $output[] = $row;
                }
                
                echo json_encode($output);
            /*}*/
        /*}  */
    }
    catch (Exception $e)
    {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
    // According to chatgpt i must remove the sql code $attendnace sql You don't need employee loop ,day loop, holiday loop, attendance loop ,
    // because absent records already exist in markattendance. 
?>