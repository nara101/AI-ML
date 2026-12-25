/* ============================================================
   figures.js — gambar yang dihitung, bukan digambar menyerupai.

   Setiap kurva di sini dihasilkan dengan menjalankan iterasi yang
   sebenarnya. Kalau sebuah soal kuis bertanya "kurva mana yang
   learning rate-nya terlalu kecil", jawabannya benar karena
   memang begitulah perilaku aritmetikanya, bukan karena gambarnya
   dibuat agar terlihat begitu.
   ============================================================ */

export function lossCurvesSvg() {
  // kurva dihitung sungguhan: J(w) = w^2, w <- w(1 - 2*lr), w0 = 1
  const runs = [
    { lr: 0.01, label: "A", color: "var(--series-1)" },
    { lr: 0.20, label: "B", color: "var(--series-3)" },
    { lr: 1.10, label: "C", color: "var(--series-2)" }
  ];
  const N = 20, LOW = -4, HIGH = 2;
  const W = 520, H = 210, pad = { l: 46, r: 42, t: 14, b: 30 };
  const X = i => pad.l + i / N * (W - pad.l - pad.r);
  const Y = v => H - pad.b - (Math.min(HIGH, Math.max(LOW, v)) - LOW) / (HIGH - LOW) * (H - pad.t - pad.b);
  let paths = "", labels = "";
  runs.forEach(r => {
    let w = 1, d = "";
    for (let i = 0; i <= N; i++) {
      const v = Math.log10(Math.max(w * w, 1e-12));
      d += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1);
      w = w * (1 - 2 * r.lr);
    }
    paths += `<path d="${d}" fill="none" stroke="${r.color}" stroke-width="2"/>`;
    let wl = 1; for (let i = 0; i < N; i++) wl = wl * (1 - 2 * r.lr);
    const yl = Y(Math.log10(Math.max(wl * wl, 1e-12)));
    labels += `<text x="${X(N) + 8}" y="${yl + 4}" font-size="12" font-weight="600" fill="${r.color}">${r.label}</text>`;
  });
  let grid = "";
  for (let v = LOW; v <= HIGH; v += 2) {
    grid += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/>
             <text x="${pad.l - 8}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="var(--muted)">${v}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" width="100%"
    aria-label="Tiga kurva loss dari gradient descent dengan learning rate berbeda">
    ${grid}${paths}${labels}
    <text x="${pad.l}" y="${H - 8}" font-size="11" fill="var(--muted)">iterasi →</text>
    <text x="${pad.l - 8}" y="${pad.t + 2}" font-size="11" text-anchor="end" fill="var(--muted)">log₁₀ loss</text>
    <text x="${W - pad.r}" y="${H - 8}" font-size="10.5" text-anchor="end" fill="var(--muted)">nilai dipotong di −4 dan 2</text>
  </svg>`;
}
