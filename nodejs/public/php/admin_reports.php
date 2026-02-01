<?php
session_start();
header('Content-Type: application/json');
require_once 'TeamB-iBuy/php/db.php';

// OPTIONAL: check if admin is logged in
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'Admin') {
    echo json_encode(['error' => 'Not authorized']);
    exit;
}

try {
    // Fetch reports with user name
    $stmt = $pdo->prepare("
        SELECT r.report_id, r.user_id, u.name AS user_name, r.subject, r.description, r.status, r.response, r.created_at, r.updated_at
        FROM reports r
        JOIN users u ON r.user_id = u.user_id
        ORDER BY r.created_at DESC
    ");
    $stmt->execute();
    $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($reports);
} catch(Exception $e) {
    error_log($e->getMessage());
    echo json_encode(['error' => 'Server error']);
}
?>
