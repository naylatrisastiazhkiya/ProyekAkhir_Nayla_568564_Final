<?php
require_once __DIR__ . '/../config/geoserver.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=120');

$layerMap = [
    'school'   => SCHOOL_LAYER,
    'road'     => ROAD_LAYER,
    'boundary' => BOUNDARY_LAYER,
];

$layerKey = $_GET['layer'] ?? '';
if (!isset($layerMap[$layerKey])) {
    http_response_code(400);
    echo json_encode(['error' => 'Parameter layer tidak valid. Gunakan school, road, atau boundary.']);
    exit;
}

$params = [
    'service'      => 'WFS',
    'version'      => '1.0.0',
    'request'      => 'GetFeature',
    'typeName'     => $layerMap[$layerKey],
    'outputFormat' => 'application/json',
    'srsName'      => 'EPSG:4326',
];

$cat = $_GET['category'] ?? '';
if ($layerKey === 'school' && in_array($cat, ['Tinggi', 'Sedang', 'Rendah'], true)) {
    $params['CQL_FILTER'] = "akses_jln = '$cat'";
}

$query = http_build_query($params);
$endpoints = array_values(array_unique([
    GEOSERVER_WFS,
    preg_replace('#/wms$#i', '/wfs', GEOSERVER_WMS),
]));

$context = stream_context_create([
    'http' => [
        'timeout'       => 10,
        'ignore_errors' => true,
    ],
]);

$body = false;
$decoded = null;
foreach ($endpoints as $endpoint) {
    $raw = @file_get_contents($endpoint . '?' . $query, false, $context);
    if ($raw === false) {
        continue;
    }
    $parsed = json_decode($raw, true);
    if (is_array($parsed) && isset($parsed['features']) && is_array($parsed['features'])) {
        $body = $raw;
        $decoded = $parsed;
        break;
    }
}

if ($body === false || $decoded === null) {
    http_response_code(502);
    echo json_encode([
        'error' => 'Layanan WFS GeoServer tidak merespons format GeoJSON. Pastikan GeoServer aktif dan WFS diizinkan.',
    ]);
    exit;
}

echo $body;
