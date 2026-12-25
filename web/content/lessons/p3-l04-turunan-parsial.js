/* ============================================================
   p3-l04-turunan-parsial — Turunan parsial dan aturan rantai
   Kelas konten: fundamental yang tidak lekang waktu.
   ============================================================ */

export default {
  id: "p3-l04-turunan-parsial",
  title: "Turunan parsial dan aturan rantai",
  subtitle: "Satu kenop pada satu waktu, lalu cara merangkai banyak kenop",
  estimatedMinutes: 70,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menghitung turunan parsial fungsi beberapa variabel tanpa bantuan alat.</li>
        <li>Menjelaskan mengapa menahan variabel lain tetap adalah definisi, bukan penyederhanaan.</li>
        <li>Menerapkan aturan rantai pada komposisi bertingkat, termasuk bentuk multivariat.</li>
        <li>Menelusuri jalur ketergantungan sebuah variabel terhadap keluaran, dan menjumlahkan kontribusinya.</li>
        <li>Mengenali bahwa backpropagation hanyalah aturan rantai yang dijalankan dengan rapi.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Turunan satu variabel: aturan pangkat, hasil kali, hasil bagi, dan turunan fungsi eksponensial
      serta logaritma. Kalau \\(d(e^{3x})/dx\\) masih perlu dipikir lama, kerjakan itu dulu; seluruh lesson
      ini adalah perluasan dari ide yang sama ke lebih dari satu arah.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Bayangkan papan mixer audio dengan dua slider. Satu mengatur bass, satu mengatur treble. Anda ingin
      tahu: kalau saya naikkan bass sedikit, seberapa berubah kenyaringan totalnya?</p>
      <p>Satu-satunya cara menjawab yang tidak ambigu adalah dengan <em>tidak menyentuh treble</em>. Geser bass
      sedikit, ukur perubahan, bagi dengan besar geserannya. Itulah turunan parsial terhadap bass. Notasinya
      \\(\\partial f/\\partial \\text{bass}\\), dan simbol \\(\\partial\\) yang melengkung itu sekadar pengingat
      bahwa ada slider lain yang sengaja dibiarkan diam.</p>
      <p>Menahan variabel lain tetap bukan penyederhanaan yang nanti harus diperbaiki. Itu adalah definisinya.
      Pertanyaan "bagaimana \\(f\\) berubah" tanpa menyebut arah mana yang digeser memang tidak punya jawaban
      tunggal, dan di lesson berikutnya Anda akan melihat bahwa gradien adalah cara mengumpulkan semua jawaban
      per arah menjadi satu objek.</p>
      <p>Aturan rantai menjawab pertanyaan yang berbeda: kalau slider bass ternyata ikut menggerakkan slider
      lain secara otomatis, berapa efek totalnya? Jawabannya mengalikan efek di setiap sambungan, dan
      menjumlahkan semua jalur yang berbeda.</p>
      <p class="muted small">Batas analogi: mixer punya dua slider. Jaringan saraf punya jutaan, dan jalur
      antar-slider membentuk graf, bukan rantai lurus. Yang tidak berubah: aritmetikanya.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Definisi</h3>
      <p>Untuk \\(f : \\mathbb{R}^n \\to \\mathbb{R}\\), turunan parsial terhadap \\(x_i\\) adalah</p>
      $$ \\frac{\\partial f}{\\partial x_i}(x) = \\lim_{h \\to 0} \\frac{f(x + h e_i) - f(x)}{h} $$
      <p>dengan \\(e_i\\) vektor basis ke-\\(i\\). Praktiknya: turunkan seperti biasa terhadap \\(x_i\\), dan
      perlakukan setiap variabel lain sebagai konstanta.</p>

      <p>Contoh. Untuk \\(f(x, y) = x^2 y + 3y + \\sin x\\):</p>
      $$ \\frac{\\partial f}{\\partial x} = 2xy + \\cos x, \\qquad \\frac{\\partial f}{\\partial y} = x^2 + 3 $$
      <p>Perhatikan \\(\\partial f/\\partial y\\): suku \\(\\sin x\\) hilang karena ia konstanta terhadap
      \\(y\\), dan \\(x^2\\) bertahan karena ia koefisien dari \\(y\\), bukan fungsi dari \\(y\\).</p>

      <h3>Aturan rantai satu variabel</h3>
      <p>Jika \\(z = f(u)\\) dan \\(u = g(x)\\), maka</p>
      $$ \\frac{dz}{dx} = \\frac{dz}{du}\\cdot\\frac{du}{dx} $$
      <p>Bentuk pecahan itu menyesatkan kalau dianggap harfiah, tetapi berguna sebagai alat ingat: "turunan
      luar dikali turunan dalam". Contoh yang akan Anda pakai setiap hari di machine learning:</p>
      $$ \\frac{d}{dw}\\left(xw - y\\right)^2 = 2(xw - y) \\cdot x $$
      <p>Faktor \\(x\\) di ujung itulah yang paling sering dilupakan, dan melupakannya menghasilkan gradien
      yang arahnya benar tetapi skalanya salah — model tetap belajar, hanya salah kecepatan.</p>

      <h3>Aturan rantai multivariat</h3>
      <p>Inilah bentuk yang menjadi tulang punggung backpropagation. Jika \\(z = f(u_1, \\dots, u_m)\\) dan
      setiap \\(u_j = g_j(x)\\), maka</p>
      $$ \\frac{\\partial z}{\\partial x} = \\sum_{j=1}^{m} \\frac{\\partial z}{\\partial u_j}\\cdot\\frac{\\partial u_j}{\\partial x} $$
      <p>Bacalah sebagai kalimat: <em>setiap jalur dari \\(x\\) ke \\(z\\) menyumbang hasil kali turunan di
      sepanjang jalur itu, dan semua jalur dijumlahkan.</em> Perkalian untuk perjalanan di satu jalur,
      penjumlahan untuk jalur yang berbeda. Dua kata itu adalah seluruh isi backpropagation.</p>

      <h3>Mengapa dijumlahkan, bukan dirata-ratakan</h3>
      <p>Pertanyaan yang pantas: mengapa \\(\\sum\\) dan bukan rata-rata? Karena efeknya memang bertumpuk.
      Ambil \\(z = u + v\\) dengan \\(u = x\\) dan \\(v = x\\), yang berarti \\(z = 2x\\). Jalur pertama
      menyumbang \\(1 \\times 1\\), jalur kedua juga \\(1 \\times 1\\). Jumlahnya 2, dan itu memang benar:
      \\(dz/dx = 2\\). Merata-ratakan akan memberi 1, yang salah.</p>

      <h3>Contoh bertingkat yang lengkap</h3>
      <p>Hitung \\(\\partial L/\\partial w\\) untuk rangkaian berikut, yang persis berbentuk satu neuron
      dengan loss kuadratik:</p>
      $$ z = wx + b, \\qquad a = \\sigma(z) = \\frac{1}{1 + e^{-z}}, \\qquad L = (a - y)^2 $$
      <p>Rantainya tiga sambungan:</p>
      $$ \\frac{\\partial L}{\\partial w}
         = \\underbrace{\\frac{\\partial L}{\\partial a}}_{2(a-y)}
         \\cdot \\underbrace{\\frac{\\partial a}{\\partial z}}_{\\sigma(z)\\,(1-\\sigma(z))}
         \\cdot \\underbrace{\\frac{\\partial z}{\\partial w}}_{x} $$
      <p>Jadi \\(\\partial L/\\partial w = 2(a-y)\\,a(1-a)\\,x\\). Turunan sigmoid yang muncul di tengah,
      \\(\\sigma'(z) = \\sigma(z)(1-\\sigma(z))\\), patut dihafal karena bentuknya yang rapi: ia bisa ditulis
      memakai keluarannya sendiri, sehingga saat backward pass tidak perlu menghitung ulang eksponensial.</p>
      <p>Perhatikan satu hal yang akan kembali sebagai masalah nyata di Phase 6: \\(a(1-a)\\) paling besar
      bernilai \\(0{,}25\\) saat \\(a = 0{,}5\\), dan mendekati nol saat \\(a\\) dekat 0 atau 1. Setiap lapisan
      sigmoid mengalikan gradien dengan angka \\(\\le 0{,}25\\). Sepuluh lapisan berarti dikali
      \\(0{,}25^{10} \\approx 10^{-6}\\). Itulah vanishing gradient, dan akarnya sudah terlihat dari aturan
      rantai di sini.</p>

      <h3>Turunan parsial orde dua</h3>
      <p>Menurunkan dua kali memberi \\(\\partial^2 f/\\partial x \\partial y\\). Untuk fungsi yang turunan
      keduanya kontinu, urutan penurunan tidak berpengaruh:</p>
      $$ \\frac{\\partial^2 f}{\\partial x\\, \\partial y} = \\frac{\\partial^2 f}{\\partial y\\, \\partial x} $$
      <p>Ini teorema Clairaut–Schwarz, dan konsekuensinya: matriks Hessian pada Phase 3 lesson 6 selalu
      simetris untuk fungsi yang cukup mulus — yang pada gilirannya menjamin eigenvalue-nya nyata. Rantai
      jaminan itu dimulai di sini.</p>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
      lab: "python/p3-l04-turunan-parsial", html: `
      <p>Cara paling meyakinkan untuk memeriksa turunan yang Anda turunkan dengan tangan adalah
      membandingkannya dengan selisih hingga terpusat (<em>central difference</em>):</p>
      $$ \\frac{\\partial f}{\\partial x_i} \\approx \\frac{f(x + h e_i) - f(x - h e_i)}{2h} $$
      <p>Bentuk terpusat ini galatnya \\(O(h^2)\\), sedangkan bentuk maju \\(\\left(f(x+h)-f(x)\\right)/h\\)
      hanya \\(O(h)\\). Untuk \\(h = 10^{-5}\\) bedanya sekitar lima angka desimal — alasan praktis mengapa
      setiap pengecekan gradien yang serius memakai bentuk terpusat.</p>
      <p>Di laboratorium Anda akan menulis pemeriksa gradien yang nantinya dipakai ulang untuk memverifikasi
      backpropagation Anda sendiri di Phase 6. Ini bukan latihan sekali pakai.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Backpropagation.</strong> Seluruhnya adalah aturan rantai multivariat yang dijalankan
        mundur, dengan hasil antara disimpan agar tidak dihitung dua kali.</li>
        <li><strong>Diferensiasi otomatis.</strong> PyTorch dan JAX membangun graf komputasi, lalu menerapkan
        rumus jumlah-hasil-kali di atas pada setiap simpul. Tidak ada sihir di dalamnya.</li>
        <li><strong>Propagasi ketidakpastian.</strong> Di fisika dan teknik, \\(\\sigma_f^2 \\approx
        \\sum_i (\\partial f/\\partial x_i)^2 \\sigma_{x_i}^2\\) — ketidakpastian menyebar lewat turunan parsial.</li>
        <li><strong>Analisis sensitivitas.</strong> "Metrik mana yang paling peka terhadap parameter ini"
        adalah pertanyaan turunan parsial, bukan pertanyaan korelasi.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>Turunan parsial semua nol tidak berarti titik minimum.</strong>
      Ia hanya berarti titik kritis. Fungsi \\(f(x,y) = x^2 - y^2\\) punya kedua turunan parsial nol di titik
      asal, tetapi titik itu minimum sepanjang sumbu \\(x\\) dan maksimum sepanjang sumbu \\(y\\): sebuah
      saddle point. Membedakannya butuh informasi orde dua.</div>
      <ul>
        <li><strong>Melupakan turunan dalam.</strong> Gejala paling sering: gradien yang skalanya meleset
        dengan faktor tetap. Model masih belajar, tapi learning rate yang Anda anggap aman tidak lagi aman.</li>
        <li><strong>Menganggap \\(\\partial z/\\partial x\\) bisa dicoret seperti pecahan.</strong> Notasi
        Leibniz mengundang itu, dan untuk rantai sederhana kebetulan hasilnya benar. Untuk rantai bercabang
        ia menyesatkan, karena penjumlahan antar-jalur tidak terlihat sama sekali dalam notasi pecahan.</li>
        <li><strong>Menurunkan terhadap variabel yang ternyata bergantung satu sama lain.</strong> Kalau
        \\(y\\) sebenarnya fungsi dari \\(x\\), maka \\(\\partial f/\\partial x\\) dengan \\(y\\) ditahan tetap
        <em>bukan</em> laju perubahan total. Yang Anda butuhkan turunan total \\(df/dx\\), yang justru memakai
        aturan rantai.</li>
        <li><strong>Memakai \\(h\\) terlalu kecil saat mengecek numerik.</strong> Di bawah \\(10^{-8}\\)
        pembulatan float64 mulai mendominasi dan galatnya justru membesar. Nilai yang aman untuk double
        presisi berkisar \\(10^{-5}\\) sampai \\(10^{-6}\\).</li>
        <li><strong>Mengira turunan parsial memberi arah penurunan tercuram.</strong> Masing-masing hanya
        memberi laju sepanjang satu sumbu. Menggabungkannya menjadi arah adalah pekerjaan lesson berikutnya.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Turunan parsial</td><td class="mono">∂f/∂xᵢ: turunkan terhadap xᵢ, variabel lain konstan</td></tr>
          <tr><td>Rantai satu variabel</td><td class="mono">dz/dx = (dz/du)(du/dx)</td></tr>
          <tr><td>Rantai multivariat</td><td class="mono">∂z/∂x = Σⱼ (∂z/∂uⱼ)(∂uⱼ/∂x)</td></tr>
          <tr><td>Aturan baca</td><td>kali di sepanjang jalur, jumlah antar jalur</td></tr>
          <tr><td>Turunan sigmoid</td><td class="mono">σ′(z) = σ(z)(1 − σ(z)) ≤ 0,25</td></tr>
          <tr><td>Selisih terpusat</td><td class="mono">(f(x+h) − f(x−h)) / 2h, galat O(h²)</td></tr>
          <tr><td>h yang aman (float64)</td><td class="mono">1e−5 sampai 1e−6</td></tr>
          <tr><td>Clairaut–Schwarz</td><td class="mono">∂²f/∂x∂y = ∂²f/∂y∂x bila kontinu</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Stewart. <em>Calculus: Early Transcendentals</em>, bab 14 (turunan parsial).
          <span class="muted">Buku teks standar.</span></li>
        <li>Goodfellow, Bengio, Courville. <em>Deep Learning</em>, MIT Press 2016, bagian 6.5
          (aturan rantai dan backpropagation). <span class="muted">Buku teks, peer-reviewed.</span></li>
        <li>Baydin dkk. <em>Automatic Differentiation in Machine Learning: a Survey</em>, JMLR 2018.
          <span class="muted">Jurnal, peer-reviewed.</span></li>
        <li>Dokumentasi PyTorch, <code>torch.autograd.gradcheck</code>.
          <span class="muted">Dokumentasi resmi; dasar pemeriksaan numerik di lab.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Ditinjau 25 Desember 2026.
      Tidak ada klaim di halaman ini yang bergantung pada perkembangan setelah Mei 2026.</p>` }
  ],

  exercise: {
    id: "ex-p3-l04-gradcheck",
    label: "Pemeriksa gradien numerik",
    filename: "grad_check.py",
    clearNames: ["numeric_grad"],
    intro: `<p>Tulis pemeriksa gradien yang akan Anda pakai ulang di Phase 6 untuk memverifikasi
      backpropagation tulisan tangan Anda sendiri. Kuncinya memakai selisih terpusat, bukan selisih maju.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>numeric_grad(f, x, h)</code> sehingga mengembalikan
      vektor turunan parsial \\(f\\) di titik \\(x\\), dihitung dengan selisih terpusat.`,
    testList: [
      "Fungsi <code>numeric_grad</code> terdefinisi",
      "Bentuk keluaran sama dengan bentuk <code>x</code>",
      "Benar untuk fungsi kuadratik (toleransi 1e-6)",
      "Benar untuk fungsi dengan suku silang xy",
      "Memakai selisih terpusat, bukan selisih maju",
      "Tidak mengubah <code>x</code> di tempat"
    ],
    onPass: `<strong>Lulus.</strong> Simpan fungsi ini. Di Phase 6 Anda akan memakainya untuk membuktikan
      bahwa backpropagation tulisan tangan Anda benar — dan itulah satu-satunya cara memeriksanya
      tanpa mempercayai diri sendiri begitu saja.`,
    starter: `import numpy as np


def numeric_grad(f, x, h=1e-5):
    """
    f : fungsi yang menerima ndarray (n,) dan mengembalikan skalar
    x : ndarray (n,) -- titik tempat gradien dihitung
    h : ukuran langkah

    Kembalikan ndarray (n,) berisi turunan parsial f di x.

    Petunjuk: untuk setiap i, geser HANYA komponen ke-i sebesar +h
    dan -h, lalu pakai (f(x+h*e_i) - f(x-h*e_i)) / (2h).
    Jangan lupa mengembalikan x ke nilai semula setelah setiap geseran.
    """
    x = np.asarray(x, dtype=float)
    g = np.zeros_like(x)

    for i in range(x.size):
        # TODO 1: geser komponen ke-i sebesar +h, hitung f
        # TODO 2: geser komponen ke-i sebesar -h, hitung f
        # TODO 3: isi g[i] dengan selisih terpusat
        pass

    return g


# Coba sendiri sebelum menekan "Jalankan pengujian":
f = lambda v: v[0] ** 2 * v[1] + 3 * v[1]
print("numerik :", numeric_grad(f, np.array([2.0, 1.0])))
print("analitik: [4. 7.]")
`,
    solution: `import numpy as np


def numeric_grad(f, x, h=1e-5):
    x = np.asarray(x, dtype=float)
    g = np.zeros_like(x)
    for i in range(x.size):
        xp = x.copy(); xp[i] += h
        xm = x.copy(); xm[i] -= h
        g[i] = (f(xp) - f(xm)) / (2.0 * h)
    return g
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_f = globals().get("numeric_grad", None)
if _f is None:
    _check("fungsi numeric_grad terdefinisi", False, "tidak ditemukan di namespace")
else:
    _check("fungsi numeric_grad terdefinisi", True)

    # 1. bentuk keluaran
    _q = lambda v: float(np.sum(v ** 2))
    _x = np.array([1.0, -2.0, 0.5])
    _xc = _x.copy()
    _g = np.asarray(_f(_q, _x), dtype=float)
    _check("bentuk keluaran sama dengan bentuk x", _g.shape == (3,), "didapat " + str(_g.shape))

    # 2. kuadratik: grad = 2x
    if _g.shape == (3,):
        _e = float(np.max(np.abs(_g - 2 * _x)))
        _check("benar untuk fungsi kuadratik (toleransi 1e-6)", _e < 1e-6, "galat maks %.3e" % _e)
    else:
        _check("benar untuk fungsi kuadratik (toleransi 1e-6)", False, "bentuk keluaran salah")

    # 3. suku silang: f = x0^2 * x1 + 3*x1 -> grad = [2*x0*x1, x0^2 + 3]
    _c = lambda v: float(v[0] ** 2 * v[1] + 3 * v[1])
    _x2 = np.array([2.0, 1.0])
    _g2 = np.asarray(_f(_c, _x2), dtype=float)
    _want2 = np.array([4.0, 7.0])
    _ok2 = _g2.shape == (2,) and float(np.max(np.abs(_g2 - _want2))) < 1e-5
    _check("benar untuk fungsi dengan suku silang xy", _ok2,
           ("galat maks %.3e" % float(np.max(np.abs(_g2 - _want2)))) if _g2.shape == (2,) else "bentuk salah")

    # 4. terpusat, bukan maju: pada f = x^3, selisih maju punya galat O(h)
    #    yang jauh lebih besar daripada selisih terpusat pada h = 1e-3.
    _cube = lambda v: float(v[0] ** 3)
    _xa = np.array([1.0])
    _gc = float(np.asarray(_f(_cube, _xa, 1e-3), dtype=float).ravel()[0])
    _err_centered = abs(_gc - 3.0)
    _err_forward = abs(((1.0 + 1e-3) ** 3 - 1.0) / 1e-3 - 3.0)
    _check("memakai selisih terpusat, bukan selisih maju",
           _err_centered < _err_forward / 10.0,
           "galat Anda %.3e; selisih maju akan memberi %.3e" % (_err_centered, _err_forward))

    # 5. tidak mengubah x di tempat
    _ok5 = np.allclose(_x, _xc)
    _check("tidak mengubah x di tempat", _ok5,
           "" if _ok5 else "fungsi menulis ke array masukan")

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "numeric", tag: "calculus",
      stem: "Untuk \\(f(x, y) = x^2 y + 3y\\), berapa \\(\\partial f/\\partial x\\) di titik \\((3, 2)\\)?",
      answer: 12, tol: 0.001, placeholder: "contoh: 12",
      solution: "\\(\\partial f/\\partial x = 2xy\\), jadi di \\((3,2)\\) nilainya \\(2 \\cdot 3 \\cdot 2 = 12\\). Suku \\(3y\\) hilang karena konstanta terhadap \\(x\\)." },

    { id: "q2", type: "mcq", tag: "calculus",
      stem: "Jika \\(z = f(u, v)\\), \\(u = g(x)\\), dan \\(v = h(x)\\), mana bentuk \\(\\partial z/\\partial x\\) yang benar?",
      opts: ["\\(\\frac{\\partial z}{\\partial u}\\cdot\\frac{\\partial u}{\\partial x}\\)",
             "\\(\\frac{\\partial z}{\\partial u}\\frac{\\partial u}{\\partial x} + \\frac{\\partial z}{\\partial v}\\frac{\\partial v}{\\partial x}\\)",
             "\\(\\frac{\\partial z}{\\partial u}\\frac{\\partial u}{\\partial x} \\cdot \\frac{\\partial z}{\\partial v}\\frac{\\partial v}{\\partial x}\\)",
             "\\(\\frac{1}{2}\\left(\\frac{\\partial z}{\\partial u}\\frac{\\partial u}{\\partial x} + \\frac{\\partial z}{\\partial v}\\frac{\\partial v}{\\partial x}\\right)\\)"], correct: 1,
      why: ["Ini hanya memperhitungkan satu jalur dan mengabaikan jalur lewat \\(v\\).",
            "Benar. Kali di sepanjang satu jalur, jumlah antar jalur yang berbeda.",
            "Jalur yang berbeda dijumlahkan, bukan dikalikan. Mengalikannya memberi satuan yang bahkan tidak konsisten.",
            "Merata-ratakan membuat kasus \\(z = u + v\\) dengan \\(u = v = x\\) memberi 1, padahal jawabannya 2."] },

    { id: "q3", type: "mcq", tag: "calculus",
      stem: "Berapa \\(\\dfrac{d}{dw}(xw - y)^2\\) dengan \\(x\\) dan \\(y\\) konstanta?",
      opts: ["\\(2(xw - y)\\)", "\\(2(xw - y)\\,x\\)", "\\(2x\\)", "\\((xw-y)x\\)"], correct: 1,
      why: ["Ini turunan luarnya saja; turunan dalam terhadap \\(w\\) belum dikalikan.",
            "Benar. Turunan luar \\(2(xw-y)\\), turunan dalam \\(x\\). Faktor \\(x\\) inilah yang paling sering hilang.",
            "Ini mengabaikan isi kurung sama sekali.",
            "Faktor 2 dari aturan pangkat hilang."] },

    { id: "q4", type: "mcq", tag: "dl",
      stem: "Turunan sigmoid adalah \\(\\sigma'(z) = \\sigma(z)(1-\\sigma(z))\\). Berapa nilai maksimumnya, dan apa akibatnya pada jaringan dalam?",
      opts: ["1; tidak ada akibat khusus",
             "0,25; gradien menyusut setidaknya empat kali lipat per lapisan sigmoid",
             "0,5; gradien justru membesar",
             "Tak terbatas; gradien meledak"], correct: 1,
      why: ["Nilai 1 hanya dicapai bila \\(\\sigma(z)(1-\\sigma(z)) = 1\\), yang mustahil karena \\(\\sigma \\in (0,1)\\).",
            "Benar. Maksimum di \\(\\sigma = 0{,}5\\) memberi \\(0{,}5 \\times 0{,}5 = 0{,}25\\). Sepuluh lapisan berarti faktor \\(0{,}25^{10} \\approx 10^{-6}\\): inilah akar vanishing gradient.",
            "0,5 adalah nilai \\(\\sigma\\) saat turunannya maksimum, bukan nilai turunannya.",
            "Turunan sigmoid terbatas; yang meledak justru terjadi pada aktivasi lain atau bobot besar."] },

    { id: "q5", type: "numeric", tag: "calculus",
      stem: "Rangkaian \\(z = wx + b\\), \\(a = \\sigma(z)\\), \\(L = (a - y)^2\\). Diketahui \\(a = 0{,}5\\), \\(y = 1\\), dan \\(x = 4\\). Berapa \\(\\partial L/\\partial w\\)?",
      answer: -1, tol: 0.001, placeholder: "contoh: -1",
      solution: "\\(\\partial L/\\partial a = 2(a-y) = -1\\); \\(\\partial a/\\partial z = a(1-a) = 0{,}25\\); \\(\\partial z/\\partial w = x = 4\\). Hasilnya \\(-1 \\times 0{,}25 \\times 4 = -1\\). Gradien negatif berarti menaikkan \\(w\\) menurunkan loss." },

    { id: "q6", type: "mcq", tag: "python",
      stem: "Saat memeriksa gradien secara numerik dengan float64, mengapa \\(h = 10^{-12}\\) justru memberi hasil lebih buruk daripada \\(h = 10^{-5}\\)?",
      opts: ["Karena \\(h\\) harus selalu lebih besar dari 1",
             "Karena selisih dua bilangan yang nyaris sama kehilangan angka penting, dan galat pembulatan mengalahkan galat aproksimasi",
             "Karena NumPy membulatkan semua nilai di bawah \\(10^{-10}\\) menjadi nol",
             "Karena selisih terpusat hanya berlaku untuk \\(h > 10^{-6}\\)"], correct: 1,
      why: ["Tidak ada syarat semacam itu; \\(h\\) justru harus kecil, hanya tidak terlalu kecil.",
            "Benar. Ada dua sumber galat yang berlawanan arah: aproksimasi mengecil seiring \\(h\\) mengecil, pembulatan membesar. Titik terbaiknya di sekitar \\(10^{-5}\\) sampai \\(10^{-6}\\) untuk double presisi.",
            "NumPy tidak melakukan pembulatan seperti itu; float64 menangani nilai jauh lebih kecil dari \\(10^{-10}\\).",
            "Rumusnya berlaku untuk \\(h\\) berapa pun; yang berubah hanya keseimbangan kedua sumber galat."] }
  ]
};
