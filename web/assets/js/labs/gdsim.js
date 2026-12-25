/* ============================================================
   labs/gdsim.js — Simulator Gradient Descent.

   Setiap titik pada lintasan dihitung dari gradien analitik
   permukaan yang dipilih, pada saat itu juga. Tidak ada animasi
   yang direkam sebelumnya dan tidak ada angka yang dipalsukan.
   Batas yang harus diketahui: hanya fungsi dua dimensi, supaya
   permukaannya bisa digambar.
   ============================================================ */


// --- definisi fungsi biaya; semuanya punya gradien analitik ---
export const SURFACES = {
  bowl: {
    label: "Bowl kuadratik",
    note: "Konveks. Punya syarat konvergensi eksak.",
    // J = 0.5 * (x^2 + k*y^2);  Hessian = diag(1, k)
    f: (x, y, k) => 0.5 * (x * x + k * y * y),
    g: (x, y, k) => [x, k * y],
    lmax: (k) => Math.max(1, k),
    lmin: (k) => Math.min(1, k),
    start: [-2.1, 1.7]
  },
  valley: {
    label: "Lembah Rosenbrock",
    note: "Non-konveks, lembah sempit melengkung.",
    // J = (1-x)^2 + 20*(y - x^2)^2
    f: (x, y) => Math.pow(1 - x, 2) + 20 * Math.pow(y - x * x, 2),
    g: (x, y) => [-2 * (1 - x) - 80 * x * (y - x * x), 40 * (y - x * x)],
    lmax: null, lmin: null,
    start: [-1.6, 1.6]
  },
  twin: {
    label: "Dua lembah",
    note: "Dua minimum global di (−1, 0) dan (1, 0).",
    // J = (x^2 - 1)^2 + y^2
    f: (x, y) => Math.pow(x * x - 1, 2) + y * y,
    g: (x, y) => [4 * x * (x * x - 1), 2 * y],
    lmax: null, lmin: null,
    start: [0.08, 1.6]
  }
};

const DOMAIN = { x0: -2.5, x1: 2.5, y0: -2.0, y1: 2.0 };

export function GDSim(root, onAction) {
  const notify = typeof onAction === "function" ? onAction : () => {};
  const el = {
    canvas: root.querySelector("#gdCanvas"),
    loss: root.querySelector("#gdLoss"),
    lr: root.querySelector("#gdLr"),
    lrOut: root.querySelector("#gdLrOut"),
    kappa: root.querySelector("#gdKappa"),
    kappaOut: root.querySelector("#gdKappaOut"),
    kappaWrap: root.querySelector("#gdKappaWrap"),
    beta: root.querySelector("#gdBeta"),
    betaOut: root.querySelector("#gdBetaOut"),
    betaWrap: root.querySelector("#gdBetaWrap"),
    surface: root.querySelector("#gdSurface"),
    opt: root.querySelector("#gdOpt"),
    iters: root.querySelector("#gdIters"),
    itersOut: root.querySelector("#gdItersOut"),
    run: root.querySelector("#gdRun"),
    step: root.querySelector("#gdStep"),
    reset: root.querySelector("#gdReset"),
    out: root.querySelector("#gdReadout"),
    stability: root.querySelector("#gdStability")
  };
  if (!el.canvas) return null;

  const W = 560, H = 400;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  el.canvas.width = W * dpr; el.canvas.height = H * dpr;
  el.canvas.style.width = W + "px"; el.canvas.style.height = H + "px";
  const ctx = el.canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const lc = el.loss.getContext("2d");
  const LW = 248, LH = 130;
  el.loss.width = LW * dpr; el.loss.height = LH * dpr;
  el.loss.style.width = LW + "px"; el.loss.style.height = LH + "px";
  lc.scale(dpr, dpr);

  let field = null;        // nilai J per piksel, untuk heatmap + kontur
  let state = null;        // keadaan iterasi
  let raf = 0;

  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const toPx = (x, y) => [
    (x - DOMAIN.x0) / (DOMAIN.x1 - DOMAIN.x0) * W,
    H - (y - DOMAIN.y0) / (DOMAIN.y1 - DOMAIN.y0) * H
  ];
  const toWorld = (px, py) => [
    DOMAIN.x0 + px / W * (DOMAIN.x1 - DOMAIN.x0),
    DOMAIN.y0 + (H - py) / H * (DOMAIN.y1 - DOMAIN.y0)
  ];

  function params() {
    const key = el.surface.value;
    return { key: key, s: SURFACES[key], k: parseFloat(el.kappa.value),
             lr: Math.pow(10, parseFloat(el.lr.value)),
             beta: parseFloat(el.beta.value),
             opt: el.opt.value,
             maxIter: parseInt(el.iters.value, 10) };
  }
  const J = (p, x, y) => p.s.f(x, y, p.k);
  const G = (p, x, y) => p.s.g(x, y, p.k);

  /* ---- peta permukaan: heatmap + garis kontur ---- */
  function buildField(p) {
    const step = 2;                       // 2 px/sel: 280 x 200 evaluasi
    const cols = W / step, rows = H / step;
    const v = new Float64Array(cols * rows);
    let vmin = Infinity, vmax = -Infinity;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const [x, y] = toWorld(i * step + step / 2, j * step + step / 2);
        const val = Math.log1p(Math.max(0, J(p, x, y)));
        v[j * cols + i] = val;
        if (val < vmin) vmin = val;
        if (val > vmax) vmax = val;
      }
    }
    field = { v: v, cols: cols, rows: rows, step: step, vmin: vmin, vmax: vmax };
  }

  function hexToRgb(h) {
    h = h.replace("#", "");
    if (h.length === 3) h = h.split("").map(c => c + c).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  // Kanvas utama diskalakan oleh devicePixelRatio, sedangkan putImageData
  // mengabaikan transformasi. Jadi peta digambar di kanvas lepas berukuran
  // CSS, lalu disalin lewat drawImage yang menghormati skala.
  const off = document.createElement("canvas");
  off.width = W; off.height = H;
  const offCtx = off.getContext("2d");

  function drawField() {
    const surf = hexToRgb(css("--surface-2") || "#1d1d1d");
    const deep = hexToRgb(css("--series-1") || "#338ced");
    const img = offCtx.createImageData(W, H);
    const d = img.data;
    const LEVELS = 11;
    const span = Math.max(1e-9, field.vmax - field.vmin);
    for (let py = 0; py < H; py++) {
      const j = Math.min(field.rows - 1, (py / field.step) | 0);
      for (let px = 0; px < W; px++) {
        const i = Math.min(field.cols - 1, (px / field.step) | 0);
        const t = (field.v[j * field.cols + i] - field.vmin) / span;
        // garis kontur: tepi antara dua pita nilai
        const lv = Math.floor(t * LEVELS);
        const right = Math.floor((field.v[j * field.cols + Math.min(field.cols - 1, i + 1)] - field.vmin) / span * LEVELS);
        const down = Math.floor((field.v[Math.min(field.rows - 1, j + 1) * field.cols + i] - field.vmin) / span * LEVELS);
        const edge = (lv !== right || lv !== down);
        const a = 0.06 + 0.52 * t;
        let r = surf[0] + (deep[0] - surf[0]) * a;
        let g = surf[1] + (deep[1] - surf[1]) * a;
        let b = surf[2] + (deep[2] - surf[2]) * a;
        if (edge) { r = r * 0.55 + 140 * 0.45; g = g * 0.55 + 140 * 0.45; b = b * 0.55 + 150 * 0.45; }
        const o = (py * W + px) * 4;
        d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
      }
    }
    offCtx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(off, 0, 0, W, H);
  }

  /* ---- iterasi ---- */
  function reset(keepStart) {
    cancelAnimationFrame(raf); raf = 0;
    const p = params();
    const st = (keepStart && state) ? [state.x0, state.y0] : p.s.start.slice();
    state = {
      x0: st[0], y0: st[1], x: st[0], y: st[1],
      vx: 0, vy: 0, mx: 0, my: 0, sx: 0, sy: 0, t: 0,
      path: [[st[0], st[1]]], losses: [J(p, st[0], st[1])],
      diverged: false, done: false
    };
    el.run.textContent = "Jalankan";
    render();
  }

  function iterate(p) {
    if (state.diverged || state.done) return false;
    const [gx, gy] = G(p, state.x, state.y);
    let dx, dy;
    if (p.opt === "momentum") {
      state.vx = p.beta * state.vx + gx;
      state.vy = p.beta * state.vy + gy;
      dx = p.lr * state.vx; dy = p.lr * state.vy;
    } else if (p.opt === "adam") {
      const b1 = 0.9, b2 = 0.999, eps = 1e-8;
      state.t += 1;
      state.mx = b1 * state.mx + (1 - b1) * gx;
      state.my = b1 * state.my + (1 - b1) * gy;
      state.sx = b2 * state.sx + (1 - b2) * gx * gx;
      state.sy = b2 * state.sy + (1 - b2) * gy * gy;
      const mhx = state.mx / (1 - Math.pow(b1, state.t));
      const mhy = state.my / (1 - Math.pow(b1, state.t));
      const shx = state.sx / (1 - Math.pow(b2, state.t));
      const shy = state.sy / (1 - Math.pow(b2, state.t));
      dx = p.lr * mhx / (Math.sqrt(shx) + eps);
      dy = p.lr * mhy / (Math.sqrt(shy) + eps);
    } else {
      dx = p.lr * gx; dy = p.lr * gy;
    }
    state.x -= dx; state.y -= dy;
    const loss = J(p, state.x, state.y);
    state.path.push([state.x, state.y]);
    state.losses.push(loss);
    if (!isFinite(loss) || Math.abs(state.x) > 1e6 || Math.abs(state.y) > 1e6) {
      state.diverged = true;
    }
    if (state.path.length - 1 >= p.maxIter) state.done = true;
    return true;
  }

  function run() {
    const p = params();
    if (raf) { cancelAnimationFrame(raf); raf = 0; el.run.textContent = "Jalankan"; return; }
    if (state.done || state.diverged) reset(true);
    el.run.textContent = "Jeda";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      while (!state.done && !state.diverged) iterate(p);
      el.run.textContent = "Jalankan"; render(); return;
    }
    const tick = () => {
      const perFrame = Math.max(1, Math.ceil(p.maxIter / 160));
      for (let i = 0; i < perFrame; i++) iterate(p);
      render();
      if (state.done || state.diverged) { el.run.textContent = "Jalankan"; raf = 0; return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  /* ---- gambar ---- */
  function render() {
    const p = params();
    if (!field || field.key !== p.key + ":" + p.k) { buildField(p); field.key = p.key + ":" + p.k; }
    drawField();

    const ink = css("--text") || "#efefef";
    const acc = css("--series-2") || "#e76624";

    // lintasan
    ctx.lineWidth = 2; ctx.strokeStyle = acc; ctx.lineJoin = "round";
    ctx.beginPath();
    let started = false;
    for (const [x, y] of state.path) {
      if (!isFinite(x) || !isFinite(y)) break;
      const [px, py] = toPx(x, y);
      if (px < -4e3 || px > 4e3 || py < -4e3 || py > 4e3) break;
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // titik tiap langkah (maksimum 120 agar tidak jadi bubur)
    const keep = Math.max(1, Math.ceil(state.path.length / 120));
    ctx.fillStyle = acc;
    state.path.forEach((pt, i) => {
      if (i % keep) return;
      const [px, py] = toPx(pt[0], pt[1]);
      if (px < 0 || px > W || py < 0 || py > H) return;
      ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 6.2832); ctx.fill();
    });

    // penanda awal dan posisi sekarang
    const [sx, sy] = toPx(state.x0, state.y0);
    ctx.strokeStyle = ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 6.2832); ctx.stroke();
    const [cx, cy] = toPx(state.x, state.y);
    if (cx >= -20 && cx <= W + 20 && cy >= -20 && cy <= H + 20) {
      ctx.fillStyle = acc; ctx.strokeStyle = css("--surface-1") || "#161616"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 6.2832); ctx.fill(); ctx.stroke();
    }

    // keterangan ringkas di kanvas
    ctx.font = "11px ui-monospace, monospace";
    ctx.fillStyle = ink; ctx.globalAlpha = 0.75;
    ctx.fillText("klik untuk memindahkan titik awal", 10, H - 10);
    ctx.fillText("rendah → tinggi", W - 104, H - 10);
    ctx.globalAlpha = 1;

    drawLoss();
    readout(p);
  }

  function drawLoss() {
    lc.clearRect(0, 0, LW, LH);
    const vals = state.losses.filter(isFinite).map(v => Math.max(v, 1e-12));
    const grid = css("--grid") || "#303030";
    const line = css("--series-1") || "#338ced";
    const pad = { l: 34, r: 6, t: 8, b: 16 };
    lc.strokeStyle = grid; lc.lineWidth = 1;
    lc.beginPath(); lc.moveTo(pad.l, pad.t); lc.lineTo(pad.l, LH - pad.b); lc.lineTo(LW - pad.r, LH - pad.b); lc.stroke();
    if (vals.length < 2) return;
    const lo = Math.log10(Math.min.apply(null, vals));
    const hi = Math.log10(Math.max.apply(null, vals));
    const span = Math.max(0.5, hi - lo);
    const X = i => pad.l + i / (vals.length - 1) * (LW - pad.l - pad.r);
    const Y = v => LH - pad.b - (Math.log10(v) - lo) / span * (LH - pad.t - pad.b);
    lc.strokeStyle = line; lc.lineWidth = 2; lc.beginPath();
    vals.forEach((v, i) => { const x = X(i), y = Y(v); i ? lc.lineTo(x, y) : lc.moveTo(x, y); });
    lc.stroke();
    lc.fillStyle = css("--muted") || "#9c9c9c";
    lc.font = "9.5px ui-monospace, monospace";
    lc.fillText(hi.toFixed(1), 2, pad.t + 8);
    lc.fillText(lo.toFixed(1), 2, LH - pad.b);
    lc.fillText("log₁₀ loss · iterasi →", pad.l, LH - 4);
  }

  function readout(p) {
    const n = state.path.length - 1;
    const loss = state.losses[state.losses.length - 1];
    const [gx, gy] = G(p, state.x, state.y);
    const gn = Math.hypot(gx, gy);
    const status = state.diverged
      ? '<span style="color:var(--critical)">⚠ divergen</span>'
      : (state.done ? '<span style="color:var(--good)">● selesai</span>' : "● berjalan");
    el.out.innerHTML =
      row("iterasi", n) +
      row("loss", isFinite(loss) ? loss.toExponential(3) : "∞") +
      row("‖gradien‖", isFinite(gn) ? gn.toExponential(3) : "∞") +
      row("posisi", isFinite(state.x) ? `(${state.x.toFixed(3)}, ${state.y.toFixed(3)})` : "(∞, ∞)") +
      row("status", status);

    if (p.s.lmax) {
      const lmax = p.s.lmax(p.k), lmin = p.s.lmin(p.k);
      const limit = 2 / lmax;
      const ok = p.lr < limit;
      el.stability.innerHTML =
        `<div class="small"><strong>Syarat konvergensi eksak</strong><br>
         λ<sub>max</sub> = ${lmax.toFixed(2)} · λ<sub>min</sub> = ${lmin.toFixed(2)} ·
         κ = ${(lmax / lmin).toFixed(1)}<br>
         batas η = 2/λ<sub>max</sub> = <span class="mono">${limit.toFixed(4)}</span><br>
         η sekarang = <span class="mono">${p.lr.toFixed(4)}</span>
         ${ok ? '<span style="color:var(--good)">✓ di bawah batas</span>'
              : '<span style="color:var(--critical)">✗ melewati batas, pasti divergen</span>'}</div>`;
    } else {
      el.stability.innerHTML = `<div class="small muted">Permukaan ini non-konveks, jadi tidak ada
        batas learning rate tertutup. Perhatikan kurva loss, bukan rumus.</div>`;
    }
  }
  const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;

  /* ---- kejadian ---- */
  function syncLabels() {
    const p = params();
    el.lrOut.textContent = p.lr.toFixed(p.lr < 0.01 ? 4 : 3);
    el.kappaOut.textContent = p.k.toFixed(1);
    el.betaOut.textContent = p.beta.toFixed(2);
    el.itersOut.textContent = p.maxIter;
    el.kappaWrap.style.display = p.key === "bowl" ? "" : "none";
    el.betaWrap.style.display = p.opt === "momentum" ? "" : "none";
    root.querySelector("#gdNote").textContent = p.s.note;
  }

  [el.lr, el.kappa, el.beta, el.iters].forEach(c => c.addEventListener("input", () => {
    syncLabels();
    if (c === el.kappa) field = null;
    reset(true);
  }));
  [el.surface, el.opt].forEach(c => c.addEventListener("change", () => {
    field = null;
    if (c === el.surface) { state = null; }
    syncLabels(); reset(false);
  }));
  el.run.addEventListener("click", run);
  el.step.addEventListener("click", () => { cancelAnimationFrame(raf); raf = 0; el.run.textContent = "Jalankan"; iterate(params()); render(); });
  el.reset.addEventListener("click", () => reset(false));
  el.canvas.addEventListener("click", (e) => {
    const r = el.canvas.getBoundingClientRect();
    const [x, y] = toWorld(e.clientX - r.left, e.clientY - r.top);
    cancelAnimationFrame(raf); raf = 0;
    state = null;
    const p = params();
    state = { x0: x, y0: y, x: x, y: y, vx: 0, vy: 0, mx: 0, my: 0, sx: 0, sy: 0, t: 0,
              path: [[x, y]], losses: [J(p, x, y)], diverged: false, done: false };
    el.run.textContent = "Jalankan";
    render();
    notify("gd-move");
  });

  syncLabels(); reset(false);
  return { render: render, repaint: () => { field = null; render(); } };
}
