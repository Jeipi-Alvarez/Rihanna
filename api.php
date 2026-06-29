<?php
header('Content-Type: application/json');

$db_file = 'db.json';

// Si la solicitud es GET, devolvemos los datos
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($db_file)) {
        echo file_get_contents($db_file);
    } else {
        echo '[]';
    }
    exit;
}

// Si la solicitud es POST, guardamos los datos
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Obtener los datos JSON del cuerpo de la petición
    $json = file_get_contents('php://input');
    
    // Validar que sea un JSON válido
    if (json_decode($json) !== null) {
        file_put_contents($db_file, $json);
        echo json_encode(['status' => 'success']);
    } else {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Invalid JSON']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
?>
