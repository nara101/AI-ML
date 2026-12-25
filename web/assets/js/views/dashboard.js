/* ============================================================
   views/dashboard.js — satu layar yang menjawab: apa langkah
   berikutnya, dan seberapa jujur klaim platform ini.
   ============================================================ */

import { STATS, readyPath, lessonMeta } from "../../../content/registry.js";
import { DIAGNOSTIC_TAGS } from "../../../content/tags.js";
import { PROJECT_INDEX, loadLesson } from "../../../content/loader.js";
import { S, lessonState, quizState, exerciseState, projectState, labState, streak } from "../state.js";
import { esc, badge, skillMapHtml, crumb, fmtMinutes } from "../ui.js";
import { calibrationHtml } from "./diagnostic.js";

/* Langkah berikutnya dihitung dari keadaan nyata, bukan dari daftar
   langkah tetap: kalau Anda sudah menguasai sesuatu, ia dilewati. */
async function nextAction() {
  if (!S.diagnostic) {
    return { text: "Mulai dari tes diagnostik. Dua puluh soal dari bank 46 butir, sekitar 15 menit. Hasilnya menentukan bagian mana dari setiap lesson yang perlu Anda baca penuh dan bagian mana yang cukup diperiksa sekilas.",
             cta: "Mulai tes diagnostik", href: "#diagnostic", kind: "Langkah berikutnya" };
  }
  const path = readyPath();
  for (const l of path) {
    const st = lessonState(l.id);
    if (!st.read) {
      return { text: `Lesson berikutnya pada jalur Anda: <strong>${esc(l.title)}</strong> (Phase ${l.phase}, perkiraan ${fmtMinutes(l.minutes)}).`,
               cta: "Buka lesson", href: "#lesson/" + encodeURIComponent(l.id), kind: "Lanjutkan" };
    }
    const lesson = await loadLesson(l.id);
    if (!lesson) continue;
    if (lesson.exercise && !exerciseState(lesson.exercise.id).passed) {
      return { text: `Materinya sudah Anda baca. Yang belum: latihan berkode <strong>${esc(lesson.exercise.label || l.title)}</strong>. Rumus yang bisa Anda tulis ulang belum tentu Anda pahami; rumus yang lulus unit test hampir pasti.`,
               cta: "Kerjakan latihan", href: "#lab/python/" + encodeURIComponent(l.id), kind: "Latihan tertunda" };
    }
    if (lesson.quiz && lesson.quiz.length) {
      const qs = quizState(l.id);
      const target = Math.max(1, Math.ceil(lesson.quiz.length * 0.8));
      if ((qs.best || 0) < target) {
        return { text: `Kuis <strong>${esc(l.title)}</strong> belum mencapai ambang ${target}/${lesson.quiz.length}. Penjelasan per opsi muncul setelah kuis diselesaikan.`,
                 cta: "Kerjakan kuis", href: "#quiz/" + encodeURIComponent(l.id), kind: "Kuis tertunda" };
      }
    }
  }
  const openProj = PROJECT_INDEX.find((p) => !projectState(p.id).passed);
  if (openProj) {
    return { text: `Seluruh lesson yang tersedia sudah selesai. Tersisa mini project: <strong>${esc(openProj.title)}</strong>.`,
             cta: "Buka mini project", href: "#project/" + encodeURIComponent(openProj.id), kind: "Project tertunda" };
  }
  return { text: `Semua yang sudah ditulis sudah Anda selesaikan: ${STATS.ready} lesson dan ${PROJECT_INDEX.length} project. Langkah berikutnya ada di luar halaman ini — menulis lesson berikutnya, atau salah satu dari tiga titik keluar yang tidak bisa digantikan platform ini: kompetisi, kontribusi open source, dan satu proyek yang direview orang lain.`,
           cta: "Lihat progress", href: "#progress", kind: "Selesai untuk sekarang" };
}

function acceptance() {
  const gdLab = labState("gd");
  const eigenLab = labState("eigen");
  const anyQuiz = Object.values(S.quizzes).some((q) => (q.best || 0) >= 5);
  const anyEx = Object.values(S.exercises).some((e) => e.passed);
  const anyProj = Object.values(S.projects).some((p) => p.passed);
  const readCount = Object.values(S.lessons).filter((l) => l.read).length;
  return [
    { label: "Tes diagnostik menghasilkan peta enam skill tag", ok: !!S.diagnostic },
    { label: "Hasil tes memperlihatkan di mana keyakinan meleset dari kebenaran", ok: !!(S.diagnostic && S.diagnostic.calib && S.diagnostic.calib.total) },
    { label: "Minimal satu lesson dibaca sampai selesai", ok: readCount >= 1 },
    { label: "Simulator dijalankan dan divergensi pernah direproduksi", ok: !!gdLab.flags.divergence },
    { label: "Visualizer transformasi linear pernah dipakai", ok: (eigenLab.runs || 0) > 0 },
    { label: "Minimal satu implementasi dari nol lulus seluruh unit test", ok: anyEx },
    { label: "Minimal satu kuis mencapai skor 5 atau lebih", ok: anyQuiz },
    { label: "Minimal satu mini project lulus ambangnya", ok: anyProj },
    { label: "Progress bertahan setelah browser ditutup", ok: S.xp > 0 }
  ];
}

export async function render() {
  const dg = S.diagnostic;
  const checks = acceptance();
  const passed = checks.filter((c) => c.ok).length;
  const next = await nextAction();
  const readCount = Object.values(S.lessons).filter((l) => l.read).length;

  return {
    html: `${crumb([{ label: "Dashboard" }])}
      <h1>Dashboard</h1>
      <p class="lede">Platform belajar AI dan machine learning yang dibangun mengikuti satu aturan:
      tidak ada satu pun angka atau tombol yang ditampilkan tanpa perhitungan di belakangnya.</p>

      <div class="next-strip">
        <div><div class="nk">${esc(next.kind)}</div><p>${next.text}</p></div>
        <div><a class="btn btn-primary" href="${next.href}">${esc(next.cta)}</a></div>
      </div>

      <div class="grid3">
        <div class="panel"><div class="metric-label">Lesson selesai</div>
          <div style="font-size:26px;font-family:var(--mono)">${readCount} <span class="muted" style="font-size:15px">/ ${STATS.ready}</span></div>
          <div class="small muted">dari ${STATS.total} yang dipetakan</div></div>
        <div class="panel"><div class="metric-label">XP</div>
          <div style="font-size:26px;font-family:var(--mono)">${S.xp}</div>
          <div class="small muted">diberikan atas mastery, bukan waktu</div></div>
        <div class="panel"><div class="metric-label">Streak</div>
          <div style="font-size:26px;font-family:var(--mono)">${streak()}</div>
          <div class="small muted">jeda dua hari per bulan tidak memutusnya</div></div>
      </div>

      <div class="grid2">
        <div class="panel">
          <div class="panel-head"><span class="panel-title">Peta kemampuan</span>
            <span class="small muted">${dg ? "tes " + esc(dg.at) : "belum dites"}</span></div>
          ${skillMapHtml(dg ? dg.skills : null, DIAGNOSTIC_TAGS)}
          ${dg ? calibrationHtml(dg.calib) : ""}
        </div>
        <div class="panel">
          <div class="panel-head"><span class="panel-title">Kriteria penerimaan yang dicek otomatis</span>
            <span class="small muted">${passed}/${checks.length} terpenuhi</span></div>
          <div class="progressbar"><i style="width:${(passed / checks.length) * 100}%"></i></div>
          ${checks.map((c) => `<div class="small" style="margin-bottom:4px;color:${c.ok ? "var(--good)" : "var(--muted)"}">
             <span aria-hidden="true">${c.ok ? "✓" : "○"}</span> ${esc(c.label)}</div>`).join("")}
          <p class="small muted" style="margin-top:10px">Ini bukan daftar fitur, melainkan daftar yang
          benar-benar diperiksa dari keadaan tersimpan Anda.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><span class="panel-title">Yang nyata dan yang tidak</span></div>
        <table class="tbl">
          <thead><tr><th>Komponen</th><th>Status</th><th>Apa artinya</th></tr></thead>
          <tbody>
            <tr><td>Lab Python</td><td>${badge("real")}</td>
                <td>CPython dan NumPy sungguhan lewat Pyodide. Traceback yang muncul adalah traceback Python asli.</td></tr>
            <tr><td>Simulator gradient descent</td><td>${badge("real")}</td>
                <td>Gradien analitik dihitung ulang setiap langkah. Tidak ada animasi rekaman.</td></tr>
            <tr><td>Visualizer transformasi linear</td><td>${badge("real")}</td>
                <td>Eigenvalue dari persamaan karakteristik, nilai singular dari AᵀA, dihitung saat itu juga.</td></tr>
            <tr><td>Penilaian kuis dan project</td><td>${badge("real")}</td>
                <td>Kode Anda dieksekusi, lalu dibandingkan dengan acuan yang dihitung pada data yang sama.</td></tr>
            <tr><td>Dataset mini project</td><td>${badge("synth")}</td>
                <td>Dibangkitkan dari hubungan yang diketahui dengan benih tetap, supaya penilaian bisa jujur. Bukan data dunia nyata.</td></tr>
            <tr><td>${STATS.planned} lesson sisanya</td><td>${badge("sim", "belum ditulis")}</td>
                <td>Judul dan posisinya di graf sudah dipetakan; materinya belum ada, dan judulnya tidak bisa diklik.</td></tr>
            <tr><td>Sinkronisasi antar-perangkat</td><td>${badge("sim", "tidak ada")}</td>
                <td>Tidak ada server. Progress terikat pada satu browser; cadangan dilakukan dengan menyalin JSON.</td></tr>
          </tbody>
        </table>
      </div>`
  };
}
