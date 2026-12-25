/* ============================================================
   views/lesson.js — satu komponen generik untuk SEMUA lesson.

   Tidak ada satu baris pun di sini yang tahu tentang gradient
   descent atau eigenvalue. Menambah lesson berikutnya berarti
   menambah satu berkas data di content/lessons/, bukan menyentuh
   berkas ini.
   ============================================================ */

import { lessonMeta, readyPath } from "../../../content/registry.js";
import { TAGS } from "../../../content/tags.js";
import { loadLesson, projectsForLesson } from "../../../content/loader.js";
import { S, lessonState, exerciseState, quizState, addXp, save, masteryOf } from "../state.js";
import { esc, crumb, pill, badge, statusOf, fmtMinutes, toast } from "../ui.js";

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function prereqGate(meta, lesson) {
  const reqs = meta.prereq || [];
  const missing = reqs
    .map((id) => lessonMeta(id))
    .filter((m) => m && !lessonState(m.id).read);
  if (!missing.length) return "";
  return `<div class="gate"><strong>Prasyarat belum ditandai selesai.</strong>
    Lesson ini dibangun di atas ${missing.map((m) => m.status === "ready"
      ? `<a href="#lesson/${encodeURIComponent(m.id)}">${esc(m.title)}</a>`
      : esc(m.title)).join(" dan ")}.
    Anda tetap bisa membaca; halaman tidak dikunci. Tapi kalau bagian matematikanya terasa seperti simbol
    tanpa makna, inilah penyebab yang paling mungkin.</div>`;
}

function adaptiveBanner(meta) {
  const tags = meta.tags || [];
  if (!S.diagnostic) {
    return `<div class="callout warn">Anda belum mengerjakan tes diagnostik, jadi lesson ini ditampilkan
      penuh tanpa penyesuaian. <a href="#diagnostic">Kerjakan tes</a> bila ingin dipangkas.</div>`;
  }
  const weak = tags.filter((t) => TAGS[t] && TAGS[t].diagnostic && masteryOf(t) < 0.75);
  if (!weak.length) {
    return `<div class="callout"><strong>Tes Anda menunjukkan fondasi untuk lesson ini sudah kuat.</strong>
      Lewati Intuisi, mulai dari Matematika, dan habiskan waktu Anda di laboratorium serta implementasi.</div>`;
  }
  return `<div class="callout"><strong>Disesuaikan dengan hasil tes Anda.</strong> Skill tag yang masih
    perlu perhatian di lesson ini: ${weak.map((t) => esc(TAGS[t].label)).join(", ")}. Bagian Matematika
    adalah yang paling bergantung pada itu, jadi jangan dilewati.</div>`;
}

function blockHtml(b, i) {
  const anchor = "blk-" + (slug(b.title) || i);
  const labBtn = b.lab
    ? `<div class="btn-row"><a class="btn btn-primary" href="#lab/${esc(b.lab)}">Buka laboratorium</a>
        ${badge("real")}</div>`
    : "";
  return `<section class="panel" id="${anchor}">
    <div class="panel-head">
      <span class="panel-title">${esc(b.title)}</span>
      <span class="small muted">${esc(b.type)}${b.mode ? " · " + esc(b.mode) : ""}</span>
    </div>
    <div class="prose">${b.html}</div>
    ${labBtn}
  </section>`;
}

function tocHtml(blocks) {
  return `<aside class="toc" aria-label="Daftar isi lesson">
    <div class="toc-title">Isi lesson</div>
    ${blocks.map((b, i) => `<a href="#blk-${slug(b.title) || i}">${esc(b.title)}</a>`).join("")}
  </aside>`;
}

function exerciseSection(lesson) {
  const ex = lesson.exercise;
  if (!ex) return "";
  const st = exerciseState(ex.id);
  return `<section class="panel" id="blk-latihan">
    <div class="panel-head"><span class="panel-title">Latihan berkode</span>
      ${st.passed ? '<span class="pill pill-done">lulus</span>' : badge("real", "diuji sungguhan")}</div>
    <div class="prose">${ex.intro || ""}</div>
    <div class="btn-row">
      <a class="btn btn-primary" href="#lab/python/${encodeURIComponent(lesson.id)}">
        ${st.passed ? "Buka lagi lab Python" : "Kerjakan di lab Python"}</a>
      <span class="small muted">${st.attempts} percobaan tercatat</span>
    </div>
  </section>`;
}

function quizSection(lesson) {
  if (!lesson.quiz || !lesson.quiz.length) return "";
  const qs = quizState(lesson.id);
  const target = Math.max(1, Math.ceil(lesson.quiz.length * 0.8));
  return `<section class="panel" id="blk-kuis">
    <div class="panel-head"><span class="panel-title">Kuis</span>
      ${qs.best != null ? `<span class="small">skor terbaik ${qs.best}/${lesson.quiz.length}</span>` : ""}</div>
    <p class="small muted">${lesson.quiz.length} soal. Penjelasan muncul untuk setiap opsi, termasuk yang
    tidak Anda pilih. Target lulus: ${target} dari ${lesson.quiz.length}.</p>
    <div class="btn-row">
      <a class="btn btn-primary" href="#quiz/${encodeURIComponent(lesson.id)}">Kerjakan kuis</a>
    </div>
  </section>`;
}

function projectSection(lesson) {
  const ps = projectsForLesson(lesson.id);
  if (!ps.length) return "";
  return `<section class="panel" id="blk-project">
    <div class="panel-head"><span class="panel-title">Mini project</span>${badge("real", "penilaian nyata")}</div>
    ${ps.map((p) => `<p class="small"><a href="#project/${encodeURIComponent(p.id)}">${esc(p.title)}</a>
      — ${esc(p.blurb)}</p>`).join("")}
  </section>`;
}

function neighbours(id) {
  const path = readyPath();
  const i = path.findIndex((l) => l.id === id);
  return { prev: i > 0 ? path[i - 1] : null, next: i >= 0 && i < path.length - 1 ? path[i + 1] : null };
}

export async function render(ctx) {
  const id = ctx.params[0];
  const meta = lessonMeta(id);

  if (!meta) {
    return { html: `<h1>Lesson tidak ditemukan</h1>
      <div class="empty">Tidak ada lesson dengan id <code>${esc(id || "")}</code> di peta kurikulum.
      <a href="#curriculum">Kembali ke kurikulum</a>.</div>` };
  }
  if (meta.status !== "ready") {
    return { html: `${crumb([{ label: "Kurikulum", href: "#curriculum" },
                             { label: "Phase " + meta.phase }, { label: meta.title }])}
      <h1>${esc(meta.title)}</h1>
      <div class="meta-row">${pill(meta.status)}<span>Phase ${meta.phase} · ${esc(meta.phaseTitle)}</span>
        <span>perkiraan ${fmtMinutes(meta.minutes)}</span></div>
      <div class="empty">Materi lesson ini belum ditulis. Judul, posisi di graf prasyarat, dan skill tag-nya
        sudah pasti, tapi badan materinya belum ada — dan halaman kosong yang berpura-pura berisi lebih buruk
        daripada halaman yang mengakui dirinya kosong.<br><br>
        <a href="#curriculum">Lihat lesson yang sudah siap</a></div>` };
  }

  const lesson = await loadLesson(id);
  if (!lesson) {
    return { html: `<h1>${esc(meta.title)}</h1>
      <div class="empty">Berkas materi <code>content/lessons/${esc(id)}.js</code> terdaftar sebagai siap,
      tetapi gagal dimuat. Ini bug, bukan materi yang belum ada. Periksa konsol browser.</div>` };
  }

  const st = lessonState(id);
  const { prev, next } = neighbours(id);
  const tags = (meta.tags || []).map((t) => (TAGS[t] ? TAGS[t].label : t)).join(" · ");

  const html = `${crumb([{ label: "Kurikulum", href: "#curriculum" },
                         { label: "Phase " + meta.phase, href: "#curriculum" },
                         { label: meta.title }])}
    <h1>${esc(lesson.title)}</h1>
    <p class="lede">${esc(lesson.subtitle || "")}</p>
    <div class="meta-row">
      <span>Phase ${meta.phase} · ${esc(meta.phaseTitle)}</span>
      <span>${esc(tags)}</span>
      <span>perkiraan <span class="mono">${fmtMinutes(lesson.estimatedMinutes || meta.minutes)}</span></span>
      <span>ditinjau <span class="mono">${esc(lesson.reviewedOn || "—")}</span></span>
      ${st.read ? '<span class="pill pill-done">selesai</span>' : ""}
    </div>

    ${prereqGate(meta, lesson)}
    ${adaptiveBanner(meta)}

    <div class="lesson-layout">
      <div>
        ${lesson.blocks.map(blockHtml).join("")}
        ${exerciseSection(lesson)}
        ${quizSection(lesson)}
        ${projectSection(lesson)}

        <div class="panel">
          <div class="panel-head"><span class="panel-title">Tandai selesai</span></div>
          <p class="small muted">Menandai selesai hanya mencatat bahwa Anda sudah melewati materinya.
          XP yang berarti datang dari unit test, kuis, dan mini project — bukan dari menggulir halaman.</p>
          <div class="btn-row">
            <button class="btn btn-primary" id="lsDone" ${st.read ? "disabled" : ""}>
              ${st.read ? "Sudah ditandai selesai" : "Saya sudah membacanya"}</button>
            ${prev ? `<a class="btn btn-ghost" href="#lesson/${encodeURIComponent(prev.id)}">← ${esc(prev.title)}</a>` : ""}
            ${next ? `<a class="btn" href="#lesson/${encodeURIComponent(next.id)}">${esc(next.title)} →</a>` : ""}
          </div>
        </div>
      </div>
      ${tocHtml(lesson.blocks.concat(
        lesson.exercise ? [{ title: "Latihan berkode" }] : [],
        lesson.quiz && lesson.quiz.length ? [{ title: "Kuis" }] : []))}
    </div>`;

  return {
    html,
    mount(root, ctx2) {
      const btn = root.querySelector("#lsDone");
      if (btn) {
        btn.onclick = () => {
          const s = lessonState(id);
          if (s.read) return;
          s.read = true;
          s.readAt = new Date().toISOString().slice(0, 10);
          save();
          addXp(15, "lesson " + id + " ditandai selesai");
          toast("Ditandai selesai. XP besar ada di kuis dan latihan.");
          ctx2.rerender();
        };
      }
    }
  };
}
