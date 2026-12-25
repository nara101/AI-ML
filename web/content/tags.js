/* ============================================================
   tags.js — skill tag.

   `diagnostic: true` menandai tag yang benar-benar diuji oleh tes
   masuk. Tag lain hanya dipakai untuk melabeli lesson; menguji
   "LLM internals" pada orang yang belum mulai tidak menghasilkan
   informasi apa pun.
   ============================================================ */

export const TAGS = {
  python:   { label: "Python & NumPy",      diagnostic: true,  short: "Python" },
  data:     { label: "Data & SQL",          diagnostic: true,  short: "Data" },
  linalg:   { label: "Aljabar Linear",      diagnostic: true,  short: "Linalg" },
  calculus: { label: "Kalkulus",            diagnostic: true,  short: "Kalkulus" },
  prob:     { label: "Probabilitas",        diagnostic: true,  short: "Probabilitas" },
  ml:       { label: "ML Dasar",            diagnostic: true,  short: "ML" },
  optim:    { label: "Optimasi",            diagnostic: false, short: "Optimasi" },
  dl:       { label: "Deep Learning",       diagnostic: false, short: "DL" },
  llm:      { label: "LLM & Agent",         diagnostic: false, short: "LLM" },
  sec:      { label: "Keamanan & Etika AI", diagnostic: false, short: "Keamanan" },
  mlops:    { label: "MLOps",               diagnostic: false, short: "MLOps" },
  kausal:   { label: "Inferensi Kausal",    diagnostic: false, short: "Kausal" },
  karier:   { label: "Komunikasi & Karier", diagnostic: false, short: "Karier" },
  riset:    { label: "Metode Riset",        diagnostic: false, short: "Riset" }
};

export const DIAGNOSTIC_TAGS = Object.fromEntries(
  Object.entries(TAGS).filter(([, v]) => v.diagnostic)
);

export const tagLabel = (t) => (TAGS[t] ? TAGS[t].label : t);
export const tagShort = (t) => (TAGS[t] ? TAGS[t].short : t);
