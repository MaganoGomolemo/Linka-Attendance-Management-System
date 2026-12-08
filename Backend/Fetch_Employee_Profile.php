<?php

    require "Connect.php";

    require "Session.php"; // remove anaytime

    error_reporting(E_ALL);

    ini_set('display_errors', 1);

    header("Access-Control-Allow-Origin: http://localhost:3000");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Allow-Methods: POST");
    header("Content-Type: application/json");
    header("Access-Control-Allow-Credentials: true");

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['EMP_ID']) || empty($data['EMP_ID'])) 
    {
        echo json_encode(['error' => 'EMP_ID is required']);
        exit;
    }

    $EMP_ID = $data['EMP_ID'];

    $sql = "SELECT * FROM employees WHERE EMP_ID = ?";

    $stmt = mysqli_prepare($Conn, $sql);

    if (!$stmt) 
    {
        echo json_encode(['error' => 'Prepare failed: ' . mysqli_error($Conn)]);
        exit;
    }

    mysqli_stmt_bind_param($stmt, "i", $EMP_ID); 
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);

    $row = mysqli_fetch_assoc($result);

    if ($row) 
    {
        // Map database columns (usually UPPERCASE) to your React state keys (lowercase)
        
        echo json_encode(
        [
            'EMP_ID'      => $row['EMP_ID'] ?? '',
            'name'        => $row['NAME'] ?? $row['name'] ?? '',        
            'email'       => $row['EMAIL'] ?? $row['email'] ?? '',
            'phonenumber' => $row['PHONENUMBER'] ?? $row['phonenumber'] ?? $row['PHONE'] ?? '',
            'department'  => $row['DEPARTMENT'] ?? $row['department'] ?? '',
            'address'     => $row['ADDRESS'] ?? $row['HOME_ADDRESS'] ?? $row['address'] ?? ''
        ]);
    } 
    else 
    {
        echo json_encode(['error' => 'Employee not found', 'EMP_ID' => $EMP_ID]);
    }
?>