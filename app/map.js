// Peta Indonesia: garis pantai asli + titik ibu kota 38 provinsi (klik untuk memilih).
// Proyeksi sama dengan coast.js: lon 94,5-141,5 dan lat 6,5 s.d. -11,5 ke viewBox 1000x460.
const MAP = (function () {
  function px(lon) { return ((lon - 94.5) / 47) * 1000; }
  function py(lat) { return ((6.5 - lat) / 18) * 460; }

  function renderMap(selectedName, onPick) {
    const coast = COAST_PATHS.map(function (d) {
      return '<path d="' + d + '" fill="#cfe0d8" stroke="#0f4c4c" stroke-width="1.1" stroke-linejoin="round"/>';
    }).join("");
    let dots = "";
    DATA.provinces.forEach(function (p) {
      const sel = p.name === selectedName;
      const r = sel ? 7 : 4.5;
      dots += '<g class="prov-dot' + (sel ? " sel" : "") + '" data-name="' + p.name.replace(/"/g, "") + '" tabindex="0" role="button" aria-label="' + p.name + '">';
      dots += '<circle cx="' + px(p.lon).toFixed(1) + '" cy="' + py(p.lat).toFixed(1) + '" r="' + (r + 5) + '" fill="transparent"/>';
      dots += '<circle cx="' + px(p.lon).toFixed(1) + '" cy="' + py(p.lat).toFixed(1) + '" r="' + r + '" fill="' + (sel ? "#e8a33d" : "#0f4c4c") + '" stroke="#faf7f0" stroke-width="1.5"/>';
      if (sel) {
        dots += '<text x="' + px(p.lon).toFixed(1) + '" y="' + (py(p.lat) - 12).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1e2a28">' + p.name + '</text>';
      }
      dots += '</g>';
    });
    const labels = [
      { t: "SUMATERA", x: 170, y: 150 },
      { t: "JAWA", x: 330, y: 395 },
      { t: "KALIMANTAN", x: 520, y: 190 },
      { t: "SULAWESI", x: 700, y: 215 },
      { t: "PAPUA", x: 880, y: 250 },
    ].map(function (l) {
      return '<text x="' + l.x + '" y="' + l.y + '" class="map-region" text-anchor="middle">' + l.t + '</text>';
    }).join("");
    return '<svg viewBox="0 0 1000 460" role="img" aria-label="Peta Indonesia dengan 38 titik provinsi" class="map-svg" id="idn-map">' + coast + labels + dots + '</svg>';
  }

  function wireMap(container, onPick) {
    container.querySelectorAll(".prov-dot").forEach(function (el) {
      el.addEventListener("click", function () { onPick(el.getAttribute("data-name")); });
      el.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onPick(el.getAttribute("data-name")); }
      });
    });
  }

  return { renderMap: renderMap, wireMap: wireMap, px: px, py: py };
})();
