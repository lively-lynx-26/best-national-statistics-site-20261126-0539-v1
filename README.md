# NusaAngka — Statistik Indonesia

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/lively-lynx-26/best-national-statistics-site-20261126-0539-v1/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/lively-lynx-26/best-national-statistics-site-20261126-0539-v1/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

Bounty: [make.fun/bounty/best-national-statistics-site-20261126-0539](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

Situs statistik nasional Indonesia: angka resmi terbaru untuk 281,6 juta penduduk
di 38 provinsi — semua bernama sumber dan tahunnya (BPS, Bank Indonesia, Bank Dunia).
Enam halaman lewat hash route: Beranda (dasbor + cari indikator), Ekonomi (deret
waktu PDB, inflasi, ekspor, lapangan usaha), Penduduk (deret waktu + tabel 38
provinsi yang bisa diurutkan), Provinsi (peta garis pantai asli + 38 titik ibu kota
yang bisa diklik), Banding (dua provinsi berdampingan), dan Sumber (daftar sumber
dan metode). Grafik SVG digambar tangan tanpa pustaka; situs statis tanpa jaringan;
tata letak ponsel disertakan.

## Isi

- `app/` — situs: `index.html`, `style.css`, `data.js` (angka), `coast.js` (garis
  pantai), `charts.js` (grafik SVG), `map.js` (peta), `views.js` (router + halaman),
  `main.js` (boot)
- `screenshots/` — 4 tangkapan layar asli dari situs yang berjalan (desktop + ponsel)
- `main.ts` — program penyerahan (Node 22): menyalin `app/` + `screenshots/` ke
  `/output` dan menulis `dossier.json` dengan pustaka make.fun
- `vendor/makefun-frontend.ts` — pustaka make.fun dari kit, tanpa perubahan

## Jalankan

```sh
# lihat situsnya
python3 -m http.server 8080 --directory app
# lalu buka http://localhost:8080

# penyerahan (di luar penilai)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Angka utama (BPS 2024)

Penduduk 281,6 juta · PDB Rp22.139 triliun, tumbuh 5,03% · PDB per kapita
US$4.960 · Inflasi Desember 1,57% · Pengangguran 4,91% (Agu) · Kemiskinan 8,57%
(Sep) · IPM 75,02 · Ekspor US$264,70 miliar. Rincian + sumber di halaman Sumber.
