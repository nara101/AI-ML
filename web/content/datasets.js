/* ============================================================
   datasets.js — dataset sintetis dengan pembangkit berbenih tetap.

   Dibangkitkan dari hubungan yang DIKETAHUI, bukan diambil dari
   dunia nyata. Alasannya tunggal: kalau jawaban sebenarnya
   diketahui, penilaian otomatis bisa jujur. Konsekuensinya juga
   harus dikatakan: lulus di sini bukan bukti model Anda bekerja
   pada data nyata.

   LCG (linear congruential generator) dipakai, bukan Math.random,
   supaya setiap pemuatan halaman menghasilkan angka yang sama
   persis dan skor antar percobaan bisa dibandingkan.
   ============================================================ */

export function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; };
}

export function gaussFrom(rand) {
  return () => {
    const u = Math.max(rand(), 1e-9), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
}

/* y = 1,8 + 2,5*x1 − 1,1*x2 + derau  (regresi linear) */
export function makeRegression(n, seed) {
  const rand = lcg(seed), gauss = gaussFrom(rand);
  const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const x1 = -3 + 6 * (i / (n - 1));
    const x2 = gauss() * 1.4;
    X.push([x1, x2]);
    y.push(1.8 + 2.5 * x1 - 1.1 * x2 + gauss() * 0.35);
  }
  return { X, y };
}

/* Dua kelas yang BISA dipisah garis lurus, dengan tumpang tindih
   secukupnya agar log-loss acuan tidak nol. Batas sebenarnya:
   1,2*x1 − 0,9*x2 + 0,4 = 0 */
export function makeLogistic(n, seed) {
  const rand = lcg(seed), gauss = gaussFrom(rand);
  const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const x1 = gauss() * 1.2;
    const x2 = gauss() * 1.2;
    const z = 1.2 * x1 - 0.9 * x2 + 0.4;
    const p = 1 / (1 + Math.exp(-z));
    X.push([x1, x2]);
    y.push(rand() < p ? 1 : 0);
  }
  return { X, y };
}

/* Dua spiral yang TIDAK bisa dipisah garis lurus. Dipakai untuk
   membuktikan bahwa satu lapis tersembunyi memang diperlukan;
   regresi logistik pada data ini mentok di sekitar 50%. */
export function makeSpiral(nPerClass, seed) {
  const rand = lcg(seed), gauss = gaussFrom(rand);
  const X = [], y = [];
  for (let c = 0; c < 2; c++) {
    for (let i = 0; i < nPerClass; i++) {
      const t = (i / nPerClass) * 2.6 + 0.35;
      const a = t * 2.4 + c * Math.PI;
      X.push([t * Math.cos(a) + gauss() * 0.10, t * Math.sin(a) + gauss() * 0.10]);
      y.push(c);
    }
  }
  return { X, y };
}

export const REG_DATA   = makeRegression(80, 20261225);
export const LOGIT_DATA  = makeLogistic(240, 20261226);
export const SPIRAL_DATA = makeSpiral(140, 20261227);
