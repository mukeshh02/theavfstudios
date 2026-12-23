<?php
header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false]);
    exit;
}
$name = trim($_POST['nombre'] ?? '');
$email = trim($_POST['email'] ?? '');
$message = trim($_POST['mensaje'] ?? '');
if (!empty($_POST['web_url']) || $name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $message === '') {
    http_response_code(400);
    echo json_encode(['ok' => false]);
    exit;
}
$recipient = getenv('CONTACT_EMAIL');
if (!$recipient || !filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
    http_response_code(503);
    echo json_encode(['ok' => false]);
    exit;
}
$body = "Nombre: " . substr($name, 0, 120) . "\nEmail: " . $email .
    "\nPresupuesto: " . substr($_POST['presupuesto'] ?? '', 0, 120) .
    "\nServicio: " . substr($_POST['servicio'] ?? '', 0, 120) . "\n\n" . substr($message, 0, 5000);
$ok = mail($recipient, 'Contacto portfolio', $body, ['Reply-To' => $email]);
if (!$ok) http_response_code(503);
echo json_encode(['ok' => $ok]);
