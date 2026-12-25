/* ============================================================
   p3-l05-gradien-dan-turunan-berarah
   Kelas konten: fundamental yang tidak lekang waktu.
   ============================================================ */

export default {
  id: "p3-l05-gradien-dan-turunan-berarah",
  title: "Gradien, turunan berarah, dan Jacobian",
  subtitle: "Dari banyak laju per sumbu menjadi satu arah tercuram",
  estimatedMinutes: 75,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menyusun gradien dari turunan parsial dan menjelaskan mengapa ia vektor, bukan daftar angka.</li>
        <li>Menghitung turunan berarah ke arah sembarang dengan satu dot product.</li>
        <li>Membuktikan sendiri bahwa arah negatif gradien adalah arah penurunan tercuram.</li>
        <li>Menjelaskan mengapa gradien selalu tegak lurus terhadap kurva level.</li>
        <li>Membedakan gradien, Jacobian, dan Hessian dari bentuk masukan dan keluarannya.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Turunan parsial dan aturan rantai (Phase 3 lesson 4), serta dot product sebagai proyeksi
      (Phase 3 lesson 1). Dua hal itu digabung di sini, dan hasilnya adalah satu-satunya alat yang dibutuhkan
      gradient descent.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Lesson sebelumnya memberi Anda laju perubahan sepanjang setiap sumbu, satu per satu. Pertanyaan yang
      belum terjawab: ke arah mana saya harus melangkah kalau ingin naik secepat mungkin, dan arah itu belum
      tentu sejajar sumbu mana pun.</p>
      <p>Kumpulkan semua turunan parsial menjadi satu vektor. Klaimnya, yang akan dibuktikan di bawah: vektor
      itu <em>sendiri</em> menunjuk ke arah kenaikan tercuram, dan panjangnya adalah laju kenaikan ke arah itu.
      Dua informasi dalam satu objek, gratis, tanpa mencoba arah satu per satu.</p>
      <p>Ada cara kedua melihatnya yang sering lebih berguna. Bayangkan peta topografi dengan garis kontur.
      Gradien di satu titik selalu memotong garis kontur tegak lurus dan mengarah ke kontur yang lebih tinggi.
      Alasannya masuk akal begitu diucapkan: bergerak <em>sepanjang</em> kontur berarti ketinggian tidak berubah
      sama sekali, jadi laju perubahan ke arah itu nol — dan satu-satunya arah yang menghasilkan nol dari sebuah
      dot product adalah arah yang tegak lurus.</p>
      <p class="muted small">Batas analogi: peta topografi punya dua dimensi dan kita bisa melihat seluruhnya
      sekaligus. Ruang parameter model punya jutaan dimensi dan kita hanya bisa merasakan satu titik pada satu
      waktu. Yang tidak berubah: aritmetika dot product-nya.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Gradien</h3>
      <p>Untuk \\(f : \\mathbb{R}^n \\to \\mathbb{R}\\), gradiennya adalah vektor turunan parsial:</p>
      $$ \\nabla f(x) = \\begin{bmatrix} \\partial f/\\partial x_1 \\\\ \\vdots \\\\ \\partial f/\\partial x_n \\end{bmatrix} $$
      <p>Yang membuatnya lebih dari sekadar daftar angka: ia bertransformasi seperti vektor dan bisa
      di-dot-product-kan dengan arah, dan di situlah seluruh kegunaannya.</p>

      <h3>Turunan berarah</h3>
      <p>Laju perubahan \\(f\\) ke arah vektor satuan \\(u\\) adalah</p>
      $$ D_u f(x) = \\lim_{h \\to 0}\\frac{f(x + hu) - f(x)}{h} = u^{\\top}\\nabla f(x) $$
      <p>Kesamaan kedua itu bukan definisi melainkan akibat aturan rantai, dan ia luar biasa hemat: setelah
      gradien dihitung <em>sekali</em>, laju ke arah mana pun hanya butuh satu dot product. Tidak perlu
      mengevaluasi ulang \\(f\\).</p>

      <h3>Mengapa negatif gradien adalah arah tercuram</h3>
      <p>Ini inti dari seluruh gradient descent, dan buktinya pendek. Tulis dot product dalam bentuk sudut:</p>
      $$ D_u f = u^{\\top}\\nabla f = \\lVert u \\rVert \\, \\lVert \\nabla f \\rVert \\cos\\theta = \\lVert \\nabla f \\rVert \\cos\\theta $$
      <p>karena \\(\\lVert u \\rVert = 1\\). Nilai \\(\\cos\\theta\\) berkisar dari \\(-1\\) sampai \\(1\\),
      maka:</p>
      <ul>
        <li>\\(\\theta = 0\\): \\(D_u f = +\\lVert \\nabla f \\rVert\\), kenaikan tercepat, searah gradien.</li>
        <li>\\(\\theta = \\pi\\): \\(D_u f = -\\lVert \\nabla f \\rVert\\), penurunan tercepat, berlawanan gradien.</li>
        <li>\\(\\theta = \\pi/2\\): \\(D_u f = 0\\), bergerak sepanjang kurva level.</li>
      </ul>
      <p>Jadi tanda minus pada \\(w \\leftarrow w - \\eta\\nabla J(w)\\) bukan pilihan selera. Ia konsekuensi
      langsung dari ketaksamaan Cauchy–Schwarz, dan baris ketiga di atas sekaligus membuktikan bahwa gradien
      tegak lurus terhadap kurva level.</p>

      <h3>Jacobian: ketika keluarannya banyak</h3>
      <p>Untuk \\(F : \\mathbb{R}^n \\to \\mathbb{R}^m\\), tidak ada satu gradien; yang ada matriks Jacobian
      berukuran \\(m \\times n\\):</p>
      $$ J_{ij} = \\frac{\\partial F_i}{\\partial x_j} $$
      <p>Gradien adalah kasus khusus \\(m = 1\\), ditulis sebagai kolom. Aturan rantai pun menjadi perkalian
      matriks, bukan perkalian skalar:</p>
      $$ J_{F \\circ G}(x) = J_F(G(x))\\, J_G(x) $$
      <p>Inilah alasan teknis mengapa autodiff mode mundur (yang dipakai semua framework deep learning) lebih
      murah daripada mode maju untuk fungsi dengan satu keluaran: mengalikan vektor baris dari kiri jauh lebih
      murah daripada membangun seluruh Jacobian. Untuk jaringan dengan satu nilai loss dan sejuta parameter,
      \\(m = 1\\) dan \\(n = 10^6\\) — dan arah perkalian menentukan segalanya.</p>

      <h3>Tiga objek yang mudah tertukar</h3>
      <table class="tbl">
        <thead><tr><th>Objek</th><th>Fungsi</th><th>Bentuk</th><th>Isi</th></tr></thead>
        <tbody>
          <tr><td>Gradien \\(\\nabla f\\)</td><td>\\(\\mathbb{R}^n \\to \\mathbb{R}\\)</td><td class="mono">(n,)</td><td>turunan orde satu</td></tr>
          <tr><td>Jacobian \\(J_F\\)</td><td>\\(\\mathbb{R}^n \\to \\mathbb{R}^m\\)</td><td class="mono">(m, n)</td><td>turunan orde satu</td></tr>
          <tr><td>Hessian \\(H_f\\)</td><td>\\(\\mathbb{R}^n \\to \\mathbb{R}\\)</td><td class="mono">(n, n)</td><td>turunan orde dua</td></tr>
        </tbody>
      </table>
      <p>Hessian adalah Jacobian dari gradien, dan karena teorema Clairaut–Schwarz ia simetris untuk fungsi
      yang cukup mulus. Sifat simetris itulah yang membuat eigenvalue-nya nyata, dan eigenvalue nyata itulah
      yang memberi gradient descent syarat konvergensi berupa angka pasti.</p>

      <h3>Contoh yang akan Anda pakai ulang</h3>
      <p>Untuk loss MSE regresi linear \\(J(w) = \\frac{1}{n}\\lVert Xw - y \\rVert^2\\):</p>
      $$ \\nabla J(w) = \\frac{2}{n}X^{\\top}(Xw - y) $$
      <p>Bacalah bentuknya, jangan hanya hafalkan: \\(Xw - y\\) adalah vektor residu, dan \\(X^{\\top}\\)
      memproyeksikan residu itu kembali ke ruang parameter. Gradien, secara harfiah, adalah korelasi antara
      setiap fitur dan kesalahan yang masih tersisa. Fitur yang masih berkorelasi dengan kesalahan punya bobot
      yang belum selesai disesuaikan.</p>` },

    { type: "visual", title: "Visualisasi", lab: "gd", html: `
      <p>Di simulator gradient descent, peta kontur yang Anda lihat adalah kurva level \\(J\\), dan setiap
      anak panah lintasan digambar persis ke arah \\(-\\nabla J\\) pada titik itu.</p>
      <p>Satu hal yang harus Anda perhatikan di sana sebelum lanjut: naikkan keanisotropan κ, lalu amati bahwa
      lintasan <em>tidak</em> menuju langsung ke pusat. Itu bukan bug. Arah penurunan tercuram adalah arah
      tercuram <em>secara lokal</em>, dan pada lembah sempit arah lokal tidak menunjuk ke minimum global.
      Perbedaan antara "tercuram sekarang" dan "tercepat sampai tujuan" adalah seluruh alasan keberadaan
      momentum, Adam, dan metode Newton.</p>` },

    { type: "implementation", mode: "library", title: "Implementasi dengan library", html: `
      <p>Tiga cara memperoleh gradien dalam praktik, diurutkan dari yang paling jarang dipakai:</p>
      <pre class="code"># 1. Analitik, ditulis tangan. Tercepat dan paling tepat,
#    tetapi hanya layak untuk fungsi sederhana.
grad = (2.0 / n) * X.T @ (X @ w - y)

# 2. Numerik dengan selisih terpusat. Lambat (butuh 2n evaluasi),
#    tetapi tidak tergantung turunan tulisan tangan. Dipakai untuk
#    MEMERIKSA nomor 1 dan 3, bukan untuk melatih model.
#    Lihat latihan di lesson sebelumnya.

# 3. Diferensiasi otomatis. Yang sebenarnya dipakai di produksi.
# import torch
# w = torch.zeros(d, requires_grad=True)
# loss = ((X @ w - y) ** 2).mean()
# loss.backward()        # w.grad terisi, dihitung dengan aturan rantai
</pre>
      <p>Nomor 3 bukan aproksimasi numerik. Autodiff menerapkan aturan rantai pada graf operasi secara eksak,
      sampai batas presisi float. Menyebutnya "turunan numerik" adalah salah paham yang umum.</p>
      <p class="muted small">Baris PyTorch sengaja dikomentari: PyTorch tidak tersedia di runtime browser
      platform ini. Menampilkannya sebagai sesuatu yang bisa dijalankan di sini akan menjadi tombol palsu.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Setiap pelatihan model.</strong> Gradien loss terhadap parameter adalah satu-satunya
        informasi yang dipakai gradient descent dan seluruh turunannya.</li>
        <li><strong>Saliency map dan atribusi.</strong> Gradien keluaran terhadap piksel masukan menunjukkan
        bagian citra mana yang paling memengaruhi prediksi.</li>
        <li><strong>Serangan adversarial.</strong> Mengubah masukan ke arah \\(+\\nabla\\) loss adalah cara
        paling langsung membuat model salah — materi Phase 15.</li>
        <li><strong>Optimasi desain teknik.</strong> Aerodinamika dan struktur memakai gradien fungsi tujuan
        terhadap parameter bentuk, dengan prinsip yang sama persis.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>"Arah tercuram" hanya berlaku secara lokal dan hanya untuk ukuran
      jarak Euclidean.</strong> Dua batasan yang sering dilupakan sekaligus. Lokal: pada lembah sempit, arah
      tercuram sekarang menyeberangi lembah, bukan menyusurinya. Euclidean: kalau jarak diukur dengan metrik
      lain, arah tercuram pun berubah — dan itulah persisnya yang dilakukan natural gradient dan Adam dengan
      cara masing-masing.</div>
      <ul>
        <li><strong>Lupa menormalkan \\(u\\).</strong> Rumus \\(D_u f = u^\\top \\nabla f\\) hanya bermakna
        sebagai "laju per satuan jarak" bila \\(\\lVert u \\rVert = 1\\). Dengan \\(u\\) yang panjangnya 5,
        angkanya lima kali lebih besar dan tidak sebanding dengan arah lain.</li>
        <li><strong>Menukar gradien dengan Jacobian.</strong> Gejalanya error bentuk yang membingungkan.
        Periksa: berapa banyak keluaran fungsinya? Satu berarti gradien, lebih dari satu berarti Jacobian.</li>
        <li><strong>Mengira gradien menunjuk ke minimum.</strong> Ia menunjuk ke arah penurunan tercuram dari
        titik sekarang. Hanya pada permukaan yang bulat sempurna (\\(\\kappa = 1\\)) kedua hal itu sama.</li>
        <li><strong>Mengira gradien besar berarti jauh dari minimum.</strong> Tidak ada hubungan langsung.
        Permukaan curam dan sempit bisa memberi gradien raksasa satu langkah sebelum sampai.</li>
        <li><strong>Membandingkan norma gradien antar-loss yang berbeda.</strong> Mengganti MSE menjadi jumlah
        kuadrat tanpa pembagi \\(n\\) mengalikan seluruh gradien dengan \\(n\\). Angka norma yang terlihat
        "besar" sering hanya soal konvensi pembagi.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Gradien</td><td class="mono">∇f = [∂f/∂x₁, …, ∂f/∂xₙ]ᵀ</td></tr>
          <tr><td>Turunan berarah</td><td class="mono">D_u f = uᵀ∇f, dengan ‖u‖ = 1</td></tr>
          <tr><td>Kenaikan tercuram</td><td class="mono">arah +∇f, lajunya ‖∇f‖</td></tr>
          <tr><td>Penurunan tercuram</td><td class="mono">arah −∇f, lajunya −‖∇f‖</td></tr>
          <tr><td>Sepanjang kurva level</td><td class="mono">uᵀ∇f = 0, jadi ∇f ⟂ kontur</td></tr>
          <tr><td>Jacobian</td><td class="mono">J ∈ ℝ^(m×n), Jᵢⱼ = ∂Fᵢ/∂xⱼ</td></tr>
          <tr><td>Rantai matriks</td><td class="mono">J_(F∘G) = J_F · J_G</td></tr>
          <tr><td>Hessian</td><td class="mono">H ∈ ℝ^(n×n), Jacobian dari ∇f, simetris</td></tr>
          <tr><td>Gradien MSE</td><td class="mono">∇J = (2/n) Xᵀ(Xw − y)</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Boyd, Vandenberghe. <em>Convex Optimization</em>, Cambridge University Press 2004, lampiran A.4.
          <span class="muted">Buku teks, peer-reviewed.</span></li>
        <li>Strang. <em>Linear Algebra and Learning from Data</em>, Wellesley-Cambridge 2019, bab VI.
          <span class="muted">Buku teks.</span></li>
        <li>Petersen, Pedersen. <em>The Matrix Cookbook</em>, 2012.
          <span class="muted">Rujukan identitas turunan matriks; bukan jurnal, tetapi identitasnya dapat diverifikasi sendiri.</span></li>
        <li>Baydin dkk. <em>Automatic Differentiation in Machine Learning: a Survey</em>, JMLR 2018,
          bagian 3 (mode maju versus mundur). <span class="muted">Jurnal, peer-reviewed.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p3-l05-gradien",
    label: "Gradien dan turunan berarah",
    filename: "gradien.py",
    clearNames: ["grad_mse", "directional"],
    intro: `<p>Dua fungsi pendek yang menjadi fondasi semua yang datang sesudahnya: gradien MSE dalam bentuk
      matriks, dan turunan berarah yang memanfaatkannya tanpa mengevaluasi ulang fungsi aslinya.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>grad_mse(X, y, w)</code> dan
      <code>directional(X, y, w, u)</code>. Yang kedua wajib memakai yang pertama, bukan menghitung ulang.`,
    testList: [
      "Kedua fungsi terdefinisi",
      "Gradien MSE benar untuk kasus sudah pas (harus nol)",
      "Gradien MSE cocok dengan pemeriksaan numerik",
      "Turunan berarah ke arah −∇J bernilai negatif",
      "Turunan berarah tegak lurus gradien bernilai nol",
      "Nilai ekstrem sama dengan ±‖∇J‖"
    ],
    onPass: `<strong>Lulus.</strong> Pengujian terakhir membuktikan klaim utama lesson ini secara numerik:
      laju ke arah gradien persis sebesar norma gradien, dan tidak ada arah lain yang bisa melampauinya.`,
    starter: `import numpy as np


def grad_mse(X, y, w):
    """
    X : ndarray (n, d) -- sudah memuat kolom bias bila perlu
    y : ndarray (n,)
    w : ndarray (d,)
    Kembalikan gradien J(w) = (1/n)||Xw - y||^2 terhadap w, bentuk (d,).

    Petunjuk: (2/n) * X.T @ (X @ w - y)
    """
    # TODO
    pass


def directional(X, y, w, u):
    """
    Kembalikan turunan berarah J ke arah u, SETELAH u dinormalkan
    menjadi vektor satuan. Wajib memakai grad_mse, bukan menghitung
    ulang dari definisi limit.

    Petunjuk: u_hat = u / ||u||, lalu u_hat . grad
    """
    # TODO
    pass


# Coba sendiri:
X = np.c_[np.ones(5), np.array([0., 1., 2., 3., 4.])]
y = np.array([1., 3., 5., 7., 9.])          # y = 1 + 2x, pas sempurna
print("gradien di w pas :", grad_mse(X, y, np.array([1., 2.])))   # harus ~0
print("gradien di w nol :", grad_mse(X, y, np.array([0., 0.])))
`,
    solution: `import numpy as np


def grad_mse(X, y, w):
    n = X.shape[0]
    return (2.0 / n) * (X.T @ (X @ w - y))


def directional(X, y, w, u):
    u = np.asarray(u, dtype=float)
    nrm = np.linalg.norm(u)
    if nrm == 0:
        return 0.0
    return float((u / nrm) @ grad_mse(X, y, w))
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_g = globals().get("grad_mse", None)
_d = globals().get("directional", None)
_check("kedua fungsi terdefinisi", _g is not None and _d is not None,
       "grad_mse=%s, directional=%s" % (_g is not None, _d is not None))

if _g is not None and _d is not None:
    _X = np.c_[np.ones(5), np.array([0., 1., 2., 3., 4.])]
    _y = np.array([1., 3., 5., 7., 9.])
    _wexact = np.array([1.0, 2.0])
    _w = np.array([0.3, -0.4])

    _gx = np.asarray(_g(_X, _y, _wexact), dtype=float).ravel()
    _check("gradien nol saat model sudah pas",
           _gx.shape == (2,) and float(np.max(np.abs(_gx))) < 1e-9,
           "norma maks %.3e" % float(np.max(np.abs(_gx))) if _gx.shape == (2,) else "bentuk " + str(_gx.shape))

    # pemeriksaan numerik terhadap definisi
    def _J(v):
        return float(np.mean((_X @ v - _y) ** 2))
    _h = 1e-6
    _num = np.zeros(2)
    for _i in range(2):
        _p = _w.copy(); _p[_i] += _h
        _m = _w.copy(); _m[_i] -= _h
        _num[_i] = (_J(_p) - _J(_m)) / (2 * _h)
    _ga = np.asarray(_g(_X, _y, _w), dtype=float).ravel()
    _e = float(np.max(np.abs(_ga - _num))) if _ga.shape == (2,) else 1e9
    _check("gradien cocok dengan pemeriksaan numerik", _e < 1e-4, "galat maks %.3e" % _e)

    if _ga.shape == (2,):
        _nrm = float(np.linalg.norm(_ga))

        _down = float(_d(_X, _y, _w, -_ga))
        _check("turunan berarah ke arah -grad bernilai negatif", _down < 0,
               "didapat %.6f" % _down)

        _perp = np.array([-_ga[1], _ga[0]])
        _zero = float(_d(_X, _y, _w, _perp))
        _check("turunan berarah tegak lurus gradien bernilai nol", abs(_zero) < 1e-8,
               "didapat %.3e" % _zero)

        _up = float(_d(_X, _y, _w, _ga))
        _ok = abs(_up - _nrm) < 1e-8 and abs(_down + _nrm) < 1e-8
        _check("nilai ekstrem sama dengan +/- norma gradien", _ok,
               "naik %.6f, turun %.6f, norma %.6f" % (_up, _down, _nrm))
    else:
        _check("turunan berarah ke arah -grad bernilai negatif", False, "gradien bentuknya salah")
        _check("turunan berarah tegak lurus gradien bernilai nol", False, "gradien bentuknya salah")
        _check("nilai ekstrem sama dengan +/- norma gradien", False, "gradien bentuknya salah")

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "mcq", tag: "calculus",
      stem: "Mengapa arah \\(-\\nabla f\\) adalah arah penurunan tercuram?",
      opts: ["Karena definisi gradien memang begitu",
             "Karena \\(u^\\top\\nabla f = \\lVert\\nabla f\\rVert\\cos\\theta\\) paling kecil saat \\(\\cos\\theta = -1\\)",
             "Karena turunan parsial selalu negatif di arah menurun",
             "Karena norma gradien selalu minimal di arah itu"], correct: 1,
      why: ["Definisi gradien hanyalah kumpulan turunan parsial; sifat arah tercuram adalah teorema yang harus dibuktikan, bukan definisi.",
            "Benar. Ini Cauchy–Schwarz: dot product dengan vektor satuan paling kecil ketika arahnya berlawanan sempurna.",
            "Turunan parsial bisa positif maupun negatif; tandanya tidak menentukan apa-apa sendirian.",
            "Norma gradien adalah skalar di satu titik; ia tidak bergantung pada arah \\(u\\) sama sekali."] },

    { id: "q2", type: "numeric", tag: "calculus",
      stem: "Diketahui \\(\\nabla f = (3, 4)\\). Berapa turunan berarah \\(f\\) ke arah vektor satuan yang searah dengan gradien?",
      answer: 5, tol: 0.001, placeholder: "contoh: 5",
      solution: "Ke arah gradien, \\(D_u f = \\lVert \\nabla f \\rVert = \\sqrt{3^2+4^2} = 5\\). Perhatikan bahwa jawabannya bukan \\(3+4=7\\): dot product dengan vektor satuan, bukan jumlah komponen." },

    { id: "q3", type: "mcq", tag: "linalg",
      stem: "Fungsi \\(F : \\mathbb{R}^4 \\to \\mathbb{R}^3\\). Berapa bentuk Jacobian-nya?",
      opts: ["(4, 3)", "(3, 4)", "(4, 4)", "(3, 3)"], correct: 1,
      why: ["Ini terbalik. Baris mengikuti keluaran, kolom mengikuti masukan.",
            "Benar. \\(J_{ij} = \\partial F_i/\\partial x_j\\), jadi 3 baris (keluaran) dan 4 kolom (masukan).",
            "Jacobian persegi hanya terjadi bila jumlah masukan sama dengan jumlah keluaran.",
            "Ini mengabaikan dimensi masukan sepenuhnya."] },

    { id: "q4", type: "mcq", tag: "calculus",
      stem: "Mengapa gradien selalu tegak lurus terhadap kurva level?",
      opts: ["Karena kurva level selalu berupa lingkaran",
             "Karena bergerak sepanjang kurva level tidak mengubah nilai \\(f\\), jadi \\(u^\\top\\nabla f = 0\\)",
             "Karena gradien dinormalkan sebelum dipakai",
             "Itu hanya berlaku untuk fungsi konveks"], correct: 1,
      why: ["Kurva level berbentuk apa saja; pada loss kuadratik anisotropik ia elips, pada Rosenbrock melengkung.",
            "Benar. Laju nol berarti dot product nol, dan dot product nol berarti tegak lurus. Satu baris, tanpa asumsi tambahan.",
            "Normalisasi tidak mengubah arah, jadi tidak menjelaskan apa pun tentang ketegaklurusan.",
            "Sifat ini berlaku untuk fungsi apa pun yang dapat diturunkan, konveks atau tidak."] },

    { id: "q5", type: "mcq", tag: "optim",
      stem: "Pada permukaan loss berbentuk lembah sempit memanjang, lintasan gradient descent berzigzag menyeberangi lembah alih-alih menyusurinya. Apa penjelasan yang tepat?",
      opts: ["Learning rate terlalu besar, satu-satunya penyebab",
             "Arah tercuram bersifat lokal; pada permukaan dengan condition number besar arah lokal memang tidak menunjuk ke minimum",
             "Gradiennya salah dihitung",
             "Permukaan itu tidak punya minimum"], correct: 1,
      why: ["Learning rate memperburuk zigzag, tetapi zigzag tetap muncul bahkan pada learning rate yang aman.",
            "Benar. Inilah batas asli metode orde satu, dan alasan keberadaan momentum serta metode orde dua. Nilai κ yang mengukurnya dibahas di lesson eigenvalue.",
            "Zigzag terjadi justru ketika gradien dihitung dengan benar; ia sifat permukaan, bukan bug.",
            "Lembah sempit tetap punya minimum; ia hanya sulit dicapai dengan langkah lokal."] },

    { id: "q6", type: "mcq", tag: "dl",
      stem: "Jaringan punya satu nilai loss dan satu juta parameter. Mengapa autodiff mode mundur jauh lebih murah daripada mode maju di sini?",
      opts: ["Karena mode mundur memakai aproksimasi numerik yang lebih kasar",
             "Karena dengan satu keluaran, mengalikan vektor baris dari kiri jauh lebih murah daripada membangun Jacobian berukuran 1 juta kolom",
             "Karena mode maju tidak bisa menangani fungsi non-linear",
             "Karena mode mundur tidak perlu menyimpan hasil antara"], correct: 1,
      why: ["Kedua mode eksak sampai batas presisi float; tidak satu pun merupakan aproksimasi numerik.",
            "Benar. Biaya mode maju sebanding dengan jumlah masukan, biaya mode mundur dengan jumlah keluaran. Dengan \\(m=1\\) dan \\(n=10^6\\), pilihannya tidak ambigu.",
            "Mode maju menangani fungsi non-linear dengan baik; yang membedakan hanya biayanya.",
            "Justru sebaliknya: mode mundur harus menyimpan hasil antara untuk backward pass, dan itulah biaya memorinya."] }
  ]
};
