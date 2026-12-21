<?php
// Konfigurasi MySQL lokal. Sesuaikan jika pengaturan XAMPP berbeda.
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'jogja_schoolsafe';
$conn = null;
$db_error = false;
try {
    $conn = new mysqli($host, $username, $password, $database);
    $conn->set_charset('utf8mb4');
} catch (Throwable $e) {
    $db_error = true;
    error_log('Jogja SchoolSafe: ' . $e->getMessage());
}
