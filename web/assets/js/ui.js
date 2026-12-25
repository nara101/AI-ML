/* ============================================================
   ui.js — helper tampilan yang dipakai banyak view.
   Tidak menyimpan state, tidak tahu apa pun tentang konten.
   ============================================================ */

import { MASTERY_MASTERED, MASTERY_SHAKY } from "./state.js";

export const $  = (sel, root) => (root || document).querySelector(sel);
export const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

const ENT = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ENT[c]);

let toastTimer = 0;
export function toast(msg) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* KaTeX dimuat dengan defer; render ulang setiap kali view berganti. */
export function renderMath(scope) {
  const run = () => {
    if (!window.renderMathInElement) return false;
    try {
      window.renderMathInElement(scope || $("#view"), {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true }
        ],
        throwOnError: false
      });
    } catch (e) {
      console.warn("[katex]", e && e.message);
    }
    return true;
  };
  if (!run()) {
    let tries = 0;
    const iv = setInterval(() => { if (run() || ++tries > 40) clearInterval(iv); }, 120);
  }
}

export function statusOf(score) {
  if (score >= MASTERY_MASTERED) return { key: "dikuasai", label: "dikuasai", icon: "●", color: "var(--good)" };
  if (score >= MASTERY_SHAKY)    return { key: "goyah",    label: "goyah",    icon: "◐", color: "var(--warning)" };
  return { key: "kosong", label: "kosong", icon: "○", color: "var(--critical)" };
}

export function skillMapHtml(skills, tags) {
  if (!skills) return '<p class="muted small">Belum ada data. Kerjakan tes diagnostik lebih dulu.</p>';
  return Object.keys(tags).map((tag) => {
    const sc = skills[tag] != null ? skills[tag] : 0;
    const st = statusOf(sc);
    return `<div class="skill">
      <div>${esc(tags[tag].label)}</div>
      <div class="bar"><i style="width:${Math.round(sc * 100)}%;background:${st.color}"></i></div>
      <div class="state" style="color:${st.color}"><span aria-hidden="true">${st.icon}</span>${st.label} ${Math.round(sc * 100)}%</div>
    </div>`;
  }).join("");
}

export function crumb(parts) {
  return `<nav class="crumb" aria-label="Remah navigasi">${parts.map((p, i) => {
    const sep = i ? '<span class="sep" aria-hidden="true">/</span>' : "";
    return sep + (p.href ? `<a href="${p.href}">${esc(p.label)}</a>` : `<span>${esc(p.label)}</span>`);
  }).join("")}</nav>`;
}

/* Lencana status eksekusi. Kontraknya: tidak ada satu pun tombol
   yang terlihat berfungsi padahal tidak. */
const BADGES = {
  real:    { cls: "badge-real",    label: "nyata" },
  partial: { cls: "badge-partial", label: "sebagian nyata" },
  sim:     { cls: "badge-sim",     label: "simulasi berlabel" },
  synth:   { cls: "badge-sim",     label: "sintetis" }
};
export function badge(kind, override) {
  const b = BADGES[kind] || BADGES.sim;
  return `<span class="badge ${b.cls}">${esc(override || b.label)}</span>`;
}

const PILLS = {
  ready:   { cls: "pill-ready",   label: "materi lengkap" },
  outline: { cls: "pill-outline", label: "kerangka" },
  planned: { cls: "pill-planned", label: "belum ditulis" }
};
export function pill(status, override) {
  const p = PILLS[status] || PILLS.planned;
  return `<span class="pill ${p.cls}">${esc(override || p.label)}</span>`;
}

export function fmtMinutes(m) {
  if (!m) return "—";
  if (m < 60) return m + " menit";
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} jam ${r} menit` : `${h} jam`;
}

export function fmtHours(h) {
  return h >= 1 ? `${h} jam` : `${Math.round(h * 60)} menit`;
}
