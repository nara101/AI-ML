/* ============================================================
   labs/eigenviz.js — Visualizer transformasi linear 2x2.

   Semua angka di panel bacaan dihitung dari matriks saat itu juga:
   determinan, trace, eigenvalue (akar persamaan karakteristik),
   nilai singular (akar eigenvalue dari AᵀA), dan condition number.
   Elips yang digambar adalah citra lingkaran satuan yang benar-benar
   dipetakan titik demi titik, bukan elips yang digambar menyerupai.

   Batas yang harus diketahui: hanya matriks 2x2, supaya bidangnya
   bisa digambar. Eigenvalue kompleks dilaporkan sebagai kompleks
   dan eigenvector-nya tidak digambar, karena memang tidak ada arah
   nyata yang dipertahankan.
   ============================================================ */

const EPS = 1e-9;

/* ---------- aljabar; murni, tanpa DOM, supaya bisa diuji ---------- */

export function eigen2x2(a, b, c, d) {
  const tr = a + d;
  const det = a * d - b * c;
  const disc = tr * tr - 4 * det;
  if (disc < -EPS) {
    const re = tr / 2, im = Math.sqrt(-disc) / 2;
    return { real: false, re, im, tr, det, disc };
  }
  const s = Math.sqrt(Math.max(0, disc));
  const l1 = (tr + s) / 2;
  const l2 = (tr - s) / 2;
  const vecFor = (l) => {
    // (A - lI) v = 0
    if (Math.abs(b) > EPS) return norm([b, l - a]);
    if (Math.abs(c) > EPS) return norm([l - d, c]);
    // matriks diagonal: sumbu koordinat adalah eigenvector
    return Math.abs(l - a) <= Math.abs(l - d) ? [1, 0] : [0, 1];
  };
  return { real: true, l1, l2, v1: vecFor(l1), v2: vecFor(l2), tr, det, disc };
}

/* Nilai singular lewat eigenvalue dari AᵀA. Dipakai untuk condition
   number karena itulah definisi yang benar untuk matriks umum;
   eigenvalue saja hanya cukup untuk matriks simetris. */
export function singular2x2(a, b, c, d) {
  const m11 = a * a + c * c;
  const m22 = b * b + d * d;
  const m12 = a * b + c * d;
  const tr = m11 + m22;
  const det = m11 * m22 - m12 * m12;
  const disc = Math.max(0, tr * tr - 4 * det);
  const s = Math.sqrt(disc);
  const s1 = Math.sqrt(Math.max(0, (tr + s) / 2));
  const s2 = Math.sqrt(Math.max(0, (tr - s) / 2));
  return { s1, s2, kappa: s2 > 1e-12 ? s1 / s2 : Infinity };
}

export function isSymmetric(a, b, c, d) { return Math.abs(b - c) < 1e-9; }

export function isPosDef(a, b, c, d) {
  if (!isSymmetric(a, b, c, d)) return false;
  const e = eigen2x2(a, b, c, d);
  return e.real && e.l1 > 0 && e.l2 > 0;
}

function norm(v) {
  const n = Math.hypot(v[0], v[1]);
  return n < EPS ? [0, 0] : [v[0] / n, v[1] / n];
}

export function apply(a, b, c, d, v) {
  return [a * v[0] + b * v[1], c * v[0] + d * v[1]];
}

/* ---------- laboratorium ---------- */

/* Rentang slider. Diekspor supaya tampilan dan pengujian memakai satu
   sumber yang sama: preset yang berada di luar rentang ini akan dipotong
   diam-diam oleh elemen input, dan itu pernah terjadi. */
export const EIGEN_RANGE = { min: -3, max: 3, step: 0.05 };

const PRESETS = {
  identity:  { label: "Identitas",                  m: [1, 0, 0, 1] },
  stretch:   { label: "Peregangan sumbu",           m: [2.4, 0, 0, 0.6] },
  illcond:   { label: "Buruk terkondisi (κ besar)", m: [3, 0, 0, 0.15] },
  shear:     { label: "Geser (shear)",              m: [1, 1.2, 0, 1] },
  rotate:    { label: "Rotasi 40°",                 m: [0.766, -0.643, 0.643, 0.766] },
  symmetric: { label: "Simetris definit positif",   m: [2, 0.9, 0.9, 1.2] },
  singular:  { label: "Singular (det = 0)",         m: [2, 1, 2, 1] }
};

export function EigenLab(root, onAction) {
  const notify = typeof onAction === "function" ? onAction : () => {};
  const q = (s) => root.querySelector(s);

  const el = {
    canvas: q("#evCanvas"),
    preset: q("#evPreset"),
    a: q("#evA"), b: q("#evB"), c: q("#evC"), d: q("#evD"),
    aOut: q("#evAOut"), bOut: q("#evBOut"), cOut: q("#evCOut"), dOut: q("#evDOut"),
    readout: q("#evReadout"),
    note: q("#evNote")
  };
  if (!el.canvas) return null;

  const W = 520, H = 440;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  el.canvas.width = W * dpr;
  el.canvas.height = H * dpr;
  el.canvas.style.width = W + "px";
  el.canvas.style.height = H + "px";
  const ctx = el.canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const SCALE = 62;                       // piksel per satuan, aspek sama di kedua sumbu
  const ox = W / 2, oy = H / 2;
  const toPx = (x, y) => [ox + x * SCALE, oy - y * SCALE];
  const toWorld = (px, py) => [(px - ox) / SCALE, (oy - py) / SCALE];

  let probe = [1, 0.6];                   // vektor uji yang bisa digeser

  function M() {
    return [parseFloat(el.a.value), parseFloat(el.b.value),
            parseFloat(el.c.value), parseFloat(el.d.value)];
  }

  function arrow(x1, y1, x2, y2, color, width, dashed) {
    const [px1, py1] = toPx(x1, y1);
    const [px2, py2] = toPx(x2, y2);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2;
    ctx.setLineDash(dashed ? [5, 4] : []);
    ctx.beginPath(); ctx.moveTo(px1, py1); ctx.lineTo(px2, py2); ctx.stroke();
    ctx.setLineDash([]);
    const ang = Math.atan2(py2 - py1, px2 - px1);
    const hl = 9;
    ctx.beginPath();
    ctx.moveTo(px2, py2);
    ctx.lineTo(px2 - hl * Math.cos(ang - 0.42), py2 - hl * Math.sin(ang - 0.42));
    ctx.lineTo(px2 - hl * Math.cos(ang + 0.42), py2 - hl * Math.sin(ang + 0.42));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function render() {
    const [a, b, c, d] = M();
    const e = eigen2x2(a, b, c, d);
    const sv = singular2x2(a, b, c, d);

    const grid = css("--grid") || "#303030";
    const ink = css("--text") || "#efefef";
    const muted = css("--muted") || "#9c9c9c";
    const s1c = css("--series-1") || "#338ced";
    const s2c = css("--series-2") || "#e76624";
    const s3c = css("--series-3") || "#00a888";

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = css("--surface-2") || "#1d1d1d";
    ctx.fillRect(0, 0, W, H);

    // kisi: garis satuan, lalu sumbu
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    for (let gx = -4; gx <= 4; gx++) {
      const [px] = toPx(gx, 0);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
    for (let gy = -3; gy <= 3; gy++) {
      const [, py] = toPx(0, gy);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
    }
    ctx.strokeStyle = muted; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke();

    // lingkaran satuan
    ctx.strokeStyle = muted; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(ox, oy, SCALE, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // citra lingkaran satuan: dipetakan titik demi titik
    ctx.strokeStyle = s1c; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const t = (i / 180) * Math.PI * 2;
      const [ix, iy] = apply(a, b, c, d, [Math.cos(t), Math.sin(t)]);
      const [px, py] = toPx(ix, iy);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();

    // eigenvector: hanya bila nyata
    if (e.real) {
      [[e.v1, e.l1], [e.v2, e.l2]].forEach(([v, l]) => {
        if (!v || (v[0] === 0 && v[1] === 0)) return;
        const K = 3.2;
        ctx.strokeStyle = s3c; ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
        const [q1x, q1y] = toPx(-v[0] * K, -v[1] * K);
        const [q2x, q2y] = toPx(v[0] * K, v[1] * K);
        ctx.beginPath(); ctx.moveTo(q1x, q1y); ctx.lineTo(q2x, q2y); ctx.stroke();
        ctx.setLineDash([]);
        arrow(0, 0, v[0], v[1], s3c, 2);
        arrow(0, 0, v[0] * l, v[1] * l, s3c, 1.4, true);
      });
    }

    // vektor uji dan citranya
    const [ax, ay] = apply(a, b, c, d, probe);
    arrow(0, 0, probe[0], probe[1], ink, 2.2);
    arrow(0, 0, ax, ay, s2c, 2.2);

    ctx.fillStyle = muted;
    ctx.font = '11px ' + (css("--mono") || "monospace");
    ctx.fillText("v", ...(() => { const [p, r] = toPx(probe[0], probe[1]); return [p + 6, r - 6]; })());
    ctx.fillText("Av", ...(() => { const [p, r] = toPx(ax, ay); return [p + 6, r - 6]; })());

    paintReadout(a, b, c, d, e, sv);
  }

  function num(x, n) {
    if (!isFinite(x)) return "∞";
    return x.toFixed(n == null ? 3 : n);
  }

  function paintReadout(a, b, c, d, e, sv) {
    const sym = isSymmetric(a, b, c, d);
    const pd = isPosDef(a, b, c, d);
    const rows = [];
    rows.push(["det A", num(e.det)]);
    rows.push(["trace A", num(e.tr)]);
    if (e.real) {
      rows.push(["λ₁", num(e.l1)]);
      rows.push(["λ₂", num(e.l2)]);
    } else {
      rows.push(["λ₁,₂", `${num(e.re)} ± ${num(e.im)}i`]);
    }
    rows.push(["σ₁ (singular)", num(sv.s1)]);
    rows.push(["σ₂ (singular)", num(sv.s2)]);
    rows.push(["κ = σ₁/σ₂", isFinite(sv.kappa) ? num(sv.kappa, 2) : "∞"]);

    let verdict;
    if (Math.abs(e.det) < 1e-6) {
      verdict = `<div class="callout danger"><strong>Singular.</strong> Determinan nol, jadi elips runtuh
        menjadi segmen garis: seluruh bidang dipetakan ke satu garis dan informasi hilang permanen.
        Condition number tak hingga, dan sistem linear dengan matriks ini tidak punya solusi tunggal.</div>`;
    } else if (!e.real) {
      verdict = `<div class="callout warn"><strong>Eigenvalue kompleks.</strong> Tidak ada arah nyata yang
        dipertahankan transformasi ini, jadi tidak ada eigenvector yang bisa digambar. Secara geometris
        transformasi ini memutar, dan rotasi memang tidak membiarkan satu arah pun tetap.</div>`;
    } else if (pd) {
      const bound = 2 / Math.max(e.l1, e.l2);
      verdict = `<div class="callout"><strong>Simetris definit positif.</strong> Jika matriks ini adalah
        Hessian dari loss kuadratik, gradient descent konvergen tepat ketika
        <span class="mono">η &lt; 2/λmax = ${num(bound, 4)}</span>, dan laju penyusutan galatnya
        <span class="mono">(κ−1)/(κ+1) = ${num((sv.kappa - 1) / (sv.kappa + 1), 3)}</span> per iterasi.
        Semakin lonjong elipsnya, semakin lambat.</div>`;
    } else if (sym) {
      verdict = `<div class="callout warn"><strong>Simetris tetapi tidak definit positif.</strong> Ada
        eigenvalue yang tidak positif, jadi titik kritisnya bukan minimum: ke satu arah permukaan menurun.
        Inilah bentuk aljabar dari saddle point.</div>`;
    } else {
      verdict = `<div class="callout"><strong>Tidak simetris.</strong> Eigenvalue masih nyata, tetapi
        eigenvector-nya tidak saling tegak lurus. Untuk matriks seperti ini condition number harus dihitung
        dari nilai singular, bukan dari eigenvalue — dan itulah yang dilakukan panel di atas.</div>`;
    }

    el.readout.innerHTML =
      `<dl class="readout">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>${verdict}`;
  }

  function syncLabels() {
    el.aOut.textContent = parseFloat(el.a.value).toFixed(2);
    el.bOut.textContent = parseFloat(el.b.value).toFixed(2);
    el.cOut.textContent = parseFloat(el.c.value).toFixed(2);
    el.dOut.textContent = parseFloat(el.d.value).toFixed(2);
  }

  [el.a, el.b, el.c, el.d].forEach((inp) =>
    inp.addEventListener("input", () => { el.preset.value = "custom"; syncLabels(); render(); }));

  el.preset.addEventListener("change", () => {
    const p = PRESETS[el.preset.value];
    if (!p) return;
    el.a.value = p.m[0]; el.b.value = p.m[1]; el.c.value = p.m[2]; el.d.value = p.m[3];
    syncLabels(); render();
    notify("eigen-preset:" + el.preset.value);
  });

  el.canvas.addEventListener("click", (ev) => {
    const r = el.canvas.getBoundingClientRect();
    const [x, y] = toWorld(ev.clientX - r.left, ev.clientY - r.top);
    probe = [x, y];
    render();
    notify("eigen-probe");
  });

  syncLabels();
  render();
  return { render, repaint: render };
}

export { PRESETS as EIGEN_PRESETS };
