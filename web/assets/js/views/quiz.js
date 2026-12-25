/* ============================================================
   views/quiz.js — penilai kuis generik.

   Tipe soal yang didukung di slice ini: mcq, numeric, truefalse,
   order, dan graph (gambar dibangkitkan oleh lesson-nya sendiri).
   Jawaban numerik dinilai dengan toleransi, jadi bentuk desimal
   yang berbeda tetap diterima.
   ============================================================ */

import { lessonMeta } from "../../../content/registry.js";
import { TAGS } from "../../../content/tags.js";
import { loadLesson } from "../../../content/loader.js";
import { quizState, setMastery, addXp, save } from "../state.js";
import { esc, crumb, toast } from "../ui.js";

const Q = { lessonId: null, sel: {}, submitted: false, detail: null };

function reset(id) {
  if (Q.lessonId !== id) { Q.lessonId = id; Q.sel = {}; Q.submitted = false; Q.detail = null; }
}

function gradeOne(q, raw) {
  if (q.type === "numeric") {
    const v = parseFloat(String(raw == null ? "" : raw).replace(",", ".").trim());
    if (!isFinite(v)) return false;
    return Math.abs(v - q.answer) <= (q.tol != null ? q.tol : 1e-6);
  }
  if (q.type === "order") {
    const want = q.correctOrder.join(",");
    return String(raw || "") === want;
  }
  return Number(raw) === q.correct;
}

function questionHtml(q, i, done) {
  const picked = Q.sel[q.id];
  const extra = q.figure ? `<div class="panel" style="padding:10px">${q.figure}</div>` : "";

  let body;
  if (q.type === "numeric") {
    body = `<input type="text" data-num="${q.id}" value="${esc(picked == null ? "" : picked)}"
      placeholder="${esc(q.placeholder || "jawaban numerik")}" ${done ? "disabled" : ""}
      aria-label="Jawaban numerik soal ${i + 1}" style="max-width:260px">`;
  } else if (q.type === "order") {
    body = `<select data-ord="${q.id}" ${done ? "disabled" : ""} aria-label="Urutan jawaban soal ${i + 1}">
        <option value="">— pilih urutan —</option>
        ${q.orders.map((o) => `<option value="${esc(o.value)}" ${picked === o.value ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
      </select>`;
  } else {
    body = q.opts.map((o, k) => {
      let cls = picked === k ? " sel" : "";
      if (done) cls = k === q.correct ? " correct" : (k === picked ? " wrong" : "");
      const why = done ? `<div class="explain ${k === q.correct ? "ok" : "no"}">${q.why[k]}</div>` : "";
      return `<label class="opt${cls}" data-q="${q.id}" data-i="${k}">
        <input type="radio" name="q-${q.id}" ${picked === k ? "checked" : ""} ${done ? "disabled" : ""}> ${o}
        ${why}</label>`;
    }).join("");
  }

  const verdict = done
    ? `<div class="explain ${Q.detail[q.id] ? "ok" : "no"}">
         <strong>${Q.detail[q.id] ? "Benar." : "Belum benar."}</strong>
         ${q.solution ? " " + q.solution : ""}</div>`
    : "";

  return `<div class="q">
    <div class="small muted">${i + 1}. ${esc(TAGS[q.tag] ? TAGS[q.tag].label : q.tag)} · tipe ${esc(q.type)}</div>
    <div class="q-stem" style="margin-top:6px">${q.stem}</div>
    ${extra}
    ${body}
    ${q.type !== "mcq" && q.type !== "truefalse" && q.type !== "graph" ? verdict : (done ? verdict : "")}
  </div>`;
}

export async function render(ctx) {
  const id = ctx.params[0];
  const meta = lessonMeta(id);
  const lesson = meta && meta.status === "ready" ? await loadLesson(id) : null;

  if (!lesson || !lesson.quiz || !lesson.quiz.length) {
    return { html: `<h1>Kuis tidak tersedia</h1>
      <div class="empty">Lesson <code>${esc(id || "")}</code> belum punya bank soal.
      <a href="#curriculum">Kembali ke kurikulum</a>.</div>` };
  }

  reset(id);
  const qs = quizState(id);
  const total = lesson.quiz.length;
  const target = Math.max(1, Math.ceil(total * 0.8));
  const done = Q.submitted;
  const score = done ? Object.values(Q.detail).filter(Boolean).length : null;

  const head = done
    ? `<div class="callout ${score >= target ? "" : "warn"}">
         <strong>Skor ${score} dari ${total}.</strong>
         ${score >= target
           ? " Di atas ambang. Penjelasan tiap opsi tetap ditampilkan, termasuk untuk soal yang Anda benar — di situlah sisa pemahaman biasanya bersembunyi."
           : ` Ambangnya ${target}. Baca penjelasan per opsi di bawah, lalu ulangi. Mengulang tanpa membaca penjelasan hanya melatih menebak.`}
       </div>`
    : `<div class="callout"><strong>${total} soal.</strong> Penjelasan sengaja ditahan sampai seluruh kuis
       diselesaikan, supaya yang diukur adalah pemahaman Anda sekarang, bukan kemampuan membaca penjelasan
       sebelumnya.</div>`;

  return {
    html: `${crumb([{ label: "Kurikulum", href: "#curriculum" },
                    { label: meta.title, href: "#lesson/" + encodeURIComponent(id) },
                    { label: "Kuis" }])}
      <h1>Kuis · ${esc(meta.title)}</h1>
      <p class="lede">${qs.best != null ? `Skor terbaik Anda sejauh ini ${qs.best}/${qs.total || total} dari ${qs.attempts} percobaan.` : "Belum pernah dikerjakan."}</p>
      ${head}
      ${lesson.quiz.map((q, i) => questionHtml(q, i, done)).join("")}
      <div class="btn-row">
        ${done
          ? `<button class="btn btn-primary" id="qzRetry">Ulangi kuis</button>
             <a class="btn" href="#lesson/${encodeURIComponent(id)}">Kembali ke lesson</a>`
          : `<button class="btn btn-primary" id="qzSubmit">Nilai jawaban saya</button>
             <span class="small muted">Soal yang belum dijawab dihitung salah.</span>`}
      </div>`,

    mount(root, c) {
      root.querySelectorAll("[data-q]").forEach((el) => {
        el.onclick = () => {
          if (Q.submitted) return;
          Q.sel[el.dataset.q] = parseInt(el.dataset.i, 10);
          c.rerender();
        };
      });
      root.querySelectorAll("[data-num]").forEach((el) => {
        el.oninput = () => { Q.sel[el.dataset.num] = el.value; };
      });
      root.querySelectorAll("[data-ord]").forEach((el) => {
        el.onchange = () => { Q.sel[el.dataset.ord] = el.value; };
      });

      const sub = root.querySelector("#qzSubmit");
      if (sub) sub.onclick = () => {
        const detail = {};
        lesson.quiz.forEach((q) => { detail[q.id] = gradeOne(q, Q.sel[q.id]); });
        Q.detail = detail;
        Q.submitted = true;

        const sc = Object.values(detail).filter(Boolean).length;
        const st = quizState(id);
        st.attempts++;
        st.total = total;
        st.at = new Date().toISOString().slice(0, 10);
        const isBest = st.best == null || sc > st.best;
        if (isBest) st.best = sc;
        save();

        // mastery per tag, dihitung dari soal yang benar-benar muncul
        const byTag = {};
        lesson.quiz.forEach((q) => {
          byTag[q.tag] = byTag[q.tag] || { got: 0, max: 0 };
          byTag[q.tag].max++;
          if (detail[q.id]) byTag[q.tag].got++;
        });
        Object.keys(byTag).forEach((t) => setMastery(t, byTag[t].got / byTag[t].max));

        if (isBest && sc >= target) addXp(35, "kuis " + id + " lulus ambang");
        else addXp(5, "kuis " + id + " dikerjakan");

        toast(`Skor ${sc}/${total}`);
        c.rerender();
      };

      const retry = root.querySelector("#qzRetry");
      if (retry) retry.onclick = () => {
        Q.sel = {}; Q.submitted = false; Q.detail = null;
        c.rerender();
      };
    }
  };
}
