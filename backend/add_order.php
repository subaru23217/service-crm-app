<?php
// Разрешаем запросы с React (CORS)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Браузер сначала отправляет проверочный запрос OPTIONS — отвечаем ему ОК
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$conn = new mysqli("localhost", "root", "", "service_center");

// Получаем JSON от React
$data = json_decode(file_get_contents("php://input"), true);

if (!empty($data['client_name']) && !empty($data['device'])) {
    // 1. Сначала сохраняем клиента
    $stmtClient = $conn->prepare("INSERT INTO clients (name, phone) VALUES (?, ?)");
    $stmtClient->bind_param("ss", $data['client_name'], $data['phone']);
    $stmtClient->execute();
    $clientId = $conn->insert_id; // Получаем ID только что созданного клиента

    // 2. Затем создаем саму заявку
    $employeeId = !empty($data['employee_id']) ? $data['employee_id'] : null;
    $price = !empty($data['price']) ? $data['price'] : 0;

    $stmtOrder = $conn->prepare("INSERT INTO orders (client_id, employee_id, device, problem, price) VALUES (?, ?, ?, ?, ?)");
    $stmtOrder->bind_param("iissd", $clientId, $employeeId, $data['device'], $data['problem'], $price);

    if ($stmtOrder->execute()) {
        echo json_encode(["success" => true, "order_id" => $conn->insert_id]);
    } else {
        echo json_encode(["success" => false, "error" => $conn->error]);
    }
} else {
    echo json_encode(["success" => false, "error" => "Заполните обязательные поля"]);
}
?>
