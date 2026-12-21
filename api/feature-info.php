<?php
require_once __DIR__ . '/../config/geoserver.php';
header('Content-Type: application/json; charset=utf-8');

$layerMap = [
    'school' => SCHOOL_LAYER,
    'road'   => ROAD_LAYER,
];
$layerKey = $_GET['layer'] ?? 'school';
if (!isset($layerMap[$layerKey])) {
    http_response_code(400);
    echo '{"error":"Layer tidak valid"}';
    exit;
}
$targetLayer = $layerMap[$layerKey];

$bbox = $_GET['bbox'] ?? '';
if (!preg_match('/^-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?){3}$/D', $bbox)) {
    http_response_code(400);
    echo '{"error":"BBOX tidak valid"}';
    exit;
}

$values = [];
foreach (['width', 'height', 'x', 'y'] as $key) {
    $n = filter_input(INPUT_GET, $key, FILTER_VALIDATE_INT);
    if ($n === false || $n === null || $n < 0 || $n > 8192) {
        http_response_code(400);
        echo '{"error":"Parameter tidak valid"}';
        exit;
    }
    $values[$key] = $n;
}

if ($values['width'] < 1 || $values['height'] < 1 || $values['x'] >= $values['width'] || $values['y'] >= $values['height']) {
    http_response_code(400);
    echo '{"error":"Dimensi tidak valid"}';
    exit;
}

$params = array_merge([
    'service'       => 'WMS',
    'version'       => '1.1.1',
    'request'       => 'GetFeatureInfo',
    'layers'        => $targetLayer,
    'query_layers'  => $targetLayer,
    'styles'        => '',
    'srs'           => 'EPSG:3857',
    'bbox'          => $bbox,
    'format'        => 'image/png',
    'info_format'   => 'application/json',
    'feature_count' => 5,
    'buffer'        => 10,
], $values);

$cat = $_GET['category'] ?? '';
if ($layerKey === 'school' && in_array($cat, ['Tinggi', 'Sedang', 'Rendah'], true)) {
    $params['CQL_FILTER'] = "akses_jln = '$cat'";
}

$context = stream_context_create([
    'http' => [
        'timeout'       => 6,
        'ignore_errors' => true,
    ],
]);

$body = @file_get_contents(GEOSERVER_WMS . '?' . http_build_query($params), false, $context);
if ($body === false || !is_array(json_decode($body, true))) {
    http_response_code(502);
    echo '{"error":"GeoServer tidak memberikan respons JSON. Periksa server dan konfigurasi layer."}';
    exit;
}

echo $body;
