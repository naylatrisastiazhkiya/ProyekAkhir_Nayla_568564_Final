<?php
require 'includes/data.php';
$pageTitle = 'Data Sekolah';
$active = 'data.php';
require 'includes/header.php';
?>
<main class="app-width inner-page">
  <div class="page-heading">
    <div>
      <div class="eyebrow dark">DATA PENDIDIKAN</div>
      <h1>Daftar SMP Kota Yogyakarta</h1>
      <p>Identitas sekolah dan jarak terdekat terhadap koridor jalan utama yang tersimpan di database MySQL.</p>
    </div>
    <a class="btn btn-outline-primary" href="map.php">Lihat di peta ↗</a>
  </div>

  <?php if ($db_error): ?>
    <p class="alert alert-warning">Database belum terhubung. Periksa pengaturan MySQL pada <code>config/database.php</code>.</p>
  <?php endif; ?>

  <div class="data-summary-chips" aria-label="Ringkasan kategori">
    <span class="summary-chip">Total: <strong><?= $total ?></strong></span>
    <span class="summary-chip tinggi"><i class="dot tinggi"></i> Tinggi: <strong><?= $counts['Tinggi'] ?></strong></span>
    <span class="summary-chip sedang"><i class="dot sedang"></i> Sedang: <strong><?= $counts['Sedang'] ?></strong></span>
    <span class="summary-chip rendah"><i class="dot rendah"></i> Rendah: <strong><?= $counts['Rendah'] ?></strong></span>
  </div>

  <section class="panel data-panel">
    <div class="table-controls">
      <div>
        <strong><?= $total ?> sekolah</strong>
        <small id="resultsCount" class="d-block text-secondary">Menampilkan semua hasil</small>
      </div>
      <input id="searchSchool" type="search" class="form-control" placeholder="Cari nama, NPSN, kecamatan..." aria-label="Cari sekolah">
      <select id="tableCategory" class="form-select" aria-label="Filter kategori">
        <option value="">Semua kategori</option>
        <option value="Tinggi">Tinggi</option>
        <option value="Sedang">Sedang</option>
        <option value="Rendah">Rendah</option>
      </select>
      <button id="exportCsv" class="btn btn-primary" type="button">Ekspor CSV</button>
    </div>

    <div class="table-responsive">
      <table id="schoolTable" class="table table-hover align-middle">
        <thead>
          <tr>
            <th>NPSN</th>
            <th>Nama sekolah</th>
            <th>Status</th>
            <th>Kecamatan</th>
            <th>Kelurahan</th>
            <th>Jarak jalan</th>
            <th>Akses</th>
            <th data-no-export="true">Peta</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($schools as $s): $cat = category($s); $npsnVal = trim((string)($s['npsn'] ?? '')); ?>
            <tr data-category="<?= esc($cat) ?>">
              <td class="numeric"><?= esc($npsnVal) ?></td>
              <td class="school-name"><?= esc($s['nama'] ?? '') ?></td>
              <td><?= esc($s['status'] ?? '') ?></td>
              <td><?= esc($s['kecamatan'] ?? '') ?></td>
              <td><?= esc($s['kelurahan'] ?? '') ?></td>
              <td class="numeric"><?= esc(distance($s)) ?></td>
              <td><span class="category-badge <?= esc(strtolower($cat)) ?>"><?= esc($cat) ?></span></td>
              <td data-no-export="true">
                <?php if ($npsnVal !== ''): ?>
                  <a class="table-map-link" href="map.php?npsn=<?= urlencode($npsnVal) ?>" title="Tampilkan lokasi di peta">Peta ↗</a>
                <?php else: ?>
                  <a class="table-map-link" href="map.php" title="Buka peta">Peta ↗</a>
                <?php endif; ?>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      <p id="emptyTable" class="text-center p-4" hidden>Tidak ada sekolah yang cocok dengan pencarian.</p>
    </div>
  </section>
</main>
<?php require 'includes/footer.php'; ?>
