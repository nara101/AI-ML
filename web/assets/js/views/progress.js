/* ============================================================
   views/progress.js — progress, mastery, dan cadangan data.
   ============================================================ */

import { STATS, LESSON_INDEX } from "../../../content/registry.js";
import { TAGS, DIAGNOSTIC_TAGS } from "../../../content/tags.js";
import { PROJECT_INDEX } from "../../../content/loader.js";
import { S, streak, replaceState, resetState, projectState, quizState,
         lessonState, exerciseState } from "../state.js";
import { esc, crumb, statusOf, toast } from "../ui.js";

export async function render() {
  const masteryRows = Object.keys(TAGS).map((t) => {
    const m = S.mastery[t];
    if (!m && !TAGS[t].diagnostic) return "";
    const st = statusOf(m ? m.score : 0);
    return `<tr><td>${esc(TAGS[t].label)}</td>
      <td class="mono">${m ? Math.round(m.score * 100) + "%" : "—"}</td>
      <td style="color:${st.color}"><span aria-hidden="true">${st.icon}</span> ${st.label}</td>
      <td class="mono">${m ? m.n : 0}</td>
      <td class="mono">${m ? esc(m.at) : "—"}</td></tr>`;
  }).join("");

  const lessonRows = [...LESSON_INDEX.values()]
    .filter((l) => l.status === "ready")
    .map((l) => {
      const ls = lessonState(l.id);
      const qs = quizState(l.id);
      return `<tr>
        <td><a href="#lesson/${encodeURIComponent(l.id)}">${esc(l.title)}</a>
          <span class="muted small">P${l.phase}</span></td>
        <td>${ls.read ? '<span style="color:var(--good)">✓ dibaca</span>' : '<span class="muted">belum</span>'}</td>
        <td class="mono">${qs.best != null ? qs.best + "/" + (qs.total || "—") : "—"}</td>
        <td class="mono">${qs.attempts || 0}</td>
      </tr>`;
    }).join("");

  const projRows = PROJECT_INDEX.map((p) => {
    const st = projectState(p.id);
    return `<tr><td><a href="#project/${encodeURIComponent(p.id)}">${esc(p.title)}</a></td>
      <td>${st.passed ? '<span style="color:var(--good)">✓ lulus</span>' : '<span class="muted">belum</span>'}</td>
      <td class="mono">${st.best != null ? Number(st.best).toFixed(5) : "—"}</td>
      <td class="mono">${st.attempts}</td></tr>`;
  }).join("");

  const recentXp = S.xpLog.slice(-12).reverse().map((e) =>
    `<tr><td class="mono">${esc(String(e.at).slice(0, 10))}</td><td class="mono">+${e.n}</td>
      <td class="small">${esc(e.why)}</td></tr>`).join("");

  const exPassed = Object.values(S.exercises).filter((e) => e.passed).length;

  return {
    html: `${crumb([{ label: "Progress" }])}
      <h1>Progress</h1>
      <p class="lede">XP diberikan atas bukti penguasaan, bukan atas waktu yang dihabiskan. Membuka halaman
      menghasilkan sedikit; lulus unit test menghasilkan banyak. Ini keputusan sadar, bukan kebetulan desain:
      metrik apa pun yang dipasang akan dioptimalkan, jadi yang dipasang harus yang memang layak dikejar.</p>

      <div class="grid3">
        <div class="panel"><div class="metric-label">Total XP</div>
          <div style="font-size:28px;font-family:var(--mono)">${S.xp}</div></div>
        <div class="panel"><div class="metric-label">Streak hari</div>
          <div style="font-size:28px;font-family:var(--mono)">${streak()}</div>
          <div class="small muted">Jeda dua hari per bulan tidak memutus streak.</div></div>
        <div class="panel"><div class="metric-label">Unit test lulus</div>
          <div style="font-size:28px;font-family:var(--mono)">${exPassed}</div>
          <div class="small muted">latihan berkode yang benar-benar dieksekusi</div></div>
      </div>

      <div class="panel">
        <div class="panel-head"><span class="panel-title">Mastery per skill tag</span></div>
        <table class="tbl"><thead><tr><th>Skill tag</th><th>Skor</th><th>Status</th><th>Bukti</th><th>Terakhir</th></tr></thead>
          <tbody>${masteryRows}</tbody></table>
        <p class="small muted">Skor adalah rata-rata bergerak: bukti baru menggeser nilai lama, tidak
        menggantinya. Itu sebabnya satu kuis bagus tidak langsung membuat sebuah tag menjadi "dikuasai",
        dan satu kuis buruk tidak menghapus riwayat Anda.</p>
      </div>

      <div class="panel">
        <div class="panel-head"><span class="panel-title">Lesson yang materinya sudah ada</span>
          <span class="small muted">${STATS.ready} dari ${STATS.total}</span></div>
        <table class="tbl"><thead><tr><th>Lesson</th><th>Dibaca</th><th>Kuis terbaik</th><th>Percobaan</th></tr></thead>
          <tbody>${lessonRows}</tbody></table>
      </div>

      <div class="panel">
        <div class="panel-head"><span class="panel-title">Mini project</span></div>
        <table class="tbl"><thead><tr><th>Project</th><th>Status</th><th>Metrik terbaik</th><th>Percobaan</th></tr></thead>
          <tbody>${projRows}</tbody></table>
      </div>

      ${recentXp ? `<div class="panel">
        <div class="panel-head"><span class="panel-title">Riwayat XP terakhir</span></div>
        <table class="tbl"><thead><tr><th>Tanggal</th><th>XP</th><th>Sebab</th></tr></thead>
          <tbody>${recentXp}</tbody></table>
      </div>` : ""}

      <div class="panel">
        <div class="panel-head"><span class="panel-title">Cadangan data</span></div>
        <p class="small">Progress disimpan di penyimpanan lokal browser ini saja. Membersihkan data situs akan
        menghapusnya, dan tidak ada salinan di server mana pun karena memang tidak ada server. Cadangan
        dilakukan dengan menyalin teks JSON di bawah; simpan ke berkas sendiri, dan tempelkan kembali untuk
        memulihkan.</p>
        <textarea id="pgData" rows="6" spellcheck="false" aria-label="Data progress dalam format JSON">${esc(JSON.stringify(S))}</textarea>
        <div class="btn-row">
          <button class="btn btn-primary" id="pgCopy">Salin JSON</button>
          <button class="btn" id="pgDownload">Unduh sebagai berkas</button>
          <button class="btn" id="pgImport">Pulihkan dari teks di atas</button>
          <button class="btn btn-ghost" id="pgReset">Hapus semua progress</button>
        </div>
        <p class="small muted" style="margin-top:8px">Di situs ini unduhan berkas bekerja. Pada versi artifact,
        kerangka halamannya memblokir unduhan, jadi di sana hanya salin-tempel yang tersedia.</p>
      </div>`,

    mount(root, c) {
      const data = root.querySelector("#pgData");

      root.querySelector("#pgCopy").onclick = async () => {
        try { await navigator.clipboard.writeText(data.value); toast("JSON disalin ke papan klip"); }
        catch (e) { data.select(); toast("Salin manual dengan Ctrl+C"); }
      };

      root.querySelector("#pgDownload").onclick = () => {
        try {
          const blob = new Blob([data.value], { type: "application/json" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `aiml-academy-progress-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
          toast("Berkas cadangan dibuat");
        } catch (e) { toast("Unduhan diblokir di konteks ini. Pakai Salin JSON."); }
      };

      root.querySelector("#pgImport").onclick = () => {
        try {
          const o = JSON.parse(data.value);
          if (!o || typeof o !== "object") throw new Error("bukan objek");
          replaceState(o);
          toast("Progress dipulihkan");
          c.rerender();
        } catch (e) { toast("Teks JSON tidak valid: " + e.message); }
      };

      root.querySelector("#pgReset").onclick = () => {
        if (!window.__confirmReset) {
          window.__confirmReset = true;
          toast("Tekan sekali lagi untuk menghapus permanen");
          setTimeout(() => { window.__confirmReset = false; }, 4000);
          return;
        }
        window.__confirmReset = false;
        resetState();
        toast("Progress dihapus");
        c.rerender();
      };
    }
  };
}
