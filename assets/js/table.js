(() => {
  const table = document.getElementById('schoolTable');
  if (!table) return;

  const rows = Array.from(table.tBodies[0].rows);
  const search = document.getElementById('searchSchool');
  const cat = document.getElementById('tableCategory');
  const count = document.getElementById('resultsCount');
  const empty = document.getElementById('emptyTable');

  function filter() {
    const q = search.value.trim().toLowerCase();
    let total = 0;
    rows.forEach((r) => {
      const show = r.textContent.toLowerCase().includes(q) && (!cat.value || cat.value === r.dataset.category);
      r.hidden = !show;
      if (show) total++;
    });
    count.textContent = `Menampilkan ${total} dari ${rows.length} sekolah`;
    empty.hidden = total > 0;
  }

  search.addEventListener('input', filter);
  cat.addEventListener('change', filter);
  filter();

  const exportBtn = document.getElementById('exportCsv');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const quote = (v) => {
        let s = v.trim();
        if (/^[=+@-]/.test(s)) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
      };

      const headerCells = Array.from(table.tHead.rows[0].cells).filter((c) => c.dataset.noExport !== 'true');
      const exportIndexes = Array.from(table.tHead.rows[0].cells)
        .map((c, idx) => (c.dataset.noExport !== 'true' ? idx : -1))
        .filter((idx) => idx >= 0);

      const lines = [
        headerCells.map((c) => quote(c.textContent)).join(','),
        ...rows
          .filter((r) => !r.hidden)
          .map((r) => exportIndexes.map((idx) => quote(r.cells[idx]?.textContent || '')).join(',')),
      ];

      const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'jogja-schoolsafe-data.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
})();
