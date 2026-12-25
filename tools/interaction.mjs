/* ============================================================
   interaction.mjs — pengujian alur, bukan hanya tampilan.

   Rute yang merender tanpa galat belum berarti berfungsi. Berkas
   ini menjalankan alur yang sebenarnya: mengerjakan tes diagnostik
   sampai selesai, mengirim kuis dan memeriksa skornya, menandai
   lesson selesai lalu memuat ulang halaman untuk membuktikan
   progress bertahan, menggerakkan kedua laboratorium kanvas, dan
   memeriksa navigasi papan ketik.

   Catatan jujur tentang cakupan: laboratorium Python dan penilaian
   mini project memerlukan Pyodide dari CDN, yang diblokir oleh
   jaringan sandbox tempat berkas ini biasanya dijalankan. Alur
   tersebut TIDAK diuji di sini, dan berkas ini mengatakannya
   alih-alih melaporkan lulus untuk sesuatu yang tidak dijalankan.
   ============================================================ */

import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");

const ROOT = new URL("../web/", import.meta.url).pathname;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    let p = normalize(decodeURIComponent(url.pathname));
    if (p === "/") p = "/index.html";
    const file = join(ROOT, p);
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    const buf = await readFile(file);
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(buf);
  } catch { res.writeHead(404).end("not found"); }
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));

let pass = 0, fail = 0;
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`ok   ${name}`); }
  else { fail++; console.log(`FAIL ${name}${detail ? "  — " + detail : ""}`); }
};

const go = async (hash) => {
  await page.goto(`${base}/#${hash}`, { waitUntil: "load" });
  await page.evaluate(() => window.dispatchEvent(new HashChangeEvent("hashchange")));
  await page.waitForTimeout(350);
};

/* ---------- 1. tes diagnostik dari awal sampai hasil ---------- */
await go("diagnostic");
await page.click("#dgStart");
await page.waitForTimeout(250);

let answered = 0;
for (let i = 0; i < 25; i++) {
  const hasQuestion = await page.$("#dgOpts");
  if (!hasQuestion) break;
  // jawab asal supaya tangga adaptif ikut terlatih ke dua arah
  const optIndex = i % 4;
  const opts = await page.$$("#dgOpts .opt");
  if (!opts.length) break;
  await opts[Math.min(optIndex, opts.length - 1)].click();
  await page.waitForTimeout(60);
  const confs = await page.$$("#dgConf button");
  await confs[i % 3].click();
  await page.waitForTimeout(60);
  const next = await page.$("#dgNext:not([disabled])");
  if (!next) break;
  await next.click();
  await page.waitForTimeout(90);
  answered++;
}
check("tes diagnostik menyajikan tepat 20 soal", answered === 20, `dijawab ${answered}`);

const diag = await page.evaluate(() => {
  const h = document.querySelector("#view h1");
  const skills = document.querySelectorAll("#view .skill").length;
  const calib = /Kalibrasi keyakinan/.test(document.querySelector("#view").textContent);
  const review = document.querySelectorAll("#view .q").length;
  const stored = JSON.parse(localStorage.getItem("aiacademy.v2") || "{}");
  return { h: h ? h.textContent : "", skills, calib, review,
           tags: stored.diagnostic ? Object.keys(stored.diagnostic.skills).length : 0,
           xp: stored.xp || 0 };
});
check("hasil tes menampilkan peta enam skill tag", diag.skills === 6, `ada ${diag.skills}`);
check("hasil tes menampilkan kalibrasi keyakinan", diag.calib);
check("hasil tes menampilkan tinjauan 20 jawaban", diag.review === 20, `ada ${diag.review}`);
check("hasil tes tersimpan dengan enam skill tag", diag.tags === 6, `tersimpan ${diag.tags}`);
check("tes diagnostik memberikan XP", diag.xp >= 40, `xp ${diag.xp}`);

/* ---------- 2. roadmap berubah bila jawaban berubah ---------- */
const firstPlan = await page.evaluate(() =>
  Array.from(document.querySelectorAll("#view .steps li")).map((li) => li.textContent.trim().split(" —")[0]).join("|"));
check("roadmap hasil tes memuat enam baris", firstPlan.split("|").length === 6, firstPlan.split("|").length + " baris");

/* ---------- 3. kuis: skor, penjelasan per opsi, dan mastery ---------- */
await go("quiz/p3-l07-gradient-descent");
const optCount = await page.$$eval("#view .opt", (n) => n.length);
check("kuis merender opsi jawaban", optCount > 0, `${optCount} opsi`);

// jawab seluruh soal pilihan ganda dengan opsi pertama, isi yang numerik
await page.evaluate(() => {
  document.querySelectorAll("#view .opt").forEach((el) => { /* diklik di bawah */ });
});
const qIds = await page.$$eval("#view .opt[data-q]", (els) => [...new Set(els.map((e) => e.dataset.q))]);
for (const qid of qIds) {
  const el = await page.$(`#view .opt[data-q="${qid}"]`);
  if (el) { await el.click(); await page.waitForTimeout(40); }
}
const numInputs = await page.$$("#view [data-num]");
for (const inp of numInputs) { await inp.fill("1.6"); }
await page.click("#qzSubmit");
await page.waitForTimeout(350);

const quizRes = await page.evaluate(() => {
  const txt = document.querySelector("#view").textContent;
  const stored = JSON.parse(localStorage.getItem("aiacademy.v2") || "{}");
  const qs = stored.quizzes ? stored.quizzes["p3-l07-gradient-descent"] : null;
  return {
    scored: /Skor \d+ dari 6/.test(txt),
    explains: document.querySelectorAll("#view .explain").length,
    best: qs ? qs.best : null,
    attempts: qs ? qs.attempts : 0,
    mastery: stored.mastery ? Object.keys(stored.mastery).length : 0,
    retry: !!document.querySelector("#qzRetry")
  };
});
check("kuis menampilkan skor setelah dinilai", quizRes.scored);
check("kuis menampilkan penjelasan untuk setiap opsi", quizRes.explains >= 20, `${quizRes.explains} penjelasan`);
check("skor kuis tersimpan", quizRes.best !== null && quizRes.attempts === 1,
      `best=${quizRes.best} attempts=${quizRes.attempts}`);
check("kuis memperbarui mastery per tag", quizRes.mastery >= 6, `${quizRes.mastery} tag`);
check("kuis menawarkan pengulangan setelah dinilai", quizRes.retry);

/* ---------- 4. lesson: tandai selesai, lalu bertahan setelah reload ---------- */
await go("lesson/p3-l05-gradien-dan-turunan-berarah");
const gateBefore = await page.evaluate(() => !!document.querySelector("#view .gate"));
check("lesson menampilkan gerbang prasyarat saat prereq belum selesai", gateBefore);

await page.click("#lsDone");
await page.waitForTimeout(250);
const marked = await page.evaluate(() => {
  const stored = JSON.parse(localStorage.getItem("aiacademy.v2") || "{}");
  const l = stored.lessons ? stored.lessons["p3-l05-gradien-dan-turunan-berarah"] : null;
  return { read: l ? l.read : false, disabled: document.querySelector("#lsDone").disabled };
});
check("tombol tandai selesai menyimpan status", marked.read && marked.disabled);

await page.reload({ waitUntil: "load" });
await page.waitForTimeout(400);
const afterReload = await page.evaluate(() => ({
  disabled: (document.querySelector("#lsDone") || {}).disabled,
  pill: /selesai/.test(document.querySelector("#view .meta-row").textContent)
}));
check("status selesai bertahan setelah halaman dimuat ulang", afterReload.disabled === true && afterReload.pill);

// prereq lesson berikutnya sekarang terpenuhi sebagian
await go("lesson/p3-l07-gradient-descent");
const gateAfter = await page.evaluate(() => {
  const g = document.querySelector("#view .gate");
  return g ? g.textContent : null;
});
check("gerbang prasyarat menyesuaikan setelah satu prereq selesai",
      gateAfter !== null && !/turunan berarah/i.test(gateAfter),
      gateAfter ? gateAfter.slice(0, 70) : "tidak ada gerbang");

/* ---------- 5. lab simulator gradient descent ---------- */
await go("lab/gd");
await page.waitForTimeout(400);
const gdInit = await page.evaluate(() => {
  const c = document.querySelector("#gdCanvas");
  const ctx = c.getContext("2d");
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let nonBlank = 0;
  for (let i = 0; i < d.length; i += 4000) if (d[i] !== 0 || d[i + 1] !== 0 || d[i + 2] !== 0) nonBlank++;
  return { nonBlank, readout: document.querySelector("#gdReadout").textContent.length };
});
check("kanvas simulator benar-benar menggambar", gdInit.nonBlank > 10, `${gdInit.nonBlank} sampel piksel terisi`);
check("panel pembacaan simulator terisi angka", gdInit.readout > 20, `${gdInit.readout} karakter`);

// naikkan learning rate melewati 2/lmax, lalu jalankan: harus divergen
await page.evaluate(() => {
  const lr = document.querySelector("#gdLr");
  lr.value = "0.5";                     // 10^0.5 = 3.16, jauh di atas 2/1
  lr.dispatchEvent(new Event("input", { bubbles: true }));
});
await page.waitForTimeout(150);
await page.click("#gdRun");
await page.waitForTimeout(2200);
const diverged = await page.evaluate(() => {
  const txt = document.querySelector("#gdReadout").textContent + document.querySelector("#gdStability").textContent;
  const stored = JSON.parse(localStorage.getItem("aiacademy.v2") || "{}");
  return { text: /divergen/i.test(txt), flag: !!(stored.labs && stored.labs.gd && stored.labs.gd.flags.divergence) };
});
check("learning rate di atas 2/lmax menghasilkan divergensi", diverged.text);
check("divergensi tercatat di progress", diverged.flag);

// satu langkah manual harus mengubah pembacaan
await page.click("#gdReset");
await page.waitForTimeout(200);
const beforeStep = await page.evaluate(() => document.querySelector("#gdReadout").textContent);
await page.click("#gdStep");
await page.waitForTimeout(200);
const afterStep = await page.evaluate(() => document.querySelector("#gdReadout").textContent);
check("tombol satu langkah mengubah keadaan", beforeStep !== afterStep);

/* ---------- 6. lab visualizer transformasi linear ---------- */
await go("lab/eigen");
await page.waitForTimeout(350);
const evInit = await page.evaluate(() => {
  const c = document.querySelector("#evCanvas");
  const ctx = c.getContext("2d");
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let nonBlank = 0;
  for (let i = 0; i < d.length; i += 4000) if (d[i] !== 0 || d[i + 1] !== 0 || d[i + 2] !== 0) nonBlank++;
  return { nonBlank, readout: document.querySelector("#evReadout").textContent };
});
check("kanvas visualizer benar-benar menggambar", evInit.nonBlank > 10, `${evInit.nonBlank} sampel`);
check("visualizer melaporkan kappa", /κ/.test(evInit.readout));
check("preset simetris dilaporkan definit positif",
      /definit positif/i.test(evInit.readout), evInit.readout.slice(0, 90));

await page.selectOption("#evPreset", "rotate");
await page.waitForTimeout(250);
const rotated = await page.evaluate(() => document.querySelector("#evReadout").textContent);
check("rotasi dilaporkan punya eigenvalue kompleks", /kompleks/i.test(rotated), rotated.slice(0, 90));

await page.selectOption("#evPreset", "singular");
await page.waitForTimeout(250);
const singular = await page.evaluate(() => document.querySelector("#evReadout").textContent);
check("matriks singular dilaporkan singular dengan kappa tak hingga",
      /Singular/i.test(singular) && /∞/.test(singular), singular.slice(0, 90));

/* ---------- 7. tema dan navigasi papan ketik ---------- */
await page.keyboard.press("t");
await page.waitForTimeout(250);
const light = await page.evaluate(() => ({
  attr: document.documentElement.getAttribute("data-theme"),
  stored: JSON.parse(localStorage.getItem("aiacademy.v2") || "{}").theme
}));
check("pintasan T mengganti tema dan menyimpannya", light.attr === "light" && light.stored === "light");

await page.keyboard.press("t");
await page.waitForTimeout(200);

for (const [key, expect] of [["1", "Dashboard"], ["2", "Kurikulum"], ["6", "Progress"], ["7", "Tentang"]]) {
  await page.keyboard.press(key);
  await page.waitForTimeout(300);
  const h1 = await page.evaluate(() => (document.querySelector("#view h1") || {}).textContent || "");
  check(`pintasan ${key} membuka halaman ${expect}`, h1.includes(expect), `h1="${h1}"`);
}

/* ---------- 8. kurikulum: status ditampilkan apa adanya ---------- */
await go("curriculum");
const curriculum = await page.evaluate(() => {
  const rows = document.querySelectorAll("#view .lesson-row").length;
  const ready = document.querySelectorAll("#view .pill-ready").length;
  const planned = document.querySelectorAll("#view .pill-planned").length;
  const links = document.querySelectorAll('#view .lesson-row a[href^="#lesson/"]').length;
  return { rows, ready, planned, links };
});
check("kurikulum menampilkan seluruh 268 lesson", curriculum.rows === 268, `${curriculum.rows} baris`);
check("judul yang belum ditulis tidak bisa diklik",
      curriculum.links <= 10, `${curriculum.links} tautan untuk ${curriculum.rows} baris`);
check("status 'belum ditulis' ditampilkan apa adanya", curriculum.planned > 200, `${curriculum.planned}`);

/* ---------- 9. progress: ekspor dan impor ---------- */
await go("progress");
const exported = await page.evaluate(() => document.querySelector("#pgData").value);
const parsed = JSON.parse(exported);
check("progress bisa diekspor sebagai JSON yang valid",
      parsed.v === 2 && parsed.xp > 0 && parsed.diagnostic, `xp=${parsed.xp}`);

await page.evaluate(() => {
  const ta = document.querySelector("#pgData");
  const o = JSON.parse(ta.value);
  o.xp = 9999;
  ta.value = JSON.stringify(o);
});
await page.click("#pgImport");
await page.waitForTimeout(350);
const imported = await page.evaluate(() => ({
  stored: JSON.parse(localStorage.getItem("aiacademy.v2") || "{}").xp,
  shown: document.querySelector("#xpValue").textContent
}));
check("progress bisa dipulihkan dari teks JSON",
      imported.stored === 9999 && imported.shown === "9999", `stored=${imported.stored} shown=${imported.shown}`);

/* ---------- 10. migrasi dari penyimpanan versi artifact ---------- */
await page.evaluate(() => {
  localStorage.clear();
  localStorage.setItem("aiacademy.slice1.v1", JSON.stringify({
    v: 1, theme: "light", xp: 175, days: ["2026-12-24"],
    diagnostic: { at: "2026-12-24", skills: { python: 0.8 }, calib: { total: 20, confidentWrong: 1, guessedRight: 2 } },
    mastery: { python: { score: 0.8, n: 1, at: "2026-12-24" } },
    lesson: { done: true },
    quiz: { best: 5, attempts: 2 },
    labPy: { code: "print(1)", passed: true, attempts: 3 },
    project: { code: "pass", passed: true, attempts: 4, bestMse: 0.123 },
    labGd: { runs: 2, sawDivergence: true }
  }));
});
// reload(), bukan goto ke URL yang sama: navigasi ke hash identik tidak
// memuat ulang dokumen, sehingga state.js tidak pernah dijalankan lagi.
await page.reload({ waitUntil: "load" });
await page.waitForTimeout(600);
const migrated = await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem("aiacademy.v2") || "{}");
  return {
    v: s.v, xp: s.xp,
    lessonRead: !!(s.lessons && s.lessons["p3-l07-gradient-descent"] && s.lessons["p3-l07-gradient-descent"].read),
    quizBest: s.quizzes && s.quizzes["p3-l07-gradient-descent"] ? s.quizzes["p3-l07-gradient-descent"].best : null,
    exPassed: !!(s.exercises && s.exercises["ex-p3-l07-gd"] && s.exercises["ex-p3-l07-gd"].passed),
    projPassed: !!(s.projects && s.projects["proj-p3-07-regresi-linear"] && s.projects["proj-p3-07-regresi-linear"].passed),
    projBest: s.projects && s.projects["proj-p3-07-regresi-linear"] ? s.projects["proj-p3-07-regresi-linear"].best : null,
    divergence: !!(s.labs && s.labs.gd && s.labs.gd.flags.divergence)
  };
});
check("progress versi artifact dimigrasikan, bukan dibuang",
      migrated.v === 2 && migrated.xp === 175 && migrated.lessonRead && migrated.quizBest === 5 &&
      migrated.exPassed && migrated.projPassed && migrated.projBest === 0.123 && migrated.divergence,
      JSON.stringify(migrated));

/* ---------- 11. halaman untuk lesson yang belum ditulis ---------- */
await go("lesson/p3-l06-hessian-dan-kelengkungan");
const outline = await page.evaluate(() => ({
  empty: !!document.querySelector("#view .empty"),
  noButton: !document.querySelector("#lsDone"),
  text: document.querySelector("#view").textContent
}));
check("lesson berstatus kerangka mengakui dirinya belum ditulis",
      outline.empty && outline.noButton && /belum ditulis/.test(outline.text));

await go("lesson/tidak-ada-lesson-ini");
const notFound = await page.evaluate(() => /tidak ditemukan/i.test(document.querySelector("#view").textContent));
check("id lesson yang tidak ada ditangani dengan rapi", notFound);

/* ---------- laporan ---------- */
const realErrors = pageErrors.filter((e) => !/katex|jsdelivr|Failed to fetch/i.test(e));
check("tidak ada galat JavaScript yang tidak tertangani", realErrors.length === 0, realErrors.join(" | "));

console.log("");
console.log("Tidak diuji di sini (butuh Pyodide dari CDN yang diblokir jaringan sandbox):");
console.log("  - eksekusi kode di laboratorium Python");
console.log("  - penilaian otomatis mini project");
console.log("  Keduanya diuji terpisah lewat tools/verify_graders.py pada logika penilainya.");
console.log("");
console.log(`${pass} lulus, ${fail} gagal`);

await browser.close();
server.close();
process.exit(fail ? 1 : 0);
