<?php

session_set_cookie_params([
    'lifetime' => 86400, // 24 hours
    'path' => '/', // IMPORTANT: Available to entire domain
    'domain' => $_SERVER['HTTP_HOST'], // Current domain
    'secure' => false, // Set to true if using HTTPS
    'httponly' => true,
    'samesite' => 'Lax'
]);

session_start();

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: " . $_SERVER['HTTP_ORIGIN'] ?? "http://localhost");
header("Access-Control-Allow-Credentials: true");

require_once 'C:/xampp/htdocs/TeamB-iBuy/php/db.php';

error_reporting(E_ALL);
ini_set('display_errors', 1);

$data = json_decode(file_get_contents("php://input"), true);
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$email || !$password) {
  echo json_encode(["success" => false, "error" => "Missing email or password."]);
  exit();
}

try {
  $stmt = $conn->prepare("SELECT user_id, name, email, password, role
                         FROM users
                         WHERE email = ? AND role = 'Admin' LIMIT 1");
  $stmt->bind_param("s", $email);
  $stmt->execute();
  $user = $stmt->get_result()->fetch_assoc();

  if ($user && password_verify($password, $user['password'])) {

    if ($user['role'] !== 'Admin') {
      echo json_encode(['error' => 'Access denied. Invalid user role.']);
      exit();
    }

    // Regenerate session ID for security
    session_regenerate_id(true);
    
    $_SESSION['admin_id'] = $user['user_id'];
    $_SESSION['admin_name'] = $user['name'];
    $_SESSION['role'] = 'Admin';
    $_SESSION['logged_in'] = true;

    echo json_encode([
      "success" => true,
      "redirect" => "/TeamB-iBuy/Admin/nodejs/public/adminOverview.html"

    ]);
  } else {
    echo json_encode([
      "success" => false,
      "error" => "Invalid credentials or not an admin."
    ]);
  }

} catch (PDOException $e) {
  echo json_encode([
    "success" => false,
    "error" => "Server error: " . $e->getMessage()
  ]);
}