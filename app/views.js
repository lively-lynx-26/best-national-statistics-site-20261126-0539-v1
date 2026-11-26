// Router hash + per-halaman situs NusaAngka. Setiap halaman dirender dari DATA.
const VIEWS = (function () {
  const NAV = [
    { hash: "#/", label: "Beranda" },
    { hash: "#/ekonomi", label: "Ekonomi" },
    { hash: "#/penduduk", label: "Penduduk" },
    { hash: "#/provinsi", label: "Provinsi" },
    { hash: "#/banding", label: "Banding" },
    { hash: "#/sumber", label: "Sumber" },
  ];

  function srcLine(text) {
    return '<p class="src">Sumber: ' + CHART.esc(text) + '</p>';
  }
  function statCard(f) {
    return '<article class="stat"><div class="stat-v">' + f.value + (f.unit ? ' <span>' + f.unit + '</span>' : '') + '</div>'
      + '<div class="stat-l">' + f.label + '</div><div class="stat-s">' + f.year + ' · ' + f.source + '</div></article>';
  }
  function sectionHead(title, sub) {
    return '<h2>' + title + '</h2>' + (sub ? '<p class="lede">' + sub + '</p>' : '');
  }

  // Daftar indikator yang bisa dicari: gabungan angka utama + deret waktu + uang + perdagangan.
  function buildIndicators() {
    const list = [];
    DATA.headline.forEach(function (f) {
      list.push({ name: f.label, value: f.value + (f.unit ? " " + f.unit : ""), year: f.year, source: f.source, cat: "Utama" });
    });
    Object.keys(DATA.series).forEach(function (k) {
      const s = DATA.series[k], n = s.values.length - 1;
      list.push({ name: s.title, value: CHART.fmt(s.values[n]) + " " + s.unit, year: String(s.years[n]), source: s.source, cat: "Deret waktu" });
    });
    DATA.money.forEach(function (m) {
      list.push({ name: m.label, value: m.value, year: "2024", source: m.source, cat: "Keuangan & sosial" });
    });
    list.push({ name: "Ekspor 2024", value: "US$264,70 miliar", year: "2024", source: "BPS", cat: "Perdagangan" });
    list.push({ name: "Impor 2024", value: "US$233,66 miliar", year: "2024", source: "BPS", cat: "Perdagangan" });
    list.push({ name: "Surplus perdagangan 2024", value: "US$31,04 miliar", year: "2024", source: "BPS", cat: "Perdagangan" });
    return list;
  }

  function provinceRows(sortKey, dir) {
    const total = DATA.provinces.reduce(function (a, p) { return a + p.pop; }, 0);
    const rows = DATA.provinces.slice().sort(function (a, b) {
      let c = 0;
      if (sortKey === "pop") c = a.pop - b.pop;
      else if (sortKey === "share") c = (a.pop / total) - (b.pop / total);
      else c = a.name.localeCompare(b.name, "id");
      return dir === "asc" ? c : -c;
    });
    return rows.map(function (p, i) {
      const rank = DATA.provinces.slice().sort(function (a, b) { return b.pop - a.pop; }).indexOf(p) + 1;
      return '<tr><td>' + rank + '</td><td><a href="#/provinsi?prov=' + encodeURIComponent(p.name) + '">' + p.name + '</a></td>'
        + '<td>' + p.capital + '</td><td>' + p.group + '</td>'
        + '<td class="num">' + CHART.fmt(p.pop) + '</td>'
        + '<td class="num">' + CHART.fmt((p.pop / total) * 100) + '%</td></tr>';
    }).join("");
  }

  function provinceTable(sortKey, dir) {
    const arrow = function (k) { return sortKey === k ? (dir === "asc" ? " ▲" : " ▼") : ""; };
    return '<div class="tbl-scroll"><table class="tbl"><thead><tr>'
      + '<th>#</th><th><button class="th-btn" data-sort="name">Provinsi' + arrow("name") + '</button></th>'
      + '<th>Ibu kota</th><th>Gugus pulau</th>'
      + '<th class="num"><button class="th-btn" data-sort="pop">Penduduk (juta)' + arrow("pop") + '</button></th>'
      + '<th class="num"><button class="th-btn" data-sort="share">Pangsa' + arrow("share") + '</button></th>'
      + '</tr></thead><tbody>' + provinceRows(sortKey, dir) + '</tbody></table></div>'
      + srcLine("Penduduk provinsi: BPS 2024, estimasi pertengahan tahun, dibulatkan ke 0,1 juta. Jumlah provinsi dapat berbeda ~1 juta dari total nasional 281,6 juta karena pembulatan.");
  }

  function provinceCard(p) {
    const total = DATA.provinces.reduce(function (a, q) { return a + q.pop; }, 0);
    const rank = DATA.provinces.slice().sort(function (a, b) { return b.pop - a.pop; }).indexOf(p) + 1;
    return '<article class="prov-card"><h3>' + p.name + '</h3>'
      + '<dl><dt>Ibu kota</dt><dd>' + p.capital + '</dd>'
      + '<dt>Penduduk 2024</dt><dd>' + CHART.fmt(p.pop) + ' juta jiwa (BPS)</dd>'
      + '<dt>Pangsa nasional</dt><dd>' + CHART.fmt((p.pop / total) * 100) + '%</dd>'
      + '<dt>Peringkat penduduk</dt><dd>#' + rank + ' dari 38 provinsi</dd>'
      + '<dt>Gugus pulau</dt><dd>' + p.group + '</dd></dl>'
      + '<p><a class="btn" href="#/banding?a=' + encodeURIComponent(p.name) + '">Bandingkan provinsi ini →</a></p></article>';
  }

  // ---- halaman ----
  function home() {
    const top5 = DATA.provinces.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 5)
      .map(function (p) { return { label: p.name, value: p.pop }; });
    const inds = buildIndicators();
    const rows = inds.map(function (d) {
      return '<tr><td>' + d.name + '</td><td class="num">' + d.value + '</td><td>' + d.year + '</td><td>' + d.source + '</td></tr>';
    }).join("");
    return sectionHead("Indonesia dalam angka", "Angka resmi terbaru untuk 281,6 juta penduduk di 38 provinsi — semua bernama sumber dan tahunnya.")
      + '<div class="stats">' + DATA.headline.map(statCard).join("") + '</div>'
      + '<div class="update"><b>Terbaru 2025–2026:</b> '
      + DATA.update2025.map(function (u) { return u.label + ' <b>' + u.value + '</b> (' + u.source + ')'; }).join(" · ") + '</div>'
      + '<div class="grid2"><section class="card"><h3>Pertumbuhan ekonomi</h3>'
      + CHART.lineChart(DATA.series.gdpGrowth) + srcLine("BPS 2019–2025; 2025 dari rilis BPS Februari 2026.") + '</section>'
      + '<section class="card"><h3>PDB menurut pulau</h3>'
      + CHART.donutChart(DATA.islandGdp.parts) + srcLine(DATA.islandGdp.source + "; dibulatkan.") + '</section></div>'
      + '<section class="card"><h3>Lima provinsi terpadat</h3>'
      + CHART.barChart(top5, { suffix: " jt" }) + srcLine("BPS 2024, juta jiwa.") + '</section>'
      + '<section class="card"><h3>Cari indikator</h3>'
      + '<input id="q" type="search" placeholder="Ketik nama indikator, mis. inflasi, ekspor, gini…" aria-label="Cari indikator">'
      + '<div class="tbl-scroll"><table class="tbl" id="ind-tbl"><thead><tr><th>Indikator</th><th class="num">Nilai</th><th>Tahun</th><th>Sumber</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      + '<p class="src">' + inds.length + ' indikator · semua bernama sumber dan tahun.</p></section>'
      + '<p class="next">Lanjut: <a href="#/ekonomi">Ekonomi →</a> · <a href="#/penduduk">Penduduk →</a> · <a href="#/provinsi">Peta provinsi →</a></p>';
  }

  function ekonomi() {
    return sectionHead("Ekonomi", "PDB, harga, dan perdagangan luar negeri Indonesia — deret waktu 2019–2025 dari BPS.")
      + '<div class="stats">' + DATA.headline.slice(1, 5).map(statCard).join("") + '</div>'
      + '<div class="grid2"><section class="card"><h3>Pertumbuhan ekonomi</h3>'
      + CHART.lineChart(DATA.series.gdpGrowth) + srcLine("BPS 2019–2025.") + '</section>'
      + '<section class="card"><h3>Inflasi Desember</h3>'
      + CHART.lineChart(DATA.series.inflation, { color: "#c96f2e" }) + srcLine("BPS 2019–2024, yoy.") + '</section></div>'
      + '<div class="grid2"><section class="card"><h3>Ekspor</h3>'
      + CHART.lineChart(DATA.series.exports, { color: "#1d7a6e" }) + srcLine("BPS 2019–2024, miliar US$.") + '</section>'
      + '<section class="card"><h3>Lima lapangan usaha terbesar</h3>'
      + CHART.barChart(DATA.sectors.items, { suffix: "%" }) + srcLine(DATA.sectors.source + ".") + '</section></div>'
      + '<section class="card"><h3>Neraca perdagangan 2024</h3><p class="big">'
      + 'Ekspor <b>US$264,70 miliar</b> · Impor <b>US$233,66 miliar</b> · Surplus <b>US$31,04 miliar</b>.</p>'
      + srcLine("BPS 2024.") + '</section>'
      + '<section class="card"><h3>Uang &amp; keuangan</h3><dl class="facts">'
      + DATA.money.slice(0, 5).map(function (m) { return '<div><dt>' + m.label + '</dt><dd>' + m.value + ' <span class="src-in">(' + m.source + ')</span></dd></div>'; }).join("")
      + '</dl></section>'
      + '<p class="next">Lanjut: <a href="#/penduduk">Penduduk →</a> · <a href="#/provinsi">Peta provinsi →</a></p>';
  }

  function penduduk() {
    return sectionHead("Penduduk", "Berapa banyak, di mana tinggal, dan bagaimana hidupnya — dari Sensus 2020 dan estimasi BPS 2024.")
      + '<div class="stats">' + [DATA.headline[0], DATA.headline[5], DATA.headline[6], DATA.headline[7]].map(statCard).join("") + '</div>'
      + '<div class="grid2"><section class="card"><h3>Pertumbuhan penduduk</h3>'
      + CHART.lineChart(DATA.series.population, { color: "#1d7a6e" }) + srcLine("BPS 2019–2024; 2020 dari Sensus Penduduk.") + '</section>'
      + '<section class="card"><h3>Kemiskinan menurun</h3>'
      + CHART.lineChart(DATA.series.poverty, { color: "#c96f2e" }) + srcLine("BPS, Maret 2019–2024. September 2024: 8,57% (24,06 juta jiwa).") + '</section></div>'
      + '<section class="card"><h3>Pengangguran terbuka</h3>'
      + CHART.lineChart(DATA.series.unemployment) + srcLine("BPS, Agustus 2019–2024. November 2025: 4,74%.") + '</section>'
      + '<section class="card"><h3>38 provinsi menurut penduduk</h3>'
      + '<div id="prov-tbl">' + provinceTable("pop", "desc") + '</div></section>'
      + '<p class="next">Lanjut: <a href="#/provinsi">Peta provinsi →</a> · <a href="#/banding">Bandingkan provinsi →</a></p>';
  }

  let selectedProv = "Jawa Barat";
  function provinsi(query) {
    const q = new URLSearchParams(query || "");
    const wanted = q.get("prov");
    if (wanted && DATA.provinces.some(function (p) { return p.name === wanted; })) selectedProv = wanted;
    const p = DATA.provinces.find(function (x) { return x.name === selectedProv; }) || DATA.provinces[0];
    const opts = DATA.provinces.map(function (x) {
      return '<option value="' + x.name.replace(/"/g, "") + '"' + (x.name === p.name ? " selected" : "") + '>' + x.name + '</option>';
    }).join("");
    return sectionHead("Provinsi", "Klik titik di peta atau pilih dari daftar — 38 provinsi, semua dengan ibu kota dan jumlah penduduk (BPS 2024).")
      + '<div class="map-wrap"><div id="map-holder">' + MAP.renderMap(p.name) + '</div>'
      + '<p class="src">Garis pantai: Natural Earth (domain publik), disederhanakan. Titik: ibu kota provinsi.</p></div>'
      + '<div class="grid2"><section class="card"><label for="prov-sel"><b>Pilih provinsi</b></label> '
      + '<select id="prov-sel">' + opts + '</select><div id="prov-card">' + provinceCard(p) + '</div></section>'
      + '<section class="card"><h3>Provinsi terpadat</h3>'
      + CHART.barChart(DATA.provinces.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 8).map(function (x) { return { label: x.name, value: x.pop }; }), { suffix: " jt" })
      + srcLine("BPS 2024, juta jiwa.") + '</section></div>'
      + '<p class="next">Lanjut: <a href="#/banding">Bandingkan dua provinsi →</a></p>';
  }

  function banding(query) {
    const q = new URLSearchParams(query || "");
    const aName = q.get("a") || "Jawa Barat";
    const bName = q.get("b") || "DKI Jakarta";
    const A = DATA.provinces.find(function (p) { return p.name === aName; }) || DATA.provinces[0];
    const B = DATA.provinces.find(function (p) { return p.name === bName; }) || DATA.provinces[1];
    const opts = function (sel) {
      return DATA.provinces.map(function (x) {
        return '<option value="' + x.name.replace(/"/g, "") + '"' + (x.name === sel.name ? " selected" : "") + '>' + x.name + '</option>';
      }).join("");
    };
    const total = DATA.provinces.reduce(function (s, p) { return s + p.pop; }, 0);
    const rank = function (p) { return DATA.provinces.slice().sort(function (x, y) { return y.pop - x.pop; }).indexOf(p) + 1; };
    return sectionHead("Bandingkan provinsi", "Dua provinsi, berdampingan — penduduk, pangsa, dan peringkatnya (BPS 2024).")
      + '<div class="cmp-pickers"><label>A <select id="cmp-a">' + opts(A) + '</select></label>'
      + '<label>B <select id="cmp-b">' + opts(B) + '</select></label></div>'
      + '<div class="grid2"><section class="card"><h3>' + A.name + '</h3>' + provinceCard(A) + '</section>'
      + '<section class="card"><h3>' + B.name + '</h3>' + provinceCard(B) + '</section></div>'
      + '<section class="card"><h3>Penduduk berdampingan (juta jiwa)</h3>'
      + CHART.barChart([
        { label: A.name, value: A.pop, highlight: true },
        { label: B.name, value: B.pop },
      ], { suffix: " jt" }) + srcLine("BPS 2024.") + '</section>'
      + '<div class="tbl-scroll"><table class="tbl"><thead><tr><th></th><th>' + A.name + '</th><th>' + B.name + '</th></tr></thead><tbody>'
      + '<tr><td>Penduduk 2024</td><td class="num">' + CHART.fmt(A.pop) + ' juta</td><td class="num">' + CHART.fmt(B.pop) + ' juta</td></tr>'
      + '<tr><td>Pangsa nasional</td><td class="num">' + CHART.fmt((A.pop / total) * 100) + '%</td><td class="num">' + CHART.fmt((B.pop / total) * 100) + '%</td></tr>'
      + '<tr><td>Peringkat penduduk</td><td class="num">#' + rank(A) + '</td><td class="num">#' + rank(B) + '</td></tr>'
      + '<tr><td>Gugus pulau</td><td>' + A.group + '</td><td>' + B.group + '</td></tr>'
      + '<tr><td>Ibu kota</td><td>' + A.capital + '</td><td>' + B.capital + '</td></tr>'
      + '</tbody></table></div>' + srcLine("BPS 2024.");
  }

  function sumber() {
    return sectionHead("Sumber &amp; cara kerja", "Setiap angka di situs ini bernama sumber dan tahunnya. Tidak ada angka tanpa sumber.")
      + '<section class="card"><h3>Daftar sumber</h3><ol class="sources">'
      + DATA.sources.map(function (s) { return '<li><b>' + s.name + '</b> — ' + s.detail + '</li>'; }).join("")
      + '</ol></section>'
      + '<section class="card"><h3>Metode &amp; catatan</h3><ul class="notes">'
      + '<li>Angka provinsi adalah estimasi pertengahan tahun BPS 2024, dibulatkan ke 0,1 juta; jumlahnya dapat berbeda ~1 juta dari total nasional 281,6 juta karena pembulatan.</li>'
      + '<li>Deret waktu memakai tahun kalender BPS; pengangguran diukur tiap Agustus, kemiskinan tiap Maret (dan September).</li>'
      + '<li>Peta memakai garis pantai Natural Earth (domain publik) yang disederhanakan; titik menandai ibu kota provinsi, bukan batas wilayah.</li>'
      + '<li>Situs ini statis: semua angka tersimpan di berkasnya sendiri, tanpa jaringan. Dibangun November 2026.</li>'
      + '</ul></section>'
      + '<section class="card"><h3>Tentang NusaAngka</h3><p>NusaAngka adalah situs statistik independen tentang Indonesia — bukan situs resmi BPS. Angka-angka di sini dikutip dari publikasi resmi dan diringkas agar mudah dibaca di desktop maupun ponsel.</p></section>';
  }

  // ---- router ----
  function route() {
    const raw = (location.hash || "#/").replace(/^#/, "");
    const parts = raw.split("?");
    const path = parts[0] || "/";
    const query = parts[1] || "";
    const el = document.getElementById("view");
    let html = "";
    if (path === "/" || path === "") html = home();
    else if (path === "/ekonomi") html = ekonomi();
    else if (path === "/penduduk") html = penduduk();
    else if (path === "/provinsi") html = provinsi(query);
    else if (path === "/banding") html = banding(query);
    else if (path === "/sumber") html = sumber();
    else html = home();
    el.innerHTML = html;
    document.querySelectorAll("nav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + path);
    });
    wire(path, query);
    window.scrollTo(0, 0);
  }

  function wire(path) {
    if (path === "/" || path === "") {
      const q = document.getElementById("q");
      if (q) {
        q.addEventListener("input", function () {
          const needle = q.value.trim().toLowerCase();
          document.querySelectorAll("#ind-tbl tbody tr").forEach(function (tr) {
            tr.style.display = tr.textContent.toLowerCase().indexOf(needle) === -1 ? "none" : "";
          });
        });
      }
    }
    if (path === "/penduduk") {
      document.querySelectorAll("#prov-tbl .th-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const key = btn.getAttribute("data-sort");
          const cur = document.getElementById("prov-tbl").getAttribute("data-key");
          const dir = cur === key && document.getElementById("prov-tbl").getAttribute("data-dir") === "desc" ? "asc" : "desc";
          const holder = document.getElementById("prov-tbl");
          holder.setAttribute("data-key", key);
          holder.setAttribute("data-dir", dir);
          holder.innerHTML = provinceTable(key, dir);
          wire("/penduduk");
        });
      });
    }
    if (path === "/provinsi") {
      const sel = document.getElementById("prov-sel");
      const pick = function (name) {
        selectedProv = name;
        const p = DATA.provinces.find(function (x) { return x.name === name; });
        if (!p) return;
        document.getElementById("map-holder").innerHTML = MAP.renderMap(p.name);
        document.getElementById("prov-card").innerHTML = provinceCard(p);
        if (sel) sel.value = name;
        MAP.wireMap(document.getElementById("map-holder"), pick);
      };
      MAP.wireMap(document.getElementById("map-holder"), pick);
      if (sel) sel.addEventListener("change", function () { pick(sel.value); });
    }
    if (path === "/banding") {
      const go = function () {
        const a = document.getElementById("cmp-a").value, b = document.getElementById("cmp-b").value;
        location.hash = "#/banding?a=" + encodeURIComponent(a) + "&b=" + encodeURIComponent(b);
      };
      const a = document.getElementById("cmp-a"), b = document.getElementById("cmp-b");
      if (a) a.addEventListener("change", go);
      if (b) b.addEventListener("change", go);
    }
  }

  return { route: route, nav: NAV };
})();
