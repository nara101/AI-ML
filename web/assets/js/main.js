/* ============================================================
   main.js — shell dan router.

   Rute berbentuk #nama/param. View mengembalikan { html, mount? }
   dan boleh async, karena konten lesson dimuat on-demand.
   Router bertanggung jawab membersihkan interval dan instance lab
   sebelum view berganti, supaya tidak ada pengawas yang tertinggal
   hidup di latar belakang.
   ============================================================ */

import { S, save, touchDay, streak } from "./state.js";
import { $, renderMath, toast } from "./ui.js";
import { STATS } from "../../content/registry.js";

import * as dashboard  from "./views/dashboard.js";
import * as curriculum from "./views/curriculum.js";
import * as diagnostic from "./views/diagnostic.js";
import * as lesson     from "./views/lesson.js";
import * as quiz       from "./views/quiz.js";
import * as labs       from "./views/labs.js";
import * as projects   from "./views/projects.js";
import * as progress   from "./views/progress.js";
import * as about      from "./views/about.js";

const ROUTES = {
  dashboard:  { render: dashboard.render,  nav: "dashboard" },
  curriculum: { render: curriculum.render, nav: "curriculum" },
  diagnostic: { render: diagnostic.render, nav: "diagnostic" },
  lesson:     { render: lesson.render,     nav: "curriculum" },
  quiz:       { render: quiz.render,       nav: "curriculum" },
  labs:       { render: labs.renderIndex,  nav: "labs" },
  lab:        { render: labs.render,       nav: "labs" },
  projects:   { render: projects.render,   nav: "projects" },
  project:    { render: projects.renderOne, nav: "projects" },
  progress:   { render: progress.render,   nav: "progress" },
  about:      { render: about.render,      nav: "about" }
};

const KEY_ORDER = ["dashboard", "curriculum", "diagnostic", "labs", "projects", "progress", "about"];

let current = { name: "dashboard", params: [] };
let timers = [];
let labInstance = null;
let renderToken = 0;

function clearTimers() {
  timers.forEach((t) => clearInterval(t));
  timers = [];
}

function parseHash() {
  const raw = decodeURI(location.hash.replace(/^#/, ""));
  if (!raw) return { name: "dashboard", params: [] };
  const parts = raw.split("/").filter((s) => s.length);
  const name = parts.shift();
  return { name, params: parts.map((p) => decodeURIComponent(p)) };
}

export function paintMeters() {
  const xp = $("#xpValue"), st = $("#streakValue");
  if (xp) xp.textContent = S.xp;
  if (st) st.textContent = streak();
}

function paintNav(nav) {
  document.querySelectorAll(".rail a").forEach((a) =>
    a.setAttribute("aria-current", a.dataset.nav === nav ? "page" : "false"));
}

function paintChip(name, params) {
  const chip = $("#brandChip");
  if (!chip) return;
  chip.textContent = `${STATS.ready} lesson siap · ${STATS.total} dipetakan`;
}

const ctx = {
  get params() { return current.params; },
  rerender: () => draw(true),
  navigate: (hash) => { location.hash = hash; },
  paintMeters,
  setInterval: (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; },
  setLabInstance: (inst) => { labInstance = inst; }
};

async function draw(keepScroll) {
  const token = ++renderToken;
  clearTimers();
  labInstance = null;

  const route = ROUTES[current.name] || ROUTES.dashboard;
  const view = $("#view");

  // Anchor dalam halaman (#blk-...) bukan rute; jangan tangani di sini.
  let out;
  try {
    out = await route.render(ctx);
  } catch (e) {
    console.error("[router] view gagal dirender:", current.name, e);
    out = { html: `<h1>Halaman gagal dimuat</h1>
      <div class="empty">Terjadi galat saat merender halaman <code>${current.name}</code>.
      Pesannya ada di konsol browser. Ini bug, bukan materi yang belum ada.</div>` };
  }

  if (token !== renderToken) return;   // sudah ada navigasi yang lebih baru

  view.innerHTML = out.html;
  paintNav(route.nav);
  paintChip(current.name, current.params);
  if (!keepScroll) window.scrollTo(0, 0);
  renderMath(view);
  if (typeof out.mount === "function") {
    try { out.mount(view, ctx); }
    catch (e) { console.error("[router] mount gagal:", current.name, e); }
  }
  paintMeters();
}

function onHashChange() {
  const raw = location.hash.replace(/^#/, "");
  // anchor daftar isi di dalam lesson: biarkan browser menggulir
  if (/^blk-/.test(raw)) return;
  const next = parseHash();
  const same = next.name === current.name &&
               next.params.join("/") === current.params.join("/");
  current = next;
  if (!same) draw(false);
}

/* ---------- tema ---------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", S.theme === "light" ? "light" : "dark");
  if (labInstance && typeof labInstance.repaint === "function") labInstance.repaint();
}

$("#themeToggle").onclick = () => {
  S.theme = S.theme === "dark" ? "light" : "dark";
  save();
  applyTheme();
  // Kanvas menggambar dengan warna dari CSS custom property, jadi
  // perlu digambar ulang setelah tema berganti.
  if (labInstance && typeof labInstance.repaint === "function") labInstance.repaint();
};

/* ---------- papan ketik ---------- */
window.addEventListener("keydown", (e) => {
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "textarea" || tag === "input" || tag === "select") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key >= "1" && e.key <= String(KEY_ORDER.length)) {
    location.hash = KEY_ORDER[parseInt(e.key, 10) - 1];
  } else if (e.key.toLowerCase() === "t") {
    $("#themeToggle").click();
  }
});

window.addEventListener("hashchange", onHashChange);

/* ---------- start ---------- */
applyTheme();
touchDay();
save();
current = parseHash();
if (!ROUTES[current.name]) { current = { name: "dashboard", params: [] }; }
draw(false);

// dipakai oleh pengujian browser untuk menunggu render selesai
window.__ACADEMY__ = {
  ready: () => renderToken,
  route: () => current,
  stats: STATS
};
