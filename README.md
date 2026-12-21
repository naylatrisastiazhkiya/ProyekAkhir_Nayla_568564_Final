# ProyekAkhir_NaylaTrisasti_568564
JogjaSchoolSafe
### WebGIS for School Accessibility and Safety in Yogyakarta City

JogjaSchoolSafe merupakan aplikasi **Web Geographic Information System (WebGIS)** yang dikembangkan untuk memvisualisasikan, menelusuri, dan mengevaluasi aksesibilitas serta keamanan lokasi Sekolah Menengah Pertama (SMP) di Kota Yogyakarta.

Aplikasi ini mengintegrasikan data spasial sekolah, batas administrasi, dan jaringan jalan ke dalam peta interaktif berbasis web. Melalui JogjaSchoolSafe, pengguna dapat memperoleh informasi mengenai persebaran sekolah dan kondisi aksesibilitasnya berdasarkan analisis geospasial.

---

## 📸 Preview
1. Homepage WebGIS
<img width="1918" height="895" alt="image" src="https://github.com/user-attachments/assets/c2c3e95a-c98c-4c0b-8e6b-00fa1e956c89" />

2. Tampilan Peta Interaktif
<img width="1918" height="911" alt="image" src="https://github.com/user-attachments/assets/90188ccb-272c-460c-a04b-ac08d29d4240" />

3. Informasi Sekolah
<img width="1920" height="962" alt="image" src="https://github.com/user-attachments/assets/69af1c11-1d6b-4858-a8f1-84752ca38213" />


## 🎯 Project Objectives

Pengembangan JogjaSchoolSafe bertujuan untuk:

- Memvisualisasikan persebaran lokasi SMP di Kota Yogyakarta.
- Menyediakan informasi spasial mengenai lokasi dan karakteristik sekolah.
- Menganalisis aksesibilitas sekolah berdasarkan jaringan jalan.
- Mengidentifikasi wilayah dengan tingkat aksesibilitas yang berbeda.
- Menyediakan media informasi geografis yang interaktif dan mudah digunakan.

---

## ✨ Key Features

- **Interactive Map** — Menampilkan peta persebaran SMP di Kota Yogyakarta secara interaktif.
- **School Location** — Menampilkan titik lokasi sekolah beserta informasi pendukungnya.
- **Road Network Visualization** — Memvisualisasikan jaringan jalan sebagai informasi pendukung analisis aksesibilitas.
- **Accessibility Analysis** — Menyajikan hasil analisis aksesibilitas sekolah berdasarkan parameter geospasial.
- **Layer Control** — Memungkinkan pengguna mengaktifkan dan menonaktifkan layer peta.
- **Basemap Selection** — Menyediakan beberapa pilihan basemap sesuai kebutuhan visualisasi.
- **School Information** — Menampilkan informasi sekolah melalui fitur interaksi pada peta.

---

## 🛠️ Technologies Used

| Category | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Mapping Library | Leaflet.js |
| Geospatial Server | GeoServer |
| Geospatial Processing | ArcGIS Pro |
| Spatial Data Format | Shapefile, GeoJSON |
| Geospatial Services | WMS / WFS |
| Local Development | XAMPP |
| Code Editor | Visual Studio Code |

---

## 🗺️ Data Sources

Data yang digunakan dalam pengembangan JogjaSchoolSafe meliputi:

1. **School Locations** — Data persebaran titik lokasi SMP di Kota Yogyakarta yang diperoleh dari OpenStreetMap (OSM) dan melalui proses verifikasi serta penyesuaian koordinat.
2. **Administrative Boundaries** — Data batas administrasi Kota Yogyakarta sebagai dasar pembatasan wilayah kajian.
3. **Road Network** — Data jaringan jalan yang digunakan untuk mendukung analisis aksesibilitas sekolah.

Seluruh data spasial diproses dan disesuaikan menggunakan ArcGIS Pro sebelum dipublikasikan melalui GeoServer dan ditampilkan pada aplikasi WebGIS.

---

## ⚙️ Development Workflow

Proses pengembangan JogjaSchoolSafe dilakukan melalui beberapa tahapan:

1. **Data Collection** — Pengumpulan data lokasi sekolah, batas administrasi, dan jaringan jalan.
2. **Data Processing** — Pengolahan, pemeriksaan, dan penyesuaian data spasial menggunakan ArcGIS Pro.
3. **Spatial Analysis** — Analisis aksesibilitas sekolah berdasarkan parameter dan kriteria yang telah ditentukan.
4. **Data Publishing** — Publikasi data spasial melalui GeoServer menggunakan layanan WMS/WFS.
5. **Web Development** — Pembuatan antarmuka dan integrasi peta menggunakan HTML, CSS, JavaScript, dan Leaflet.js.
6. **Map Visualization** — Integrasi layer spasial ke dalam WebGIS sehingga dapat ditampilkan dan dieksplorasi secara interaktif.

---

## 📊 Analysis Results

Hasil pengolahan dan analisis geospasial digunakan untuk menggambarkan kondisi aksesibilitas SMP di Kota Yogyakarta.

Analisis dilakukan melalui pemanfaatan jaringan jalan dan parameter spasial yang telah ditentukan. Hasilnya divisualisasikan dalam bentuk peta tematik untuk membantu pengguna memahami variasi tingkat aksesibilitas sekolah berdasarkan wilayah kajian.

<img width="1822" height="842" alt="Screenshot 2026-12-20 200615" src="https://github.com/user-attachments/assets/1d004839-fab6-428a-86be-3ac3ccad394b" />


---

## 🚀 How to Run

Untuk menjalankan aplikasi JogjaSchoolSafe secara lokal:

1. Clone atau download repository ini.
2. Ekstrak folder proyek jika menggunakan file ZIP.
3. Pastikan XAMPP telah terpasang pada perangkat.
4. Pindahkan folder proyek ke direktori `htdocs` XAMPP.
5. Jalankan Apache melalui XAMPP Control Panel.
6. Pastikan layanan GeoServer aktif dan layer yang dibutuhkan telah dipublikasikan.
7. Buka browser dan akses:

   `http://localhost/JogjaSchoolSafe_Web_Nayla/`

8. Aplikasi dapat digunakan untuk menjelajahi peta dan fitur yang tersedia.

**Note:** Pastikan konfigurasi URL layanan GeoServer pada aplikasi telah disesuaikan dengan alamat server yang digunakan.

---

## 📁 Project Structure

```text
JogjaSchoolSafe/
│
├── index.html
├── css/
│   └── style.css
│
├── js/
│   └── script.js
│
├── assets/
│   ├── images/
│   └── icons/
│
└── README.md
```

<img width="377" height="790" alt="image" src="https://github.com/user-attachments/assets/c8397f3b-f331-4246-ac93-2e4bef9d08e8" />


---

## 👥 Project Information

**Project Name:** JogjaSchoolSafe  
**Project Type:** Web Geographic Information System (WebGIS)  
**Study Area:** Yogyakarta City, Special Region of Yogyakarta, Indonesia  
**Development Focus:** School Accessibility and Safety  
**Course:** Pemrograman Geospasial: Web (PGWEB)

---

## 📌 Notes

JogjaSchoolSafe dikembangkan sebagai proyek akademik untuk mengimplementasikan pemanfaatan teknologi Sistem Informasi Geografis berbasis web dalam visualisasi dan analisis aksesibilitas sekolah.

