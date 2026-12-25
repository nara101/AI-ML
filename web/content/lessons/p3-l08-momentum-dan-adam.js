/* ============================================================
   p3-l08-momentum-dan-adam
   Kelas konten: fundamental yang tidak lekang waktu.
   Algoritma dan nilai bawaan diambil dari paper aslinya, bukan
   dari praktik yang berubah-ubah.
   ============================================================ */

export default {
  id: "p3-l08-momentum-dan-adam",
  title: "Momentum, RMSProp, dan Adam",
  subtitle: "Tiga cara menambal kelemahan yang sama: arah tercuram bukan arah tercepat",
  estimatedMinutes: 75,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menjelaskan masalah yang dipecahkan momentum, dalam bahasa condition number.</li>
        <li>Menurunkan faktor \\(1/(1-\\beta)\\) sebagai panjang rata-rata efektif momentum.</li>
        <li>Menjelaskan mengapa RMSProp membagi dengan akar rata-rata kuadrat gradien.</li>
        <li>Menjelaskan mengapa koreksi bias di Adam diperlukan, dan apa yang terjadi tanpanya.</li>
        <li>Memilih optimizer dan learning rate awal berdasarkan gejala, bukan kebiasaan.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Gradient descent, termasuk syarat \\(\\eta &lt; 2/\\lambda_{\\max}\\) dan laju
      \\((\\kappa-1)/(\\kappa+1)\\) (Phase 3 lesson 7). Seluruh lesson ini adalah usaha memperbaiki angka
      kedua itu tanpa melanggar yang pertama.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Gradient descent pada lembah sempit berperilaku seperti bola yang sangat teredam: setiap langkah
      menyeberangi lembah, memantul, menyeberang balik, dan hanya maju sedikit sekali di sepanjang lembah.
      Komponen gradien yang menyeberang berubah tanda setiap langkah; komponen yang menyusuri lembah tandanya
      tetap.</p>
      <p><strong>Momentum</strong> memanfaatkan persis perbedaan itu. Alih-alih memakai gradien saat ini, ia
      memakai rata-rata bergerak dari gradien-gradien terakhir. Komponen yang berubah tanda saling meniadakan
      dalam rata-rata; komponen yang tandanya konsisten justru menumpuk. Hasilnya: zigzag diredam, laju di
      sepanjang lembah dipercepat. Nama "momentum" tepat karena bola yang berat memang tidak mudah berbelok.</p>
      <p><strong>RMSProp</strong> menjawab masalah yang berbeda: komponen gradien bisa berbeda besarnya ribuan
      kali, sehingga satu learning rate tidak bisa pas untuk semuanya. Solusinya memberi setiap parameter
      learning rate sendiri, dibagi dengan ukuran gradiennya sendiri belakangan ini. Parameter yang gradiennya
      selalu besar mendapat langkah kecil, yang gradiennya selalu mungil mendapat langkah besar.</p>
      <p><strong>Adam</strong> menggabungkan keduanya, lalu menambahkan satu koreksi yang sering diabaikan tapi
      penting: pada iterasi-iterasi awal, rata-rata bergerak yang dimulai dari nol pasti terlalu kecil, dan
      Adam membaginya dengan faktor yang memperbaikinya.</p>
      <p class="muted small">Batas analogi: bola berat yang menggelinding punya inersia fisik dengan satuan
      massa. Momentum pada optimizer tidak punya satuan apa pun; kemiripannya berhenti pada bentuk
      persamaannya.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Momentum</h3>
      <p>Bentuk yang paling umum dipakai (Polyak, 1964):</p>
      $$ v_{t+1} = \\beta v_t + \\nabla J(w_t), \\qquad w_{t+1} = w_t - \\eta\\, v_{t+1} $$
      <p>Buka rekursinya dan bentuknya menjadi jelas:</p>
      $$ v_t = \\sum_{k=0}^{t-1} \\beta^{k}\\, \\nabla J(w_{t-1-k}) $$
      <p>Jadi \\(v\\) adalah jumlah berbobot eksponensial dari seluruh gradien sebelumnya. Jumlah bobotnya
      adalah deret geometri:</p>
      $$ \\sum_{k=0}^{\\infty} \\beta^k = \\frac{1}{1-\\beta} $$
      <p>Inilah asal angka yang sering dikutip tanpa diturunkan: \\(\\beta = 0{,}9\\) berarti rata-rata
      efektif atas sekitar \\(1/(1-0{,}9) = 10\\) gradien terakhir, dan \\(\\beta = 0{,}99\\) atas sekitar 100.
      Perhatikan konsekuensinya yang sering mengejutkan: karena bobot totalnya \\(1/(1-\\beta)\\) dan bukan 1,
      langkah efektifnya ikut membesar sebesar itu juga. Menaikkan \\(\\beta\\) dari 0,9 ke 0,99 tanpa
      menurunkan \\(\\eta\\) berarti memperbesar langkah sepuluh kali lipat — dan itu penyebab paling umum
      "model meledak setelah momentum dinaikkan".</p>

      <h3>Berapa banyak yang diperbaiki momentum</h3>
      <p>Untuk loss kuadratik, laju konvergensi membaik dari \\((\\kappa-1)/(\\kappa+1)\\) menjadi, dengan
      parameter optimal,</p>
      $$ \\frac{\\sqrt{\\kappa}-1}{\\sqrt{\\kappa}+1} $$
      <p>Akar kuadratnya yang penting. Untuk \\(\\kappa = 1000\\): tanpa momentum faktornya \\(0{,}998\\),
      dengan momentum \\(0{,}939\\). Jumlah iterasi untuk memotong galat sepersepuluh turun dari sekitar 1150
      menjadi sekitar 37 — perbaikan sekitar tiga puluh kali, bukan tiga puluh persen. Hasil ini berasal dari
      metode Heavy Ball dan versi Nesterov; pada masalah non-konveks jaminannya tidak berlaku, tetapi
      perilakunya tetap mirip dalam praktik.</p>

      <h3>Nesterov</h3>
      <p>Varian Nesterov menghitung gradien di titik yang sudah "diintip" ke depan:</p>
      $$ v_{t+1} = \\beta v_t + \\nabla J(w_t - \\eta\\beta v_t), \\qquad w_{t+1} = w_t - \\eta v_{t+1} $$
      <p>Intuisinya: kalau kita toh akan bergerak sejauh \\(\\eta\\beta v_t\\), lebih masuk akal mengukur
      kemiringan di tempat tujuan daripada di tempat asal. Efeknya biasanya pengereman yang lebih baik saat
      mendekati minimum.</p>

      <h3>RMSProp</h3>
      $$ s_{t+1} = \\rho\\, s_t + (1-\\rho)\\, \\nabla J(w_t)^2, \\qquad
         w_{t+1} = w_t - \\frac{\\eta}{\\sqrt{s_{t+1}} + \\varepsilon}\\,\\nabla J(w_t) $$
      <p>Semua operasi di sini elemen demi elemen, jadi setiap parameter benar-benar mendapat learning rate
      sendiri. Dua hal yang perlu disadari:</p>
      <ul>
        <li>Karena dibagi \\(\\sqrt{s}\\) yang besarnya sebanding dengan gradien itu sendiri, besar langkah
        menjadi relatif <em>tidak bergantung</em> pada skala gradien. Ini sekaligus kekuatannya dan
        kelemahannya: informasi tentang seberapa curam permukaannya dibuang.</li>
        <li>\\(\\varepsilon\\) bukan sekadar penjaga pembagian nol. Nilainya (biasanya \\(10^{-8}\\))
        menentukan langkah maksimum ketika gradien sangat kecil, dan mengubahnya mengubah perilaku optimizer
        secara nyata.</li>
      </ul>
      <p>RMSProp diperkenalkan Hinton dalam kuliah Coursera 2012 dan tidak pernah diterbitkan sebagai paper
      tersendiri; ia dikutip lewat slide kuliah itu, dan hal ini pantas diketahui ketika Anda mencari
      rujukannya.</p>

      <h3>Adam</h3>
      <p>Kingma dan Ba, ICLR 2015. Momen pertama dan kedua, masing-masing rata-rata bergerak:</p>
      $$ m_{t} = \\beta_1 m_{t-1} + (1-\\beta_1)\\, g_t, \\qquad
         s_{t} = \\beta_2 s_{t-1} + (1-\\beta_2)\\, g_t^2 $$
      <p>Keduanya dimulai dari nol, dan di situlah masalahnya. Pada \\(t=1\\) dengan \\(\\beta_1 = 0{,}9\\):</p>
      $$ m_1 = 0{,}9 \\cdot 0 + 0{,}1 \\cdot g_1 = 0{,}1\\, g_1 $$
      <p>Estimasi rata-rata gradien hanya sepersepuluh dari nilai sebenarnya. Untuk \\(\\beta_2 = 0{,}999\\)
      keadaannya jauh lebih parah: \\(s_1 = 0{,}001\\,g_1^2\\), seperseribu. Tanpa koreksi, pembagian dengan
      \\(\\sqrt{s}\\) yang terlalu kecil akan menghasilkan langkah raksasa di iterasi-iterasi awal.</p>
      <p>Koreksi bias membereskannya dengan membagi oleh \\(1 - \\beta^t\\):</p>
      $$ \\hat{m}_t = \\frac{m_t}{1-\\beta_1^t}, \\qquad \\hat{s}_t = \\frac{s_t}{1-\\beta_2^t}, \\qquad
         w_{t+1} = w_t - \\frac{\\eta}{\\sqrt{\\hat{s}_t}+\\varepsilon}\\,\\hat{m}_t $$
      <p>Pada \\(t=1\\), \\(1 - 0{,}9^1 = 0{,}1\\), sehingga \\(\\hat m_1 = g_1\\) tepat. Seiring \\(t\\)
      membesar, \\(\\beta^t \\to 0\\) dan koreksinya menghilang dengan sendirinya. Elegan, dan mudah
      dilupakan — melupakannya adalah bug Adam tulisan tangan yang paling sering terjadi.</p>

      <h3>Nilai bawaan dari paper aslinya</h3>
      <table class="tbl">
        <thead><tr><th>Parameter</th><th>Nilai</th><th>Arti</th></tr></thead>
        <tbody>
          <tr><td class="mono">η</td><td class="mono">0,001</td><td>learning rate; sering perlu disesuaikan</td></tr>
          <tr><td class="mono">β₁</td><td class="mono">0,9</td><td>rata-rata efektif ~10 gradien terakhir</td></tr>
          <tr><td class="mono">β₂</td><td class="mono">0,999</td><td>rata-rata efektif ~1000 kuadrat gradien</td></tr>
          <tr><td class="mono">ε</td><td class="mono">1e−8</td><td>menentukan langkah maksimum saat gradien kecil</td></tr>
        </tbody>
      </table>
      <p>Perbedaan panjang jendela antara \\(\\beta_1\\) dan \\(\\beta_2\\) itu disengaja: estimasi arah boleh
      cepat berubah, estimasi skala sebaiknya stabil.</p>

      <h3>AdamW, dan mengapa ia bukan sekadar Adam dengan weight decay</h3>
      <p>Menambahkan penalti L2 ke loss <em>bukan</em> hal yang sama dengan weight decay ketika optimizernya
      adaptif. Penalti L2 masuk ke \\(g_t\\), sehingga ia ikut dibagi \\(\\sqrt{\\hat s_t}\\) — artinya
      parameter dengan gradien besar justru mendapat decay yang lebih lemah, kebalikan dari yang diinginkan.
      AdamW (Loshchilov dan Hutter, ICLR 2019) memisahkannya:</p>
      $$ w_{t+1} = w_t - \\eta\\left(\\frac{\\hat m_t}{\\sqrt{\\hat s_t}+\\varepsilon} + \\lambda w_t\\right) $$
      <p>Ini salah satu kasus di mana perbedaan yang terlihat kosmetik ternyata mengubah hasil secara
      terukur.</p>` },

    { type: "visual", title: "Visualisasi", lab: "gd", html: `
      <p>Simulator menyediakan ketiga perilaku: gradient descent biasa, momentum, dan Adam. Ketiganya
      menghitung gradien analitik yang sama; yang berbeda hanya cara langkahnya disusun.</p>
      <p>Empat hal yang harus Anda lihat sendiri:</p>
      <ol class="steps small">
        <li>Setel permukaan ke <em>Bowl</em> dengan κ = 20 dan learning rate aman. Jalankan dengan gradient
          descent, perhatikan zigzag, lalu ganti ke momentum tanpa mengubah apa pun. Zigzag teredam.</li>
        <li>Masih di momentum, naikkan β dari 0,9 ke 0,98 tanpa menurunkan η. Lintasannya kemungkinan besar
          melampaui minimum dan berosilasi — inilah faktor \\(1/(1-\\beta)\\) yang bekerja melawan Anda.</li>
        <li>Pindah ke <em>Lembah Rosenbrock</em>. Gradient descent biasa nyaris tidak bergerak; momentum
          menyusuri lembah; Adam mengambil jalur yang bentuknya berbeda sama sekali.</li>
        <li>Pada <em>Dua lembah</em>, bandingkan hasil akhir momentum dan gradient descent dari titik awal yang
          sama di dekat x = 0. Momentum kadang melewati cekungan terdekat karena ia membawa kecepatan — kadang
          itu membantu, kadang tidak.</li>
      </ol>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
      lab: "python/p3-l08-momentum-dan-adam", html: `
      <p>Di laboratorium Anda akan menulis Adam lengkap dengan koreksi bias. Salah satu pengujian secara khusus
      memeriksa bahwa koreksi bias ada: ia menjalankan satu langkah dari \\(t=1\\) dan membandingkan besar
      langkahnya dengan nilai yang hanya mungkin dicapai bila koreksinya diterapkan.</p>
      <p>Angkanya bisa dihitung di muka. Dengan nilai bawaan, pada \\(t=1\\) koreksi bias membuat
      \\(\\hat m_1 = g\\) dan \\(\\hat s_1 = g^2\\), sehingga besar langkahnya tepat \\(\\eta\\).
      Tanpa koreksi, pembilangnya \\(0{,}1g\\) dan penyebutnya \\(\\sqrt{0{,}001}\\,|g| \\approx 0{,}0316|g|\\),
      sehingga langkahnya menjadi sekitar \\(0{,}1/0{,}0316 \\approx 3{,}2\\) kali <em>lebih besar</em> daripada
      \\(\\eta\\). Kedua bias memang sebagian saling meniadakan, tetapi tidak sepenuhnya — dan sisa
      ketidakseimbangan itulah yang diperiksa oleh pengujian.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Pelatihan transformer.</strong> AdamW dengan warmup lalu cosine decay adalah resep
        standar untuk LLM; alasannya teknis, bukan kebiasaan — lihat Phase 10.</li>
        <li><strong>Visi komputer.</strong> SGD dengan momentum sering masih mengalahkan Adam pada ResNet,
        dan ini salah satu pengingat bahwa "yang lebih baru" tidak selalu berarti lebih baik.</li>
        <li><strong>Fine-tuning dan LoRA.</strong> Memakai Adam pada jutaan parameter berarti menyimpan dua
        state per parameter, sehingga memorinya sekitar tiga kali ukuran model. Ini kendala nyata, dan itulah
        sebabnya optimizer hemat memori menjadi topik tersendiri di Phase 13.</li>
        <li><strong>Sistem rekomendasi dengan fitur jarang.</strong> Learning rate per parameter sangat
        membantu ketika sebagian fitur muncul ribuan kali dan sebagian lain hanya sekali.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>Menaikkan β tanpa menurunkan η memperbesar langkah efektif sebesar
      \\(1/(1-\\beta)\\).</strong> Dari 0,9 ke 0,99 berarti langkah sepuluh kali lebih besar. Gejalanya: model
      yang tadinya stabil tiba-tiba meledak setelah "hanya menambah momentum sedikit". Perbaikannya: turunkan
      \\(\\eta\\) kira-kira dengan faktor yang sama saat menaikkan \\(\\beta\\).</div>
      <ul>
        <li><strong>Melupakan koreksi bias pada Adam tulisan tangan.</strong> Gejalanya halus: iterasi awal
        bergerak terlalu lambat atau terlalu cepat, lalu normal. Mudah disalahartikan sebagai "butuh warmup".</li>
        <li><strong>Mengira Adam membuat learning rate tidak penting.</strong> Adam menyeragamkan skala
        <em>antar-parameter</em>, bukan menentukan besar langkah keseluruhan. Learning rate tetap
        hiperparameter yang paling berpengaruh.</li>
        <li><strong>Memakai penalti L2 bersama Adam dan menyebutnya weight decay.</strong> Keduanya berbeda
        ketika optimizernya adaptif, dan AdamW ada justru karena perbedaan itu terukur.</li>
        <li><strong>Mengira Adam selalu lebih baik.</strong> Pada beberapa tugas visi, SGD dengan momentum
        menghasilkan generalisasi yang lebih baik meski loss latihnya lebih tinggi. "Konvergen lebih cepat"
        dan "menggeneralisasi lebih baik" adalah dua pertanyaan yang berbeda.</li>
        <li><strong>Mengabaikan biaya memori state optimizer.</strong> Adam menyimpan \\(m\\) dan \\(s\\) untuk
        setiap parameter. Model 7 miliar parameter dengan Adam presisi penuh butuh puluhan gigabyte hanya untuk
        state optimizer-nya, di luar bobot dan aktivasi.</li>
        <li><strong>Mengira \\(\\varepsilon\\) tidak penting.</strong> Ia menentukan langkah maksimum saat
        gradien mendekati nol. Menaikkannya ke \\(10^{-3}\\) membuat Adam berperilaku jauh lebih mirip SGD.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Momentum</td><td class="mono">v ← βv + ∇J;  w ← w − ηv</td></tr>
          <tr><td>Panjang rata-rata efektif</td><td class="mono">1/(1 − β); β=0,9 → ~10 langkah</td></tr>
          <tr><td>Efek samping β naik</td><td class="mono">langkah efektif ×1/(1−β): turunkan η</td></tr>
          <tr><td>Laju tanpa momentum</td><td class="mono">(κ−1)/(κ+1)</td></tr>
          <tr><td>Laju dengan momentum</td><td class="mono">(√κ−1)/(√κ+1)</td></tr>
          <tr><td>RMSProp</td><td class="mono">s ← ρs + (1−ρ)g²;  w ← w − η g/(√s+ε)</td></tr>
          <tr><td>Adam momen</td><td class="mono">m ← β₁m + (1−β₁)g;  s ← β₂s + (1−β₂)g²</td></tr>
          <tr><td>Koreksi bias</td><td class="mono">m̂ = m/(1−β₁ᵗ);  ŝ = s/(1−β₂ᵗ)</td></tr>
          <tr><td>Langkah Adam</td><td class="mono">w ← w − η m̂/(√ŝ + ε)</td></tr>
          <tr><td>Bawaan Adam</td><td class="mono">η=1e−3, β₁=0,9, β₂=0,999, ε=1e−8</td></tr>
          <tr><td>AdamW</td><td class="mono">decay ditambahkan di luar pembagian √ŝ</td></tr>
          <tr><td>Memori Adam</td><td class="mono">2 state per parameter (~3× ukuran model)</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Kingma, Ba. <em>Adam: A Method for Stochastic Optimization</em>, ICLR 2015.
          <span class="muted">Konferensi, peer-reviewed; seluruh persamaan Adam dan nilai bawaannya diambil dari sini.</span></li>
        <li>Loshchilov, Hutter. <em>Decoupled Weight Decay Regularization</em>, ICLR 2019.
          <span class="muted">Konferensi, peer-reviewed; sumber AdamW.</span></li>
        <li>Polyak. <em>Some methods of speeding up the convergence of iteration methods</em>,
          USSR Computational Mathematics 1964. <span class="muted">Jurnal; sumber asli heavy ball.</span></li>
        <li>Nesterov. <em>A method for solving the convex programming problem with convergence rate O(1/k²)</em>,
          1983. <span class="muted">Jurnal; sumber laju \\((\\sqrt{\\kappa}-1)/(\\sqrt{\\kappa}+1)\\).</span></li>
        <li>Hinton. <em>Neural Networks for Machine Learning</em>, kuliah 6, Coursera 2012.
          <span class="muted">Slide kuliah; RMSProp tidak pernah diterbitkan sebagai paper tersendiri.</span></li>
        <li>Ruder. <em>An overview of gradient descent optimization algorithms</em>, arXiv:1609.04747.
          <span class="muted">Praprint arXiv, belum peer-reviewed; berguna sebagai ikhtisar, bukan sebagai sumber primer.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Persamaan dan nilai bawaan
      berasal dari paper aslinya dan tidak berubah sejak terbit. Pernyataan tentang optimizer mana yang
      "biasanya lebih baik" pada tugas tertentu bersifat empiris dan bisa berubah. Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p3-l08-adam",
    label: "Adam dengan koreksi bias",
    filename: "adam.py",
    clearNames: ["adam_step", "AdamState"],
    intro: `<p>Tulis satu langkah Adam, lengkap dengan koreksi bias. Salah satu pengujian secara khusus
      memeriksa keberadaan koreksi bias itu dengan membandingkan besar langkah pada \\(t=1\\) terhadap nilai
      yang hanya mungkin tercapai bila koreksinya diterapkan.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>adam_step(state, g, lr, b1, b2, eps)</code> sehingga
      mengembalikan <code>(delta, state_baru)</code>, dengan <code>delta</code> adalah vektor yang harus
      <em>dikurangkan</em> dari bobot.`,
    testList: [
      "Fungsi <code>adam_step</code> terdefinisi",
      "Bentuk <code>delta</code> sama dengan bentuk gradien",
      "State <code>m</code> dan <code>s</code> diperbarui dengan benar",
      "Koreksi bias diterapkan (langkah pertama ≈ lr)",
      "Konvergen pada masalah kuadratik dalam 500 langkah",
      "Berperilaku benar pada gradien yang skalanya sangat berbeda"
    ],
    onPass: `<strong>Lulus.</strong> Pengujian keempat adalah yang paling berharga: tanpa koreksi bias,
      besar langkah pertama tidak akan mendekati <code>lr</code>, dan bug itu hampir tidak terlihat dari
      kurva loss saja.`,
    starter: `import numpy as np


def adam_step(state, g, lr=0.001, b1=0.9, b2=0.999, eps=1e-8):
    """
    state : dict dengan kunci "m", "s", "t" (atau dict kosong di awal)
    g     : ndarray gradien
    Kembalikan (delta, state_baru), dengan w_baru = w - delta.

    Langkah-langkahnya:
      t <- t + 1
      m <- b1*m + (1-b1)*g
      s <- b2*s + (1-b2)*g**2
      m_hat <- m / (1 - b1**t)        <-- koreksi bias, JANGAN dilupakan
      s_hat <- s / (1 - b2**t)
      delta <- lr * m_hat / (sqrt(s_hat) + eps)
    """
    g = np.asarray(g, dtype=float)
    m = state.get("m")
    s = state.get("s")
    if m is None:
        m = np.zeros_like(g)
    if s is None:
        s = np.zeros_like(g)
    t = state.get("t", 0) + 1

    # TODO 1: perbarui m dan s
    # TODO 2: terapkan koreksi bias
    # TODO 3: hitung delta

    delta = np.zeros_like(g)          # ganti ini
    return delta, {"m": m, "s": s, "t": t}


# Coba sendiri: minimalkan f(w) = 0.5*(w[0]**2 + 100*w[1]**2)
w = np.array([1.0, 1.0])
st = {}
for _ in range(400):
    grad = np.array([w[0], 100.0 * w[1]])
    d, st = adam_step(st, grad, lr=0.05)
    w = w - d
print("w akhir:", w, " (harus mendekati [0, 0])")
`,
    solution: `import numpy as np


def adam_step(state, g, lr=0.001, b1=0.9, b2=0.999, eps=1e-8):
    g = np.asarray(g, dtype=float)
    m = state.get("m")
    s = state.get("s")
    if m is None:
        m = np.zeros_like(g)
    if s is None:
        s = np.zeros_like(g)
    t = state.get("t", 0) + 1

    m = b1 * m + (1.0 - b1) * g
    s = b2 * s + (1.0 - b2) * (g ** 2)

    m_hat = m / (1.0 - b1 ** t)
    s_hat = s / (1.0 - b2 ** t)

    delta = lr * m_hat / (np.sqrt(s_hat) + eps)
    return delta, {"m": m, "s": s, "t": t}
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_f = globals().get("adam_step", None)
_check("fungsi adam_step terdefinisi", _f is not None,
       "" if _f is not None else "tidak ditemukan di namespace")

if _f is not None:
    _g = np.array([0.5, -2.0, 3.0])
    _d, _st = _f({}, _g, lr=0.01)
    _d = np.asarray(_d, dtype=float).ravel()
    _check("bentuk delta sama dengan bentuk gradien", _d.shape == (3,),
           "didapat " + str(_d.shape))

    _m_ok = "m" in _st and np.allclose(np.asarray(_st["m"], dtype=float), 0.1 * _g)
    _s_ok = "s" in _st and np.allclose(np.asarray(_st["s"], dtype=float), 0.001 * _g ** 2)
    _t_ok = _st.get("t") == 1
    _check("state m dan s diperbarui dengan benar", _m_ok and _s_ok and _t_ok,
           "m=%s s=%s t=%s" % (_m_ok, _s_ok, _t_ok))

    # Koreksi bias: pada t=1, m_hat = g dan s_hat = g^2, jadi
    # delta = lr * g / (|g| + eps) ~= lr * sign(g). Tanpa koreksi bias,
    # delta = lr * 0.1*g / (sqrt(0.001)*|g|) ~= lr * 3.162 * sign(g).
    _d1 = np.abs(_d)
    _ok_bias = np.allclose(_d1, 0.01, rtol=1e-3, atol=1e-6)
    _without = 0.01 * 0.1 / np.sqrt(0.001)
    _check("koreksi bias diterapkan (langkah pertama mendekati lr)", _ok_bias,
           "besar langkah %s; dengan koreksi harus ~0.01, tanpa koreksi ~%.4f"
           % (np.round(_d1, 6), _without))

    # Konvergensi pada kuadratik anisotropik
    _w = np.array([1.0, 1.0])
    _st2 = {}
    for _ in range(500):
        _gr = np.array([_w[0], 100.0 * _w[1]])
        _dd, _st2 = _f(_st2, _gr, lr=0.05)
        _w = _w - np.asarray(_dd, dtype=float).ravel()
    _nrm = float(np.linalg.norm(_w))
    _check("konvergen pada masalah kuadratik dalam 500 langkah", _nrm < 1e-2,
           "norma akhir %.6f dari awal 1.414214" % _nrm)

    # Skala gradien sangat berbeda: langkah per komponen harus sebanding,
    # bukan sebanding besar gradiennya.
    _gbig = np.array([1e-4, 1e4])
    _db, _ = _f({}, _gbig, lr=0.01)
    _db = np.abs(np.asarray(_db, dtype=float).ravel())
    _ratio = float(_db[1] / _db[0]) if _db[0] > 0 else 1e9
    _check("berperilaku benar pada gradien yang skalanya sangat berbeda",
           abs(_ratio - 1.0) < 0.05,
           "rasio langkah %.4f (harus ~1 meski gradiennya berbeda 1e8 kali)" % _ratio)

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "numeric", tag: "optim",
      stem: "Momentum dengan \\(\\beta = 0{,}95\\). Kira-kira berapa banyak gradien terakhir yang dirata-ratakan secara efektif?",
      answer: 20, tol: 0.5, placeholder: "contoh: 20",
      solution: "\\(1/(1-\\beta) = 1/0{,}05 = 20\\). Angka ini berasal dari jumlah deret geometri \\(\\sum \\beta^k\\), dan sekaligus menjadi faktor pembesaran langkah efektif." },

    { id: "q2", type: "mcq", tag: "optim",
      stem: "Setelah menaikkan \\(\\beta\\) dari 0,9 ke 0,99 tanpa mengubah apa pun, model yang tadinya stabil langsung divergen. Apa penyebab paling mungkin?",
      opts: ["Momentum memang tidak cocok untuk masalah ini",
             "Langkah efektif membesar sepuluh kali karena faktor \\(1/(1-\\beta)\\), jadi \\(\\eta\\) perlu diturunkan sebanding",
             "Koreksi bias hilang",
             "Gradiennya menjadi nol"], correct: 1,
      why: ["Kesimpulan ini terlalu cepat; yang berubah bukan kecocokan metodenya melainkan besar langkahnya.",
            "Benar. Bobot total rata-rata bergerak adalah \\(1/(1-\\beta)\\), bukan 1. Dari 0,9 ke 0,99 artinya dari 10 menjadi 100 — sepuluh kali lipat.",
            "Koreksi bias hanya ada pada Adam, dan menaikkan \\(\\beta\\) tidak menghapusnya.",
            "Divergensi ditandai gradien yang membesar, bukan mengecil."] },

    { id: "q3", type: "mcq", tag: "optim",
      stem: "Untuk loss kuadratik dengan \\(\\kappa = 1000\\), berapa kira-kira perbaikan laju konvergensi yang diberikan momentum dengan parameter optimal?",
      opts: ["Sekitar 10 persen lebih cepat",
             "Faktor penyusutan membaik dari 0,998 menjadi 0,939, yang berarti sekitar tiga puluh kali lebih sedikit iterasi",
             "Tidak ada perbaikan pada loss kuadratik",
             "Momentum justru memperlambat pada κ besar"], correct: 1,
      why: ["Perbaikannya jauh lebih besar daripada persentase kecil; akar kuadrat pada rumusnya membuat perbedaannya dramatis.",
            "Benar. Dari \\((\\kappa-1)/(\\kappa+1)\\) menjadi \\((\\sqrt\\kappa-1)/(\\sqrt\\kappa+1)\\). Untuk memotong galat sepersepuluh, dari sekitar 1150 iterasi menjadi sekitar 37.",
            "Justru pada loss kuadratik perbaikannya bisa dibuktikan secara analitik.",
            "Terbalik: semakin besar κ, semakin besar manfaat momentum."] },

    { id: "q4", type: "mcq", tag: "optim",
      stem: "Mengapa Adam memerlukan koreksi bias, dan apa akibatnya bila dilupakan?",
      opts: ["Tidak benar-benar diperlukan; hanya penyempurnaan opsional",
             "Karena \\(m\\) dan \\(s\\) dimulai dari nol, keduanya bias ke bawah di iterasi awal, dan besar langkah awal menjadi salah",
             "Karena gradien bisa bernilai negatif",
             "Karena \\(\\varepsilon\\) terlalu kecil"], correct: 1,
      why: ["Tanpa koreksi, besar langkah pada \\(t=1\\) meleset dengan faktor sekitar tiga kali untuk nilai bawaan — bukan penyempurnaan.",
            "Benar. Pada \\(t=1\\), \\(m_1 = 0{,}1g\\) dan \\(s_1 = 0{,}001g^2\\). Membagi dengan \\(1-\\beta^t\\) memperbaikinya tepat, dan koreksinya menghilang sendiri saat \\(t\\) membesar.",
            "Tanda gradien tidak ada hubungannya dengan bias inisialisasi.",
            "\\(\\varepsilon\\) menangani pembagian nol dan langkah maksimum, bukan bias inisialisasi."] },

    { id: "q5", type: "mcq", tag: "optim",
      stem: "Apa perbedaan nyata antara menambahkan penalti L2 ke loss dan memakai weight decay pada AdamW?",
      opts: ["Tidak ada perbedaan; keduanya identik",
             "Penalti L2 masuk ke gradien sehingga ikut dibagi \\(\\sqrt{\\hat s}\\), membuat parameter bergradien besar justru mendapat decay lebih lemah",
             "AdamW tidak memakai momentum",
             "Penalti L2 hanya bekerja pada SGD"], correct: 1,
      why: ["Keduanya identik pada SGD, tetapi berbeda pada optimizer adaptif — dan AdamW ada justru karena perbedaan itu.",
            "Benar. Normalisasi adaptif membelokkan maksud regularisasi. AdamW memisahkan suku decay dari pembagian adaptif agar maksudnya kembali utuh.",
            "AdamW memakai momentum persis seperti Adam; yang berubah hanya penanganan decay.",
            "Penalti L2 bisa dipakai dengan optimizer apa pun; yang berbeda adalah akibatnya."] },

    { id: "q6", type: "mcq", tag: "dl",
      stem: "Model 7 miliar parameter dilatih dengan Adam presisi penuh. Mengapa kebutuhan memorinya jauh melebihi ukuran bobotnya?",
      opts: ["Karena Adam menyimpan seluruh riwayat gradien",
             "Karena Adam menyimpan dua state per parameter (\\(m\\) dan \\(s\\)), sehingga totalnya sekitar tiga kali ukuran model sebelum menghitung aktivasi",
             "Karena koreksi bias butuh memori tambahan per langkah",
             "Karena Adam menyalin model di setiap iterasi"], correct: 1,
      why: ["Adam menyimpan rata-rata bergerak, bukan riwayat penuh; itulah inti rata-rata bergerak eksponensial.",
            "Benar. Bobot, \\(m\\), dan \\(s\\) masing-masing satu salinan berukuran penuh. Inilah salah satu alasan utama keberadaan optimizer hemat memori dan metode seperti LoRA.",
            "Koreksi bias hanya aritmetika skalar \\(1-\\beta^t\\); memorinya dapat diabaikan.",
            "Tidak ada penyalinan model di setiap iterasi."] }
  ]
};
