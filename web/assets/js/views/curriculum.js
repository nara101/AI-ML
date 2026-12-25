/* ============================================================
   views/curriculum.js — peta seluruh kurikulum.

   Status setiap lesson ditampilkan apa adanya. Yang belum ditulis
   tidak disembunyikan dan tidak dibuat seolah bisa diklik: aturan
   "tidak ada tombol palsu" berlaku untuk menu juga.
   ============================================================ */

import { PHASES, TRACKS, STATS, LESSON_INDEX } from "../../../content/registry.js";
import { TAGS } from "../../../content/tags.js";
import { S, lessonState } from "../state.js";
import { esc, pill, fmtMinutes, crumb } from "../ui.js";

function lessonRow(l) {
  const st = lessonState(l.id);
  const tags = (l.tags || []).map((t) => (TAGS[t] ? TAGS[t].short : t)).join(" · ");
  const title = l.status === "ready"
    ? `<a href="#lesson/${encodeURIComponent(l.id)}">${esc(l.title)}</a>`
    : esc(l.title);
  const mark = st.read ? ' <span class="pill pill-done">selesai</span>' : "";
  return `<div class="lesson-row ${l.status === "planned" ? "is-planned" : ""}">
    <div class="lr-title">${title}${mark}
      <div class="small muted">${esc(tags)}</div></div>
    <div class="lr-min">${l.minutes} m</div>
    <div>${pill(l.status)}</div>
  </div>`;
}

function phaseBlock(ph) {
  const ready = ph.lessons.filter((l) => l.status === "ready").length;
  const done = ph.lessons.filter((l) => lessonState(l.id).read).length;
  const par = ph.parallelWith && ph.parallelWith.length
    ? `<span class="pill">paralel dengan Phase ${ph.parallelWith.join(", ")}</span>` : "";
  const cont = ph.continuous ? '<span class="pill">berkelanjutan</span>' : "";
  return `<details class="phase" ${ready ? "open" : ""}>
    <summary>
      <span class="phase-no">Phase ${ph.no}</span>
      <span class="phase-name">${esc(ph.title)}</span>
      ${par} ${cont}
      <span class="pill">${ph.lessons.length} lesson</span>
      <span class="pill">${ph.hours} jam</span>
      ${ready ? `<span class="pill pill-ready">${ready} siap</span>` : ""}
      ${done ? `<span class="pill pill-done">${done} selesai</span>` : ""}
    </summary>
    <div class="phase-body">
      <p class="small muted">${esc(ph.summary)}</p>
      ${ph.lessons.map(lessonRow).join("")}
    </div>
  </details>`;
}

export async function render() {
  const byTrack = {};
  for (const ph of PHASES) (byTrack[ph.track] = byTrack[ph.track] || []).push(ph);

  const order = ["core", "fork1", "continuous", "fork2", "fork3"];
  const tracks = order.filter((k) => byTrack[k] || k === "fork3").map((k) => {
    const t = TRACKS[k];
    const phases = byTrack[k] || [];
    if (!phases.length) {
      return `<div class="track-head"><h2>${esc(t.label)}</h2>
          <span class="small">${t.hours} jam · tidak punya phase sendiri di platform ini</span></div>
        <p class="lede">${esc(t.blurb)}</p>
        <div class="empty">Pintu masuknya adalah Phase 19 (Membaca &amp; Mereproduksi Paper), yang statusnya
          berkelanjutan. Sisanya memang berada di luar platform ini, dan menampilkan phase kosong di sini
          hanya akan menjadi menu palsu.</div>`;
    }
    const lessons = phases.reduce((n, p) => n + p.lessons.length, 0);
    return `<div class="track-head"><h2>${esc(t.label)}</h2>
        <span class="small">${phases.length} phase · ${lessons} lesson · estimasi ${t.hours} jam</span></div>
      <p class="lede">${esc(t.blurb)}</p>
      ${phases.map(phaseBlock).join("")}`;
  }).join("");

  const readMine = [...LESSON_INDEX.values()].filter((l) => lessonState(l.id).read).length;

  return {
    html: `${crumb([{ label: "Kurikulum" }])}
      <h1>Kurikulum</h1>
      <p class="lede">Sembilan blok core yang dipakai bersama, lalu tiga percabangan karier. Urutannya
      berantai ketat kecuali Phase 1 dan 2, dan tiga phase berkelanjutan yang memang tidak punya posisi tetap.</p>

      <div class="grid3">
        <div class="panel"><div class="metric-label">Lesson dipetakan</div>
          <div style="font-size:26px;font-family:var(--mono)">${STATS.total}</div>
          <div class="small muted">tersebar di ${STATS.phases} phase</div></div>
        <div class="panel"><div class="metric-label">Materi lengkap</div>
          <div style="font-size:26px;font-family:var(--mono);color:var(--good)">${STATS.ready}</div>
          <div class="small muted">bisa dibuka dan dikerjakan sekarang</div></div>
        <div class="panel"><div class="metric-label">Sudah Anda selesaikan</div>
          <div style="font-size:26px;font-family:var(--mono)">${readMine}</div>
          <div class="small muted">dari ${STATS.ready} yang tersedia</div></div>
      </div>

      <div class="callout warn"><strong>Angka ini sengaja tidak dipoles.</strong> Dari ${STATS.total} lesson
      yang dipetakan, ${STATS.ready} sudah ditulis penuh, ${STATS.outline} baru berupa kerangka, dan
      ${STATS.planned} masih berupa judul dan perkiraan durasi. Judul yang belum ditulis tidak bisa diklik.
      Perkiraan total waktu baca seluruh peta ini sekitar ${Math.round(STATS.minutes / 60)} jam, dan itu
      <em>belum</em> termasuk jam mengerjakan proyek, yang pada pengalaman nyata memakan porsi lebih besar
      daripada membaca.</div>

      ${tracks}

      <div class="panel" style="margin-top:28px">
        <div class="panel-head"><span class="panel-title">Cara membaca status</span></div>
        <table class="tbl">
          <tbody>
            <tr><td>${pill("ready")}</td><td>Materi penuh: tujuan, intuisi, matematika, lab atau implementasi,
              jebakan, ringkasan, referensi, dan kuis dengan penjelasan per opsi.</td></tr>
            <tr><td>${pill("outline")}</td><td>Judul, posisi di graf prasyarat, dan skill tag sudah pasti.
              Badan materinya belum ditulis.</td></tr>
            <tr><td>${pill("planned")}</td><td>Baru judul dan perkiraan durasi. Isinya bisa berubah.</td></tr>
            <tr><td><span class="pill pill-done">selesai</span></td><td>Anda sudah menandainya selesai.</td></tr>
          </tbody>
        </table>
      </div>`
  };
}
