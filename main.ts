// NusaAngka — program penyerahan (Node 22, pustaka standar saja).
// Situsnya berkas statis di app/ (index.html dibuka langsung, tanpa build, tanpa jaringan).
// Program ini menyalin app/ dan screenshots/ dari samping berkas ini ke direktori
// keluaran, lalu menulis /output/dossier.json — ringkasan yang dibaca juri (tangkapan
// layar, berkas first load beserta byte-nya, dan sumber situs) — dengan pustaka
// make.fun yang tersimpan di vendor/makefun-frontend.ts. Berkas vendor itu jangan
// diubah: pemeriksa membandingkan dossier.json dengan hasil pustakanya sendiri.
//
// Di luar penilai, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Direktori keluaran: variabel lingkungan bila ada, kalau tidak /output.
// Kosong atau tidak bisa ditulis -> pakai /output.
function pickOutputDir() {
  const fromEnv = (process.env.MAKEFUN_OUTPUT_DIR || "").trim();
  if (fromEnv) {
    try {
      mkdirSync(fromEnv, { recursive: true });
      return resolve(fromEnv);
    } catch {
      // jatuh ke /output di bawah
    }
  }
  return "/output";
}

const here = fileURLToPath(new URL(".", import.meta.url));
const out = pickOutputDir();

mkdirSync(out, { recursive: true });

// Salin situs apa adanya: seluruh app/ beserta isinya.
const appSrc = join(here, "app");
if (!existsSync(appSrc) || !statSync(appSrc).isDirectory()) {
  throw new Error("app/ tidak ditemukan di samping main.ts");
}
cpSync(appSrc, join(out, "app"), { recursive: true });

// Salin tangkapan layar bila ada (3 atau 4 berkas PNG/JPEG dari situs yang berjalan).
const shotsSrc = join(here, "screenshots");
const shotsOut = join(out, "screenshots");
mkdirSync(shotsOut, { recursive: true });
if (existsSync(shotsSrc)) {
  cpSync(shotsSrc, shotsOut, { recursive: true });
}

// Dossier: byte demi byte sama dengan yang ditulis pustaka make.fun sendiri,
// dengan batas yang sama seperti pemeriksa (teks 160 KiB, 4 tangkapan layar,
// masing-masing 256 KiB, app/ 993 berkas dan 16 MiB).
const dossierPath = join(out, "dossier.json");
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Ringkasan singkat untuk log: berapa byte dossier yang diserahkan.
console.log(`NusaAngka diserahkan ke ${out}: dossier.json ${statSync(dossierPath).size} byte.`);
