<?php

require "Connect.php";
require "Session.php";

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET");
header("Content-Type: application/json");
header("Access-Control-Allow-Credentials: true");

if (!isset($_SESSION['ADMIN_ID']) && !isset($_SESSION['SUPER_ADMIN_ID']))
{
    echo json_encode(["status" => "error","message" => "Unauthorized"]);
    exit();
}

/* GET ALL APPROVED + PENDING LEAVES */

$sql = "
SELECT
    START_DATE,
    END_DATE
FROM leaves
WHERE PENDING IN ('Waiting For Approval', 'Approved')";

$result = mysqli_query($Conn, $sql);

$calendar = [];

while ($row = mysqli_fetch_assoc($result))
{
    $start = new DateTime($row['START_DATE']);
    $end = new DateTime($row['END_DATE']);

    while ($start <= $end)
    {
        $date = $start->format('Y-m-d');

        if (!isset($calendar[$date]))
        {
            $calendar[$date] = 0;
        }

        $calendar[$date]++;

        $start->modify('+1 day');
    }
}

/*
    BUILD RESPONSE
*/

$output = [];

foreach ($calendar as $date => $count)
{
    if ($count == 1)
    {
        $color = "green";
    }

    else if ($count == 2)
    {
        $color = "yellow";
    }

    else if ($count >= 3)
    {
        $color = "red";
    }

    else
    {
        $color = "green";
    }

    $output[] = [
        "date" => $date,
        "count" => $count,
        "color" => $color
    ];
}

    echo json_encode($output);

?>