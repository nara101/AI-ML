/* ============================================================
   state.js — satu-satunya tempat progress disimpan dan dibaca.
   Penyimpanan: localStorage pada browser ini saja. Tidak ada
   server, tidak ada akun. Konsekuensinya jujur: ekspor JSON
   adalah mekanisme cadangan utama, bukan fitur tambahan.
   ============================================================ */

const KEY = "aiacademy.v2";
const LEGACY_KEY = "aiacademy.slice1.v1";

export const MASTERY_MASTERED = 0.75;
export const MASTERY_SHAKY = 0.40;

export function blank() {
  return {
    v: 2,
    theme: "dark",
    xp: 0,
    days: [],          // tanggal ISO yyyy-mm-dd saat ada aktivitas
    diagnostic: null,  // { at, skills, answers, calib }
    mastery: {},       // tag -> { score, n, at }
    lessons: {},       // lessonId -> { read, readAt }
    quizzes: {},       // lessonId -> { best, total, attempts, at }
    exercises: {},     // exerciseId -> { code, passed, attempts }
    projects: {},      // projectId -> { code, passed, attempts, best }
    labs: {},          // labId -> { runs, flags: {} }
    xpLog: []          // { at, n, why }
  };
}

/* ---------- migrasi dari versi artifact (slice 1) ----------
   Dipertahankan karena progress nyata milik pengguna tidak
   boleh hilang hanya karena struktur foldernya berubah.      */
function migrateV1(o) {
  const s = blank();
  s.theme = o.theme === "light" ? "light" : "dark";
  s.xp = Number(o.xp) || 0;
  s.days = Array.isArray(o.days) ? o.days.slice() : [];
  s.diagnostic = o.diagnostic || null;
  s.mastery = o.mastery && typeof o.mastery === "object" ? o.mastery : {};

  const LID = "p3-l07-gradient-descent";
  if (o.lesson && o.lesson.done) s.lessons[LID] = { read: true, readAt: o.diagnostic ? o.diagnostic.at : null };
  if (o.quiz && o.quiz.best != null) {
    s.quizzes[LID] = { best: o.quiz.best, total: 6, attempts: o.quiz.attempts || 1, at: null };
  }
  if (o.labPy) {
    s.exercises["ex-p3-l07-gd"] = {
      code: o.labPy.code || "", passed: !!o.labPy.passed, attempts: o.labPy.attempts || 0
    };
  }
  if (o.project) {
    s.projects["proj-p3-07-regresi-linear"] = {
      code: o.project.code || "", passed: !!o.project.passed,
      attempts: o.project.attempts || 0, best: o.project.bestMse != null ? o.project.bestMse : null
    };
  }
  if (o.labGd) {
    s.labs.gd = { runs: o.labGd.runs || 0, flags: { divergence: !!o.labGd.sawDivergence } };
  }
  s.xpLog = Array.isArray(o.xpLog) ? o.xpLog.slice(-200) : [];
  return s;
}

function readRaw() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw);
      if (o && typeof o === "object") return Object.assign(blank(), o);
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const o = JSON.parse(legacy);
      if (o && typeof o === "object") return migrateV1(o);
    }
  } catch (e) {
    // Penyimpanan rusak atau diblokir. Jangan diam-diam gagal.
    console.warn("[state] gagal membaca penyimpanan lokal:", e && e.message);
  }
  return blank();
}

export let S = readRaw();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    return true;
  } catch (e) {
    console.warn("[state] gagal menyimpan:", e && e.message);
    return false;
  }
}

export function replaceState(next) {
  S = Object.assign(blank(), next);
  save();
  return S;
}

export function resetState() {
  S = blank();
  save();
  return S;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function touchDay() {
  const d = today();
  if (!S.days.includes(d)) S.days.push(d);
  if (S.days.length > 400) S.days = S.days.slice(-400);
}

/* Streak dengan jatah libur dua hari per bulan: dirancang supaya
   metrik ini tidak berubah menjadi sumber rasa bersalah. */
export function streak() {
  if (!S.days.length) return 0;
  const set = new Set(S.days);
  let n = 0, grace = 2;
  const d = new Date();
  for (let i = 0; i < 400; i++) {
    const k = d.toISOString().slice(0, 10);
    if (set.has(k)) {
      n++;
    } else if (i > 0 && grace > 0) {
      grace--;
    } else if (i > 0) {
      break;
    }
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function addXp(n, why) {
  S.xp += n;
  S.xpLog.push({ at: new Date().toISOString(), n: n, why: why });
  if (S.xpLog.length > 200) S.xpLog = S.xpLog.slice(-200);
  touchDay();
  save();
}

/* Rata-rata bergerak: bukti baru menggeser nilai lama, tidak
   menggantinya. Satu kuis bagus tidak langsung berarti dikuasai. */
export function setMastery(tag, score) {
  const prev = S.mastery[tag];
  const sc = prev ? prev.score * 0.45 + score * 0.55 : score;
  S.mastery[tag] = { score: Math.max(0, Math.min(1, sc)), n: (prev ? prev.n : 0) + 1, at: today() };
  save();
}

export function masteryOf(tag) {
  const m = S.mastery[tag];
  return m ? m.score : 0;
}

/* ---------- getter bernamespace, supaya view tidak menyentuh
   struktur penyimpanan secara langsung ---------- */
export function lessonState(id) {
  if (!S.lessons[id]) S.lessons[id] = { read: false, readAt: null };
  return S.lessons[id];
}
export function quizState(id) {
  if (!S.quizzes[id]) S.quizzes[id] = { best: null, total: null, attempts: 0, at: null };
  return S.quizzes[id];
}
export function exerciseState(id) {
  if (!S.exercises[id]) S.exercises[id] = { code: "", passed: false, attempts: 0 };
  return S.exercises[id];
}
export function projectState(id) {
  if (!S.projects[id]) S.projects[id] = { code: "", passed: false, attempts: 0, best: null };
  return S.projects[id];
}
export function labState(id) {
  if (!S.labs[id]) S.labs[id] = { runs: 0, flags: {} };
  return S.labs[id];
}
