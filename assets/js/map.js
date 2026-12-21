(() => {
  const cfg = window.SCHOOLSAFE;
  const miniEl = document.getElementById('miniMap');
  const mainEl = document.getElementById('mainMap');
  if (!miniEl && !mainEl) return;

  if (!window.L || !cfg) {
    const target = mainEl || miniEl;
    target.innerHTML = '<p class="map-error">Leaflet belum dimuat. Periksa koneksi internet.</p>';
    return;
  }

  const STUDY_BOUNDS = L.latLngBounds([[-7.837, 110.344], [-7.764, 110.412]]);

  // 1. Daftar pilihan basemap yang benar-benar berfungsi tanpa reload
  const BASEMAPS = [
    {
      id: 'osm',
      name: 'OpenStreetMap',
      desc: 'Peta jalan standar',
      theme: 'light',
      previewClass: 'bm-osm',
      create: () => L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        crossOrigin: true,
      }),
    },
    {
      id: 'esri_light',
      name: 'Esri Light Gray',
      desc: 'Tampilan terang dan minimalis',
      theme: 'light',
      previewClass: 'bm-positron',
      create: () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        attribution: 'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors, and the GIS user community',
      }),
    },
    {
      id: 'esri_street',
      name: 'Esri World Street',
      desc: 'Detail jaringan jalan',
      theme: 'light',
      previewClass: 'bm-esri-street',
      create: () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri, DeLorme, NAVTEQ, TomTom, Intermap',
      }),
    },
    {
      id: 'esri_imagery',
      name: 'Esri World Imagery',
      desc: 'Citra satelit',
      theme: 'dark',
      previewClass: 'bm-esri-sat',
      create: () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics',
      }),
    },
    {
      id: 'esri_dark',
      name: 'Esri Dark Gray',
      desc: 'Peta gelap',
      theme: 'dark',
      previewClass: 'bm-dark',
      create: () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        attribution: 'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors, and the GIS user community',
      }),
    },
  ];

  // Utilitas sanitasi HTML & atribut
  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function lowerProps(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.entries(raw).forEach(([k, v]) => {
      out[k.toLowerCase()] = v;
    });
    return out;
  }

  function isMeaningful(val) {
    if (val === null || val === undefined) return false;
    const s = String(val).trim();
    if (!s) return false;
    return !/^(null|undefined|nan|none|n\/a|-|--|0\.0+)$/i.test(s);
  }

  function formatCategory(raw) {
    const s = String(raw ?? '').trim().toLowerCase();
    if (s === 'tinggi') return 'Tinggi';
    if (s === 'sedang') return 'Sedang';
    if (s === 'rendah') return 'Rendah';
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Tidak tersedia';
  }

  function formatDistance(val) {
    if (val === null || val === undefined || val === '') return 'Tidak tersedia';
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0) return 'Tidak tersedia';
    return num.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' m';
  }

  // Normalisasi koordinat GeoJSON dari WFS agar aman jika axis tertukar, dan tolak jika non-WGS84
  function normalizeGeoJSON(geojson) {
    if (!geojson || !Array.isArray(geojson.features) || geojson.features.length === 0) return null;
    let validCoordFound = false;
    let invalidOutOfBounds = false;

    function fixCoords(coords) {
      if (!Array.isArray(coords) || coords.length === 0) return coords;
      if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
        let [x, y] = coords;
        // Deteksi axis terbalik [lat, lon] untuk wilayah Indonesia (~ -11..6, 95..141)
        if (Math.abs(x) <= 20 && Math.abs(y) >= 90 && Math.abs(y) <= 150) {
          [x, y] = [y, x];
        }
        if (Math.abs(x) > 180 || Math.abs(y) > 90) {
          invalidOutOfBounds = true;
        } else {
          validCoordFound = true;
        }
        return coords.length > 2 ? [x, y, coords[2]] : [x, y];
      }
      return coords.map(fixCoords);
    }

    const cloned = {
      type: 'FeatureCollection',
      features: geojson.features.map((f) => {
        if (!f || !f.geometry || !f.geometry.coordinates) return f;
        return {
          ...f,
          geometry: {
            ...f.geometry,
            coordinates: fixCoords(f.geometry.coordinates),
          },
        };
      }),
    };

    if (!validCoordFound || invalidOutOfBounds) return null;
    return cloned;
  }

  // 2. Simbol Ikon Bangunan Sekolah (School Building SVG) yang proporsional & responsif terhadap zoom
  const SCHOOL_SVG = `
    <svg viewBox="0 0 24 24" class="school-svg" aria-hidden="true" focusable="false">
      <path d="M12 2.4v3.1m0-3.1 3.3 1.1-3.3 1.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M3 10.6 12 5.4l9 5.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5.2 9.9V19h13.6V9.9" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M10 19v-4.6h4V19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="8" cy="12.6" r="0.95" fill="currentColor"/>
      <circle cx="16" cy="12.6" r="0.95" fill="currentColor"/>
    </svg>`;

  function getSchoolIconSize(zoom, isMini) {
    if (isMini) return 20;
    if (zoom <= 12) return 24;
    if (zoom === 13) return 28;
    if (zoom === 14) return 32;
    return 36;
  }

  function createSchoolIcon(catName, zoom, isMini) {
    const key = String(catName || '').toLowerCase();
    const cls = ['tinggi', 'sedang', 'rendah'].includes(key) ? key : 'default';
    const size = getSchoolIconSize(zoom, isMini);
    return L.divIcon({
      className: 'school-marker-wrapper',
      html: `<span class="school-marker ${cls}" style="width:${size}px;height:${size}px">${SCHOOL_SVG}</span>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -(size / 2 + 4)],
      tooltipAnchor: [0, -(size / 2 + 2)],
    });
  }

  function buildSchoolPopup(props) {
    const p = lowerProps(props);
    const cat = formatCategory(p.akses_jln || p.akses_jalan);
    const catKey = ['tinggi', 'sedang', 'rendah'].includes(cat.toLowerCase()) ? cat.toLowerCase() : '';
    const nama = isMeaningful(p.nama) ? p.nama : (isMeaningful(p.name) ? p.name : 'SMP Kota Yogyakarta');
    const distText = formatDistance(p.near_dist);

    const rows = [
      ['NPSN', p.npsn],
      ['Status', p.status],
      ['Kecamatan', p.kecamatan],
      ['Kelurahan', p.kelurahan],
      ['Jarak ke jalan', distText],
    ].filter(([, val]) => isMeaningful(val));

    return `
      <div class="school-popup">
        <div class="popup-header">
          <span class="popup-icon ${escapeHtml(catKey)}">${SCHOOL_SVG}</span>
          <div>
            <strong>${escapeHtml(nama)}</strong>
            <span class="category-badge ${escapeHtml(catKey)}">Akses ${escapeHtml(cat)}</span>
          </div>
        </div>
        <div class="popup-grid">
          ${rows.map(([label, val]) => `<div class="popup-row"><span>${escapeHtml(label)}</span><b>${escapeHtml(val)}</b></div>`).join('')}
        </div>
      </div>
    `;
  }

  // 3. Klasifikasi, Styling Adaptif, dan Tooltip Ruas Jalan dari Atribut Asli GeoServer
  const ROAD_CLASS_LABELS = {
    trunk: 'Jalan Arteri (Trunk)',
    trunk_link: 'Penghubung Arteri (Trunk Link)',
    primary: 'Jalan Utama (Primary)',
    primary_link: 'Penghubung Utama (Primary Link)',
    secondary: 'Jalan Sekunder (Secondary)',
    secondary_link: 'Penghubung Sekunder (Secondary Link)',
    tertiary: 'Jalan Tersier (Tertiary)',
  };

  const IGNORED_ROAD_KEYS = new Set([
    'id', 'fid', 'gid', 'objectid', 'objectid_1', 'osm_id', 'code',
    'shape_leng', 'shape_len', 'shape_area', 'length', 'panjang_m',
    'geom', 'the_geom', 'geometry', 'layer', 'path', 'z_order', 'orig_fid',
  ]);

  function getRoadClass(props) {
    const p = lowerProps(props);
    const raw = String(
      p.highway || p.fclass || p.kelas_jln || p.kelas || p.jenis || p.klasifikas || p.type || p.remark || ''
    ).trim().toLowerCase();
    if (raw.includes('trunk') || raw.includes('arteri')) return { tier: 'trunk', raw };
    if (raw.includes('primary') || raw.includes('utama') || raw.includes('kolektor')) return { tier: 'primary', raw };
    if (raw.includes('secondary') || raw.includes('sekunder')) return { tier: 'secondary', raw };
    return { tier: 'other', raw };
  }

  function getRoadStyle(props, theme) {
    const { tier } = getRoadClass(props);
    const isDark = theme === 'dark';
    if (tier === 'trunk') {
      return { color: isDark ? '#5eead4' : '#164e63', weight: isDark ? 4.8 : 4.2, opacity: 0.94, lineCap: 'round', lineJoin: 'round' };
    }
    if (tier === 'primary') {
      return { color: isDark ? '#38bdf8' : '#1f6f8b', weight: isDark ? 3.8 : 3.2, opacity: 0.9, lineCap: 'round', lineJoin: 'round' };
    }
    if (tier === 'secondary') {
      return { color: isDark ? '#bae6fd' : '#58a4b0', weight: isDark ? 2.8 : 2.3, opacity: 0.88, lineCap: 'round', lineJoin: 'round' };
    }
    return { color: isDark ? '#cbd5e1' : '#64748b', weight: 2.2, opacity: 0.85, lineCap: 'round', lineJoin: 'round' };
  }

  function buildRoadTooltipHtml(props) {
    const p = lowerProps(props);
    const nameKeys = ['name', 'nama', 'nama_jalan', 'namobj', 'road_name', 'street', 'label'];
    let roadName = '';
    let usedNameKey = '';
    for (const k of nameKeys) {
      if (isMeaningful(p[k])) {
        roadName = String(p[k]).trim();
        usedNameKey = k;
        break;
      }
    }

    const { raw: rawClass } = getRoadClass(p);
    let classLabel = '';
    if (isMeaningful(rawClass)) {
      classLabel = ROAD_CLASS_LABELS[rawClass] || (rawClass.charAt(0).toUpperCase() + rawClass.slice(1));
    }

    const details = [];
    if (classLabel) details.push(['Klasifikasi', classLabel]);
    if (isMeaningful(p.ref)) details.push(['Kode Ruas', String(p.ref).trim()]);

    if (isMeaningful(p.oneway)) {
      const ow = String(p.oneway).trim().toLowerCase();
      if (ow === 'yes' || ow === 'true' || ow === '1' || ow === 'f') {
        details.push(['Arus', 'Satu arah']);
      } else if (ow === 'no' || ow === 'false' || ow === 'b') {
        details.push(['Arus', 'Dua arah']);
      }
    }

    if (isMeaningful(p.surface)) details.push(['Permukaan', String(p.surface).trim()]);
    if (isMeaningful(p.lanes) && Number(p.lanes) > 0) details.push(['Lajur', String(p.lanes).trim() + ' lajur']);
    if (isMeaningful(p.maxspeed)) details.push(['Batas kecepatan', String(p.maxspeed).trim()]);

    // Jika nama & atribut standar belum lengkap, tampilkan atribut asli non-teknis yang tersedia
    if (!roadName && details.length === 0) {
      const fallbackEntries = Object.entries(p)
        .filter(([k, v]) => !IGNORED_ROAD_KEYS.has(k) && isMeaningful(v))
        .slice(0, 3);
      if (fallbackEntries.length > 0) {
        roadName = String(fallbackEntries[0][1]).trim();
        fallbackEntries.slice(1).forEach(([k, v]) => {
          const prettyKey = k.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
          details.push([prettyKey, String(v).trim()]);
        });
      }
    } else if (!roadName && classLabel) {
      roadName = classLabel;
      // Hindari duplikasi klasifikasi di baris detail
      if (details.length > 0 && details[0][0] === 'Klasifikasi') {
        details.shift();
      }
    }

    const title = roadName || 'Ruas Jalan Utama';
    const subRows = details
      .filter(([, v]) => isMeaningful(v) && String(v).trim() !== title)
      .slice(0, 3)
      .map(([k, v]) => `<div class="rt-meta"><span>${escapeHtml(k)}:</span> <b>${escapeHtml(v)}</b></div>`)
      .join('');

    return `
      <div class="road-tooltip-inner">
        <div class="rt-title">${escapeHtml(title)}</div>
        ${subRows || (usedNameKey ? '<div class="rt-meta"><span>Jaringan jalan utama Kota Yogyakarta</span></div>' : '')}
      </div>
    `;
  }

  // Ambil GeoJSON via proxy WFS aman
  async function fetchWfsLayer(layerKey) {
    const res = await fetch(`${cfg.wfs}?layer=${encodeURIComponent(layerKey)}`);
    if (!res.ok) throw new Error('WFS HTTP ' + res.status);
    const json = await res.json();
    const normalized = normalizeGeoJSON(json);
    if (!normalized) throw new Error('GeoJSON WFS tidak valid');
    return normalized;
  }

  // 4. Kontrol Pemilihan Basemap yang rapi & modern
  function createBasemapControl(map, containerEl, onThemeChange) {
    let activeId = BASEMAPS[0].id;
    let activeTile = BASEMAPS[0].create().addTo(map);
    containerEl.classList.toggle('basemap-dark', BASEMAPS[0].theme === 'dark');

    const Control = L.Control.extend({
      options: { position: 'topright' },
      onAdd() {
        const wrap = L.DomUtil.create('div', 'basemap-control leaflet-control');
        L.DomEvent.disableClickPropagation(wrap);
        L.DomEvent.disableScrollPropagation(wrap);

        const toggleBtn = L.DomUtil.create('button', 'basemap-trigger', wrap);
        toggleBtn.type = 'button';
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.setAttribute('aria-label', 'Pilih basemap peta');

        const panel = L.DomUtil.create('div', 'basemap-panel', wrap);
        panel.hidden = true;

        const header = L.DomUtil.create('div', 'basemap-panel-head', panel);
        header.innerHTML = '<strong>Pilih Basemap</strong><span>Ganti latar peta secara langsung</span>';

        const grid = L.DomUtil.create('div', 'basemap-grid', panel);
        const cards = {};

        function updateTrigger() {
          const current = BASEMAPS.find((b) => b.id === activeId) || BASEMAPS[0];
          toggleBtn.innerHTML = `
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="12 2 2 7 12 12 22 7 12 2"/>
              <polyline points="2 12 12 17 22 12"/>
              <polyline points="2 17 12 22 22 17"/>
            </svg>
            <span class="bm-trigger-label">${escapeHtml(current.name)}</span>
            <svg class="bm-caret" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          `;
        }

        function setBasemap(id) {
          const target = BASEMAPS.find((b) => b.id === id);
          if (!target || target.id === activeId) {
            panel.hidden = true;
            toggleBtn.setAttribute('aria-expanded', 'false');
            return;
          }
          if (activeTile && map.hasLayer(activeTile)) {
            map.removeLayer(activeTile);
          }
          activeTile = target.create().addTo(map);
          activeTile.bringToBack();
          activeId = target.id;

          Object.entries(cards).forEach(([cid, el]) => {
            el.classList.toggle('active', cid === activeId);
            el.setAttribute('aria-pressed', cid === activeId ? 'true' : 'false');
          });

          containerEl.classList.toggle('basemap-dark', target.theme === 'dark');
          updateTrigger();
          if (typeof onThemeChange === 'function') {
            onThemeChange(target.theme, target.name);
          }

          panel.hidden = true;
          toggleBtn.setAttribute('aria-expanded', 'false');
        }

        BASEMAPS.forEach((bm) => {
          const btn = L.DomUtil.create('button', `basemap-card ${bm.id === activeId ? 'active' : ''}`, grid);
          btn.type = 'button';
          btn.setAttribute('aria-pressed', bm.id === activeId ? 'true' : 'false');
          btn.innerHTML = `
            <span class="bm-swatch ${bm.previewClass}" aria-hidden="true"></span>
            <span class="bm-info">
              <b>${escapeHtml(bm.name)}</b>
              <small>${escapeHtml(bm.desc)}</small>
            </span>
          `;
          btn.addEventListener('click', () => setBasemap(bm.id));
          cards[bm.id] = btn;
        });

        toggleBtn.addEventListener('click', () => {
          const opening = panel.hidden;
          panel.hidden = !opening;
          toggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
        });

        document.addEventListener('click', (ev) => {
          if (!wrap.contains(ev.target) && !panel.hidden) {
            panel.hidden = true;
            toggleBtn.setAttribute('aria-expanded', 'false');
          }
        });

        document.addEventListener('keydown', (ev) => {
          if (ev.key === 'Escape' && !panel.hidden) {
            panel.hidden = true;
            toggleBtn.setAttribute('aria-expanded', 'false');
          }
        });

        updateTrigger();
        return wrap;
      },
    });

    const control = new Control();
    control.addTo(map);
    return {
      getTheme: () => (BASEMAPS.find((b) => b.id === activeId) || BASEMAPS[0]).theme,
    };
  }

  // 5. Inisialisasi Peta (Beranda MiniMap & Peta Interaktif Utama)
  async function initialize(el, isMini) {
    const map = L.map(el, {
      zoomControl: !isMini,
      scrollWheelZoom: !isMini,
      dragging: !isMini,
      doubleClickZoom: !isMini,
      touchZoom: !isMini,
      keyboard: !isMini,
      fullscreenControl: !isMini,
    });
    map.fitBounds(STUDY_BOUNDS, { padding: isMini ? [8, 8] : [16, 16] });
    map.whenReady(() => {
      window.requestAnimationFrame(() => map.invalidateSize());
    });
    window.addEventListener('resize', () => map.invalidateSize({ pan: false }), { passive: true });

    // Hierarki z-index layer tematik agar selalu di atas semua basemap
    map.createPane('adminPane').style.zIndex = 410;
    map.createPane('roadPane').style.zIndex = 420;
    map.createPane('schoolPane').style.zIndex = 435;

    let currentTheme = 'light';
    let basemapCtrl = null;
    if (isMini) {
      BASEMAPS[0].create().addTo(map);
    } else {
      basemapCtrl = createBasemapControl(map, el, (theme) => {
        currentTheme = theme;
        if (state.roadVector) {
          state.roadVector.setStyle((feature) => getRoadStyle(feature.properties, currentTheme));
        }
      });
      L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
    }

    const statusEl = !isMini ? document.getElementById('mapStatus') : null;
    const badgeEl = !isMini ? document.getElementById('mapSourceBadge') : null;
    const filterEl = !isMini ? document.getElementById('categoryFilter') : null;
    const countPill = !isMini ? document.getElementById('visibleSchoolCount') : null;
    const searchInput = !isMini ? document.getElementById('mapSearchSchool') : null;
    const searchResults = !isMini ? document.getElementById('mapSearchResults') : null;

    const createWms = (layerName, pane) =>
      L.tileLayer.wms(cfg.wms, {
        layers: layerName,
        pane,
        format: 'image/png',
        transparent: true,
        version: '1.1.1',
        attribution: 'Data: GeoServer; OSM; referensi.data.kemendikdasmen.go.id',
      });

    const state = {
      boundary: createWms(cfg.boundary, 'adminPane').addTo(map),
      road: null,
      roadVector: null,
      school: null,
      schoolMarkers: [],
      schoolMode: 'loading',
      roadMode: 'loading',
      selectedCategory: '',
      visibility: { boundary: true, road: true, school: true },
    };

    if (statusEl) {
      state.boundary.on('tileerror', () => {
        statusEl.textContent = 'Sebagian layer GeoServer belum tampil. Periksa GeoServer (port 8080) dan nama layer.';
      });
    }

    // Pasang kontrol sejak awal supaya tetap merespons ketika GeoServer masih memuat WFS.
    function applyCategoryFilter() {
      const selected = filterEl ? filterEl.value : '';
      state.selectedCategory = selected;

      if (state.schoolMode === 'wfs' && state.school) {
        let visibleCount = 0;
        state.schoolMarkers.forEach((item) => {
          const match = !selected || item.cat === selected;
          if (match) {
            if (!state.school.hasLayer(item.marker)) state.school.addLayer(item.marker);
            visibleCount++;
          } else if (state.school.hasLayer(item.marker)) {
            state.school.removeLayer(item.marker);
          }
        });
        if (countPill) countPill.textContent = `${visibleCount} SMP`;
      } else if (state.schoolMode === 'wms' && state.school) {
        state.school.setParams({ CQL_FILTER: selected ? `akses_jln = '${selected}'` : 'INCLUDE' });
      }
      map.closePopup();
    }

    if (!isMini) {
      if (filterEl) filterEl.addEventListener('change', applyCategoryFilter);

      document.querySelectorAll('[data-layer]').forEach((checkbox) => {
        checkbox.addEventListener('change', () => {
          const key = checkbox.dataset.layer;
          if (!Object.prototype.hasOwnProperty.call(state.visibility, key)) return;
          state.visibility[key] = checkbox.checked;
          const targetLayer = state[key];
          if (targetLayer) {
            if (checkbox.checked) targetLayer.addTo(map);
            else map.removeLayer(targetLayer);
          }
          map.closePopup();
        });
      });

      const resetBtn = document.getElementById('resetMap');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          map.fitBounds(STUDY_BOUNDS, { padding: [16, 16] });
          map.closePopup();
        });
      }
    }

    // Muat Layer Jalan (WFS vektor + tooltip hover & highlight, fallback otomatis ke WMS)
    const roadPromise = (async () => {
      try {
        const roadGeoJson = await fetchWfsLayer('road');
        const roadCanvas = L.canvas({ pane: 'roadPane', padding: 0.5, tolerance: 8 });
        const roadLayer = L.geoJSON(roadGeoJson, {
          pane: 'roadPane',
          renderer: roadCanvas,
          interactive: !isMini,
          style: (feature) => getRoadStyle(feature.properties, currentTheme),
          onEachFeature: (feature, layer) => {
            if (isMini) return;
            const tooltipHtml = buildRoadTooltipHtml(feature.properties);
            layer.bindTooltip(tooltipHtml, {
              sticky: true,
              direction: 'top',
              offset: [0, -10],
              opacity: 0.98,
              className: 'road-tooltip',
            });

            layer.on('mouseover', () => {
              const baseStyle = getRoadStyle(feature.properties, currentTheme);
              layer.setStyle({
                color: '#f59e0b',
                weight: baseStyle.weight + 2.6,
                opacity: 1,
              });
              if (layer.bringToFront) layer.bringToFront();
            });

            layer.on('mouseout', () => {
              layer.setStyle(getRoadStyle(feature.properties, currentTheme));
            });
          },
        });

        state.roadVector = roadLayer;
        state.road = roadLayer;
        state.roadMode = 'wfs';
        if (state.visibility.road) roadLayer.addTo(map);
      } catch (err) {
        const fallbackRoad = createWms(cfg.road, 'roadPane');
        state.road = fallbackRoad;
        state.roadMode = 'wms';
        if (state.visibility.road) fallbackRoad.addTo(map);
      }
    })();

    // Muat Layer Sekolah (WFS + Ikon Bangunan Sekolah SVG, fallback otomatis ke WMS)
    const schoolPromise = (async () => {
      try {
        const schoolGeoJson = await fetchWfsLayer('school');
        const schoolGroup = L.layerGroup();
        const zoomNow = map.getZoom();

        schoolGeoJson.features.forEach((f) => {
          if (!f.geometry || f.geometry.type !== 'Point' || !Array.isArray(f.geometry.coordinates)) return;
          const [lng, lat] = f.geometry.coordinates;
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

          const props = lowerProps(f.properties);
          const cat = formatCategory(props.akses_jln || props.akses_jalan);
          const nama = isMeaningful(props.nama) ? String(props.nama).trim() : (isMeaningful(props.name) ? String(props.name).trim() : 'SMP');
          const npsn = isMeaningful(props.npsn) ? String(props.npsn).trim() : '';

          const marker = L.marker([lat, lng], {
            pane: 'schoolPane',
            icon: createSchoolIcon(cat, zoomNow, isMini),
            interactive: !isMini,
            keyboard: !isMini,
            title: nama,
          });

          if (!isMini) {
            marker.bindTooltip(
              `<div class="school-hover-tip"><strong>${escapeHtml(nama)}</strong><span>Akses ${escapeHtml(cat)}</span></div>`,
              { direction: 'top', opacity: 0.96, className: 'school-tooltip' }
            );
            marker.bindPopup(buildSchoolPopup(props), { maxWidth: 290 });
          }

          state.schoolMarkers.push({ marker, cat, nama, npsn, props, lat, lng });
          schoolGroup.addLayer(marker);
        });

        state.school = schoolGroup;
        state.schoolMode = 'wfs';
        if (state.visibility.school) schoolGroup.addTo(map);

        // Responsif ukuran ikon sekolah berdasarkan zoom level
        if (!isMini) {
          map.on('zoomend', () => {
            const z = map.getZoom();
            state.schoolMarkers.forEach((item) => {
              item.marker.setIcon(createSchoolIcon(item.cat, z, false));
            });
          });
        }
      } catch (err) {
        const fallbackSchool = createWms(cfg.school, 'schoolPane');
        state.school = fallbackSchool;
        state.schoolMode = 'wms';
        if (state.visibility.school) fallbackSchool.addTo(map);
      }
    })();

    await Promise.all([roadPromise, schoolPromise]);

    if (isMini) return;

    // Perbarui status badge berdasarkan mode yang aktif
    if (badgeEl) {
      if (state.schoolMode === 'wfs' && state.roadMode === 'wfs') {
        badgeEl.textContent = 'GeoServer · WFS Vektor & WMS';
      } else {
        badgeEl.textContent = 'GeoServer · Mode WMS';
      }
    }

    // Terapkan kategori yang mungkin sudah dipilih saat layer masih dimuat.
    applyCategoryFilter();

    // Fitur pencarian cepat sekolah di sidebar peta (aktif pada mode WFS)
    function focusSchool(item) {
      if (!item) return;
      const schoolToggle = document.querySelector('[data-layer="school"]');
      if (schoolToggle && !schoolToggle.checked) {
        schoolToggle.checked = true;
        state.visibility.school = true;
        if (state.school) state.school.addTo(map);
      }
      if (filterEl && filterEl.value && filterEl.value !== item.cat) {
        filterEl.value = '';
        applyCategoryFilter();
      }
      map.flyTo([item.lat, item.lng], 16, { duration: 0.7 });
      map.once('moveend', () => {
        item.marker.openPopup();
      });
      if (statusEl) {
        statusEl.textContent = `Menampilkan lokasi ${item.nama} (Akses ${item.cat}).`;
      }
    }

    if (searchInput && searchResults) {
      if (state.schoolMode !== 'wfs') {
        searchInput.placeholder = 'Pencarian cepat aktif saat WFS tersedia';
        searchInput.disabled = true;
      } else {
        const renderMatches = () => {
          const q = searchInput.value.trim().toLowerCase();
          if (!q) {
            searchResults.hidden = true;
            searchResults.innerHTML = '';
            return;
          }
          const matches = state.schoolMarkers
            .filter((item) => item.nama.toLowerCase().includes(q) || item.npsn.toLowerCase().includes(q))
            .slice(0, 6);

          if (!matches.length) {
            searchResults.innerHTML = '<div class="search-empty">Sekolah tidak ditemukan</div>';
            searchResults.hidden = false;
            return;
          }

          searchResults.innerHTML = '';
          matches.forEach((item) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'search-item';
            btn.innerHTML = `
              <span>${escapeHtml(item.nama)}</span>
              <small class="category-badge ${escapeHtml(item.cat.toLowerCase())}">${escapeHtml(item.cat)}</small>
            `;
            btn.addEventListener('click', () => {
              searchInput.value = item.nama;
              searchResults.hidden = true;
              focusSchool(item);
            });
            searchResults.appendChild(btn);
          });
          searchResults.hidden = false;
        };

        searchInput.addEventListener('input', renderMatches);
        searchInput.addEventListener('focus', renderMatches);
        document.addEventListener('click', (ev) => {
          if (!searchInput.parentElement.contains(ev.target)) {
            searchResults.hidden = true;
          }
        });
      }
    }

    // Deep-link dari halaman Data Sekolah (?npsn=...)
    const urlParams = new URLSearchParams(window.location.search);
    const targetNpsn = urlParams.get('npsn');
    if (targetNpsn && state.schoolMode === 'wfs') {
      const found = state.schoolMarkers.find((m) => m.npsn === targetNpsn.trim());
      if (found) {
        setTimeout(() => focusSchool(found), 250);
      }
    }

    // Fallback GetFeatureInfo jika layer sekolah atau jalan berjalan pada mode WMS
    let controller;
    map.on('click', async (e) => {
      const querySchoolWms = state.schoolMode === 'wms' && state.visibility.school;
      const queryRoadWms = state.roadMode === 'wms' && state.visibility.road;
      if (!querySchoolWms && !queryRoadWms) return;

      if (controller) controller.abort();
      controller = new AbortController();

      const size = map.getSize();
      const b = map.getBounds();
      const sw = map.options.crs.project(b.getSouthWest());
      const ne = map.options.crs.project(b.getNorthEast());
      const pt = map.latLngToContainerPoint(e.latlng);
      const x = Math.max(0, Math.min(size.x - 1, Math.floor(pt.x)));
      const y = Math.max(0, Math.min(size.y - 1, Math.floor(pt.y)));

      const layerToQuery = querySchoolWms ? 'school' : 'road';
      const params = new URLSearchParams({
        layer: layerToQuery,
        bbox: [sw.x, sw.y, ne.x, ne.y].map((v) => v.toFixed(5)).join(','),
        width: size.x,
        height: size.y,
        x,
        y,
        category: filterEl ? filterEl.value : '',
      });

      const popup = L.popup().setLatLng(e.latlng).setContent('Memuat informasi fitur...').openOn(map);
      try {
        const res = await fetch(`${cfg.featureInfo}?${params}`, { signal: controller.signal });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'WMS error');
        const features = json.features || [];
        if (!features.length) {
          popup.setContent(layerToQuery === 'school' ? 'Tidak ada titik SMP pada lokasi ini.' : 'Tidak ada ruas jalan pada lokasi ini.');
          return;
        }
        if (layerToQuery === 'school') {
          popup.setContent(features.slice(0, 2).map((f) => buildSchoolPopup(f.properties)).join('<hr class="my-2">'));
        } else {
          popup.setContent(buildRoadTooltipHtml(features[0].properties));
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          popup.setContent('Informasi fitur belum tersedia. Periksa layanan GeoServer.');
        }
      }
    });
  }

  if (miniEl) initialize(miniEl, true);
  if (mainEl) initialize(mainEl, false);
})();
