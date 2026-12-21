<?php
require 'includes/data.php';
$pageTitle = 'Peta Interaktif';
$active = 'map.php';
require 'includes/header.php';
?>
<main class="app-width inner-page">
  <div class="page-heading">
    <div>
      <div class="eyebrow dark">EKSPLORASI SPASIAL</div>
      <h1>Peta Aksesibilitas SMP</h1>
      <p>Amati sebaran bangunan sekolah, sorot ruas jalan utama, dan sesuaikan tampilan basemap sesuai kebutuhan.</p>
    </div>
    <a class="btn btn-outline-primary" href="data.php">Buka data sekolah ↗</a>
  </div>

  <div class="map-shell">
    <aside class="map-sidebar" aria-label="Panel kontrol peta">
      <div class="sidebar-block">
        <label for="mapSearchSchool" class="control-label">Cari sekolah di peta</label>
        <div class="map-search-wrap">
          <input id="mapSearchSchool" type="search" class="form-control" placeholder="Ketik nama SMP atau NPSN..." autocomplete="off" aria-label="Cari sekolah di peta">
          <div id="mapSearchResults" class="map-search-results" role="listbox" hidden></div>
        </div>
      </div>

      <hr>

      <div class="sidebar-block">
        <h2>Layer Peta</h2>
        <small>Atur visibilitas lapisan tematik.</small>
        <label class="layer-toggle"><input type="checkbox" checked data-layer="school"> Lokasi &amp; akses SMP</label>
        <label class="layer-toggle"><input type="checkbox" checked data-layer="road"> Jaringan jalan utama</label>
        <label class="layer-toggle"><input type="checkbox" checked data-layer="boundary"> Batas administrasi</label>
      </div>

      <hr>

      <div class="sidebar-block">
        <div class="filter-head">
          <label for="categoryFilter" class="control-label mb-0">Filter aksesibilitas</label>
          <span id="visibleSchoolCount" class="count-pill"><?= $total ? $total . ' SMP' : '' ?></span>
        </div>
        <select id="categoryFilter" class="form-select">
          <option value="">Semua kategori</option>
          <option value="Tinggi">Tinggi (0–100 m)</option>
          <option value="Sedang">Sedang (&gt;100–500 m)</option>
          <option value="Rendah">Rendah (&gt;500 m)</option>
        </select>
      </div>

      <hr>

      <div class="sidebar-block">
        <h2>Legenda</h2>
        <div class="legend-group-title">Bangunan Sekolah (SMP)</div>
        <div class="legend-row">
          <span class="legend-school-icon tinggi" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 5l9 5.5"/><path d="M5 9.8V19h14V9.8"/><path d="M10 19v-5h4v5"/></svg>
          </span>
          <span>Tinggi · 0–100 m</span>
        </div>
        <div class="legend-row">
          <span class="legend-school-icon sedang" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 5l9 5.5"/><path d="M5 9.8V19h14V9.8"/><path d="M10 19v-5h4v5"/></svg>
          </span>
          <span>Sedang · &gt;100–500 m</span>
        </div>
        <div class="legend-row">
          <span class="legend-school-icon rendah" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 5l9 5.5"/><path d="M5 9.8V19h14V9.8"/><path d="M10 19v-5h4v5"/></svg>
          </span>
          <span>Rendah · &gt;500 m</span>
        </div>

        <div class="legend-group-title">Jaringan Jalan Utama</div>
        <div class="legend-row"><i class="road-swatch trunk"></i><span>Trunk (Arteri)</span></div>
        <div class="legend-row"><i class="road-swatch primary"></i><span>Primary (Utama)</span></div>
        <div class="legend-row"><i class="road-swatch secondary"></i><span>Secondary (Sekunder)</span></div>

        <div class="legend-group-title">Wilayah</div>
        <div class="legend-row"><i class="polygon-swatch"></i><span>Batas administrasi</span></div>
      </div>

      <button id="resetMap" class="btn btn-outline-primary w-100 mt-auto" type="button">Kembali ke wilayah studi</button>
    </aside>

    <section class="map-stage">
      <div id="mainMap" class="main-map" aria-label="Peta interaktif Jogja SchoolSafe"></div>
      <div class="map-caption">
        <span id="mapStatus" role="status">Arahkan kursor ke ruas jalan untuk info ruas · Klik ikon sekolah untuk detail.</span>
        <span id="mapSourceBadge" class="source-badge">GeoServer · WFS &amp; WMS</span>
      </div>
    </section>
  </div>
</main>
<?php require 'includes/footer.php'; ?>
