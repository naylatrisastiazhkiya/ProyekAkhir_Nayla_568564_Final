<footer class="site-footer">
  <div class="app-width footer-inner">
    <div class="footer-brand">
      <strong>Jogja School Safe</strong>
      <small>WEBGIS INTERACTIVE</small>
      <span>WebGIS tematik aksesibilitas SMP terhadap jaringan jalan utama Kota Yogyakarta</span>
    </div>
    <div class="footer-meta">
      <a href="index.php">Beranda</a>
      <a href="map.php">Peta</a>
      <a href="data.php">Data Sekolah</a>
      <span class="footer-divider" aria-hidden="true">·</span>
      <span>Praktikum Pemrograman Geospasial: Web · 2026</span>
    </div>
  </div>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet.fullscreen/4.0.0/Control.FullScreen.min.js"></script>
<script>
window.SCHOOLSAFE = <?= json_encode([
    'wms'         => GEOSERVER_WMS,
    'wfs'         => 'api/wfs.php',
    'featureInfo' => 'api/feature-info.php',
    'school'      => SCHOOL_LAYER,
    'road'        => ROAD_LAYER,
    'boundary'    => BOUNDARY_LAYER,
], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
(() => {
  const header = document.getElementById('siteHeader');
  if (header) {
    const syncScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
  }
  const toggler = document.getElementById('navToggler');
  const nav = document.getElementById('mainNav');
  if (toggler && nav && typeof window.bootstrap === 'undefined') {
    toggler.addEventListener('click', () => {
      const open = nav.classList.toggle('show');
      toggler.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
})();
</script>
<script src="assets/js/map.js"></script>
<script src="assets/js/table.js"></script>
</body>
</html>
