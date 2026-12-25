/* ============================================================
   p3-l07-gradient-descent — Gradient Descent

   Kelas konten: fundamental yang tidak lekang waktu.
   Tidak ada klaim di lesson ini yang bergantung pada
   perkembangan setelah Mei 2026.
   ============================================================ */

import { lossCurvesSvg } from "../figures.js";

export default {
  id: "p3-l07-gradient-descent",
  title: "Gradient Descent",
  subtitle: "Dari intuisi turun bukit sampai syarat konvergensi yang bisa dihitung",
  estimatedMinutes: 75,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menjelaskan mengapa arah <em>negatif gradien</em> adalah arah penurunan tercuram.</li>
        <li>Menurunkan sendiri gradien fungsi biaya MSE untuk regresi linear.</li>
        <li>Menghitung batas learning rate yang masih menjamin konvergensi pada loss kuadratik.</li>
        <li>Mengenali tiga kegagalan khas dari bentuk kurva loss-nya saja.</li>
        <li>Mengimplementasikan gradient descent dari nol dengan NumPy dan lulus unit test.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Turunan parsial, aturan rantai, perkalian matriks-vektor, dan notasi vektor. Bila tes diagnostik
      menandai Kalkulus atau Aljabar Linear sebagai <strong>kosong</strong>, kerjakan itu dulu: materi di bawah
      akan terasa seperti simbol tanpa makna.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Anda berdiri di lereng bukit dalam kabut tebal. Anda tidak bisa melihat lembah, tidak tahu di mana
      titik terendah, dan tidak punya peta. Satu-satunya informasi yang Anda punya adalah kemiringan tanah
      tepat di bawah telapak kaki.</p>
      <p>Strategi paling masuk akal: rasakan ke arah mana tanah paling curam menurun, melangkah ke sana
      sejauh beberapa langkah, lalu ulangi. Itulah seluruh isi gradient descent. Gradien adalah kemiringan
      di bawah kaki Anda, dan learning rate adalah panjang langkah.</p>
      <p>Analogi ini juga langsung menjelaskan kegagalannya. Langkah terlalu pendek: Anda akan sampai, tapi
      matahari keburu terbenam. Langkah terlalu panjang: Anda melompati lembah dan mendarat lebih tinggi di
      seberang, lalu melompat balik lebih jauh lagi. Dan karena Anda hanya merasakan sekitar kaki, Anda bisa
      berhenti di cekungan kecil sambil mengira itu dasar lembah.</p>
      <p class="muted small">Batas analogi: bukit nyata punya dua dimensi. Ruang parameter model punya jutaan.
      Satu konsekuensinya mengejutkan dan dibahas di bagian jebakan.</p>` },

    { type: "math", title: "Matematika", html: `
      <p>Diberikan fungsi biaya \\(J(w)\\) yang dapat diturunkan, aturan pembaruan gradient descent adalah:</p>
      $$ w_{t+1} = w_t - \\eta \\nabla J(w_t) $$
      <p>dengan \\(\\eta > 0\\) sebagai learning rate. Tanda minus itulah yang membedakan <em>descent</em> dari
      <em>ascent</em>: gradien menunjuk ke kenaikan tercuram, jadi kita bergerak berlawanan arah.</p>

      <h3>Mengapa arah ini yang tercuram</h3>
      <p>Untuk langkah kecil \\(\\delta\\) ke arah unit \\(u\\), aproksimasi Taylor orde satu memberi</p>
      $$ J(w + \\delta u) \\approx J(w) + \\delta\\, u^{\\top} \\nabla J(w) $$
      <p>Penurunan terbesar berarti meminimalkan \\(u^{\\top}\\nabla J\\). Menurut ketaksamaan Cauchy-Schwarz,
      nilai itu paling kecil ketika \\(u\\) berlawanan arah dengan \\(\\nabla J\\). Jadi arah terbaik bukan
      pilihan selera, melainkan konsekuensi langsung dari kalkulus.</p>

      <h3>Turunan untuk regresi linear</h3>
      <p>Dengan \\(X \\in \\mathbb{R}^{n \\times d}\\), target \\(y \\in \\mathbb{R}^{n}\\), dan loss MSE:</p>
      $$ J(w) = \\frac{1}{n}\\sum_{i=1}^{n}\\left(x_i^{\\top}w - y_i\\right)^2 = \\frac{1}{n}\\lVert Xw - y \\rVert^2 $$
      <p>Turunkan terhadap \\(w\\) dengan aturan rantai. Turunan luar menghasilkan \\(2(Xw-y)\\), turunan dalam
      menghasilkan \\(X\\), dan karena \\(w\\) adalah vektor, transpose muncul agar dimensinya benar:</p>
      $$ \\nabla J(w) = \\frac{2}{n} X^{\\top}\\left(Xw - y\\right) $$
      <p>Perhatikan bentuknya: \\(Xw - y\\) adalah vektor residu, dan \\(X^{\\top}\\) memproyeksikan residu itu
      kembali ke ruang parameter. Gradien, secara harfiah, adalah korelasi antara setiap fitur dan kesalahan
      yang masih tersisa.</p>

      <h3>Kapan ia dijamin konvergen</h3>
      <p>Ambil kasus kuadratik murni \\(J(w) = \\tfrac{1}{2} w^{\\top} A w\\) dengan \\(A\\) simetris definit
      positif. Substitusikan gradien \\(\\nabla J = Aw\\) ke aturan pembaruan:</p>
      $$ w_{t+1} = w_t - \\eta A w_t = (I - \\eta A)\\, w_t $$
      <p>Iterasi ini mengecil menuju nol jika dan hanya jika setiap eigenvalue \\(\\lambda\\) dari \\(A\\)
      memenuhi \\(\\lvert 1 - \\eta\\lambda \\rvert < 1\\). Karena \\(\\lambda > 0\\), syarat itu menyederhana menjadi</p>
      $$ 0 < \\eta < \\frac{2}{\\lambda_{\\max}} $$
      <p>Inilah salah satu dari sedikit tempat di machine learning yang memberi Anda angka pasti, bukan
      tebakan. Lewati ambang itu dan model pasti divergen, berapa pun lamanya Anda melatih.</p>

      <h3>Kecepatan, dan mengapa penyekalaan fitur penting</h3>
      <p>Laju konvergensi ditentukan oleh condition number \\(\\kappa = \\lambda_{\\max}/\\lambda_{\\min}\\).
      Dengan learning rate optimal, galat menyusut dengan faktor \\((\\kappa-1)/(\\kappa+1)\\) per iterasi.
      Bila \\(\\kappa = 1\\) permukaannya bulat sempurna dan satu langkah sudah cukup; bila \\(\\kappa = 1000\\)
      permukaannya lembah sempit memanjang dan konvergensi merangkak sambil berzigzag.</p>
      <p>Fitur yang satu bersatuan rupiah dan yang lain bersatuan tahun menghasilkan \\(\\kappa\\) raksasa.
      Itulah alasan teknis mengapa standardisasi fitur bukan ritual, melainkan perbaikan langsung terhadap
      geometri permukaan loss.</p>

      <h3>Tiga varian menurut ukuran batch</h3>
      <table class="tbl">
        <thead><tr><th>Varian</th><th>Sampel per langkah</th><th>Sifat</th></tr></thead>
        <tbody>
          <tr><td>Batch</td><td>Seluruh data</td><td>Arah paling akurat, paling mahal, terjebak di minimum lokal dangkal</td></tr>
          <tr><td>Stochastic</td><td>Satu sampel</td><td>Sangat berderau, murah, derau itu sendiri membantu lolos dari cekungan dangkal</td></tr>
          <tr><td>Mini-batch</td><td>32 sampai 512</td><td>Pilihan praktis; cocok dengan paralelisme GPU</td></tr>
        </tbody>
      </table>` },

    { type: "visual", title: "Visualisasi", lab: "gd", html: `
      <p>Membaca rumus di atas tidak akan membuat Anda merasakan apa arti \\(\\eta > 2/\\lambda_{\\max}\\).
      Melihat lintasan meledak akan. Simulator menghitung gradien sungguhan pada setiap langkah; tidak ada
      animasi yang direkam sebelumnya.</p>
      <p>Tiga hal yang harus Anda lakukan di sana sebelum lanjut: temukan learning rate terbesar yang masih
      konvergen pada fungsi bowl, lalu bandingkan dengan \\(2/\\lambda_{\\max}\\) yang tertera; perhatikan pola
      zigzag saat permukaan dibuat lonjong; dan lihat bagaimana momentum mengubah lintasan yang sama.</p>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol", lab: "python/p3-l07-gradient-descent", html: `
      <p>Rumus yang bisa Anda tulis ulang belum tentu Anda pahami. Rumus yang bisa Anda kodekan sampai lulus
      unit test, hampir pasti. Di laboratorium Python Anda akan melengkapi fungsi ini:</p>
      <pre class="code">def gradient_descent(X, y, lr=0.1, n_iter=200):
  """X: (n, d) sudah memuat kolom bias. y: (n,). Kembalikan w: (d,)."""
  w = np.zeros(X.shape[1])
  # TODO: hitung gradien dan perbarui w sebanyak n_iter kali
  return w</pre>
      <p>Pengujian dijalankan oleh CPython sungguhan di browser lewat Pyodide. Kalau kode Anda salah, yang
      muncul adalah traceback Python asli, bukan pesan buatan.</p>` },

    { type: "implementation", mode: "library", title: "Implementasi dengan library", html: `
      <p>Di pekerjaan nyata Anda jarang menulis loop ini sendiri. Tiga tingkat abstraksi yang perlu Anda kenali:</p>
      <pre class="code"># 1. Solusi tertutup (hanya untuk kuadrat terkecil, O(d^3), tanpa iterasi)
w = np.linalg.lstsq(X, y, rcond=None)[0]

# 2. Gradient descent stokastik lewat scikit-learn
from sklearn.linear_model import SGDRegressor
model = SGDRegressor(learning_rate="constant", eta0=0.01, max_iter=1000)
model.fit(X_scaled, y)          # penyekalaan wajib: lihat bagian condition number

# 3. Optimizer modern di framework deep learning
# torch.optim.SGD(params, lr=0.01, momentum=0.9)
# torch.optim.Adam(params, lr=1e-3)</pre>
      <p>Perhatikan bahwa opsi pertama tidak memakai gradient descent sama sekali. Untuk regresi linear kecil,
      gradient descent sebenarnya pilihan yang lebih buruk. Ia menjadi tak tergantikan hanya ketika data tidak
      muat di memori, atau ketika modelnya tidak punya solusi tertutup, yang berlaku untuk hampir semua jaringan saraf.</p>
      <p class="muted small">Baris PyTorch sengaja dikomentari: PyTorch tidak tersedia di runtime browser.
      Menampilkannya sebagai sesuatu yang bisa dijalankan di sini akan menjadi tombol palsu.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Setiap jaringan saraf yang pernah dilatih.</strong> Backpropagation adalah cara efisien
        menghitung \\(\\nabla J\\); gradient descent adalah yang memakainya.</li>
        <li><strong>Sistem rekomendasi.</strong> Matrix factorization dilatih dengan SGD karena matriks
        interaksi terlalu besar untuk solusi tertutup.</li>
        <li><strong>Fine-tuning LLM.</strong> LoRA tetap memakai gradient descent, hanya pada sejumlah kecil
        parameter tambahan.</li>
        <li><strong>Di luar machine learning.</strong> Kalibrasi parameter pada model fisika, optimasi
        portofolio, dan rekonstruksi citra memakai keluarga metode yang sama.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>Minimum lokal bukan masalah utama di dimensi tinggi.</strong>
      Intuisi dua dimensi menyesatkan di sini. Dalam ruang berparameter jutaan, titik kritis yang buruk jauh
      lebih sering berupa <em>saddle point</em> daripada minimum lokal, karena sebuah titik baru menjadi
      minimum lokal bila kelengkungannya positif di <em>semua</em> arah sekaligus. Argumen ini dan buktinya
      secara empiris dipaparkan Dauphin dkk. pada NeurIPS 2014.</div>
      <ul>
        <li><strong>Lupa menyekalakan fitur.</strong> Gejalanya: loss turun sangat lambat meski learning rate
        sudah dinaikkan sampai nyaris divergen. Penyebabnya condition number, bukan learning rate.</li>
        <li><strong>Learning rate konstan sampai akhir.</strong> Langkah yang pas di awal terlalu besar di dekat
        minimum. Penjadwalan yang meluruh adalah praktik standar, bukan penyempurnaan opsional.</li>
        <li><strong>Menilai konvergensi dari loss latih saja.</strong> Loss latih yang terus turun sambil loss
        validasi naik berarti optimisasi berhasil dan generalisasi gagal. Keduanya hal berbeda.</li>
        <li><strong>Mengira gradien nol berarti sudah optimal.</strong> Gradien nol hanya berarti titik kritis:
        bisa minimum, maksimum, atau saddle.</li>
        <li><strong>Membandingkan learning rate antar-loss yang berbeda.</strong> Mengganti MSE menjadi jumlah
        kuadrat tanpa pembagi n mengubah skala gradien sebesar n kali, dan learning rate lama langsung meledak.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Aturan pembaruan</td><td class="mono">w ← w − η ∇J(w)</td></tr>
          <tr><td>Gradien MSE</td><td class="mono">∇J = (2/n) Xᵀ(Xw − y)</td></tr>
          <tr><td>Syarat konvergen (kuadratik)</td><td class="mono">0 &lt; η &lt; 2 / λmax</td></tr>
          <tr><td>Laju konvergensi</td><td class="mono">(κ − 1)/(κ + 1), κ = λmax/λmin</td></tr>
          <tr><td>Momentum</td><td class="mono">v ← βv + ∇J; w ← w − ηv</td></tr>
          <tr><td>Gejala η terlalu besar</td><td>loss naik atau berosilasi membesar</td></tr>
          <tr><td>Gejala η terlalu kecil</td><td>loss turun hampir lurus dan sangat lambat</td></tr>
          <tr><td>Gejala κ besar</td><td>lintasan berzigzag menyeberangi lembah sempit</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Goodfellow, Bengio, Courville. <em>Deep Learning</em>, MIT Press 2016, bab 4 dan 8.
          <span class="muted">Buku teks, peer-reviewed.</span></li>
        <li>Boyd, Vandenberghe. <em>Convex Optimization</em>, Cambridge University Press 2004, bab 9.
          <span class="muted">Buku teks, peer-reviewed.</span></li>
        <li>Dauphin dkk. <em>Identifying and attacking the saddle point problem in high-dimensional
          non-convex optimization</em>, NeurIPS 2014. <span class="muted">Konferensi, peer-reviewed.</span></li>
        <li>Ruder. <em>An overview of gradient descent optimization algorithms</em>, arXiv:1609.04747.
          <span class="muted">Praprint arXiv, belum peer-reviewed.</span></li>
        <li>Dokumentasi scikit-learn, kelas <code>SGDRegressor</code>. <span class="muted">Dokumentasi resmi.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Ditinjau terakhir 25 Desember 2026.
      Tidak ada klaim di halaman ini yang bergantung pada perkembangan setelah Mei 2026.</p>` }
  ],

  exercise: {
    id: "ex-p3-l07-gd",
    label: "Gradient descent dari nol",
    filename: "gradient_descent.py",
    clearNames: ["gradient_descent"],
    intro: `<p>Rumus yang bisa Anda tulis ulang belum tentu Anda pahami. Rumus yang bisa Anda kodekan
      sampai lulus unit test, hampir pasti. Yang perlu Anda tulis hanya dua baris di dalam loop; petunjuk
      gradiennya sudah ada di docstring.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>gradient_descent</code> sehingga lulus seluruh pengujian.`,
    testList: [
      "Fungsi <code>gradient_descent</code> terdefinisi",
      "Bentuk keluaran (d,)",
      "Konvergen pada data 2 parameter, toleransi 0,05",
      "Tidak mengubah X dan y di tempat",
      "Tetap bekerja pada data 3 parameter",
      "<code>n_iter=0</code> mengembalikan bobot awal"
    ],
    onPass: `<strong>Lulus.</strong> Anda baru saja mengimplementasikan inti dari setiap algoritma
      pelatihan jaringan saraf dalam dua baris.`,
    starter: `import numpy as np

def gradient_descent(X, y, lr=0.1, n_iter=200):
    """
    X : ndarray (n, d) -- sudah memuat kolom bias bernilai 1
    y : ndarray (n,)
    Kembalikan w : ndarray (d,)

    Petunjuk: gradien MSE adalah (2/n) * X.T @ (X @ w - y)
    """
    n = X.shape[0]
    w = np.zeros(X.shape[1])

    for _ in range(n_iter):
        # TODO 1: hitung gradien
        # TODO 2: perbarui w
        pass

    return w


# Coba sendiri sebelum menekan "Jalankan pengujian":
X = np.c_[np.ones(5), np.array([0., 1., 2., 3., 4.])]
y = np.array([1., 3., 5., 7., 9.])          # y = 1 + 2x
print("w =", gradient_descent(X, y, lr=0.05, n_iter=1000))
`,
    solution: `import numpy as np

def gradient_descent(X, y, lr=0.1, n_iter=200):
    n = X.shape[0]
    w = np.zeros(X.shape[1])
    for _ in range(n_iter):
        grad = (2.0 / n) * X.T @ (X @ w - y)
        w = w - lr * grad
    return w
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_f = globals().get("gradient_descent", None)
if _f is None:
    _check("fungsi gradient_descent terdefinisi", False, "tidak ditemukan di namespace")
else:
    _check("fungsi gradient_descent terdefinisi", True)

    _X = np.c_[np.ones(50), np.linspace(-2.0, 2.0, 50)]
    _wt = np.array([1.5, -0.8])
    _y = _X @ _wt
    _Xc, _yc = _X.copy(), _y.copy()

    _w = np.asarray(_f(_X, _y, lr=0.1, n_iter=800), dtype=float).ravel()
    _check("bentuk keluaran (d,)", _w.shape == (2,), "didapat " + str(_w.shape))

    if _w.shape == (2,):
        _e = float(np.max(np.abs(_w - _wt)))
        _check("konvergen pada 2 parameter (toleransi 0,05)", _e < 0.05, "galat maks %.5f" % _e)
    else:
        _check("konvergen pada 2 parameter (toleransi 0,05)", False, "bentuk keluaran salah")

    _ok_inplace = np.allclose(_X, _Xc) and np.allclose(_y, _yc)
    _check("X dan y tidak diubah di tempat", _ok_inplace,
           "" if _ok_inplace else "fungsi menulis ke array masukan")

    _X3 = np.c_[np.ones(60), np.linspace(-1, 1, 60), np.linspace(2, -2, 60) ** 2]
    _wt3 = np.array([0.4, 1.3, -0.7])
    _y3 = _X3 @ _wt3
    _w3 = np.asarray(_f(_X3, _y3, lr=0.05, n_iter=4000), dtype=float).ravel()
    _ok3 = _w3.shape == (3,) and float(np.max(np.abs(_w3 - _wt3))) < 0.15
    _check("tetap bekerja pada 3 parameter", _ok3,
           "galat maks %.5f" % float(np.max(np.abs(_w3 - _wt3))) if _w3.shape == (3,) else "bentuk salah")

    _w0 = np.asarray(_f(_X, _y, lr=0.1, n_iter=0), dtype=float).ravel()
    _ok_zero = np.allclose(_w0, 0.0)
    _check("n_iter=0 mengembalikan bobot awal", _ok_zero,
           "" if _ok_zero else "nol iterasi seharusnya tidak mengubah w")

json.dumps(_report)
`
  },

  quiz: [
  { id: "q1", type: "mcq", tag: "ml",
    stem: "Learning rate dinaikkan dan kurva loss mulai naik-turun makin lebar setiap iterasi. Apa yang terjadi?",
    opts: ["Model mulai overfitting", "Langkah melompati minimum dan iterasinya divergen",
           "Gradien menjadi nol", "Data perlu lebih banyak"], correct: 1,
    why: ["Overfitting terlihat dari selisih loss latih dan validasi, bukan dari osilasi loss latih.",
          "Benar. Untuk loss kuadratik ini terjadi tepat ketika \\(\\eta\\) melewati \\(2/\\lambda_{\\max}\\).",
          "Gradien yang membesar, bukan mengecil, yang memicu pola ini.",
          "Jumlah data tidak mengubah syarat stabilitas langkah."] },

  { id: "q2", type: "numeric", tag: "calculus",
    stem: "Satu sampel: \\(x = 2\\), \\(y = 4\\), loss \\(J(w) = (2w - 4)^2\\), nilai awal \\(w_0 = 0\\), learning rate \\(\\eta = 0{,}1\\). Berapa \\(w_1\\) setelah satu langkah gradient descent?",
    answer: 1.6, tol: 0.001, placeholder: "contoh: 1.6",
    solution: "\\(dJ/dw = 2(2w-4)\\cdot 2 = 8w - 16\\). Pada \\(w_0 = 0\\) gradiennya \\(-16\\), jadi \\(w_1 = 0 - 0{,}1 \\times (-16) = 1{,}6\\). Perhatikan faktor 2 dari aturan rantai; melupakannya memberi 0,8." },

  { id: "q3", type: "mcq", tag: "python",
    stem: "Baris mana yang benar untuk melengkapi loop ini?<pre class=\"code\">for _ in range(n_iter):\n    grad = (2 / n) * X.T @ (X @ w - y)\n    ______________</pre>",
    opts: ["<code>w += lr * grad</code>", "<code>w -= lr * grad</code>", "<code>w = lr * grad</code>", "<code>w -= grad / lr</code>"], correct: 1,
    why: ["Tanda plus membuatnya gradient <em>ascent</em>: loss akan naik.",
          "Benar. Bergerak berlawanan arah gradien sebesar learning rate.",
          "Ini membuang nilai w sebelumnya, jadi tidak ada akumulasi langkah.",
          "Membagi dengan learning rate membalik maknanya: nilai kecil justru menghasilkan langkah raksasa."] },

  { id: "q4", type: "graph", tag: "ml", figure: lossCurvesSvg(),
    stem: "Tiga kurva di bawah dihasilkan dari gradient descent sungguhan pada \\(J(w) = w^2\\) dengan \\(w_0 = 1\\) dan tiga learning rate berbeda. Kurva mana yang learning rate-nya terlalu kecil?",
    opts: ["Kurva A", "Kurva B", "Kurva C", "Tidak ada"], correct: 0,
    why: ["Benar. Penurunan nyaris lurus dan sangat lambat adalah tanda khas langkah yang terlalu pendek.",
          "Kurva B turun cepat lalu mendatar di dekat nol. Itu justru perilaku yang diinginkan.",
          "Kurva C membesar dan berosilasi, yang berarti learning rate terlalu besar.",
          "Salah satu kurva jelas memperlihatkan pola langkah terlalu pendek."] },

  { id: "q5", type: "mcq", tag: "calculus",
    stem: "Gradient descent yang dijalankan cukup lama selalu menemukan minimum global.",
    opts: ["Benar untuk semua fungsi", "Benar hanya jika fungsinya konveks dan learning rate memenuhi syarat stabilitas",
           "Benar jika learning rate sangat kecil", "Salah, ia tidak pernah menemukan minimum"], correct: 1,
    why: ["Untuk fungsi non-konveks tidak ada jaminan semacam itu.",
          "Benar. Konveksitas membuat setiap minimum lokal sekaligus global, dan syarat stabilitas menjamin iterasinya tidak divergen.",
          "Learning rate kecil hanya memperlambat, tidak mengubah bentuk permukaan loss.",
          "Terlalu jauh. Pada loss konveks ia terbukti konvergen ke minimum global."] },

  { id: "q6", type: "mcq", tag: "linalg",
    stem: "Loss kuadratik punya Hessian dengan eigenvalue terbesar \\(\\lambda_{\\max} = 4\\). Berapa batas atas learning rate agar iterasi tetap konvergen?",
    opts: ["\\(\\eta < 0{,}25\\)", "\\(\\eta < 0{,}5\\)", "\\(\\eta < 2\\)", "\\(\\eta < 4\\)"], correct: 1,
    why: ["Itu \\(1/\\lambda_{\\max}\\), yang aman tetapi bukan batasnya.",
          "Benar. Syaratnya \\(\\eta < 2/\\lambda_{\\max} = 2/4 = 0{,}5\\).",
          "Pembagian dengan \\(\\lambda_{\\max}\\) terlewat.",
          "Itu justru nilai \\(\\lambda_{\\max}\\) itu sendiri."] }  ]
};
