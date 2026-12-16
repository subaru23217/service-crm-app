<?php
// Разрешаем React-приложению делать запросы к этому скрипту (CORS)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$conn = new mysqli("localhost", "root", "", "service_center");

$sql = "SELECT orders.*, clients.name AS client_name, clients.phone, employees.name AS employee_name 
        FROM orders 
        LEFT JOIN clients ON orders.client_id = clients.id 
        LEFT JOIN employees ON orders.employee_id = employees.id
        ORDER BY orders.id DESC";

$result = $conn->query($sql);
$orders = [];

while($row = $result->fetch_assoc()) {
    $orders[] = $row;
}

echo json_encode($orders, JSON_UNESCAPED_UNICODE);
?>
