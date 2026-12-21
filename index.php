<?php
require 'includes/data.php';
$pageTitle = 'Beranda';
$active = 'index.php';
require 'includes/header.php';
$maxKecCount = !empty($topKecamatan) ? max($topKecamatan) : 1;
?>
<main class="landing">
  <section class="app-width hero-wrap">
    <div class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><span></span> KOTA YOGYAKARTA · WEBGIS AKSESIBILITAS</div>
        <h1>Akses ke sekolah,<br><em>terbaca dari ruang kota.</em></h1>
        <p>Setiap SMP berada pada titik ruang yang berbeda terhadap koridor jalan utama. Jelajahi persebaran sekolah, jalur penghubung, dan gambaran keterjangkauannya dalam satu peta interaktif.</p>
        <div class="hero-actions">
          <a class="btn btn-accent" href="map.php">Jelajahi Peta <span aria-hidden="true">↗</span></a>
          <a class="btn btn-ghost" href="data.php">Lihat Data Sekolah</a>
        </div>
        <div class="hero-facts" aria-label="Ringkasan cakupan">
          <div class="hero-fact">
            <strong><?= $total ? $total . ' SMP' : '—' ?></strong>
            <span>terpetakan</span>
          </div>
          <div class="hero-fact">
            <strong><?= $kecamatanTotal ? $kecamatanTotal . ' Kecamatan' : '—' ?></strong>
            <span>wilayah kota</span>
          </div>
          <div class="hero-fact">
            <strong>3 Koridor</strong>
            <span>trunk · primary · secondary</span>
          </div>
        </div>
      </div>

      <div class="hero-visual">
        <div class="visual-heading">
          <div>
            <small>CUPLIKAN PETA TEMATIK</small>
            <strong>Sebaran SMP Kota Yogyakarta</strong>
          </div>
          <span class="live-pill"><i></i> Interaktif</span>
        </div>
        <div id="miniMap" class="mini-map" aria-label="Pratinjau peta sebaran SMP Kota Yogyakarta"></div>
        <div class="visual-footer">
          <div class="mini-legend" aria-hidden="true">
            <span><i class="dot tinggi"></i> 0–100 m</span>
            <span><i class="dot sedang"></i> &gt;100–500 m</span>
            <span><i class="dot rendah"></i> &gt;500 m</span>
          </div>
          <a href="map.php">Buka peta lengkap ↗</a>
        </div>
      </div>
    </div>
  </section>

  <?php if ($db_error): ?>
    <div class="app-width mt-3">
      <p class="alert alert-warning mb-0">Database belum terhubung. Periksa layanan MySQL dan konfigurasi <code>config/database.php</code>.</p>
    </div>
  <?php endif; ?>

  <section class="app-width stats" aria-label="Ringkasan data sekolah aktual">
    <article class="stat total">
      <span>Total SMP</span>
      <strong><?= $total ?></strong>
      <small>
        <?php if (!empty($statusCounts)): ?>
          <?php
            $statusParts = [];
            foreach ($statusCounts as $stName => $stNum) {
                $statusParts[] = $stNum . ' ' . $stName;
            }
            echo esc(implode(' · ', $statusParts));
          ?>
        <?php else: ?>
          Tercatat dalam dataset
        <?php endif; ?>
      </small>
    </article>
    <?php
      $statHints = [
        'Tinggi' => '0–100 m dari jalan utama',
        'Sedang' => '>100–500 m dari jalan utama',
        'Rendah' => '>500 m dari jalan utama',
      ];
      foreach ($counts as $cat => $n):
    ?>
      <article class="stat <?= strtolower($cat) ?>">
        <span><i class="dot <?= strtolower($cat) ?>"></i> Akses <?= esc($cat) ?></span>
        <strong><?= $n ?></strong>
        <small><?= pct($n, $total) ?>% · <?= esc($statHints[$cat] ?? '') ?></small>
      </article>
    <?php endforeach; ?>
  </section>

  <!-- Storytelling visual: membaca aksesibilitas secara tersirat -->
  <section class="story-band" aria-labelledby="storyHeading">
    <div class="app-width">
      <div class="section-heading">
        <div>
          <div class="eyebrow dark">RUANG, JALAN &amp; PENDIDIKAN</div>
          <h2 id="storyHeading">Tiga hal yang membentuk keterjangkauan sekolah</h2>
        </div>
        <p class="section-sub">Lokasi, koridor jalan, dan jarak saling bertemu membentuk pengalaman perjalanan menuju sekolah setiap hari.</p>
      </div>

      <div class="story-grid">
        <article class="story-card">
          <div class="story-icon teal" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 10.5 12 5l9 5.5"/>
              <path d="M5 9.8V19h14V9.8"/>
              <path d="M10 19v-5h4v5"/>
              <path d="M12 5V2.5l3 1.2-3 1.3"/>
            </svg>
          </div>
          <span class="story-step">01 · LOKASI GEOGRAFIS</span>
          <h3>Titik pendidikan di ruang kota</h3>
          <p>Setiap bangunan SMP menempati posisi geografis tertentu—sebagian berdiri dekat koridor utama, sebagian lain berada di dalam lingkungan permukiman.</p>
        </article>

        <article class="story-card">
          <div class="story-icon ochre" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19 9 5"/>
              <path d="M20 19 15 5"/>
              <path d="M12 6v2.5M12 11.5v2.5M12 17v2"/>
            </svg>
          </div>
          <span class="story-step">02 · PENGHUBUNG WILAYAH</span>
          <h3>Jalan utama sebagai urat nadi</h3>
          <p>Jaringan jalan berkelas <em>trunk</em>, <em>primary</em>, dan <em>secondary</em> menjadi jalur utama yang mempertemukan mobilitas masyarakat dengan gerbang sekolah.</p>
        </article>

        <article class="story-card">
          <div class="story-icon forest" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="6" cy="18" r="2.5"/>
              <circle cx="18" cy="6" r="2.5"/>
              <path d="M8.2 16.5C11 14 10 9.5 15.8 7.4"/>
              <path d="M14 5.5 18 6l-.8 3.8"/>
            </svg>
          </div>
          <span class="story-step">03 · KETERJANGKAUAN</span>
          <h3>Jarak yang memberi konteks akses</h3>
          <p>Melihat kedekatan sekolah terhadap jalan utama membantu memahami kemudahan jangkauan sekaligus lingkungan lalu lintas di sekitar sekolah.</p>
        </article>
      </div>

      <!-- Diagram visual spektrum jarak -->
      <div class="proximity-visual" aria-label="Ilustrasi spektrum jarak sekolah ke jalan utama">
        <div class="proximity-head">
          <div>
            <small>SPEKTRUM KEDEKATAN SPASIAL</small>
            <h3>Dari tepi koridor utama hingga kawasan dalam permukiman</h3>
          </div>
          <span class="proximity-note">Jarak lurus terdekat ke koridor utama</span>
        </div>
        <div class="proximity-track">
          <div class="road-anchor">
            <span class="road-bar-graphic" aria-hidden="true"></span>
            <strong>Jalan Utama</strong>
            <small>Trunk · Primary · Secondary</small>
          </div>
          <div class="zone-card tinggi">
            <div class="zone-top">
              <span class="zone-badge tinggi">Tinggi</span>
              <strong>0–100 m</strong>
            </div>
            <p>Berada sangat dekat dengan koridor jalan utama.</p>
            <div class="zone-metric">
              <b><?= $counts['Tinggi'] ?> SMP</b>
              <span><?= pct($counts['Tinggi'], $total) ?>%</span>
            </div>
          </div>
          <div class="zone-card sedang">
            <div class="zone-top">
              <span class="zone-badge sedang">Sedang</span>
              <strong>&gt;100–500 m</strong>
            </div>
            <p>Terhubung dalam jarak menengah dari koridor utama.</p>
            <div class="zone-metric">
              <b><?= $counts['Sedang'] ?> SMP</b>
              <span><?= pct($counts['Sedang'], $total) ?>%</span>
            </div>
          </div>
          <div class="zone-card rendah">
            <div class="zone-top">
              <span class="zone-badge rendah">Rendah</span>
              <strong>&gt;500 m</strong>
            </div>
            <p>Lebih jauh ke dalam jaringan jalan lingkungan.</p>
            <div class="zone-metric">
              <b><?= $counts['Rendah'] ?> SMP</b>
              <span><?= pct($counts['Rendah'], $total) ?>%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Ringkasan data aktual & sebaran wilayah -->
  <section class="app-width insight-block" aria-labelledby="insightHeading">
    <div class="section-heading">
      <div>
        <div class="eyebrow dark">POTRET DATASET AKTUAL</div>
        <h2 id="insightHeading">Sebaran SMP dan kedekatannya terhadap jalan utama</h2>
      </div>
      <a href="data.php" class="text-link">Telusuri seluruh data ↗</a>
    </div>

    <div class="insight-grid">
      <article class="panel distribution">
        <h3>Proporsi keterjangkauan &amp; rentang jarak</h3>
        <div class="stacked-bar" role="img" aria-label="Proporsi kategori akses Tinggi, Sedang, dan Rendah">
          <?php foreach ($counts as $cat => $n): ?>
            <span class="bar <?= strtolower($cat) ?>" style="width:<?= $total ? ($n / $total * 100) : 0 ?>%" title="<?= esc($cat) ?>: <?= $n ?> SMP"></span>
          <?php endforeach; ?>
        </div>
        <?php foreach ($counts as $cat => $n): ?>
          <div class="dist-row">
            <span><i class="dot <?= strtolower($cat) ?>"></i> Akses <?= esc($cat) ?></span>
            <strong><?= $n ?> SMP</strong>
            <span><?= pct($n, $total) ?>%</span>
          </div>
        <?php endforeach; ?>

        <?php if ($minDist !== null): ?>
          <div class="metric-strip">
            <div>
              <small>Terdekat</small>
              <strong><?= esc(formatMeter($minDist)) ?></strong>
            </div>
            <div>
              <small>Rata-rata</small>
              <strong><?= esc(formatMeter($avgDist)) ?></strong>
            </div>
            <div>
              <small>Terjauh</small>
              <strong><?= esc(formatMeter($maxDist)) ?></strong>
            </div>
          </div>
        <?php endif; ?>
        <p class="panel-footnote">Klasifikasi jarak lurus minimum dari titik sekolah ke ruas jalan utama OSM; bukan pengukuran jarak tempuh rute maupun indeks keselamatan lalu lintas.</p>
      </article>

      <article class="panel coverage">
        <h3>Sebaran wilayah &amp; lapisan jaringan jalan</h3>
        <?php if (!empty($topKecamatan)): ?>
          <p class="panel-lead">Lima kecamatan dengan jumlah SMP terbanyak dalam dataset (<?= $kecamatanTotal ?> kecamatan tercakup):</p>
          <div class="kec-list">
            <?php foreach ($topKecamatan as $kecName => $kecNum): ?>
              <div class="kec-row">
                <div class="kec-label">
                  <span><?= esc($kecName) ?></span>
                  <strong><?= $kecNum ?> SMP</strong>
                </div>
                <div class="kec-track" aria-hidden="true">
                  <span style="width:<?= round($kecNum / $maxKecCount * 100, 1) ?>%"></span>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
        <?php else: ?>
          <p class="panel-lead">Hubungkan database MySQL untuk menampilkan ringkasan sebaran kecamatan secara langsung.</p>
        <?php endif; ?>

        <div class="road-summary">
          <small>KORIDOR JALAN DALAM PETA</small>
          <div class="road-pills">
            <span><i class="road-swatch trunk"></i> Trunk</span>
            <span><i class="road-swatch primary"></i> Primary</span>
            <span><i class="road-swatch secondary"></i> Secondary</span>
          </div>
        </div>
      </article>
    </div>
  </section>

  <!-- Transisi menuju halaman peta -->
  <section class="app-width cta-section">
    <div class="cta-banner">
      <div class="cta-copy">
        <div class="eyebrow"><span></span> LANJUTKAN EKSPLORASI</div>
        <h2>Setiap lokasi memiliki cerita tentang keterjangkauannya.</h2>
        <p>Buka peta interaktif untuk mengganti basemap, menyorot tiap ruas jalan utama, dan melihat detail posisi setiap bangunan SMP di Kota Yogyakarta.</p>
      </div>
      <div class="cta-actions">
        <a class="btn btn-accent" href="map.php">Buka Peta Interaktif <span aria-hidden="true">↗</span></a>
        <a class="btn btn-ghost" href="data.php">Lihat Tabel Sekolah</a>
      </div>
    </div>
  </section>
</main>
<?php require 'includes/footer.php'; ?>
