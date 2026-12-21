<?php require_once __DIR__ . '/../config/geoserver.php'; ?>
<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jogja School Safe WebGIS Interactive</title>
<meta name="description" content="Jogja School Safe WebGIS Interactive menyajikan persebaran SMP dan kedekatannya terhadap jaringan jalan utama di Kota Yogyakarta.">
<meta name="theme-color" content="#174a43">
<link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg?v=20261220">
<link rel="icon" type="image/png" sizes="128x128" href="assets/img/favicon.png?v=20261220">
<link rel="shortcut icon" href="assets/img/favicon.ico?v=20261220">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" rel="stylesheet">
<link href="https://cdnjs.cloudflare.com/ajax/libs/leaflet.fullscreen/4.0.0/Control.FullScreen.css" rel="stylesheet">
<link href="assets/css/style.css" rel="stylesheet">
</head>
<body>
<header class="site-header" id="siteHeader">
  <nav class="navbar navbar-expand-md app-width" aria-label="Navigasi utama">
    <a class="navbar-brand brand" href="index.php" aria-label="Jogja School Safe WebGIS Interactive">
      <span class="brand-mark" aria-hidden="true">
        <img src="assets/img/jogja-school-safe-mark.svg" width="46" height="46" alt="">
      </span>
      <span class="brand-text">
        Jogja <span class="brand-accent">School Safe</span>
        <small>WEBGIS INTERACTIVE</small>
      </span>
    </a>
    <button class="navbar-toggler" id="navToggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Buka menu navigasi">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse justify-content-end" id="mainNav">
      <div class="navbar-nav gap-md-1">
        <?php foreach (['index.php' => 'Beranda', 'map.php' => 'Peta', 'data.php' => 'Data Sekolah'] as $url => $label): ?>
          <a class="nav-link <?= ($active ?? '') === $url ? 'active' : '' ?>" <?= ($active ?? '') === $url ? 'aria-current="page"' : '' ?> href="<?= $url ?>"><?= $label ?></a>
        <?php endforeach; ?>
      </div>
    </div>
  </nav>
</header>
