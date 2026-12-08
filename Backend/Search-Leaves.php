<?php
    require "Connect.php";
    require "Session.php";
    //session_start();

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

    // Session Check
    if (!isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['EMP_ID'])  && !isset($_SESSION['SUPER_ADMIN_ID'])) {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit();
}

    //if ($_SERVER['REQUEST_METHOD'] === 'POST') 
    
        $data = json_decode(file_get_contents("php://input"), true);

        $search = trim($data['search'] ?? '');

        if (empty($search)) {
    echo json_encode([]);
    exit();
}

        // Check If The Name Exists In Db

         $Searching = "%" .$search . "%";

       /*$sql = "SELECT l.*, e.NAME as EMPLOYEE_NAME
        FROM leaves l 
        JOIN employees e ON l.EMP_ID = e.EMP_ID
        WHERE e.NAME LIKE ? ORDER BY l.APPLIED_DATE DESC ";*/

        //ADMIN 
if (isset($_SESSION['ADMIN_ID']))
{
    $sql = "
    SELECT 
        l.LEAVE_ID,
        l.EMP_ID,
        e.NAME as EMPLOYEE_NAME,
        l.START_DATE,
        l.END_DATE,
        l.APPLIED_DATE,
        l.DURATION,
        l.LEAVE_TYPE,
        l.PENDING,
        l.APPROVED_BY,
        l.ACTION_DATE
    FROM leaves l
    INNER JOIN employees e 
        ON l.EMP_ID = e.EMP_ID
    WHERE e.ROLE IN ('employee', 'admin')
    AND e.NAME LIKE ?
    ORDER BY l.APPLIED_DATE DESC
    ";
}
// ===== SUPER ADMIN =====
else
{
    $sql = "
    SELECT 
        l.LEAVE_ID,
        l.EMP_ID,
        COALESCE(e.NAME, em.NAME) as EMPLOYEE_NAME,
        l.START_DATE,
        l.END_DATE,
        l.APPLIED_DATE,
        l.DURATION,
        l.LEAVE_TYPE,
        l.PENDING,
        l.APPROVED_BY,
        l.ACTION_DATE
    FROM leaves l
    LEFT JOIN employees e 
        ON l.EMP_ID = e.EMP_ID
    LEFT JOIN employer em 
        ON l.EMP_ID = em.ID
    WHERE 
        e.NAME LIKE ?
        OR em.NAME LIKE ?
    ORDER BY l.APPLIED_DATE DESC
    ";
}

        $stmt = mysqli_prepare($Conn, $sql);

        if(isset($_SESSION['ADMIN_ID']))
            {
        mysqli_stmt_bind_param($stmt, "s", $Searching);
            }

            else{
                 mysqli_stmt_bind_param($stmt, "ss", $Searching, $Searching);
            }

        mysqli_stmt_execute($stmt);

        $result = mysqli_stmt_get_result($stmt);

        $output = [];

        while ($row = mysqli_fetch_assoc($result)) 
        {
            $output[] = $row;
        }
        
        echo json_encode($output);
?>