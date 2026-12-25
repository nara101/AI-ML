/* ============================================================
   views/projects.js — indeks dan halaman mini project.

   Penilaian dijalankan dengan benar-benar mengeksekusi kode Anda
   di Pyodide, lalu membandingkannya dengan acuan yang dihitung
   saat penilaian itu juga — bukan dengan angka yang dikarang dan
   dituliskan di berkas materi.
   ============================================================ */

import { PROJECT_INDEX, loadProject, projectMeta } from "../../../content/loader.js";
import { lessonMeta } from "../../../content/registry.js";
import { getPyodide, runPython, wireEditor, consoleWriter, findForbidden } from "../labs/pyruntime.js";
import { projectState, addXp, save } from "../state.js";
import { esc, crumb, badge, toast } from "../ui.js";

export async function renderIndex() {
  const cards = PROJECT_INDEX.map((p) => {
    const st = projectState(p.id);
    const les = lessonMeta(p.lesson);
    return `<div class="card">
      <div class="card-foot"><h3>${esc(p.title)}</h3>
        ${st.passed ? '<span class="pill pill-done">lulus</span>' : badge("real", "penilaian nyata")}</div>
      <p>${esc(p.blurb)}</p>
      <p class="small muted">Phase ${p.phase} · perkiraan ${p.minutes} menit ·
        data ${p.data === "synthetic" ? "sintetis berbenih tetap" : esc(p.data)}</p>
      <div class="card-foot">
        <a class="btn btn-primary" href="#project/${encodeURIComponent(p.id)}">Buka project</a>
        ${les && les.status === "ready"
          ? `<a class="small" href="#lesson/${encodeURIComponent(p.lesson)}">materi terkait</a>` : ""}
      </div>
    </div>`;
  }).join("");

  return {
    html: `${crumb([{ label: "Mini Project" }])}
      <h1>Mini Project</h1>
      <p class="lede">Tiga project yang dinilai otomatis. Ambang lulus tidak pernah berupa angka yang saya
      karang: setiap ambang dihitung dari acuan yang dijalankan pada data yang sama, saat Anda menekan tombol nilai.</p>
      <div class="cards">${cards}</div>

      <div class="callout warn"><strong>Semua dataset di sini sintetis.</strong> Dibangkitkan dari hubungan
      yang diketahui dengan pembangkit acak berbenih tetap, supaya jawaban sebenarnya diketahui dan penilaian
      bisa jujur. Ini bukan data dunia nyata, dan lulus di sini bukan bukti bahwa model Anda akan bekerja pada
      data nyata. Project dengan data nyata ada di Phase 9, dan salah satunya wajib direview manusia lain.</div>`
  };
}

export async function renderOne(ctx) {
  const id = ctx.params[0];
  const meta = projectMeta(id);
  const proj = meta ? await loadProject(id) : null;

  if (!proj) {
    return { html: `<h1>Project tidak ditemukan</h1>
      <div class="empty">Tidak ada project dengan id <code>${esc(id || "")}</code>.
      <a href="#projects">Kembali ke daftar</a>.</div>` };
  }

  const st = projectState(id);
  const code = st.code || proj.starter;
  const les = lessonMeta(meta.lesson);

  return {
    html: `${crumb([{ label: "Mini Project", href: "#projects" }, { label: meta.title }])}
      <h1>Mini Project · ${esc(proj.title)} ${badge("real", "penilaian nyata")}</h1>
      <div class="meta-row">
        <span>Phase ${meta.phase}</span>
        <span>perkiraan <span class="mono">${meta.minutes} menit</span></span>
        ${st.best != null ? `<span>skor terbaik <span class="mono">${Number(st.best).toFixed(5)}</span></span>` : ""}
        ${st.passed ? '<span class="pill pill-done">lulus</span>' : ""}
        ${les && les.status === "ready"
          ? `<a href="#lesson/${encodeURIComponent(meta.lesson)}">materi terkait</a>` : ""}
      </div>
      <div class="prose">${proj.html}</div>

      <div class="lab">
        <div>
          <div class="editor-wrap">
            <div class="editor-bar"><span>${esc(proj.filename || "project.py")}</span>
              <span>${esc(proj.dataNote || "")}</span></div>
            <textarea id="projEditor" spellcheck="false" aria-label="Editor kode mini project">${esc(code)}</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" id="projSubmit">Nilai pekerjaan saya</button>
            <button class="btn btn-ghost" id="projReset">Kembalikan starter</button>
            <button class="btn btn-ghost" id="projSolution">${st.passed ? "Lihat solusi acuan" : "Menyerah dan lihat solusi"}</button>
          </div>
          <div id="projResult" style="margin-top:14px"></div>
        </div>
        <aside>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Keluaran penilai</span></div>
            <div class="console" id="projConsole"><span class="dim">Belum dijalankan.</span>
</div>
          </div>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Aturan</span></div>
            <ul class="small" style="padding-left:18px">${(proj.rules || []).map((r) => `<li>${r}</li>`).join("")}</ul>
          </div>
        </aside>
      </div>`,

    mount(root, c) {
      const ta = root.querySelector("#projEditor");
      const log = consoleWriter(root.querySelector("#projConsole"));
      const persist = () => { const s = projectState(id); s.code = ta.value; save(); };
      ta.addEventListener("input", persist);
      wireEditor(ta, () => root.querySelector("#projSubmit").click());

      root.querySelector("#projReset").onclick = () => { ta.value = proj.starter; persist(); };

      root.querySelector("#projSolution").onclick = () => {
        const s = projectState(id);
        if (!s.passed && !window.__projGiveUp) {
          window.__projGiveUp = true;
          toast("Tekan sekali lagi untuk menyerah.");
          setTimeout(() => { window.__projGiveUp = false; }, 4000);
          return;
        }
        window.__projGiveUp = false;
        ta.value = proj.solution;
        persist();
      };

      root.querySelector("#projSubmit").onclick = async () => {
        root.querySelector("#projConsole").textContent = "";

        if (proj.forbidden) {
          const bad = findForbidden(ta.value);
          if (bad.length) {
            log("ditolak sebelum dijalankan: " + bad.join(", "), "err");
            root.querySelector("#projResult").innerHTML = `<div class="callout danger"><strong>Ditolak.</strong>
              Kode Anda memakai ${esc(bad.join(", "))}. Tugasnya adalah mengimplementasikan algoritmanya
              sendiri, bukan memanggil solusi tertutup.</div>`;
            return;
          }
        }

        root.querySelector("#projResult").innerHTML =
          '<div class="small muted"><span class="spinner"></span> menjalankan penilaian …</div>';

        const py = await getPyodide(log);
        // data disuntikkan dari JS supaya angka di penilai dan di
        // materi benar-benar berasal dari pembangkit yang sama
        Object.entries(proj.data || {}).forEach(([k, v]) => {
          py.globals.set(k, py.toPy(v));
        });

        const r1 = await runPython(ta.value, log, proj.clearNames || []);
        if (r1.out) log(r1.out.replace(/\n+$/, ""));
        if (r1.error) {
          log(r1.error, "err");
          root.querySelector("#projResult").innerHTML =
            '<div class="callout danger">Kode gagal dijalankan. Traceback ada di panel keluaran.</div>';
          return;
        }

        const r2 = await runPython(proj.checker, log, []);
        if (r2.error) { log(r2.error, "err"); return; }

        let res = null;
        try { res = JSON.parse(r2.value); }
        catch (e) { log("hasil penilai tidak terbaca", "err"); return; }

        (res.lines || []).forEach((l) => log(l));

        const s = projectState(id);
        s.attempts++;
        if (res.metric != null && (s.best == null || res.metric < s.best)) s.best = res.metric;
        if (res.pass && !s.passed) { s.passed = true; addXp(100, "mini project " + id + " lulus"); }
        save();
        c.paintMeters();

        root.querySelector("#projResult").innerHTML = res.pass
          ? `<div class="callout"><strong>Lulus.</strong> ${esc(res.summary || "")}</div>`
          : `<div class="callout warn"><strong>Belum lulus.</strong> ${esc(res.summary || "")}
             ${proj.hint ? "<br>" + proj.hint : ""}</div>`;
        log(res.pass ? "LULUS" : "BELUM LULUS", res.pass ? "ok" : "err");
      };
    }
  };
}

export async function render(ctx) {
  return ctx.params.length ? renderOne(ctx) : renderIndex(ctx);
}
