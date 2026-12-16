<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$conn = new mysqli("localhost", "root", "", "service_center");
$result = $conn->query("SELECT * FROM employees");

$employees = [];
while($row = $result->fetch_assoc()) {
    $employees[] = $row;
}

echo json_encode($employees, JSON_UNESCAPED_UNICODE);
?>
