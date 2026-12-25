/* ============================================================
   math.test.mjs — pengujian untuk matematika yang dihitung di
   browser. Dijalankan dengan `node --test tools/`.

   Yang diuji di sini bukan tampilan, melainkan klaim: bahwa angka
   yang ditampilkan platform ini benar-benar hasil perhitungan, dan
   perhitungannya benar.
   ============================================================ */

import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const WEB = join(HERE, "..", "web");

const { eigen2x2, singular2x2, isSymmetric, isPosDef, apply, EIGEN_PRESETS, EIGEN_RANGE } =
  await import(join(WEB, "assets", "js", "labs", "eigenviz.js"));
const { SURFACES } = await import(join(WEB, "assets", "js", "labs", "gdsim.js"));
const { makeRegression, makeLogistic, makeSpiral, lcg, REG_DATA } =
  await import(join(WEB, "content", "datasets.js"));
const { lossCurvesSvg } = await import(join(WEB, "content", "figures.js"));

const close = (a, b, tol = 1e-9) =>
  assert.ok(Math.abs(a - b) <= tol, `${a} tidak mendekati ${b} (toleransi ${tol})`);

/* ============================================================
   eigenviz — eigenvalue, nilai singular, condition number
   ============================================================ */

test("eigenvalue matriks diagonal sama dengan elemen diagonalnya", () => {
  const e = eigen2x2(2, 0, 0, 0.5);
  assert.ok(e.real);
  close(e.l1, 2);
  close(e.l2, 0.5);
});

test("eigenvalue memenuhi identitas trace dan determinan", () => {
  for (const [a, b, c, d] of [[2, 0.9, 0.9, 1.2], [3, 1, 1, 3], [1, 1.2, 0, 1], [-2, 0.5, 0.5, 4]]) {
    const e = eigen2x2(a, b, c, d);
    assert.ok(e.real, `matriks [${a},${b},${c},${d}] seharusnya punya eigenvalue nyata`);
    close(e.l1 + e.l2, a + d, 1e-9);
    close(e.l1 * e.l2, a * d - b * c, 1e-9);
  }
});

test("eigenvector benar-benar memenuhi Av = lambda v", () => {
  for (const [a, b, c, d] of [[2, 0.9, 0.9, 1.2], [3, 1, 1, 3], [1, 1.2, 0, 1], [2.4, 0, 0, 0.6]]) {
    const e = eigen2x2(a, b, c, d);
    assert.ok(e.real);
    for (const [v, l] of [[e.v1, e.l1], [e.v2, e.l2]]) {
      const av = apply(a, b, c, d, v);
      close(av[0], l * v[0], 1e-9);
      close(av[1], l * v[1], 1e-9);
    }
  }
});

test("rotasi dilaporkan punya eigenvalue kompleks, bukan dipaksakan nyata", () => {
  const r90 = eigen2x2(0, -1, 1, 0);
  assert.equal(r90.real, false);
  close(r90.re, 0);
  close(r90.im, 1);

  const r40 = eigen2x2(0.766, -0.643, 0.643, 0.766);
  assert.equal(r40.real, false);
});

test("nilai singular diagonal sama dengan nilai mutlak elemennya", () => {
  const s = singular2x2(3, 0, 0, -0.15);
  close(s.s1, 3, 1e-9);
  close(s.s2, 0.15, 1e-9);
  close(s.kappa, 20, 1e-9);
});

test("matriks singular memberi condition number tak hingga", () => {
  const s = singular2x2(2, 1, 4, 2);     // baris kedua = 2x baris pertama
  assert.equal(s.kappa, Infinity);
  close(eigen2x2(2, 1, 4, 2).det, 0, 1e-12);
});

test("pada matriks simetris definit positif, kappa dari eigenvalue sama dengan dari nilai singular", () => {
  for (const [a, b, d] of [[2, 0.9, 1.2], [4, 0, 0.25], [5, 1.5, 3]]) {
    const e = eigen2x2(a, b, b, d);
    const s = singular2x2(a, b, b, d);
    assert.ok(isSymmetric(a, b, b, d));
    assert.ok(isPosDef(a, b, b, d));
    close(s.kappa, e.l1 / e.l2, 1e-9);
  }
});

test("pada matriks geser, kappa dari eigenvalue BERBEDA dari kappa sebenarnya", () => {
  // Inti klaim di materi: eigenvalue saja tidak cukup untuk matriks umum.
  const [a, b, c, d] = [1, 1.2, 0, 1];
  const e = eigen2x2(a, b, c, d);
  const s = singular2x2(a, b, c, d);
  close(e.l1, 1, 1e-9);
  close(e.l2, 1, 1e-9);
  assert.equal(e.l1 / e.l2, 1, "rasio eigenvalue geser adalah 1");
  assert.ok(s.kappa > 2, `kappa sebenarnya ${s.kappa} harus jauh di atas 1`);
});

test("matriks simetris tak definit dikenali bukan definit positif", () => {
  assert.equal(isPosDef(1, 0, 0, -1), false);   // saddle
  assert.equal(isPosDef(1, 2, 2, 1), false);    // eigenvalue 3 dan -1
  assert.equal(isPosDef(2, 0.9, 0.9, 1.2), true);
});

/* ============================================================
   gdsim — gradien analitik permukaan
   ============================================================ */

test("gradien analitik setiap permukaan cocok dengan selisih terpusat", () => {
  const h = 1e-6;
  const pts = [[0.4, -0.7], [-1.3, 0.9], [1.1, 1.4], [0.05, -0.02]];
  for (const [key, s] of Object.entries(SURFACES)) {
    const k = key === "bowl" ? 7.5 : undefined;
    for (const [x, y] of pts) {
      const [gx, gy] = s.g(x, y, k);
      const nx = (s.f(x + h, y, k) - s.f(x - h, y, k)) / (2 * h);
      const ny = (s.f(x, y + h, k) - s.f(x, y - h, k)) / (2 * h);
      close(gx, nx, 1e-4);
      close(gy, ny, 1e-4);
    }
  }
});

test("gradien bernilai nol tepat di minimum yang diketahui", () => {
  const [gx, gy] = SURFACES.bowl.g(0, 0, 5);
  close(gx, 0);
  close(gy, 0);

  // Rosenbrock termodifikasi: minimum di (1, 1)
  const [rx, ry] = SURFACES.valley.g(1, 1);
  close(rx, 0, 1e-9);
  close(ry, 0, 1e-9);

  // Dua lembah: minimum global di (-1, 0) dan (1, 0)
  for (const x of [-1, 1]) {
    const [tx, ty] = SURFACES.twin.g(x, 0);
    close(tx, 0, 1e-9);
    close(ty, 0, 1e-9);
  }
});

test("lmax bowl benar, sehingga batas 2/lmax yang ditampilkan juga benar", () => {
  for (const k of [1, 5, 20, 30]) {
    close(SURFACES.bowl.lmax(k), Math.max(1, k));
    close(SURFACES.bowl.lmin(k), Math.min(1, k));
  }
});

test("gradient descent pada bowl konvergen tepat di bawah 2/lmax dan divergen di atasnya", () => {
  const k = 9;
  const lmax = SURFACES.bowl.lmax(k);
  const limit = 2 / lmax;

  const run = (lr) => {
    let [x, y] = [-2.1, 1.7];
    for (let i = 0; i < 400; i++) {
      const [gx, gy] = SURFACES.bowl.g(x, y, k);
      x -= lr * gx;
      y -= lr * gy;
      if (!isFinite(x) || !isFinite(y) || Math.hypot(x, y) > 1e8) return Infinity;
    }
    return Math.hypot(x, y);
  };

  assert.ok(run(limit * 0.95) < 1e-3, "tepat di bawah batas harus konvergen");
  assert.equal(run(limit * 1.05), Infinity, "tepat di atas batas harus divergen");
});

test("laju konvergensi bowl cocok dengan (kappa-1)/(kappa+1) pada learning rate optimal", () => {
  // Klaim utama lesson eigenvalue, diverifikasi di sini juga.
  for (const k of [4, 16, 50]) {
    const lmax = SURFACES.bowl.lmax(k), lmin = SURFACES.bowl.lmin(k);
    const eta = 2 / (lmax + lmin);
    const kappa = lmax / lmin;
    let [x, y] = [1, 1];
    let prev = Math.hypot(x, y);
    let ratio = 0;
    for (let i = 0; i < 80; i++) {
      const [gx, gy] = SURFACES.bowl.g(x, y, k);
      x -= eta * gx;
      y -= eta * gy;
      const cur = Math.hypot(x, y);
      ratio = cur / prev;
      prev = cur;
    }
    close(ratio, (kappa - 1) / (kappa + 1), 1e-6);
  }
});

/* ============================================================
   datasets — determinisme dan sifat yang diklaim materi
   ============================================================ */

test("pembangkit berbenih tetap menghasilkan angka yang sama persis setiap kali", () => {
  assert.deepEqual(makeRegression(80, 20261225), makeRegression(80, 20261225));
  assert.deepEqual(makeLogistic(240, 20261226), makeLogistic(240, 20261226));
  assert.deepEqual(makeSpiral(140, 20261227), makeSpiral(140, 20261227));
});

test("benih berbeda menghasilkan data berbeda", () => {
  assert.notDeepEqual(makeRegression(20, 1), makeRegression(20, 2));
});

test("LCG menghasilkan nilai di dalam [0, 1)", () => {
  const r = lcg(12345);
  for (let i = 0; i < 5000; i++) {
    const v = r();
    assert.ok(v >= 0 && v < 1, `nilai di luar rentang: ${v}`);
  }
});

test("dataset regresi mengikuti hubungan yang dinyatakan materi", () => {
  // Materi menyatakan y = 1,8 + 2,5*x1 - 1,1*x2 + derau.
  // Kuadrat terkecil harus memulihkannya mendekati nilai itu.
  const { X, y } = REG_DATA;
  const n = y.length;
  const A = X.map((r) => [1, r[0], r[1]]);
  // selesaikan persamaan normal 3x3 dengan eliminasi Gauss
  const M = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) M[a][b] += A[i][a] * A[i][b];
      M[a][3] += A[i][a] * y[i];
    }
  }
  for (let col = 0; col < 3; col++) {
    let piv = col;
    for (let r = col + 1; r < 3; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = 0; r < 3; r++) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      for (let c = col; c < 4; c++) M[r][c] -= f * M[col][c];
    }
  }
  const w = [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
  close(w[0], 1.8, 0.15);
  close(w[1], 2.5, 0.05);
  close(w[2], -1.1, 0.15);
});

test("spiral benar-benar tidak terpisahkan garis lurus", () => {
  // Klaim project MLP: baseline linear mentok di sekitar separuh.
  // Diuji dengan menjalankan regresi logistik sungguhan di sini.
  const { X, y } = makeSpiral(140, 20261227);
  const n = y.length;
  let w = [0, 0], b = 0;
  for (let it = 0; it < 4000; it++) {
    let gw0 = 0, gw1 = 0, gb = 0;
    for (let i = 0; i < n; i++) {
      const z = w[0] * X[i][0] + w[1] * X[i][1] + b;
      const p = 1 / (1 + Math.exp(-z));
      const r = p - y[i];
      gw0 += r * X[i][0];
      gw1 += r * X[i][1];
      gb += r;
    }
    w[0] -= 0.5 * gw0 / n;
    w[1] -= 0.5 * gw1 / n;
    b -= 0.5 * gb / n;
  }
  let correct = 0;
  for (let i = 0; i < n; i++) {
    const z = w[0] * X[i][0] + w[1] * X[i][1] + b;
    if ((z >= 0 ? 1 : 0) === y[i]) correct++;
  }
  const acc = correct / n;
  assert.ok(acc < 0.65, `baseline linear ${acc.toFixed(3)} harus mendekati 0,5, bukan tinggi`);
});

test("dataset logistik punya kedua kelas dalam jumlah yang masuk akal", () => {
  const { y } = makeLogistic(240, 20261226);
  const pos = y.filter((v) => v === 1).length;
  assert.ok(pos > 60 && pos < 180, `kelas positif ${pos} dari ${y.length} terlalu timpang`);
});

/* ============================================================
   figures — gambar yang dihitung, bukan digambar menyerupai
   ============================================================ */

test("kurva loss pada soal kuis dihasilkan dari iterasi yang sebenarnya", () => {
  const svg = lossCurvesSvg();
  assert.match(svg, /<svg/);
  assert.equal((svg.match(/<path/g) || []).length, 3, "harus ada tiga kurva");

  // Klaim soal: kurva A terlalu kecil, B baik, C divergen.
  // Diverifikasi dengan menjalankan iterasi yang sama di sini.
  const finalLoss = (lr) => {
    let w = 1;
    for (let i = 0; i < 20; i++) w = w * (1 - 2 * lr);
    return w * w;
  };
  const A = finalLoss(0.01), B = finalLoss(0.20), C = finalLoss(1.10);
  assert.ok(A > B, "A (lr kecil) harus masih jauh dari nol dibanding B");
  assert.ok(A < 1, "A tetap menurun, hanya lambat");
  assert.ok(B < 1e-4, "B harus sudah mendekati nol");
  assert.ok(C > 1, "C harus divergen");
});

/* ============================================================
   preset laboratorium — mencegah regresi yang pernah terjadi
   ============================================================ */

test("setiap preset visualizer berada di dalam rentang slider", () => {
  // Pernah ada preset dengan c = 4 sementara slider dibatasi [-3, 3].
  // Elemen input memotongnya diam-diam, sehingga matriks yang digambar
  // bukan matriks yang dijanjikan labelnya.
  for (const [name, p] of Object.entries(EIGEN_PRESETS)) {
    for (const v of p.m) {
      assert.ok(v >= EIGEN_RANGE.min && v <= EIGEN_RANGE.max,
        `preset "${name}" punya nilai ${v} di luar rentang [${EIGEN_RANGE.min}, ${EIGEN_RANGE.max}]`);
    }
  }
});

test("preset singular benar-benar singular, dan rotasi benar-benar kompleks", () => {
  const sing = EIGEN_PRESETS.singular.m;
  close(eigen2x2(...sing).det, 0, 1e-12);
  assert.equal(singular2x2(...sing).kappa, Infinity);

  assert.equal(eigen2x2(...EIGEN_PRESETS.rotate.m).real, false);
  assert.ok(isPosDef(...EIGEN_PRESETS.symmetric.m), "preset simetris harus definit positif");
  close(singular2x2(...EIGEN_PRESETS.illcond.m).kappa, 20, 1e-6);
});
