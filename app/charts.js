// Pembangun grafik SVG murni — tanpa pustaka. Semua grafik digambar dari data.js.
const CHART = (function () {
  const INK = "#1e2a28";
  const MUTED = "#6b7a76";
  const TEAL = "#0f4c4c";
  const AMBER = "#e8a33d";
  const GRID = "#e3ddd0";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }
  function fmt(v) {
    return (Math.round(v * 100) / 100).toString().replace(".", ",");
  }

  // Grafik garis dengan label nilai di tiap titik.
  function lineChart(s, opts) {
    const o = opts || {};
    const w = o.width || 640, h = o.height || 260;
    const padL = 46, padR = 14, padT = 18, padB = 30;
    const iw = w - padL - padR, ih = h - padT - padB;
    const vals = s.values;
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (lo === hi) { lo -= 1; hi += 1; }
    const span = hi - lo, pad = span * 0.12;
    lo -= pad; hi += pad;
    const X = function (i) { return padL + (i / (vals.length - 1)) * iw; };
    const Y = function (v) { return padT + (1 - (v - lo) / (hi - lo)) * ih; };
    const color = o.color || TEAL;
    let g = "";
    for (let t = 0; t <= 4; t++) {
      const v = lo + ((hi - lo) * t) / 4, y = Y(v);
      g += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '" stroke="' + GRID + '" stroke-width="1"/>';
      g += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="' + MUTED + '">' + fmt(v) + '</text>';
    }
    const pts = vals.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ");
    g += '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    vals.forEach(function (v, i) {
      g += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4" fill="' + color + '" stroke="#faf7f0" stroke-width="1.5"/>';
      g += '<text x="' + X(i).toFixed(1) + '" y="' + (Y(v) - 9).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + INK + '">' + fmt(v) + '</text>';
      g += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="11" fill="' + MUTED + '">' + s.years[i] + '</text>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(s.title) + '" class="chart-svg">' + g + '</svg>';
  }

  // Grafik batang horizontal dengan label nilai.
  function barChart(items, opts) {
    const o = opts || {};
    const w = o.width || 640, rowH = o.rowH || 34, padL = 8, padR = 64, padT = 6;
    const h = padT + items.length * rowH + 8;
    const max = Math.max.apply(null, items.map(function (d) { return d.value; }));
    const color = o.color || TEAL, hl = o.highlight || AMBER;
    const labelW = o.labelW || 200;
    let g = "";
    items.forEach(function (d, i) {
      const y = padT + i * rowH, bw = ((w - padL - padR - labelW) * d.value) / max;
      const c = d.highlight ? hl : color;
      // Label panjang dibelah dua baris agar tidak tertutup batang.
      const words = d.label.split(" ");
      let lines = [d.label];
      if (d.label.length > 26) {
        let cut = Math.floor(words.length / 2), first = words.slice(0, cut).join(" "), second = words.slice(cut).join(" ");
        lines = [first, second];
      }
      lines.forEach(function (ln, li) {
        g += '<text x="' + padL + '" y="' + (y + (lines.length > 1 ? 11 + li * 13 : 15)) + '" font-size="12.5" fill="' + INK + '">' + esc(ln) + '</text>';
      });
      g += '<rect x="' + (padL + labelW) + '" y="' + (y + 2) + '" width="' + Math.max(bw, 2).toFixed(1) + '" height="18" rx="3" fill="' + c + '"/>';
      g += '<text x="' + (padL + labelW + 6 + bw) + '" y="' + (y + 15) + '" font-size="12" font-weight="700" fill="' + INK + '">' + fmt(d.value) + (o.suffix || "") + '</text>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" class="chart-svg">' + g + '</svg>';
  }

  // Donat dengan legenda.
  function donutChart(parts, opts) {
    const o = opts || {};
    const size = o.size || 220, cx = size / 2, cy = size / 2, r = size / 2 - 14, th = 34;
    const total = parts.reduce(function (a, p) { return a + p.value; }, 0);
    const palette = ["#0f4c4c", "#1d7a6e", "#e8a33d", "#c96f2e", "#7a9e8f", "#b9c4b8"];
    let a0 = -Math.PI / 2, g = "";
    parts.forEach(function (p, i) {
      const frac = p.value / total, a1 = a0 + frac * 2 * Math.PI;
      const large = frac > 0.5 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const xi1 = cx + (r - th) * Math.cos(a1), yi1 = cy + (r - th) * Math.sin(a1);
      const xi0 = cx + (r - th) * Math.cos(a0), yi0 = cy + (r - th) * Math.sin(a0);
      g += '<path d="M' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' L' + xi1.toFixed(1) + ',' + yi1.toFixed(1) + ' A' + (r - th) + ',' + (r - th) + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ',' + yi0.toFixed(1) + ' Z" fill="' + palette[i % palette.length] + '"/>';
      a0 = a1;
    });
    g += '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="22" font-weight="800" fill="' + INK + '">100%</text>';
    g += '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="11.5" fill="' + MUTED + '">PDB nasional</text>';
    let legend = '<ul class="legend">';
    parts.forEach(function (p, i) {
      legend += '<li><span class="sw" style="background:' + palette[i % palette.length] + '"></span>' + esc(p.label) + ' <b>' + fmt(p.value) + '%</b></li>';
    });
    legend += '</ul>';
    return '<div class="donut-wrap"><svg viewBox="0 0 ' + size + ' ' + size + '" role="img" class="donut-svg">' + g + '</svg>' + legend + '</div>';
  }

  return { lineChart: lineChart, barChart: barChart, donutChart: donutChart, fmt: fmt, esc: esc };
})();
