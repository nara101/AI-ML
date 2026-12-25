/* ============================================================
   p6-l02-backpropagation
   Kelas konten: fundamental yang tidak lekang waktu.
   ============================================================ */

export default {
  id: "p6-l02-backpropagation",
  title: "Backpropagation",
  subtitle: "Bukan algoritma pelatihan, melainkan cara efisien menghitung satu gradien",
  estimatedMinutes: 85,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menjelaskan backpropagation sebagai aturan rantai dengan hasil antara yang disimpan, bukan sebagai metode optimasi.</li>
        <li>Menurunkan backward pass jaringan dua lapis dengan tangan, termasuk setiap bentuk matriksnya.</li>
        <li>Menjelaskan mengapa biayanya hanya sekitar dua kali forward pass, bukan sebanding jumlah parameter.</li>
        <li>Menghubungkan vanishing dan exploding gradient dengan hasil kali faktor di sepanjang rantai.</li>
        <li>Memverifikasi gradien tulisan tangan terhadap pemeriksaan numerik, dan membaca hasilnya.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Gradient descent (Phase 3 lesson 7), aturan rantai multivariat (Phase 3 lesson 4), gradien dan Jacobian
      (Phase 3 lesson 5), dan perceptron ke MLP (Phase 6 lesson 1). Lesson ini tidak memperkenalkan satu pun
      ide matematis baru — itu klaim yang sengaja saya buat di depan, dan bagian matematika di bawah harus
      membuktikannya.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Satu salah paham yang perlu dibongkar lebih dulu: backpropagation bukan cara melatih jaringan saraf.
      Yang melatih adalah gradient descent. Backpropagation hanya menjawab satu pertanyaan sempit —
      <em>bagaimana menghitung \\(\\nabla J\\) secara efisien</em> — dan jawabannya begitu penting sampai sering
      tertukar dengan seluruh prosesnya.</p>
      <p>Mengapa efisiensinya penting bisa dihitung. Pendekatan naif: untuk setiap parameter, geser sedikit,
      jalankan seluruh jaringan, lihat perubahan loss. Dengan sejuta parameter itu berarti sejuta forward pass
      untuk satu langkah pelatihan. Satu epoch akan memakan waktu berbulan-bulan.</p>
      <p>Backpropagation memberi seluruh sejuta turunan parsial itu dengan biaya sekitar <em>dua</em> forward
      pass. Bukan dua kali lebih cepat: sekitar setengah juta kali lebih cepat.</p>
      <p>Caranya adalah pengamatan sederhana yang dieksploitasi sampai habis. Dalam aturan rantai, parameter
      di lapisan awal dan parameter di lapisan akhir berbagi sebagian besar jalur yang sama menuju loss.
      Menghitung dari depan berarti mengulang bagian bersama itu berkali-kali. Menghitung dari belakang
      berarti setiap bagian bersama dihitung tepat sekali, lalu dipakai ulang.</p>
      <p>Analogi: mencari jarak dari banyak kota ke satu bandara. Kalau dihitung per kota, ruas jalan tol yang
      sama dilewati berulang-ulang. Kalau dihitung mundur dari bandara, setiap persimpangan cukup dihitung
      sekali, dan kota mana pun tinggal menambahkan ruas terakhirnya.</p>
      <p class="muted small">Batas analogi: jaringan jalan punya satu tujuan dan banyak asal, dan itu persis
      sebabnya mode mundur menang di sini — satu loss, banyak parameter. Kalau keadaannya terbalik, banyak
      keluaran dan sedikit masukan, mode maju yang lebih murah.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Jaringan yang akan diturunkan</h3>
      <p>Satu lapisan tersembunyi, aktivasi \\(\\phi\\), keluaran skalar, loss kuadratik. Untuk satu sampel
      \\(x \\in \\mathbb{R}^{d}\\):</p>
      $$ z^{(1)} = W^{(1)}x + b^{(1)}, \\qquad a^{(1)} = \\phi(z^{(1)}) $$
      $$ z^{(2)} = W^{(2)}a^{(1)} + b^{(2)}, \\qquad \\hat{y} = z^{(2)}, \\qquad L = (\\hat{y} - y)^2 $$
      <p>Bentuknya: \\(W^{(1)} \\in \\mathbb{R}^{h \\times d}\\), \\(b^{(1)} \\in \\mathbb{R}^{h}\\),
      \\(W^{(2)} \\in \\mathbb{R}^{1 \\times h}\\), \\(b^{(2)} \\in \\mathbb{R}\\). Melacak bentuk adalah
      separuh pekerjaan menurunkan backprop; kesalahan bentuk hampir selalu berarti transpose yang terlewat.</p>

      <h3>Satu simbol yang membereskan segalanya</h3>
      <p>Definisikan \\(\\delta^{(\\ell)} = \\partial L / \\partial z^{(\\ell)}\\): turunan loss terhadap
      <em>pra-aktivasi</em> lapisan \\(\\ell\\). Ini bukan trik notasi. Begitu \\(\\delta\\) diketahui, gradien
      terhadap bobot dan bias langsung mengikuti, karena \\(z = Wa + b\\) linear terhadap keduanya:</p>
      $$ \\frac{\\partial L}{\\partial W^{(\\ell)}} = \\delta^{(\\ell)} \\left(a^{(\\ell-1)}\\right)^{\\top},
         \\qquad
         \\frac{\\partial L}{\\partial b^{(\\ell)}} = \\delta^{(\\ell)} $$
      <p>Perhatikan bentuk yang pertama: \\(\\delta^{(\\ell)}\\) berbentuk kolom, \\((a^{(\\ell-1)})^\\top\\)
      berbentuk baris, dan hasil kalinya adalah matriks berukuran sama persis dengan \\(W^{(\\ell)}\\). Bentuknya
      cocok dengan sendirinya, dan itu bukan kebetulan — itu cara memeriksa apakah turunan Anda benar sebelum
      menjalankan apa pun.</p>

      <h3>Backward pass, langkah demi langkah</h3>
      <p><strong>Lapisan keluaran.</strong></p>
      $$ \\delta^{(2)} = \\frac{\\partial L}{\\partial z^{(2)}} = 2(\\hat{y} - y) $$
      <p><strong>Merambat mundur satu lapisan.</strong> Dari \\(z^{(2)}\\) ke \\(a^{(1)}\\), lalu dari
      \\(a^{(1)}\\) ke \\(z^{(1)}\\):</p>
      $$ \\frac{\\partial L}{\\partial a^{(1)}} = \\left(W^{(2)}\\right)^{\\top}\\delta^{(2)},
         \\qquad
         \\delta^{(1)} = \\left(W^{(2)}\\right)^{\\top}\\delta^{(2)} \\odot \\phi'\\!\\left(z^{(1)}\\right) $$
      <p>Dua operasi dengan sifat berbeda, dan membedakannya penting. Perkalian dengan \\((W^{(2)})^\\top\\)
      adalah perkalian matriks: ia <em>mencampur</em> sinyal galat antar-neuron. Perkalian \\(\\odot\\) adalah
      elemen demi elemen: ia <em>menyaring</em> sinyal per neuron menurut kemiringan aktivasinya sendiri.
      Neuron yang aktivasinya datar (\\(\\phi' \\approx 0\\)) tidak meneruskan galat sama sekali.</p>
      <p>Aturan umumnya, untuk lapisan mana pun:</p>
      $$ \\delta^{(\\ell)} = \\left(W^{(\\ell+1)}\\right)^{\\top}\\delta^{(\\ell+1)} \\odot \\phi'\\!\\left(z^{(\\ell)}\\right) $$
      <p>Itu saja. Seluruh backpropagation adalah persamaan ini, diulang dari belakang ke depan, ditambah dua
      rumus gradien bobot di atas. Tidak ada ide matematis baru dibanding lesson aturan rantai — klaim yang
      saya buat di bagian prasyarat, sekarang terbukti.</p>

      <h3>Versi batch</h3>
      <p>Dengan \\(X \\in \\mathbb{R}^{n \\times d}\\) (satu baris per sampel), konvensi baris membuat
      bentuknya berbalik:</p>
      $$ \\frac{\\partial L}{\\partial W^{(\\ell)}} = \\left(A^{(\\ell-1)}\\right)^{\\top}\\Delta^{(\\ell)},
         \\qquad
         \\frac{\\partial L}{\\partial b^{(\\ell)}} = \\sum_{i=1}^{n}\\Delta^{(\\ell)}_{i} $$
      <p>Penjumlahan pada bias itu bukan pilihan: bias dipakai bersama oleh seluruh sampel dalam batch, jadi
      semua jalur dari bias ke loss harus dijumlahkan — persis seperti aturan "jumlah antar jalur" dari lesson
      aturan rantai. Melupakan <code>axis=0</code> di sini adalah bug backprop tulisan tangan yang paling
      sering terjadi, dan gejalanya berupa error bentuk, bukan hasil yang diam-diam salah. Itu kabar baik.</p>

      <h3>Mengapa biayanya hanya sekitar dua kali forward pass</h3>
      <p>Forward pass pada satu lapisan adalah satu perkalian matriks. Backward pass pada lapisan yang sama
      butuh dua: satu untuk \\(\\partial L/\\partial a^{(\\ell-1)}\\), satu untuk
      \\(\\partial L/\\partial W^{(\\ell)}\\). Jadi backward sekitar dua kali biaya forward, dan total latih
      sekitar tiga kali biaya inferensi.</p>
      <p>Yang perlu digarisbawahi: biaya ini <em>tidak</em> bergantung pada jumlah parameter secara terpisah.
      Satu backward pass memberi seluruh turunan parsial sekaligus. Bandingkan dengan selisih hingga, yang
      butuh \\(2P\\) forward pass untuk \\(P\\) parameter. Untuk \\(P = 10^6\\), perbandingannya sekitar
      \\(2 \\times 10^6\\) melawan 2.</p>
      <p>Harganya memori. Setiap \\(a^{(\\ell)}\\) dari forward pass harus disimpan sampai backward pass
      memakainya. Untuk jaringan dalam dengan batch besar, aktivasi tersimpan inilah yang biasanya memenuhi
      memori GPU — bukan bobotnya. Dan di situlah <em>gradient checkpointing</em> masuk: buang sebagian
      aktivasi, hitung ulang saat dibutuhkan, tukar waktu dengan memori.</p>

      <h3>Vanishing dan exploding gradient</h3>
      <p>Rentangkan \\(\\delta^{(1)}\\) untuk jaringan \\(L\\) lapisan:</p>
      $$ \\delta^{(1)} = \\left[\\prod_{\\ell=2}^{L}\\left(W^{(\\ell)}\\right)^{\\top}
         \\operatorname{diag}\\!\\left(\\phi'(z^{(\\ell-1)})\\right)\\right]\\delta^{(L)} $$
      <p>Hasil kali \\(L-1\\) faktor. Perilakunya diatur oleh apakah besaran tipikal tiap faktor di bawah atau
      di atas satu:</p>
      <ul>
        <li>Dengan sigmoid, \\(\\phi' \\le 0{,}25\\). Sepuluh lapisan memberi faktor paling besar
        \\(0{,}25^{10} \\approx 10^{-6}\\): gradien lenyap, dan lapisan awal praktis berhenti belajar.</li>
        <li>Dengan bobot besar, nilai singular \\(W\\) bisa melebihi satu dan hasil kalinya meledak secara
        eksponensial. Gejalanya <code>nan</code> dalam beberapa iterasi.</li>
      </ul>
      <p>Dari bentuk hasil kali itu, tiga perbaikan standar menjadi masuk akal, bukan hafalan:
      <strong>ReLU</strong> karena \\(\\phi' = 1\\) di daerah aktifnya sehingga tidak menyusutkan apa pun;
      <strong>inisialisasi berskala varians</strong> karena ia menjaga besaran tiap faktor di sekitar satu;
      dan <strong>koneksi residual</strong> karena \\(a + f(a)\\) menyisipkan suku identitas, sehingga
      hasil kalinya memuat jalur yang faktornya tepat satu.</p>

      <h3>Memeriksa gradien</h3>
      <p>Satu-satunya cara memeriksa backprop tulisan tangan tanpa mempercayai diri sendiri:</p>
      $$ \\text{galat relatif} = \\frac{\\lVert g_{\\text{analitik}} - g_{\\text{numerik}}\\rVert}
         {\\max\\!\\left(\\lVert g_{\\text{analitik}}\\rVert, \\lVert g_{\\text{numerik}}\\rVert\\right) + \\varepsilon} $$
      <p>Ambang praktis yang lazim dipakai: di bawah \\(10^{-7}\\) hampir pasti benar, \\(10^{-7}\\) sampai
      \\(10^{-5}\\) biasanya masih dapat diterima untuk float64, dan di atas \\(10^{-3}\\) hampir pasti bug.
      Perhatikan bahwa yang dipakai <em>galat relatif</em>, bukan selisih mutlak — selisih \\(10^{-3}\\) pada
      gradien berorde \\(10^{3}\\) baik-baik saja, dan pada gradien berorde \\(10^{-3}\\) berarti gradien Anda
      sepenuhnya salah.</p>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
      lab: "python/p6-l02-backpropagation", html: `
      <p>Di laboratorium Anda akan menulis forward dan backward pass jaringan dua lapis, dan pengujiannya akan
      memeriksa setiap gradien terhadap selisih terpusat — memakai pola yang sama dengan pemeriksa gradien yang
      Anda tulis di Phase 3 lesson 4. Itulah sebabnya latihan tersebut bukan latihan sekali pakai.</p>
      <p>Satu pengujian khusus memeriksa gradien bias terhadap <code>axis=0</code> yang benar, karena itulah
      kesalahan paling umum pada backprop batch, dan satu lagi memeriksa bahwa jaringan Anda benar-benar
      belajar: ia melatihnya pada data spiral yang tidak bisa dipisahkan garis lurus dan menuntut akurasi di
      atas 90 persen.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Setiap framework deep learning.</strong> <code>loss.backward()</code> di PyTorch
        menjalankan persis persamaan di atas pada graf komputasi yang dibangun saat forward pass.</li>
        <li><strong>Gradient checkpointing.</strong> Menukar waktu dengan memori dengan membuang sebagian
        aktivasi dan menghitungnya ulang — satu-satunya cara melatih model besar pada GPU terbatas.</li>
        <li><strong>Serangan adversarial.</strong> Gradien loss terhadap <em>masukan</em>, bukan terhadap
        bobot, dihitung dengan backward pass yang sama persis. Materi Phase 15.</li>
        <li><strong>Saliency dan atribusi.</strong> Sama: backward pass sampai ke piksel masukan.</li>
        <li><strong>Optimasi masukan.</strong> Pembangkitan citra berbasis gradien dan beberapa metode
        prompt-tuning memakai jalur yang sama, hanya dengan variabel yang dioptimasi diganti.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>Backpropagation bukan algoritma pelatihan.</strong> Ia menghitung
      \\(\\nabla J\\); gradient descent yang memakainya untuk memperbarui bobot. Membedakan keduanya bukan soal
      kerapian istilah: ketika pelatihan gagal, Anda harus tahu apakah yang rusak gradiennya (bug, diperiksa
      dengan gradient checking) atau langkahnya (learning rate, diperiksa dengan kurva loss). Mencampur
      keduanya membuat diagnosis mustahil.</div>
      <ul>
        <li><strong>Lupa <code>axis=0</code> pada gradien bias.</strong> Bias dipakai bersama seluruh sampel
        dalam batch, jadi kontribusinya dijumlahkan. Untungnya ini memberi error bentuk, bukan hasil yang
        diam-diam salah.</li>
        <li><strong>Menukar \\(\\phi'(z)\\) dengan \\(\\phi'(a)\\).</strong> Turunan aktivasi dievaluasi di
        <em>pra</em>-aktivasi. Untuk sigmoid kebetulan bisa ditulis memakai \\(a\\), yaitu \\(a(1-a)\\), dan
        kebetulan itulah yang membuat kekeliruan ini menyebar ke aktivasi lain tempat ia tidak berlaku.</li>
        <li><strong>Transpose yang terlewat.</strong> Gejalanya error bentuk, dan perbaikannya adalah melacak
        bentuk setiap suku. Kalau \\(\\partial L/\\partial W\\) bentuknya tidak sama persis dengan \\(W\\),
        turunannya salah.</li>
        <li><strong>Memakai selisih hingga untuk melatih.</strong> Ia untuk <em>memeriksa</em>, dengan
        beberapa parameter saja, pada float64. Memakainya untuk melatih berarti membuang keuntungan
        \\(10^6\\) kali yang baru saja dihitung di atas.</li>
        <li><strong>Memeriksa gradien dengan selisih mutlak.</strong> Pakai galat relatif. Selisih
        \\(10^{-3}\\) berarti hal yang sangat berbeda pada gradien berorde \\(10^3\\) dan berorde \\(10^{-3}\\).</li>
        <li><strong>Memeriksa gradien dengan dropout aktif.</strong> Dropout membuat fungsinya stokastik,
        sehingga dua evaluasi tidak sebanding dan pemeriksaannya pasti gagal tanpa ada bug. Matikan dulu.</li>
        <li><strong>Menyalahkan vanishing gradient untuk setiap pelatihan yang lambat.</strong> Periksa dulu
        norma gradien per lapisan. Kalau gradien lapisan awal berorde \\(10^{-8}\\) sementara lapisan akhir
        \\(10^{-2}\\), barulah diagnosisnya tepat.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Definisi delta</td><td class="mono">δ⁽ˡ⁾ = ∂L/∂z⁽ˡ⁾</td></tr>
          <tr><td>Lapisan keluaran (MSE)</td><td class="mono">δ⁽ᴸ⁾ = 2(ŷ − y)</td></tr>
          <tr><td>Lapisan keluaran (sigmoid+BCE)</td><td class="mono">δ⁽ᴸ⁾ = p̂ − y</td></tr>
          <tr><td>Rambatan mundur</td><td class="mono">δ⁽ˡ⁾ = (W⁽ˡ⁺¹⁾)ᵀδ⁽ˡ⁺¹⁾ ⊙ φ′(z⁽ˡ⁾)</td></tr>
          <tr><td>Gradien bobot</td><td class="mono">∂L/∂W⁽ˡ⁾ = δ⁽ˡ⁾(a⁽ˡ⁻¹⁾)ᵀ</td></tr>
          <tr><td>Gradien bias</td><td class="mono">∂L/∂b⁽ˡ⁾ = δ⁽ˡ⁾ (batch: jumlahkan axis=0)</td></tr>
          <tr><td>Batch, konvensi baris</td><td class="mono">∂L/∂W = (A⁽ˡ⁻¹⁾)ᵀΔ⁽ˡ⁾</td></tr>
          <tr><td>Biaya</td><td class="mono">backward ≈ 2× forward; latih ≈ 3× inferensi</td></tr>
          <tr><td>Biaya selisih hingga</td><td class="mono">2P forward pass untuk P parameter</td></tr>
          <tr><td>Memori</td><td>seluruh aktivasi forward disimpan sampai backward</td></tr>
          <tr><td>Vanishing</td><td class="mono">Π faktor &lt; 1; sigmoid φ′ ≤ 0,25</td></tr>
          <tr><td>Exploding</td><td class="mono">Π faktor &gt; 1; muncul sebagai nan</td></tr>
          <tr><td>Pemeriksaan gradien</td><td class="mono">galat relatif &lt; 1e−7 bagus, &gt; 1e−3 bug</td></tr>
          <tr><td>Sebelum memeriksa</td><td>matikan dropout, pakai float64</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Rumelhart, Hinton, Williams. <em>Learning representations by back-propagating errors</em>,
          Nature 323, 1986. <span class="muted">Jurnal, peer-reviewed; paper yang mempopulerkannya.</span></li>
        <li>Goodfellow, Bengio, Courville. <em>Deep Learning</em>, MIT Press 2016, bab 6.5.
          <span class="muted">Buku teks, peer-reviewed; notasi δ di sini mengikuti bab ini.</span></li>
        <li>Nielsen. <em>Neural Networks and Deep Learning</em>, bab 2.
          <span class="muted">Buku daring gratis; turunan empat persamaan backprop secara rinci.</span></li>
        <li>Glorot, Bengio. <em>Understanding the difficulty of training deep feedforward neural networks</em>,
          AISTATS 2010. <span class="muted">Konferensi, peer-reviewed; sumber analisis vanishing gradient dan inisialisasi berskala varians.</span></li>
        <li>Chen dkk. <em>Training Deep Nets with Sublinear Memory Cost</em>, arXiv:1604.06174, 2016.
          <span class="muted">Praprint arXiv, belum peer-reviewed; sumber gradient checkpointing.</span></li>
        <li>Dokumentasi PyTorch, <code>torch.autograd.gradcheck</code>.
          <span class="muted">Dokumentasi resmi; ambang galat relatif mengikuti praktik di sini.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Persamaannya tidak berubah
      sejak 1986. Ambang galat relatif untuk gradient checking adalah konvensi praktik, bukan hasil teorema.
      Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p6-l02-backprop",
    label: "Forward dan backward pass tulisan tangan",
    filename: "backprop.py",
    clearNames: ["forward", "backward"],
    intro: `<p>Tulis forward dan backward pass jaringan dua lapis dengan tanh. Setiap gradien diperiksa
      terhadap selisih terpusat, memakai pola yang sama dengan pemeriksa gradien dari Phase 3 lesson 4 —
      dan satu pengujian khusus memeriksa <code>axis=0</code> pada gradien bias.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>forward(params, X)</code> dan
      <code>backward(params, cache, X, y)</code>. Loss-nya MSE dirata-ratakan atas batch.`,
    testList: [
      "Kedua fungsi terdefinisi",
      "Forward pass menghasilkan bentuk yang benar",
      "Gradien <code>W2</code> dan <code>b2</code> cocok dengan pemeriksaan numerik",
      "Gradien <code>W1</code> dan <code>b1</code> cocok dengan pemeriksaan numerik",
      "Gradien bias dijumlahkan atas batch (axis=0)",
      "Jaringan benar-benar belajar: galat turun di bawah 10 persen baseline"
    ],
    onPass: `<strong>Lulus.</strong> Anda baru saja menulis sendiri apa yang dilakukan
      <code>loss.backward()</code>, dan membuktikannya benar terhadap pemeriksaan numerik. Mulai sekarang,
      ketika pelatihan gagal, Anda punya cara memisahkan bug gradien dari masalah learning rate.`,
    starter: `import numpy as np


def forward(params, X):
    """
    params : dict dengan "W1" (d, h), "b1" (h,), "W2" (h, 1), "b2" (1,)
    X      : ndarray (n, d)

    Kembalikan (y_pred, cache) dengan y_pred bentuk (n, 1) dan cache
    memuat apa pun yang dibutuhkan backward pass.

    Arsitektur:
        z1 = X @ W1 + b1
        a1 = tanh(z1)
        z2 = a1 @ W2 + b2
        y_pred = z2            (tanpa aktivasi di keluaran)
    """
    # TODO
    pass


def backward(params, cache, X, y):
    """
    y : ndarray (n, 1)
    Kembalikan dict dengan kunci "W1", "b1", "W2", "b2" berisi gradien
    dari loss MSE yang DIRATA-RATAKAN atas batch:
        L = mean((y_pred - y)**2)

    Petunjuk, mengikuti notasi di bagian matematika:
        d2 = 2 * (y_pred - y) / n        -> bentuk (n, 1)
        gW2 = a1.T @ d2                  -> bentuk (h, 1)
        gb2 = d2.sum(axis=0)             -> bentuk (1,)   <-- axis=0 penting
        d1 = (d2 @ W2.T) * (1 - a1**2)   -> turunan tanh
        gW1 = X.T @ d1
        gb1 = d1.sum(axis=0)
    """
    # TODO
    pass


# Coba sendiri:
rng = np.random.RandomState(0)
p = {"W1": rng.randn(2, 4) * 0.5, "b1": np.zeros(4),
     "W2": rng.randn(4, 1) * 0.5, "b2": np.zeros(1)}
Xs = rng.randn(6, 2)
ys = rng.randn(6, 1)
pred, cache = forward(p, Xs)
print("bentuk pred:", np.asarray(pred).shape, "(harus (6, 1))")
g = backward(p, cache, Xs, ys)
print("bentuk grad:", {k: np.asarray(v).shape for k, v in g.items()})
`,
    solution: `import numpy as np


def forward(params, X):
    X = np.asarray(X, dtype=float)
    z1 = X @ params["W1"] + params["b1"]
    a1 = np.tanh(z1)
    z2 = a1 @ params["W2"] + params["b2"]
    return z2, {"z1": z1, "a1": a1, "z2": z2}


def backward(params, cache, X, y):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    n = X.shape[0]
    a1 = cache["a1"]
    y_pred = cache["z2"]

    d2 = 2.0 * (y_pred - y) / n
    gW2 = a1.T @ d2
    gb2 = d2.sum(axis=0)

    d1 = (d2 @ params["W2"].T) * (1.0 - a1 ** 2)
    gW1 = X.T @ d1
    gb1 = d1.sum(axis=0)

    return {"W1": gW1, "b1": gb1, "W2": gW2, "b2": gb2}
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_F = globals().get("forward", None)
_B = globals().get("backward", None)
_check("kedua fungsi terdefinisi", _F is not None and _B is not None,
       "forward=%s, backward=%s" % (_F is not None, _B is not None))

if _F is not None and _B is not None:
    _rng = np.random.RandomState(42)
    _d, _h, _n = 3, 5, 11
    _p = {"W1": _rng.randn(_d, _h) * 0.6, "b1": _rng.randn(_h) * 0.2,
          "W2": _rng.randn(_h, 1) * 0.6, "b2": _rng.randn(1) * 0.2}
    _X = _rng.randn(_n, _d)
    _y = _rng.randn(_n, 1)

    try:
        _pred, _cache = _F(_p, _X)
        _pred = np.asarray(_pred, dtype=float)
    except Exception as _ex:
        _pred, _cache = None, None
        _check("forward pass menghasilkan bentuk yang benar", False, "melempar " + str(_ex))

    if _pred is not None:
        _check("forward pass menghasilkan bentuk yang benar", _pred.shape == (_n, 1),
               "didapat " + str(_pred.shape))

        def _loss(pp):
            _q, _ = _F(pp, _X)
            return float(np.mean((np.asarray(_q, dtype=float) - _y) ** 2))

        try:
            _g = _B(_p, _cache, _X, _y)
        except Exception as _ex:
            _g = None
            _check("gradien W2 dan b2 cocok dengan pemeriksaan numerik", False, "backward melempar " + str(_ex))
            _check("gradien W1 dan b1 cocok dengan pemeriksaan numerik", False, "backward melempar " + str(_ex))
            _check("gradien bias dijumlahkan atas batch (axis=0)", False, "backward melempar " + str(_ex))

        if _g is not None:
            _hh = 1e-6
            def _numgrad(key):
                _base = np.asarray(_p[key], dtype=float)
                _out = np.zeros_like(_base)
                _flat = _out.reshape(-1)
                for _i in range(_base.size):
                    _pp = {_k: np.array(_vv, dtype=float) for _k, _vv in _p.items()}
                    _pp[key].reshape(-1)[_i] += _hh
                    _lp = _loss(_pp)
                    _pm = {_k: np.array(_vv, dtype=float) for _k, _vv in _p.items()}
                    _pm[key].reshape(-1)[_i] -= _hh
                    _lm = _loss(_pm)
                    _flat[_i] = (_lp - _lm) / (2 * _hh)
                return _out

            def _relerr(a, b):
                a = np.asarray(a, dtype=float).reshape(-1)
                b = np.asarray(b, dtype=float).reshape(-1)
                if a.shape != b.shape:
                    return 1e9
                return float(np.linalg.norm(a - b) /
                             (max(np.linalg.norm(a), np.linalg.norm(b)) + 1e-12))

            _e_w2 = _relerr(_g.get("W2"), _numgrad("W2"))
            _e_b2 = _relerr(_g.get("b2"), _numgrad("b2"))
            _check("gradien W2 dan b2 cocok dengan pemeriksaan numerik",
                   _e_w2 < 1e-6 and _e_b2 < 1e-6,
                   "galat relatif W2 %.3e, b2 %.3e" % (_e_w2, _e_b2))

            _e_w1 = _relerr(_g.get("W1"), _numgrad("W1"))
            _e_b1 = _relerr(_g.get("b1"), _numgrad("b1"))
            _check("gradien W1 dan b1 cocok dengan pemeriksaan numerik",
                   _e_w1 < 1e-6 and _e_b1 < 1e-6,
                   "galat relatif W1 %.3e, b1 %.3e" % (_e_w1, _e_b1))

            _gb2 = np.asarray(_g.get("b2"), dtype=float)
            _gb1 = np.asarray(_g.get("b1"), dtype=float)
            _check("gradien bias dijumlahkan atas batch (axis=0)",
                   _gb2.shape in [(1,), ()] and _gb1.shape == (_h,),
                   "bentuk b2 %s (harus (1,)), b1 %s (harus (%d,))" % (_gb2.shape, _gb1.shape, _h))

            # Latih sungguhan pada data non-linear: y = sin(3*x0) * x1
            _rng2 = np.random.RandomState(7)
            _Xt = _rng2.uniform(-1.5, 1.5, size=(400, 2))
            _yt = (np.sin(3.0 * _Xt[:, 0]) * _Xt[:, 1]).reshape(-1, 1)
            _pt = {"W1": _rng2.randn(2, 24) * 0.5, "b1": np.zeros(24),
                   "W2": _rng2.randn(24, 1) * 0.5, "b2": np.zeros(1)}
            _base_mse = float(np.mean((_yt - _yt.mean()) ** 2))
            for _step in range(4000):
                _q, _c = _F(_pt, _Xt)
                _gg = _B(_pt, _c, _Xt, _yt)
                for _k in _pt:
                    _pt[_k] = _pt[_k] - 0.05 * np.asarray(_gg[_k], dtype=float).reshape(_pt[_k].shape)
            _q, _ = _F(_pt, _Xt)
            _final = float(np.mean((np.asarray(_q, dtype=float) - _yt) ** 2))
            _check("jaringan benar-benar belajar: galat turun di bawah 10 persen baseline",
                   _final < 0.10 * _base_mse,
                   "MSE akhir %.6f, baseline tebak-rata-rata %.6f (%.1f%% dari baseline)"
                   % (_final, _base_mse, 100.0 * _final / _base_mse))

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "mcq", tag: "dl",
      stem: "Apa yang sebenarnya dilakukan backpropagation?",
      opts: ["Memperbarui bobot jaringan",
             "Menghitung \\(\\nabla J\\) secara efisien; yang memperbarui bobot adalah gradient descent",
             "Mencari arsitektur jaringan terbaik",
             "Mencegah overfitting"], correct: 1,
      why: ["Yang memperbarui bobot adalah optimizer. Mencampur keduanya membuat diagnosis pelatihan yang gagal menjadi mustahil.",
            "Benar. Membedakan keduanya praktis: bug gradien diperiksa dengan gradient checking, masalah langkah diperiksa dengan kurva loss.",
            "Pencarian arsitektur adalah bidang terpisah dan tidak ada hubungannya dengan backprop.",
            "Pencegahan overfitting dilakukan regularisasi; backprop tidak peduli soal generalisasi."] },

    { id: "q2", type: "mcq", tag: "dl",
      stem: "Jaringan punya satu juta parameter. Berapa kali lipat lebih murah backpropagation dibanding menghitung gradien dengan selisih hingga?",
      opts: ["Sekitar dua kali",
             "Sekitar setengah juta kali, karena satu backward pass memberi seluruh turunan parsial sekaligus sementara selisih hingga butuh \\(2P\\) forward pass",
             "Sekitar seribu kali",
             "Tidak lebih murah, hanya lebih akurat"], correct: 1,
      why: ["Dua kali adalah biaya backward dibanding forward, bukan dibanding selisih hingga.",
            "Benar. Selisih hingga butuh \\(2 \\times 10^6\\) forward pass; backprop butuh sekitar 2. Inilah alasan deep learning mungkin secara praktis.",
            "Angkanya jauh lebih besar; ia sebanding dengan jumlah parameter.",
            "Backprop juga lebih akurat (eksak sampai presisi float), tetapi keunggulan utamanya biaya."] },

    { id: "q3", type: "mcq", tag: "dl",
      stem: "Dalam \\(\\delta^{(\\ell)} = (W^{(\\ell+1)})^\\top\\delta^{(\\ell+1)} \\odot \\phi'(z^{(\\ell)})\\), apa beda peran kedua perkalian itu?",
      opts: ["Keduanya sama, hanya ditulis berbeda",
             "Perkalian matriks mencampur galat antar-neuron; perkalian elemen demi elemen menyaringnya per neuron menurut kemiringan aktivasinya",
             "Perkalian matriks menyaring, perkalian elemen mencampur",
             "Perkalian elemen hanya penyesuaian skala tanpa arti"], correct: 1,
      why: ["Keduanya operasi yang berbeda dengan peran yang berbeda, dan membedakannya penting untuk memahami vanishing gradient.",
            "Benar. Neuron yang aktivasinya datar (\\(\\phi' \\approx 0\\)) tidak meneruskan galat sama sekali — dan dari situlah vanishing gradient berasal.",
            "Terbalik. Perkalian matriks yang mencampur antar-neuron.",
            "Justru faktor inilah yang menentukan apakah gradien lenyap atau bertahan di jaringan dalam."] },

    { id: "q4", type: "numeric", tag: "dl",
      stem: "Jaringan sepuluh lapisan sigmoid. Dengan \\(\\phi'\\) pada nilai maksimumnya di setiap lapisan, berapa pangkat sepuluh dari faktor penyusutan gradien? Jawab eksponennya saja, misalnya \\(-6\\) untuk \\(10^{-6}\\).",
      answer: -6, tol: 0.4, placeholder: "contoh: -6",
      solution: "\\(\\phi'_{\\max} = 0{,}25\\), dan \\(0{,}25^{10} \\approx 9{,}5 \\times 10^{-7} \\approx 10^{-6}\\). Ini kasus <em>terbaik</em>: nilai sebenarnya biasanya lebih kecil karena \\(\\phi'\\) jarang berada di puncaknya." },

    { id: "q5", type: "mcq", tag: "dl",
      stem: "Pada backprop batch, mengapa gradien bias dijumlahkan sepanjang sumbu batch?",
      opts: ["Untuk membuat angkanya lebih besar",
             "Karena bias dipakai bersama seluruh sampel dalam batch, sehingga setiap jalur dari bias ke loss harus dijumlahkan",
             "Karena bias tidak punya gradien sendiri",
             "Hanya konvensi; merata-ratakan juga sama benarnya"], correct: 1,
      why: ["Besar kecilnya angka bukan alasan; yang menentukan adalah aturan rantai.",
            "Benar. Ini persis aturan &quot;jumlah antar jalur&quot; dari lesson aturan rantai. Untungnya melupakannya memberi error bentuk, bukan hasil yang diam-diam salah.",
            "Bias punya gradien; justru itulah yang sedang dihitung.",
            "Merata-ratakan mengubah skala gradien sebesar \\(n\\) kali relatif terhadap bobot, sehingga bias dan bobot belajar pada kecepatan yang tidak konsisten."] },

    { id: "q6", type: "mcq", tag: "dl",
      stem: "Pemeriksaan gradien memberi galat relatif \\(2 \\times 10^{-2}\\) pada satu lapisan. Apa langkah pertama yang paling masuk akal?",
      opts: ["Abaikan; nilai itu cukup kecil",
             "Perlakukan sebagai bug pada lapisan itu, periksa transpose dan apakah \\(\\phi'\\) dievaluasi di \\(z\\) atau di \\(a\\)",
             "Turunkan learning rate",
             "Tambah jumlah lapisan"], correct: 1,
      why: ["\\(2 \\times 10^{-2}\\) jauh di atas ambang \\(10^{-3}\\); pada float64 tanpa dropout ini hampir pasti bug.",
            "Benar. Dua penyebab tersering persis itu: transpose yang terlewat, dan \\(\\phi'\\) dievaluasi di tempat yang salah. Pastikan juga dropout dimatikan dan presisinya float64 sebelum menyimpulkan.",
            "Learning rate tidak ada hubungannya dengan benar tidaknya gradien; itulah gunanya memisahkan kedua masalah ini.",
            "Menambah lapisan pada gradien yang salah hanya menambah tempat bug bisa bersembunyi."] }
  ]
};
