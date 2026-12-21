# Jogja School Safe WebGIS Interactive

WebGIS interaktif tematik untuk mengeksplorasi sebaran lokasi SMP di Kota Yogyakarta dan kedekatannya terhadap jaringan jalan utama (`trunk`, `primary`, `secondary`). Jarak yang ditampilkan merupakan jarak lurus terdekat hasil analisis *Near*, bukan jarak tempuh rute atau indeks keselamatan lalu lintas.

Kategori operasional:
- **Tinggi**: 0–100 m
- **Sedang**: >100–500 m
- **Rendah**: >500 m

## Pembaruan Utama pada Revisi Ini
1. **Pilihan Basemap Interaktif**: OpenStreetMap, Esri Light Gray, Esri World Street Map, Esri World Imagery (citra satelit), dan Esri Dark Gray melalui kontrol pemilih basemap langsung di peta tanpa memuat ulang halaman, lengkap dengan penyesuaian kontras untuk basemap satelit.
2. **Sticky Navbar**: Navigasi (`Beranda`, `Peta`, `Data Sekolah`) tetap terlihat di atas layar saat halaman digulir dengan latar belakang semi-transparan dan bayangan halus.
3. **Storytelling Visual Beranda**: Pengembangan beranda yang menyampaikan konsep keterjangkauan secara tersirat melalui kartu eksplorasi, diagram spektrum jarak, serta ringkasan statistik aktual langsung dari MySQL (tanpa angka fiktif).
4. **Palet Warna Harmonis**: Kombinasi *slate-teal*, hijau hutan, krem/putih tulang, dan *ochre* hangat yang konsisten di seluruh halaman.
5. **Tooltip & Highlight Ruas Jalan**: Setiap ruas jalan utama dari GeoServer (WFS) menampilkan tooltip otomatis dari atribut asli saat diarahkan kursor disertai efek *highlight*, dengan *fallback* otomatis ke WMS jika WFS tidak aktif.
6. **Simbol Ikon Bangunan Sekolah (*School Building*)**: Titik SMP ditampilkan sebagai ikon bangunan sekolah SVG berkode warna aksesibilitas yang ukurannya menyesuaikan tingkat *zoom*, lengkap dengan pencarian cepat di peta dan tautan langsung (`?npsn=`) dari halaman Data Sekolah.

## Teknologi
HTML5, CSS3, Bootstrap 5.3, Leaflet 1.9.4, Leaflet Fullscreen Plugin, PHP, MySQL, GeoServer (WFS & WMS), ArcGIS Pro.

## Menjalankan Secara Lokal
1. Ekstrak folder `JogjaSchoolSafe_Web` ke `C:\xampp\htdocs\` atau timpa isi folder proyek lama setelah membuat salinan cadangan.
2. Jalankan **Apache** dan **MySQL** melalui XAMPP. Pastikan database `jogja_schoolsafe` dan tabel `sekolah_smp` tersedia sesuai konfigurasi `config/database.php`.
3. Jalankan **GeoServer** pada port `8080`. Pastikan workspace `jogja_schoolsafe` serta tiga layer berikut aktif (baik WMS maupun WFS bawaan GeoServer):
   - `jogja_schoolsafe:sekolah_smp_analisis`
   - `jogja_schoolsafe:jalan_utama_yogyakarta_utm`
   - `jogja_schoolsafe:ADMINISTRASIDESA_AR_25K`
4. Sesuaikan `config/geoserver.php` apabila port atau nama workspace/layer berbeda.
5. Buka `http://localhost/jogja-schoolsafe/` pada peramban.

## Struktur Folder
- `index.php` — Halaman beranda, *storytelling* aksesibilitas, dan ringkasan statistik aktual MySQL
- `map.php` — Halaman peta interaktif Leaflet dengan pemilih basemap, pencarian sekolah, filter, dan legenda
- `data.php` — Halaman tabel data sekolah dari MySQL dengan pencarian, filter, ekspor CSV, dan tautan ke peta
- `api/wfs.php` — Proxy aman WFS GeoJSON ke GeoServer untuk simbol sekolah & tooltip ruas jalan
- `api/feature-info.php` — Proxy WMS `GetFeatureInfo` (sebagai *fallback* apabila WFS tidak aktif)
- `config/database.php` — Konfigurasi koneksi MySQL lokal
- `config/geoserver.php` — Konfigurasi URL WMS/WFS dan nama layer GeoServer
- `includes/` — Komponen `header.php`, `footer.php`, dan kueri data aktual `data.php`
- `assets/css/style.css` — Stylesheet terpadu seluruh halaman
- `assets/js/map.js` — Logika peta Leaflet, basemap switcher, ikon bangunan sekolah, dan tooltip jalan
- `assets/js/table.js` — Filter tabel langsung dan ekspor CSV


## Identitas Produk
Nama tampilan proyek: **Jogja School Safe WebGIS Interactive**. Ikon aplikasi dan favicon menggunakan simbol gedung sekolah berbentuk lingkaran yang disimpan pada `assets/img/`.
=======

