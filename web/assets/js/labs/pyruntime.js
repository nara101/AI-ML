/* ============================================================
   labs/pyruntime.js — CPython sungguhan di browser lewat Pyodide
   (WebAssembly). NumPy tersedia; PyTorch tidak, dan tidak ada
   akses jaringan dari dalam runtime ini.

   Traceback yang muncul di konsol adalah traceback Python asli,
   bukan pesan buatan.
   ============================================================ */

export const PYODIDE_SOURCES = [
  "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/",
  "https://cdn.jsdelivr.net/pyodide/v0.27.8/full/",
  "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"
];

let pyodide = null;
let loading = null;

export function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = () => rej(new Error("gagal memuat " + src));
    document.head.appendChild(s);
  });
}

export async function getPyodide(log) {
  if (pyodide) return pyodide;
  if (loading) return loading;
  loading = (async () => {
    let lastErr = null;
    for (const base of PYODIDE_SOURCES) {
      try {
        log("memuat runtime Python dari " + base + " …");
        if (!window.loadPyodide) await loadScript(base + "pyodide.js");
        const py = await window.loadPyodide({ indexURL: base });
        log("runtime siap. memuat NumPy …");
        await py.loadPackage("numpy");
        const ver = py.runPython("import sys; sys.version.split()[0]");
        log("Python " + ver + " dengan NumPy aktif di browser.", "ok");
        pyodide = py;
        return py;
      } catch (e) {
        lastErr = e;
        log("sumber itu gagal (" + (e && e.message ? e.message : e) + "), mencoba berikutnya …", "dim");
        if (window.loadPyodide) { try { delete window.loadPyodide; } catch (_) {} }
      }
    }
    loading = null;
    throw lastErr || new Error("tidak ada sumber Pyodide yang bisa dimuat");
  })();
  return loading;
}

// menjalankan kode pengguna di namespace utama, setelah membersihkan nama lama
export async function runPython(code, log, clearNames) {
  const py = await getPyodide(log);
  let buf = "";
  try {
    py.setStdout({ batched: (s) => { buf += s + "\n"; } });
    py.setStderr({ batched: (s) => { buf += s + "\n"; } });
  } catch (_) { /* versi lama: diabaikan */ }
  (clearNames || []).forEach(n => { try { py.globals.delete(n); } catch (_) {} });
  let value = null, error = null;
  try {
    value = await py.runPythonAsync(code);
  } catch (e) {
    error = (e && e.message) ? e.message : String(e);
  }
  return { out: buf, value: value, error: error };
}

/* ---- editor sederhana: Tab menyisipkan spasi, Ctrl+Enter menjalankan ---- */
export function wireEditor(ta, onRun) {
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(en);
      ta.selectionStart = ta.selectionEnd = s + 4;
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); onRun();
    }
  });
}

export function consoleWriter(node) {
  return (msg, cls) => {
    const span = document.createElement("span");
    if (cls) span.className = cls;
    span.textContent = msg + "\n";
    node.appendChild(span);
    node.scrollTop = node.scrollHeight;
  };
}

const FORBIDDEN = [
  { re: /\blstsq\b/, name: "np.linalg.lstsq" },
  { re: /\bpinv\b/, name: "np.linalg.pinv" },
  { re: /linalg\s*\.\s*solve\b/, name: "np.linalg.solve" },
  { re: /linalg\s*\.\s*inv\b/, name: "np.linalg.inv" },
  { re: /\bpolyfit\b/, name: "np.polyfit" },
  { re: /\bLinearRegression\b/, name: "sklearn.LinearRegression" }
];
export function findForbidden(code) {
  const stripped = code.replace(/#.*$/gm, "");
  return FORBIDDEN.filter(f => f.re.test(stripped)).map(f => f.name);
}
