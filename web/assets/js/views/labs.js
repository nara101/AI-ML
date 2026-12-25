/* ============================================================
   views/labs.js — indeks laboratorium dan tiga lab yang nyata.

   Kontrak yang berlaku di seluruh berkas ini: setiap lab membawa
   lencana status eksekusi, dan tidak ada satu pun tombol yang
   terlihat berfungsi padahal tidak. Lab yang belum dibangun
   muncul sebagai kartu tanpa tombol, bukan sebagai tombol mati.
   ============================================================ */

import { GDSim } from "../labs/gdsim.js";
import { EigenLab, EIGEN_RANGE } from "../labs/eigenviz.js";
import { getPyodide, runPython, wireEditor, consoleWriter, findForbidden } from "../labs/pyruntime.js";
import { lessonMeta, READY_LESSONS } from "../../../content/registry.js";
import { loadLesson } from "../../../content/loader.js";
import { S, labState, exerciseState, addXp, save } from "../state.js";
import { esc, crumb, badge, toast } from "../ui.js";

/* ============================================================
   INDEKS
   ============================================================ */

const CATALOG = [
  { id: "gd", title: "Simulator Gradient Descent", status: "real", route: "#lab/gd",
    blurb: "Peta kontur, lintasan, dan kurva loss dihitung dari gradien analitik pada setiap langkah. Tiga permukaan, tiga optimizer.",
    limit: "Hanya fungsi dua dimensi, supaya permukaannya bisa digambar." },
  { id: "eigen", title: "Visualizer Transformasi Linear", status: "real", route: "#lab/eigen",
    blurb: "Eigenvalue, eigenvector, nilai singular, dan condition number dihitung dari matriks yang Anda atur. Citra lingkaran satuan dipetakan titik demi titik.",
    limit: "Hanya matriks 2x2. Eigenvalue kompleks dilaporkan sebagai kompleks, bukan disembunyikan." },
  { id: "python", title: "Python Playground", status: "real", route: null,
    blurb: "CPython dan NumPy sungguhan lewat Pyodide (WebAssembly). Dibuka dari latihan di dalam lesson, karena setiap latihan punya penguji sendiri.",
    limit: "NumPy, pandas, scikit-learn, SciPy tersedia. PyTorch tidak. Tanpa akses jaringan dari dalam Python." },
  { id: "sql", title: "SQL Playground", status: "planned", route: null,
    blurb: "DuckDB-WASM dengan dataset yang dimuat dari bundle lokal.",
    limit: "Belum dibangun. Direncanakan untuk Phase 2." },
  { id: "nn", title: "Neural Network Playground", status: "planned", route: null,
    blurb: "Training sungguhan pada dataset kecil lewat TensorFlow.js.",
    limit: "Belum dibangun. Direncanakan untuk Phase 6." },
  { id: "tokenizer", title: "Tokenization Explorer", status: "planned", route: null,
    blurb: "Implementasi BPE sendiri, dibangun ulang untuk belajar.",
    limit: "Belum dibangun. Direncanakan untuk Phase 10." },
  { id: "finetune", title: "Simulator Fine-Tuning", status: "sim", route: null,
    blurb: "State machine deterministik yang memperlihatkan alur kerja dan gejalanya.",
    limit: "Tidak ada bobot yang benar-benar diperbarui. Itu mustahil di browser, dan akan tetap dilabeli simulasi." }
];

function labCard(l) {
  const canOpen = !!l.route;
  return `<div class="card">
    <div class="card-foot"><h3>${esc(l.title)}</h3>${badge(l.status === "planned" ? "sim" : l.status,
      l.status === "planned" ? "belum dibangun" : undefined)}</div>
    <p>${esc(l.blurb)}</p>
    <p class="small muted"><strong>Batas:</strong> ${esc(l.limit)}</p>
    ${canOpen ? `<div><a class="btn btn-primary" href="${l.route}">Buka lab</a></div>` : ""}
  </div>`;
}

export async function renderIndex() {
  const withEx = [];
  for (const l of READY_LESSONS) {
    const les = await loadLesson(l.id);
    if (les && les.exercise) withEx.push({ lesson: l, ex: les.exercise });
  }

  return {
    html: `${crumb([{ label: "Laboratorium" }])}
      <h1>Laboratorium</h1>
      <p class="lede">Tempat angka benar-benar dihitung. Setiap lab membawa lencana status eksekusi, dan yang
      belum dibangun tampil tanpa tombol — bukan sebagai tombol yang tidak melakukan apa-apa.</p>
      <div class="cards">${CATALOG.map(labCard).join("")}</div>

      <h2>Latihan berkode yang tersedia</h2>
      <p class="small muted">Python Playground selalu dibuka lewat salah satu latihan di bawah, karena setiap
      latihan membawa penguji sendiri yang benar-benar memanggil fungsi Anda.</p>
      ${withEx.length ? withEx.map(({ lesson, ex }) => {
        const st = exerciseState(ex.id);
        return `<div class="lesson-row">
          <div class="lr-title"><a href="#lab/python/${encodeURIComponent(lesson.id)}">${esc(ex.label || lesson.title)}</a>
            <div class="small muted">Phase ${lesson.phase} · ${esc(lesson.title)}</div></div>
          <div class="lr-min">${st.attempts} percobaan</div>
          <div>${st.passed ? '<span class="pill pill-done">lulus</span>' : '<span class="pill">belum lulus</span>'}</div>
        </div>`;
      }).join("") : '<div class="empty">Belum ada latihan berkode.</div>'}`
  };
}

/* ============================================================
   LAB 1 — SIMULATOR GRADIENT DESCENT
   ============================================================ */

export async function renderGd() {
  return {
    html: `${crumb([{ label: "Laboratorium", href: "#labs" }, { label: "Simulator Gradient Descent" }])}
      <h1>Lab · Simulator Gradient Descent ${badge("real")}</h1>
      <p class="lede">Setiap titik pada lintasan dihitung dari gradien analitik permukaan yang dipilih.
      Ubah parameter dan lintasannya berubah karena matematikanya berubah, bukan karena animasinya diganti.</p>

      <div class="lab">
        <div>
          <div class="panel" style="padding:12px">
            <canvas id="gdCanvas" aria-label="Peta kontur fungsi biaya dengan lintasan gradient descent"></canvas>
            <div class="small muted" id="gdNote" style="margin-top:8px"></div>
          </div>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Tiga hal untuk dicoba</span></div>
            <ol class="steps small">
              <li>Pada Bowl, naikkan learning rate perlahan sampai lintasan divergen. Bandingkan nilainya dengan
                  batas 2/λ<sub>max</sub> di panel kanan. Keduanya harus cocok.</li>
              <li>Naikkan keanisotropan κ sampai 20, lalu jalankan dengan learning rate aman. Perhatikan zigzag:
                  itulah wujud condition number yang besar.</li>
              <li>Pindah ke Dua lembah, klik di dekat x = 0, lalu bandingkan hasil akhir untuk titik awal
                  sedikit di kiri dan sedikit di kanan.</li>
            </ol>
          </div>
        </div>

        <aside>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Parameter</span></div>
            <div class="ctrl">
              <div class="ctrl-head"><label for="gdSurface">Permukaan</label></div>
              <select id="gdSurface">
                <option value="bowl">Bowl kuadratik</option>
                <option value="valley">Lembah Rosenbrock</option>
                <option value="twin">Dua lembah</option>
              </select>
            </div>
            <div class="ctrl">
              <div class="ctrl-head"><label for="gdOpt">Optimizer</label></div>
              <select id="gdOpt">
                <option value="gd">Gradient descent</option>
                <option value="momentum">Momentum</option>
                <option value="adam">Adam</option>
              </select>
            </div>
            <div class="ctrl">
              <div class="ctrl-head"><label for="gdLr">Learning rate η</label><span class="val" id="gdLrOut"></span></div>
              <input type="range" id="gdLr" min="-3" max="0.5" step="0.01" value="-1">
            </div>
            <div class="ctrl" id="gdKappaWrap">
              <div class="ctrl-head"><label for="gdKappa">Keanisotropan κ</label><span class="val" id="gdKappaOut"></span></div>
              <input type="range" id="gdKappa" min="1" max="30" step="0.5" value="1">
            </div>
            <div class="ctrl" id="gdBetaWrap">
              <div class="ctrl-head"><label for="gdBeta">Momentum β</label><span class="val" id="gdBetaOut"></span></div>
              <input type="range" id="gdBeta" min="0" max="0.98" step="0.01" value="0.9">
            </div>
            <div class="ctrl">
              <div class="ctrl-head"><label for="gdIters">Iterasi maksimum</label><span class="val" id="gdItersOut"></span></div>
              <input type="range" id="gdIters" min="10" max="600" step="10" value="120">
            </div>
            <div class="btn-row">
              <button class="btn btn-primary" id="gdRun">Jalankan</button>
              <button class="btn" id="gdStep">Satu langkah</button>
              <button class="btn btn-ghost" id="gdReset">Ulang</button>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head"><span class="panel-title">Pembacaan</span></div>
            <dl class="readout" id="gdReadout"></dl>
            <div id="gdStability" style="margin-top:12px"></div>
          </div>

          <div class="panel">
            <div class="panel-head"><span class="panel-title">Kurva loss</span></div>
            <canvas id="gdLoss" aria-label="Kurva loss terhadap iterasi, sumbu tegak logaritmik"></canvas>
          </div>
        </aside>
      </div>`,

    mount(root, ctx) {
      const inst = GDSim(root);
      ctx.setLabInstance(inst);
      const st = labState("gd");
      const run = root.querySelector("#gdRun");
      if (run) run.addEventListener("click", () => {
        st.runs++;
        if (st.runs === 1) addXp(10, "simulator gradient descent dijalankan");
        save();
      });

      // Satu pengawas divergensi, dibersihkan oleh router sebelum view berganti.
      ctx.setInterval(() => {
        const r = root.querySelector("#gdReadout");
        if (!r) return;
        if (/divergen/i.test(r.textContent) && !st.flags.divergence) {
          st.flags.divergence = true;
          save();
          addXp(20, "divergensi berhasil direproduksi di simulator");
          toast("Divergensi tercatat. Bandingkan η Anda dengan 2/λmax.");
        }
      }, 700);
    }
  };
}

/* ============================================================
   LAB 2 — VISUALIZER TRANSFORMASI LINEAR
   ============================================================ */

export async function renderEigen() {
  const R = EIGEN_RANGE;
  const slider = (id, label, val, min, max, step) => `
    <div class="ctrl">
      <div class="ctrl-head"><label for="${id}">${label}</label><span class="val" id="${id}Out"></span></div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">
    </div>`;

  return {
    html: `${crumb([{ label: "Laboratorium", href: "#labs" }, { label: "Transformasi Linear" }])}
      <h1>Lab · Visualizer Transformasi Linear ${badge("real")}</h1>
      <p class="lede">Matriks 2×2 yang Anda atur dipakai untuk memetakan lingkaran satuan titik demi titik.
      Eigenvalue dihitung dari persamaan karakteristik, nilai singular dari eigenvalue AᵀA, dan condition
      number dari rasio keduanya. Tidak satu pun angka di panel kanan yang ditulis tangan.</p>

      <div class="lab">
        <div>
          <div class="panel" style="padding:12px">
            <canvas id="evCanvas" aria-label="Bidang dengan lingkaran satuan, citranya di bawah transformasi, dan arah eigenvector"></canvas>
            <div class="legend">
              <span><i style="background:var(--muted)"></i>lingkaran satuan</span>
              <span><i style="background:var(--series-1)"></i>citranya setelah dipetakan A</span>
              <span><i style="background:var(--series-3)"></i>arah eigenvector (putus-putus: dikali λ)</span>
              <span><i style="background:var(--text)"></i>vektor uji v</span>
              <span><i style="background:var(--series-2)"></i>Av</span>
            </div>
            <div class="small muted" id="evNote" style="margin-top:8px">Klik di mana saja pada bidang untuk
              memindahkan vektor uji.</div>
          </div>

          <div class="panel">
            <div class="panel-head"><span class="panel-title">Tiga hal untuk dicoba</span></div>
            <ol class="steps small">
              <li>Pilih <em>Simetris definit positif</em>, lalu perhatikan bahwa kedua eigenvector saling tegak
                lurus dan berimpit dengan sumbu panjang dan pendek elips. Ini yang membuat matriks simetris
                istimewa.</li>
              <li>Pilih <em>Rotasi 40°</em>. Tidak ada satu pun eigenvector yang digambar, dan panel kanan
                melaporkan eigenvalue kompleks. Alasannya geometris: rotasi tidak membiarkan satu arah pun tetap.</li>
              <li>Pilih <em>Buruk terkondisi</em> lalu bandingkan nilai κ dengan batas learning rate yang muncul.
                Inilah angka yang sama yang membuat lintasan di simulator gradient descent berzigzag.</li>
            </ol>
          </div>
        </div>

        <aside>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Matriks A</span></div>
            <div class="ctrl">
              <div class="ctrl-head"><label for="evPreset">Contoh siap pakai</label></div>
              <select id="evPreset">
                <option value="symmetric">Simetris definit positif</option>
                <option value="identity">Identitas</option>
                <option value="stretch">Peregangan sumbu</option>
                <option value="illcond">Buruk terkondisi (κ besar)</option>
                <option value="shear">Geser (shear)</option>
                <option value="rotate">Rotasi 40°</option>
                <option value="singular">Singular (det = 0)</option>
                <option value="custom">— diatur sendiri —</option>
              </select>
            </div>
            ${slider("evA", "a (baris 1, kolom 1)", 2, R.min, R.max, R.step)}
            ${slider("evB", "b (baris 1, kolom 2)", 0.9, R.min, R.max, R.step)}
            ${slider("evC", "c (baris 2, kolom 1)", 0.9, R.min, R.max, R.step)}
            ${slider("evD", "d (baris 2, kolom 2)", 1.2, R.min, R.max, R.step)}
          </div>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Pembacaan</span></div>
            <div id="evReadout"></div>
          </div>
        </aside>
      </div>`,

    mount(root, ctx) {
      const st = labState("eigen");
      const inst = EigenLab(root, () => {
        st.runs++;
        if (st.runs === 1) addXp(10, "visualizer transformasi linear dijalankan");
        save();
      });
      ctx.setLabInstance(inst);
    }
  };
}

/* ============================================================
   LAB 3 — PYTHON PLAYGROUND (generik, per latihan lesson)
   ============================================================ */

export async function renderPython(ctx) {
  const lessonId = ctx.params[1];
  const meta = lessonMeta(lessonId);
  const lesson = meta && meta.status === "ready" ? await loadLesson(lessonId) : null;
  const ex = lesson && lesson.exercise;

  if (!ex) {
    return { html: `${crumb([{ label: "Laboratorium", href: "#labs" }, { label: "Python" }])}
      <h1>Latihan tidak ditemukan</h1>
      <div class="empty">Lesson <code>${esc(lessonId || "")}</code> tidak punya latihan berkode.
      <a href="#labs">Lihat daftar latihan</a>.</div>` };
  }

  const st = exerciseState(ex.id);
  const code = st.code || ex.starter;

  return {
    html: `${crumb([{ label: "Laboratorium", href: "#labs" },
                    { label: meta.title, href: "#lesson/" + encodeURIComponent(lessonId) },
                    { label: "Python" }])}
      <h1>Lab · ${esc(ex.label || "Python Playground")} ${badge("real")}</h1>
      <p class="lede">CPython sungguhan beserta NumPy, dikompilasi ke WebAssembly dan berjalan di dalam tab ini.
      Tidak ada server, tidak ada akses jaringan dari dalam Python, dan tidak ada pemeriksaan teks:
      pengujian benar-benar memanggil fungsi Anda.</p>

      <div class="callout">${ex.task || ""}
        <span class="muted">Pintasan: Ctrl+Enter menjalankan kode.</span></div>

      <div class="lab">
        <div>
          <div class="editor-wrap">
            <div class="editor-bar"><span>${esc(ex.filename || "latihan.py")}</span><span>Python 3 · NumPy</span></div>
            <textarea id="pyEditor" spellcheck="false" aria-label="Editor kode Python">${esc(code)}</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" id="pyRun">Jalankan kode</button>
            <button class="btn" id="pyTest">Jalankan pengujian</button>
            <button class="btn btn-ghost" id="pyReset">Kembalikan starter</button>
            <button class="btn btn-ghost" id="pySolution">${st.passed ? "Lihat solusi acuan" : "Menyerah dan lihat solusi"}</button>
          </div>
          <div id="pyTests" style="margin-top:14px"></div>
        </div>
        <aside>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Keluaran</span></div>
            <div class="console" id="pyConsole"><span class="dim">Runtime dimuat saat pertama kali Anda menjalankan kode. Unduhan pertama sekitar sepuluh megabyte dan hanya terjadi sekali per sesi.</span>
</div>
          </div>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Pengujian yang dijalankan</span></div>
            <ol class="steps small">${(ex.testList || []).map((t) => `<li>${t}</li>`).join("")}</ol>
          </div>
          <div class="panel">
            <div class="panel-head"><span class="panel-title">Kembali ke materi</span></div>
            <p class="small muted">Latihan ini milik lesson ${esc(meta.title)}.</p>
            <div class="btn-row">
              <a class="btn" href="#lesson/${encodeURIComponent(lessonId)}">Buka lesson</a>
            </div>
          </div>
        </aside>
      </div>`,

    mount(root, c) {
      const ta = root.querySelector("#pyEditor");
      const log = consoleWriter(root.querySelector("#pyConsole"));
      const persist = () => { const s = exerciseState(ex.id); s.code = ta.value; save(); };
      ta.addEventListener("input", persist);
      wireEditor(ta, () => root.querySelector("#pyRun").click());

      root.querySelector("#pyRun").onclick = async () => {
        root.querySelector("#pyConsole").textContent = "";
        log("menjalankan …", "dim");
        const r = await runPython(ta.value, log, ex.clearNames || []);
        if (r.out) log(r.out.replace(/\n+$/, ""));
        if (r.error) log(r.error, "err"); else log("selesai.", "ok");
      };

      root.querySelector("#pyReset").onclick = () => { ta.value = ex.starter; persist(); };

      root.querySelector("#pySolution").onclick = () => {
        const s = exerciseState(ex.id);
        if (!s.passed && !window.__pyGiveUp) {
          window.__pyGiveUp = true;
          toast("Tekan sekali lagi untuk menyerah. Solusi mengunci XP pengujian.");
          setTimeout(() => { window.__pyGiveUp = false; }, 4000);
          return;
        }
        window.__pyGiveUp = false;
        ta.value = ex.solution;
        persist();
        root.querySelector("#pyTests").innerHTML = `<div class="callout warn">Solusi acuan dimuat. Jalankan
          pengujian untuk melihatnya lulus, lalu tutup halaman ini dan tulis ulang dari ingatan tanpa melihat.
          Bagian yang benar-benar melatih adalah yang kedua.</div>`;
      };

      root.querySelector("#pyTest").onclick = async () => {
        root.querySelector("#pyConsole").textContent = "";
        root.querySelector("#pyTests").innerHTML =
          '<div class="small muted"><span class="spinner"></span> menjalankan pengujian …</div>';

        if (ex.forbidden) {
          const bad = findForbidden(ta.value);
          if (bad.length) {
            log("ditolak sebelum dijalankan: " + bad.join(", "), "err");
            root.querySelector("#pyTests").innerHTML = `<div class="callout danger"><strong>Ditolak.</strong>
              Kode Anda memakai ${esc(bad.join(", "))}. Tugasnya adalah mengimplementasikan algoritmanya,
              bukan memanggil solusi tertutup.</div>`;
            return;
          }
        }

        const r1 = await runPython(ta.value, log, ex.clearNames || []);
        if (r1.out) log(r1.out.replace(/\n+$/, ""));
        if (r1.error) {
          log(r1.error, "err");
          root.querySelector("#pyTests").innerHTML = `<div class="callout danger"><strong>Kode Anda gagal
            dijalankan.</strong> Traceback lengkap ada di panel keluaran. Perbaiki dulu sebelum pengujian
            bisa jalan.</div>`;
          return;
        }

        const r2 = await runPython(ex.checker, log, []);
        if (r2.error) {
          log(r2.error, "err");
          root.querySelector("#pyTests").innerHTML =
            '<div class="callout danger">Penguji gagal berjalan. Lihat panel keluaran.</div>';
          return;
        }

        let report = [];
        try { report = JSON.parse(r2.value); }
        catch (e) { log("hasil penguji tidak terbaca", "err"); return; }

        const pass = report.every((t) => t.pass);
        root.querySelector("#pyTests").innerHTML = `<div class="panel">
          <div class="panel-head"><span class="panel-title">Hasil pengujian</span>
            <span class="small" style="color:${pass ? "var(--good)" : "var(--critical)"}">
              ${report.filter((t) => t.pass).length}/${report.length} lulus</span></div>
          ${report.map((t) => `<div class="small" style="margin-bottom:5px;color:${t.pass ? "var(--good)" : "var(--critical)"}">
            <span aria-hidden="true">${t.pass ? "✓" : "✗"}</span> ${esc(t.name)}
            ${t.detail ? `<span class="muted"> — ${esc(t.detail)}</span>` : ""}</div>`).join("")}
          ${pass && ex.onPass ? `<div class="callout" style="margin-top:12px">${ex.onPass}</div>` : ""}
        </div>`;

        const s = exerciseState(ex.id);
        s.attempts++;
        if (pass && !s.passed) { s.passed = true; addXp(60, "seluruh unit test " + ex.id + " lulus"); }
        save();
        c.paintMeters();
        log(pass ? "semua pengujian lulus." : "ada pengujian yang gagal.", pass ? "ok" : "err");
      };
    }
  };
}

export async function render(ctx) {
  const which = ctx.params[0];
  if (which === "gd") return renderGd(ctx);
  if (which === "eigen") return renderEigen(ctx);
  if (which === "python") return renderPython(ctx);
  return { html: `<h1>Lab tidak dikenal</h1>
    <div class="empty">Tidak ada lab dengan nama <code>${esc(which || "")}</code>.
    <a href="#labs">Lihat daftar laboratorium</a>.</div>` };
}
