<?php
require_once __DIR__ . '/../config/database.php';

$schools = [];
if (!$db_error) {
    try {
        $result = $conn->query('SELECT * FROM sekolah_smp');
        while ($row = $result->fetch_assoc()) {
            $schools[] = array_change_key_case($row, CASE_LOWER);
        }
    } catch (Throwable $e) {
        $db_error = true;
        error_log($e->getMessage());
    }
}

function esc($value): string {
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function category(array $row): string {
    return ucfirst(strtolower(trim((string)($row['akses_jln'] ?? $row['akses_jalan'] ?? 'Tidak valid'))));
}

function distance(array $row): string {
    $d = $row['near_dist'] ?? null;
    return is_numeric($d) && (float)$d >= 0
        ? number_format((float)$d, 2, ',', '.') . ' m'
        : 'Tidak tersedia';
}

function formatMeter(?float $d): string {
    return $d !== null ? number_format($d, 1, ',', '.') . ' m' : '—';
}

function pct($n, $total): string {
    return $total ? number_format($n / $total * 100, 1, ',', '.') : '0';
}

$total = count($schools);
$counts = ['Tinggi' => 0, 'Sedang' => 0, 'Rendah' => 0];
$kecamatanCounts = [];
$statusCounts = [];
$validDistances = [];
$closestSchool = null;
$farthestSchool = null;

foreach ($schools as $school) {
    $c = category($school);
    if (isset($counts[$c])) {
        $counts[$c]++;
    }

    $kec = trim((string)($school['kecamatan'] ?? ''));
    if ($kec !== '') {
        $kecamatanCounts[$kec] = ($kecamatanCounts[$kec] ?? 0) + 1;
    }

    $st = ucfirst(strtolower(trim((string)($school['status'] ?? ''))));
    if ($st !== '') {
        $statusCounts[$st] = ($statusCounts[$st] ?? 0) + 1;
    }

    $d = $school['near_dist'] ?? null;
    if (is_numeric($d) && (float)$d >= 0) {
        $val = (float)$d;
        $validDistances[] = $val;
        if ($closestSchool === null || $val < $closestSchool['dist']) {
            $closestSchool = [
                'nama' => (string)($school['nama'] ?? 'SMP'),
                'dist' => $val,
            ];
        }
        if ($farthestSchool === null || $val > $farthestSchool['dist']) {
            $farthestSchool = [
                'nama' => (string)($school['nama'] ?? 'SMP'),
                'dist' => $val,
            ];
        }
    }
}

arsort($kecamatanCounts);
$kecamatanTotal = count($kecamatanCounts);
$topKecamatan = array_slice($kecamatanCounts, 0, 5, true);

$minDist = null;
$maxDist = null;
$avgDist = null;
$medianDist = null;

if (!empty($validDistances)) {
    sort($validDistances);
    $nDist = count($validDistances);
    $minDist = $validDistances[0];
    $maxDist = $validDistances[$nDist - 1];
    $avgDist = array_sum($validDistances) / $nDist;
    $mid = intdiv($nDist, 2);
    $medianDist = ($nDist % 2 === 1)
        ? $validDistances[$mid]
        : ($validDistances[$mid - 1] + $validDistances[$mid]) / 2;
}
