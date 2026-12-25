/* ============================================================
   views/diagnostic.js — tes masuk berkalibrasi.

   Dua hal diminta per soal: jawaban dan tingkat keyakinan.
   Selisih antara keyakinan dan kebenaran adalah satu-satunya cara
   memisahkan "tidak tahu" dari "salah tapi merasa tahu", dan yang
   kedua jauh lebih berbahaya.

   Pemilihan soal memakai tangga kesulitan sederhana, bukan model
   IRT penuh: bank soal masih terlalu kecil untuk mengkalibrasi
   parameter item secara jujur, dan mengaku memakai IRT di atas 46
   soal akan menjadi angka palsu.
   ============================================================ */

import { DIAGNOSTIC } from "../../../content/diagnostic.js";
import { DIAGNOSTIC_TAGS } from "../../../content/tags.js";
import { S, setMastery, addXp, save, today } from "../state.js";
import { esc, crumb, skillMapHtml, statusOf } from "../ui.js";

const N_ITEMS = 20;
const TAGS_LIST = Object.keys(DIAGNOSTIC_TAGS);

const DG = { items: [], i: 0, answers: [], sel: null, conf: null, diff: {}, active: false };

function pick(tag) {
  const used = new Set(DG.items.map((q) => q.id));
  const want = DG.diff[tag] || 2;
  const pool = DIAGNOSTIC.filter((q) => q.tag === tag && !used.has(q.id));
  if (!pool.length) return null;
  pool.sort((a, b) => Math.abs(a.d - want) - Math.abs(b.d - want) || a.d - b.d);
  return pool[0];
}

export function start() {
  DG.items = []; DG.i = 0; DG.answers = []; DG.sel = null; DG.conf = null;
  DG.diff = {}; TAGS_LIST.forEach((t) => { DG.diff[t] = 2; });
  DG.active = true;
  const first = pick(TAGS_LIST[0]);
  if (first) DG.items.push(first);
}

function advance(correct) {
  const cur = DG.items[DG.i];
  DG.diff[cur.tag] = correct ? Math.min(3, cur.d + 1) : Math.max(1, cur.d - 1);
  if (DG.items.length >= N_ITEMS) return false;
  for (let k = 1; k <= TAGS_LIST.length; k++) {
    const t = TAGS_LIST[(TAGS_LIST.indexOf(cur.tag) + k) % TAGS_LIST.length];
    const q = pick(t);
    if (q) { DG.items.push(q); return true; }
  }
  return false;
}

function finish() {
  const perTag = {};
  TAGS_LIST.forEach((t) => { perTag[t] = { got: 0, max: 0 }; });
  let confidentWrong = 0, guessedRight = 0;

  DG.answers.forEach((a) => {
    const q = DIAGNOSTIC.find((x) => x.id === a.id);
    if (!q) return;
    perTag[q.tag].max += q.d;
    if (a.correct) perTag[q.tag].got += q.d;
    if (a.conf === "yakin" && !a.correct) confidentWrong++;
    if (a.conf === "menebak" && a.correct) guessedRight++;
  });

  const skills = {};
  TAGS_LIST.forEach((t) => {
    skills[t] = perTag[t].max ? perTag[t].got / perTag[t].max : 0;
    setMastery(t, skills[t]);
  });

  S.diagnostic = {
    at: today(),
    skills,
    answers: DG.answers.slice(),
    calib: { total: DG.answers.length, confidentWrong, guessedRight }
  };
  addXp(40, "tes diagnostik selesai");
  DG.items = []; DG.active = false;
  save();
}

export function calibrationHtml(cal) {
  if (!cal || !cal.total) return "";
  const over = cal.confidentWrong, under = cal.guessedRight;
  let verdict = "Kalibrasi Anda wajar: keyakinan sejalan dengan kebenaran.";
  if (over >= 3) verdict = "Anda cenderung <strong>terlalu yakin</strong>. Topik yang Anda rasa sudah dikuasai justru perlu diperiksa ulang lebih dulu, karena di situlah kesalahan bertahan paling lama.";
  else if (under >= 3) verdict = "Anda cenderung <strong>meremehkan diri</strong>. Beberapa jawaban benar Anda tandai sebagai tebakan, artinya pengetahuannya ada tapi belum Anda percayai.";
  return `<div class="explain" style="margin-top:14px">
    <strong>Kalibrasi keyakinan.</strong> ${over} jawaban salah padahal Anda yakin,
    ${under} jawaban benar padahal Anda menebak, dari ${cal.total} soal. ${verdict}</div>`;
}

function resultHtml(res, withReview) {
  const order = TAGS_LIST.slice().sort((a, b) => res.skills[a] - res.skills[b]);
  const plan = order.map((t) => {
    const st = statusOf(res.skills[t]);
    const act = st.key === "dikuasai" ? "lewati, cukup baca ringkasan"
      : st.key === "goyah" ? "baca kartu pengingat, lalu langsung ke latihan"
      : "kerjakan lesson penuh sebelum melangkah";
    return `<li><strong>${esc(DIAGNOSTIC_TAGS[t].label)}</strong> — ${act}
      <span class="muted small">(${Math.round(res.skills[t] * 100)}%)</span></li>`;
  }).join("");

  const review = withReview && res.answers ? `
    <h2>Tinjauan jawaban</h2>
    <p class="small muted">Penjelasan untuk setiap opsi, termasuk yang tidak Anda pilih.</p>
    ${res.answers.map((a, idx) => {
      const q = DIAGNOSTIC.find((x) => x.id === a.id);
      if (!q) return "";
      return `<div class="q">
        <div class="small muted">${idx + 1}. ${esc(DIAGNOSTIC_TAGS[q.tag].label)} · tingkat ${q.d} ·
          keyakinan: ${esc(a.conf)} · ${a.correct
            ? '<span style="color:var(--good)">benar</span>'
            : '<span style="color:var(--critical)">salah</span>'}</div>
        <div class="q-stem" style="margin-top:6px">${q.stem}</div>
        ${q.opts.map((o, i) => `<div class="opt ${i === q.correct ? "correct" : (i === a.pick ? "wrong" : "")}">
            ${i === q.correct ? "✓" : (i === a.pick ? "✗" : "·")} ${o}
            <div class="explain ${i === q.correct ? "ok" : "no"}">${q.why[i]}</div></div>`).join("")}
      </div>`;
    }).join("")}` : "";

  return `${crumb([{ label: "Tes Diagnostik" }, { label: "Hasil" }])}
    <h1>Hasil tes diagnostik</h1>
    <p class="lede">Diambil ${esc(res.at)}. Peta ini yang menentukan urutan belajar Anda, bukan urutan bab.</p>
    <div class="grid2">
      <div class="panel">
        <div class="panel-head"><span class="panel-title">Peta kemampuan</span></div>
        ${skillMapHtml(res.skills, DIAGNOSTIC_TAGS)}
        ${calibrationHtml(res.calib)}
      </div>
      <div class="panel">
        <div class="panel-head"><span class="panel-title">Roadmap hasil penyesuaian</span></div>
        <p class="small muted">Urut dari yang paling lemah. Inilah arti "cukup tes saja": materi yang sudah
        Anda kuasai tidak perlu dibaca ulang dari awal.</p>
        <ol class="steps">${plan}</ol>
        <div class="btn-row">
          <a class="btn btn-primary" href="#curriculum">Buka kurikulum</a>
          <button class="btn btn-ghost" id="dgRetake">Ulangi tes</button>
        </div>
      </div>
    </div>
    ${review}`;
}

export async function render(ctx) {
  if (S.diagnostic && !DG.active) {
    return {
      html: resultHtml(S.diagnostic, true),
      mount(root, c) {
        const r = root.querySelector("#dgRetake");
        if (r) r.onclick = () => { S.diagnostic = null; save(); start(); c.rerender(); };
      }
    };
  }

  if (!DG.active) {
    return {
      html: `${crumb([{ label: "Tes Diagnostik" }])}
        <h1>Tes diagnostik</h1>
        <p class="lede">Dua puluh soal yang mencakup Python dan NumPy, data dan SQL, aljabar linear, kalkulus,
        probabilitas, dan ML dasar. Kesulitan menyesuaikan jawaban Anda: benar menaikkan tingkat,
        salah menurunkannya.</p>
        <div class="panel">
          <p><strong>Setiap soal meminta dua hal:</strong> jawaban, dan seberapa yakin Anda. Keyakinan bukan
          hiasan. Selisih antara yakin dan benar adalah satu-satunya cara memisahkan "tidak tahu" dari
          "salah tapi merasa tahu", dan yang kedua jauh lebih berbahaya karena tidak terasa seperti celah.</p>
          <p class="small muted">Penjelasan jawaban sengaja ditahan sampai tes selesai, supaya tes ini mengukur
          kemampuan Anda sekarang, bukan kemampuan membaca penjelasan sebelumnya.</p>
          <p class="small muted">Bank soal: ${DIAGNOSTIC.length} butir pada ${TAGS_LIST.length} skill tag,
          tiga tingkat kesulitan. Dua puluh di antaranya akan muncul, dipilih mengikuti jawaban Anda.</p>
          <div class="btn-row"><button class="btn btn-primary" id="dgStart">Mulai, ${N_ITEMS} soal</button></div>
        </div>`,
      mount(root, c) {
        const b = root.querySelector("#dgStart");
        if (b) b.onclick = () => { start(); c.rerender(); };
      }
    };
  }

  const q = DG.items[DG.i];
  const n = DG.i + 1;
  const last = DG.items.length >= N_ITEMS && DG.i === DG.items.length - 1;

  return {
    html: `${crumb([{ label: "Tes Diagnostik" }])}
      <h1>Tes diagnostik</h1>
      <div class="progressbar"><i style="width:${(n / N_ITEMS) * 100}%"></i></div>
      <div class="small muted" style="margin-bottom:10px">Soal ${n} dari ${N_ITEMS} ·
        ${esc(DIAGNOSTIC_TAGS[q.tag].label)} · tingkat ${q.d}</div>
      <div class="q">
        <div class="q-stem">${q.stem}</div>
        <div id="dgOpts">${q.opts.map((o, i) =>
          `<label class="opt${DG.sel === i ? " sel" : ""}" data-i="${i}">
             <input type="radio" name="dgo" ${DG.sel === i ? "checked" : ""}> ${o}</label>`).join("")}</div>
        <div class="small muted" style="margin-top:12px">Seberapa yakin Anda?</div>
        <div class="conf" id="dgConf">
          ${[["yakin", "Yakin"], ["ragu", "Ragu"], ["menebak", "Menebak"]].map(([k, l]) =>
            `<button data-c="${k}" class="${DG.conf === k ? "sel" : ""}">${l}</button>`).join("")}
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="dgNext" ${DG.sel === null || !DG.conf ? "disabled" : ""}>
            ${last ? "Selesaikan tes" : "Berikutnya"}</button>
          <span class="small muted">Pilih jawaban dan tingkat keyakinan untuk melanjutkan.</span>
        </div>
      </div>`,

    mount(root, c) {
      const opts = root.querySelector("#dgOpts");
      if (opts) opts.onclick = (e) => {
        const lab = e.target.closest(".opt");
        if (!lab) return;
        DG.sel = parseInt(lab.dataset.i, 10);
        c.rerender();
      };
      const conf = root.querySelector("#dgConf");
      if (conf) conf.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        DG.conf = b.dataset.c;
        c.rerender();
      };
      const nx = root.querySelector("#dgNext");
      if (nx) nx.onclick = () => {
        const cur = DG.items[DG.i];
        const correct = DG.sel === cur.correct;
        DG.answers.push({ id: cur.id, pick: DG.sel, conf: DG.conf, correct });
        const more = advance(correct);
        DG.sel = null; DG.conf = null;
        if (more) { DG.i++; } else { finish(); }
        c.rerender();
      };
    }
  };
}
