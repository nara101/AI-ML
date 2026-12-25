/* ============================================================
   validate-content.mjs — pemeriksa integritas konten.

   Dijalankan oleh CI sebelum situs diterbitkan. Tujuannya satu:
   kontrak yang dijanjikan materi platform ini harus dipaksakan
   oleh program, bukan dipercayai dari penulisnya.

   Yang diperiksa:
     - setiap lesson berstatus "ready" punya berkasnya, dan sebaliknya
     - blok wajib ada di setiap lesson yang sudah ditulis
     - setiap prereq dan unlocks menunjuk ke lesson yang benar-benar ada
     - graf prasyarat tidak punya siklus
     - setiap soal punya penjelasan untuk SETIAP opsi
     - jawaban benar berada di dalam rentang opsi
     - id tidak ada yang kembar
     - latihan punya starter, solution, checker, dan daftar pengujian
     - rujukan lab menunjuk ke rute yang benar-benar ada
     - setiap skill tag yang dipakai terdaftar di tags.js
   ============================================================ */

import { readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const CONTENT = join(HERE, "..", "web", "content");

const errors = [];
const warnings = [];
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const { PHASES, LESSON_INDEX, STATS } = await import(join(CONTENT, "registry.js"));
const { TAGS } = await import(join(CONTENT, "tags.js"));
const { DIAGNOSTIC } = await import(join(CONTENT, "diagnostic.js"));
const { PROJECT_INDEX } = await import(join(CONTENT, "loader.js"));

/* ---------- 1. registry ---------- */
const VALID_STATUS = new Set(["ready", "outline", "planned"]);
const seenIds = new Set();

for (const ph of PHASES) {
  if (typeof ph.no !== "number") fail(`phase tanpa nomor: ${ph.title}`);
  if (!ph.title) fail(`phase ${ph.no} tanpa judul`);
  if (!ph.summary) fail(`phase ${ph.no} tanpa ringkasan`);
  if (typeof ph.hours !== "number") fail(`phase ${ph.no} tanpa perkiraan jam`);
  if (!ph.lessons || !ph.lessons.length) fail(`phase ${ph.no} tidak punya lesson`);

  for (const l of ph.lessons) {
    if (seenIds.has(l.id)) fail(`id lesson kembar: ${l.id}`);
    seenIds.add(l.id);
    if (!/^p\d+-l\d+-[a-z0-9-]+$/.test(l.id)) fail(`format id lesson tidak baku: ${l.id}`);
    if (!VALID_STATUS.has(l.status)) fail(`status tidak dikenal pada ${l.id}: ${JSON.stringify(l.status)}`);
    if (typeof l.minutes !== "number" || l.minutes <= 0) fail(`durasi tidak masuk akal pada ${l.id}`);
    if (!Array.isArray(l.tags) || !l.tags.length) fail(`${l.id} tidak punya skill tag`);
    for (const t of l.tags || []) {
      if (!TAGS[t]) fail(`${l.id} memakai tag yang tidak terdaftar di tags.js: ${t}`);
    }
    const phaseNo = parseInt(l.id.slice(1), 10);
    if (phaseNo !== ph.no) fail(`${l.id} berada di phase ${ph.no} tetapi id-nya menyebut phase ${phaseNo}`);
  }
}

/* ---------- 2. graf prasyarat ---------- */
for (const l of LESSON_INDEX.values()) {
  for (const key of ["prereq", "unlocks"]) {
    for (const ref of l[key] || []) {
      if (!LESSON_INDEX.has(ref)) fail(`${l.id} punya ${key} yang menunjuk lesson tidak ada: ${ref}`);
    }
  }
  // unlocks harus timbal balik dengan prereq
  for (const u of l.unlocks || []) {
    const target = LESSON_INDEX.get(u);
    if (target && !(target.prereq || []).includes(l.id)) {
      warn(`${l.id} menyatakan membuka ${u}, tetapi ${u} tidak mencantumkannya sebagai prereq`);
    }
  }
}

// deteksi siklus pada graf prereq
{
  const state = new Map();
  const stack = [];
  const visit = (id) => {
    const s = state.get(id);
    if (s === "done") return;
    if (s === "open") {
      fail(`siklus pada graf prasyarat: ${[...stack.slice(stack.indexOf(id)), id].join(" -> ")}`);
      return;
    }
    state.set(id, "open");
    stack.push(id);
    for (const p of (LESSON_INDEX.get(id) || {}).prereq || []) {
      if (LESSON_INDEX.has(p)) visit(p);
    }
    stack.pop();
    state.set(id, "done");
  };
  for (const id of LESSON_INDEX.keys()) visit(id);
}

/* ---------- 3. berkas lesson ---------- */
const lessonFiles = (await readdir(join(CONTENT, "lessons")))
  .filter((f) => f.endsWith(".js"))
  .map((f) => f.replace(/\.js$/, ""));

const readyIds = [...LESSON_INDEX.values()].filter((l) => l.status === "ready").map((l) => l.id);

for (const id of readyIds) {
  if (!lessonFiles.includes(id)) fail(`${id} berstatus "ready" tetapi content/lessons/${id}.js tidak ada`);
}
for (const f of lessonFiles) {
  if (!LESSON_INDEX.has(f)) fail(`content/lessons/${f}.js ada tetapi tidak terdaftar di registry.js`);
  else if (LESSON_INDEX.get(f).status !== "ready") {
    fail(`content/lessons/${f}.js ada tetapi registry menandainya "${LESSON_INDEX.get(f).status}"`);
  }
}

/* ---------- 4. isi setiap lesson ---------- */
const REQUIRED_BLOCKS = ["objectives", "prereq", "intuition", "math", "pitfalls", "cheatsheet", "references"];
const KNOWN_BLOCKS = new Set([...REQUIRED_BLOCKS, "visual", "implementation", "applications", "miniProject"]);
const KNOWN_QTYPES = new Set(["mcq", "numeric", "truefalse", "order", "graph"]);
const KNOWN_LABS = new Set(["gd", "eigen", "python"]);

const seenExerciseIds = new Set();
const seenQuestionKeys = new Set();

for (const id of lessonFiles) {
  const mod = await import(join(CONTENT, "lessons", `${id}.js`));
  const L = mod.default;

  if (!L) { fail(`${id}.js tidak mengekspor default`); continue; }
  if (L.id !== id) fail(`${id}.js menyatakan id "${L.id}", tidak cocok dengan nama berkasnya`);
  if (!L.title) fail(`${id}: tanpa judul`);
  if (!L.reviewedOn || !/^\d{4}-\d{2}-\d{2}$/.test(L.reviewedOn)) {
    fail(`${id}: reviewedOn hilang atau bukan format YYYY-MM-DD`);
  }
  if (!L.contentClass) fail(`${id}: tanpa contentClass`);
  if (!Array.isArray(L.blocks) || !L.blocks.length) { fail(`${id}: tanpa blok`); continue; }

  const types = L.blocks.map((b) => b.type);
  for (const req of REQUIRED_BLOCKS) {
    if (!types.includes(req)) fail(`${id}: blok wajib "${req}" tidak ada`);
  }
  if (!types.includes("visual") && !types.includes("implementation")) {
    fail(`${id}: harus punya minimal satu blok "visual" atau "implementation"`);
  }

  L.blocks.forEach((b, i) => {
    if (!KNOWN_BLOCKS.has(b.type)) fail(`${id}: blok ke-${i} bertipe tidak dikenal "${b.type}"`);
    if (!b.title) fail(`${id}: blok ke-${i} (${b.type}) tanpa judul`);
    if (!b.html || b.html.trim().length < 80) {
      fail(`${id}: blok "${b.title}" isinya terlalu pendek untuk disebut materi (${(b.html || "").trim().length} karakter)`);
    }
    if (b.lab) {
      const root = String(b.lab).split("/")[0];
      if (!KNOWN_LABS.has(root)) fail(`${id}: blok "${b.title}" menunjuk lab tidak dikenal "${b.lab}"`);
      if (root === "python") {
        const target = String(b.lab).split("/")[1];
        if (!target) fail(`${id}: rujukan lab python harus menyertakan id lesson`);
        else if (!LESSON_INDEX.has(target)) fail(`${id}: rujukan lab python menunjuk lesson tidak ada "${target}"`);
      }
    }
  });

  // latihan
  if (L.exercise) {
    const ex = L.exercise;
    if (!ex.id) fail(`${id}: latihan tanpa id`);
    if (seenExerciseIds.has(ex.id)) fail(`id latihan kembar: ${ex.id}`);
    seenExerciseIds.add(ex.id);
    for (const k of ["starter", "solution", "checker"]) {
      if (!ex[k] || ex[k].trim().length < 20) fail(`${id}: latihan tanpa ${k} yang berarti`);
    }
    if (!Array.isArray(ex.testList) || !ex.testList.length) {
      fail(`${id}: latihan tanpa daftar pengujian yang ditampilkan ke pengguna`);
    }
    if (!ex.checker.includes("json.dumps")) {
      fail(`${id}: checker latihan harus berakhir dengan json.dumps agar hasilnya bisa dibaca`);
    }
    if (ex.starter === ex.solution) fail(`${id}: starter dan solution identik; tidak ada yang dikerjakan`);
    if (!/TODO/.test(ex.starter)) warn(`${id}: starter latihan tidak memuat penanda TODO`);
    // Jumlah pengujian yang dijanjikan ke pengguna harus cocok dengan jumlah
    // pengujian BERBEDA yang dijalankan checker. Satu pengujian boleh muncul
    // di beberapa cabang kode (jalur normal dan jalur galat), jadi yang
    // dihitung adalah nama yang unik, bukan jumlah pemanggilan.
    const names = new Set(
      [...ex.checker.matchAll(/_check\(\s*"([^"]+)"/g)].map((m) => m[1])
    );
    if (names.size !== ex.testList.length) {
      fail(`${id}: daftar pengujian menjanjikan ${ex.testList.length} butir, checker menjalankan ${names.size} pengujian berbeda`);
    }
    if (names.size === 0) fail(`${id}: checker tidak memanggil _check sama sekali`);
  }

  // kuis
  if (!Array.isArray(L.quiz) || L.quiz.length < 4) {
    fail(`${id}: kuis harus punya minimal 4 soal, ada ${L.quiz ? L.quiz.length : 0}`);
  } else {
    for (const q of L.quiz) {
      const key = `${id}:${q.id}`;
      if (seenQuestionKeys.has(key)) fail(`${id}: id soal kembar ${q.id}`);
      seenQuestionKeys.add(key);
      if (!KNOWN_QTYPES.has(q.type)) fail(`${id}/${q.id}: tipe soal tidak dikenal "${q.type}"`);
      if (!q.tag || !TAGS[q.tag]) fail(`${id}/${q.id}: tag tidak terdaftar "${q.tag}"`);
      if (!q.stem || q.stem.length < 20) fail(`${id}/${q.id}: pertanyaan terlalu pendek`);

      if (q.type === "numeric") {
        if (typeof q.answer !== "number" || !isFinite(q.answer)) fail(`${id}/${q.id}: jawaban numerik tidak valid`);
        if (typeof q.tol !== "number" || q.tol <= 0) fail(`${id}/${q.id}: toleransi numerik tidak valid`);
        if (!q.solution) fail(`${id}/${q.id}: soal numerik wajib punya penjelasan solusi`);
      } else if (q.type === "order") {
        if (!Array.isArray(q.orders) || !Array.isArray(q.correctOrder)) {
          fail(`${id}/${q.id}: soal order butuh orders dan correctOrder`);
        }
      } else {
        if (!Array.isArray(q.opts) || q.opts.length < 2) fail(`${id}/${q.id}: butuh minimal 2 opsi`);
        if (!Array.isArray(q.why)) fail(`${id}/${q.id}: tanpa penjelasan per opsi`);
        else if (q.why.length !== (q.opts || []).length) {
          fail(`${id}/${q.id}: ${q.opts.length} opsi tetapi ${q.why.length} penjelasan — kontraknya satu penjelasan per opsi`);
        } else {
          q.why.forEach((w, k) => {
            if (!w || w.trim().length < 15) fail(`${id}/${q.id}: penjelasan opsi ke-${k} terlalu pendek`);
          });
        }
        if (typeof q.correct !== "number" || q.correct < 0 || q.correct >= (q.opts || []).length) {
          fail(`${id}/${q.id}: indeks jawaban benar di luar rentang opsi`);
        }
      }
    }
  }
}

/* ---------- 5. bank soal diagnostik ---------- */
{
  const ids = new Set();
  const perTag = {};
  for (const q of DIAGNOSTIC) {
    if (ids.has(q.id)) fail(`id soal diagnostik kembar: ${q.id}`);
    ids.add(q.id);
    if (!TAGS[q.tag]) fail(`soal diagnostik ${q.id}: tag tidak terdaftar "${q.tag}"`);
    else if (!TAGS[q.tag].diagnostic) fail(`soal diagnostik ${q.id} memakai tag non-diagnostik "${q.tag}"`);
    if (![1, 2, 3].includes(q.d)) fail(`soal diagnostik ${q.id}: tingkat kesulitan harus 1, 2, atau 3`);
    if (!Array.isArray(q.opts) || q.opts.length < 2) fail(`soal diagnostik ${q.id}: butuh minimal 2 opsi`);
    if (!Array.isArray(q.why) || q.why.length !== (q.opts || []).length) {
      fail(`soal diagnostik ${q.id}: jumlah penjelasan tidak sama dengan jumlah opsi`);
    }
    if (typeof q.correct !== "number" || q.correct < 0 || q.correct >= (q.opts || []).length) {
      fail(`soal diagnostik ${q.id}: indeks jawaban benar di luar rentang`);
    }
    (perTag[q.tag] = perTag[q.tag] || []).push(q.d);
  }

  const diagTags = Object.keys(TAGS).filter((t) => TAGS[t].diagnostic);
  for (const t of diagTags) {
    const ds = perTag[t] || [];
    if (!ds.length) fail(`tag diagnostik "${t}" tidak punya satu pun soal`);
    for (const level of [1, 2, 3]) {
      if (!ds.includes(level)) {
        fail(`tag "${t}" tidak punya soal tingkat ${level}; tangga adaptif butuh ketiganya`);
      }
    }
  }
  // tes mengambil 20 soal, jadi banknya harus cukup
  if (DIAGNOSTIC.length < 20) fail(`bank diagnostik hanya ${DIAGNOSTIC.length} soal, tes mengambil 20`);
}

/* ---------- 6. project ---------- */
{
  const projectFiles = (await readdir(join(CONTENT, "projects")))
    .filter((f) => f.endsWith(".js"))
    .map((f) => f.replace(/\.js$/, ""));

  const indexIds = PROJECT_INDEX.map((p) => p.id);
  for (const p of PROJECT_INDEX) {
    if (!projectFiles.includes(p.id)) fail(`project "${p.id}" terdaftar tetapi berkasnya tidak ada`);
    if (!LESSON_INDEX.has(p.lesson)) fail(`project "${p.id}" menunjuk lesson tidak ada: ${p.lesson}`);
  }
  for (const f of projectFiles) {
    if (!indexIds.includes(f)) fail(`content/projects/${f}.js ada tetapi tidak terdaftar di PROJECT_INDEX`);
  }

  for (const f of projectFiles) {
    const P = (await import(join(CONTENT, "projects", `${f}.js`))).default;
    if (!P) { fail(`project ${f}.js tidak mengekspor default`); continue; }
    if (P.id !== f) fail(`project ${f}.js menyatakan id "${P.id}"`);
    for (const k of ["starter", "solution", "checker", "html"]) {
      if (!P[k] || String(P[k]).trim().length < 20) fail(`project ${f}: tanpa ${k} yang berarti`);
    }
    if (!P.checker.includes("json.dumps")) fail(`project ${f}: checker harus berakhir dengan json.dumps`);
    if (!/_out\["pass"\]/.test(P.checker)) fail(`project ${f}: checker tidak pernah menetapkan _out["pass"]`);
    if (!/_out\["summary"\]/.test(P.checker)) fail(`project ${f}: checker tidak menetapkan _out["summary"]`);
    if (P.starter === P.solution) fail(`project ${f}: starter dan solution identik`);
    if (!Array.isArray(P.rules) || !P.rules.length) fail(`project ${f}: tanpa daftar aturan`);
    // data yang disuntikkan harus dipakai oleh checker
    for (const key of Object.keys(P.data || {})) {
      if (!P.checker.includes(key)) {
        fail(`project ${f}: menyuntikkan ${key} tetapi checker tidak memakainya`);
      }
    }
    // klaim "dihitung saat penilaian" harus benar-benar didukung checker
    if (/ambang/i.test(P.html) && !/_ref|_base|_lim/.test(P.checker)) {
      warn(`project ${f}: materi menyebut ambang, tetapi checker tidak terlihat menghitung acuan`);
    }
  }
}

/* ---------- laporan ---------- */
const line = "─".repeat(64);
console.log(line);
console.log("Pemeriksaan integritas konten AI/ML Academy");
console.log(line);
console.log(`  phase dipetakan      : ${STATS.phases}`);
console.log(`  lesson dipetakan     : ${STATS.total}`);
console.log(`  materi lengkap       : ${STATS.ready}`);
console.log(`  kerangka             : ${STATS.outline}`);
console.log(`  baru judul           : ${STATS.planned}`);
console.log(`  berkas lesson        : ${lessonFiles.length}`);
console.log(`  soal diagnostik      : ${DIAGNOSTIC.length}`);
console.log(`  mini project         : ${PROJECT_INDEX.length}`);
console.log(`  total soal kuis      : ${seenQuestionKeys.size}`);
console.log(`  latihan berkode      : ${seenExerciseIds.size}`);
console.log(`  perkiraan jam materi : ${Math.round(STATS.minutes / 60)}`);
console.log(line);

if (warnings.length) {
  console.log(`\n${warnings.length} peringatan:`);
  warnings.forEach((w) => console.log(`  ! ${w}`));
}

if (errors.length) {
  console.log(`\n${errors.length} galat:`);
  errors.forEach((e) => console.log(`  x ${e}`));
  console.log("\nGAGAL\n");
  process.exit(1);
}

console.log("\nSemua pemeriksaan lulus.\n");
