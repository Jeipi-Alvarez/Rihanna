<?php
header('Content-Type: application/json');

$db_file = 'settings.json';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($db_file)) {
        echo file_get_contents($db_file);
    } else {
        echo '{"rsvpPhone": "529990000000", "wishesPhone": "529990000000"}';
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $json = file_get_contents('php://input');
    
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
