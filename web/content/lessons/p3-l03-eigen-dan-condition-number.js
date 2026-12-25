/* ============================================================
   p3-l03-eigen-dan-condition-number
   Kelas konten: fundamental yang tidak lekang waktu.
   ============================================================ */

export default {
  id: "p3-l03-eigen-dan-condition-number",
  title: "Eigenvalue, eigenvector, dan condition number",
  subtitle: "Arah yang bertahan, dan angka yang meramalkan seberapa lambat training Anda",
  estimatedMinutes: 80,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menghitung eigenvalue matriks 2×2 lewat persamaan karakteristik, dengan tangan.</li>
        <li>Menjelaskan eigenvector sebagai arah yang tidak berubah arah di bawah transformasi.</li>
        <li>Menjelaskan mengapa matriks simetris selalu punya eigenvalue nyata dan eigenvector ortogonal.</li>
        <li>Membedakan eigenvalue dan nilai singular, serta tahu kapan masing-masing yang benar.</li>
        <li>Menghubungkan condition number dengan batas learning rate dan laju konvergensi gradient descent.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Vektor, norma, dan dot product (Phase 3 lesson 1), serta pemahaman bahwa matriks memetakan vektor
      ke vektor. Determinan untuk matriks 2×2 juga dipakai. Lesson ini adalah satu dari dua prasyarat langsung
      Gradient Descent; yang satu lagi adalah lesson gradien.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Sebagian besar vektor, ketika dikalikan sebuah matriks, berubah arah sekaligus berubah panjang.
      Tetapi pada hampir setiap matriks ada beberapa arah istimewa yang <em>tidak</em> berubah arah sama
      sekali: hasil transformasinya tetap menunjuk ke arah yang sama, hanya lebih panjang atau lebih pendek.
      Arah seperti itu disebut eigenvector, dan faktor panjangnya disebut eigenvalue.</p>
      <p>Mengapa arah semacam itu layak diburu? Karena ia memberi tahu apa yang sebenarnya dilakukan matriks
      itu. Sebuah transformasi yang tampak rumit — memiringkan, meregangkan, memutar sedikit — ternyata, kalau
      dilihat dari sumbu yang tepat, hanya meregangkan sepanjang beberapa arah. Eigenvector adalah sumbu yang
      tepat itu.</p>
      <p>Lalu ada angka yang lahir dari situ dan ternyata meramalkan nasib training Anda: rasio antara
      regangan terbesar dan terkecil. Bila rasionya 1, permukaan loss bulat sempurna dan gradient descent
      sampai dalam satu langkah. Bila rasionya 1000, permukaannya lembah yang sangat sempit dan sangat panjang,
      dan lintasan gradient descent akan berzigzag menyeberanginya ratusan kali.</p>
      <p>Rasio itu adalah condition number. Ia bukan konsep teoretis: ia adalah penjelasan paling langsung
      mengapa "modelnya tidak mau konvergen" sering kali tidak ada hubungannya dengan model maupun learning
      rate, melainkan dengan bentuk data Anda.</p>
      <p class="muted small">Batas analogi: "arah yang bertahan" menyiratkan arah nyata. Matriks rotasi tidak
      punya satu pun arah nyata yang bertahan — eigenvalue-nya kompleks, dan itu bukan kelainan melainkan
      jawaban yang benar.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Definisi</h3>
      <p>Vektor tak nol \\(v\\) adalah eigenvector dari \\(A\\) dengan eigenvalue \\(\\lambda\\) bila</p>
      $$ A v = \\lambda v $$
      <p>Syarat "tak nol" itu penting: \\(v = 0\\) memenuhi persamaan untuk \\(\\lambda\\) apa pun, jadi
      memasukkannya akan membuat definisinya kosong.</p>

      <h3>Persamaan karakteristik</h3>
      <p>Susun ulang: \\((A - \\lambda I)v = 0\\). Agar ada \\(v\\) tak nol yang memenuhinya, matriks
      \\(A - \\lambda I\\) harus singular, yaitu determinannya nol:</p>
      $$ \\det(A - \\lambda I) = 0 $$
      <p>Untuk \\(A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}\\), ini menjadi</p>
      $$ \\lambda^2 - (a+d)\\lambda + (ad - bc) = 0
         \\quad\\Longrightarrow\\quad
         \\lambda^2 - \\operatorname{tr}(A)\\,\\lambda + \\det(A) = 0 $$
      <p>Jadi untuk matriks 2×2 Anda tidak perlu rumus apa pun selain trace dan determinan:</p>
      $$ \\lambda_{1,2} = \\frac{\\operatorname{tr} \\pm \\sqrt{\\operatorname{tr}^2 - 4\\det}}{2} $$
      <p>Dua identitas yang berlaku untuk ukuran berapa pun dan sangat berguna sebagai pemeriksaan cepat:</p>
      $$ \\sum_i \\lambda_i = \\operatorname{tr}(A), \\qquad \\prod_i \\lambda_i = \\det(A) $$
      <p>Kalau eigenvalue hasil hitungan Anda tidak memenuhi keduanya, hitungannya salah — dan ini jauh lebih
      cepat daripada mengecek ulang seluruh langkah.</p>

      <h3>Ketika diskriminannya negatif</h3>
      <p>Bila \\(\\operatorname{tr}^2 < 4\\det\\), akarnya kompleks dan tidak ada eigenvector nyata. Contoh
      paling bersih adalah rotasi 90°: \\(\\operatorname{tr} = 0\\), \\(\\det = 1\\), jadi
      \\(\\lambda = \\pm i\\). Secara geometris jawabannya jelas sebelum dihitung — rotasi memang tidak
      membiarkan satu arah pun tetap. Eigenvalue kompleks di sini bukan kegagalan metode, melainkan laporan
      yang benar.</p>

      <h3>Matriks simetris: kasus yang kita pedulikan</h3>
      <p>Bila \\(A = A^\\top\\), teorema spektral menjamin dua hal sekaligus: seluruh eigenvalue-nya
      <strong>nyata</strong>, dan eigenvector-nya bisa dipilih saling <strong>ortogonal</strong>. Maka
      \\(A\\) bisa ditulis</p>
      $$ A = Q \\Lambda Q^{\\top}, \\qquad Q^{\\top}Q = I $$
      <p>Mengapa ini relevan: Hessian dari fungsi yang cukup mulus selalu simetris (teorema
      Clairaut–Schwarz, lihat lesson turunan parsial). Jadi setiap pernyataan tentang kelengkungan permukaan
      loss boleh mengandalkan eigenvalue nyata — dan di situlah syarat konvergensi gradient descent berupa
      angka pasti menjadi mungkin.</p>
      <p>Matriks simetris disebut <strong>definit positif</strong> bila seluruh eigenvalue-nya positif. Untuk
      permukaan loss, definit positif di suatu titik kritis berarti titik itu minimum sejati; ada eigenvalue
      negatif berarti saddle point.</p>

      <h3>Condition number, dan dua definisi yang sering tertukar</h3>
      <p>Untuk matriks simetris definit positif:</p>
      $$ \\kappa = \\frac{\\lambda_{\\max}}{\\lambda_{\\min}} $$
      <p>Untuk matriks <em>umum</em>, eigenvalue saja tidak cukup; yang benar adalah rasio nilai singular,</p>
      $$ \\kappa = \\frac{\\sigma_{\\max}}{\\sigma_{\\min}}, \\qquad \\sigma_i = \\sqrt{\\lambda_i(A^{\\top}A)} $$
      <p>Keduanya berimpit bila \\(A\\) simetris definit positif, dan berbeda bila tidak. Visualizer di lab ini
      menghitung keduanya dan menampilkannya terpisah, justru supaya perbedaannya terlihat alih-alih
      disembunyikan.</p>

      <h3>Mengapa angka ini meramalkan nasib training</h3>
      <p>Ambil loss kuadratik \\(J(w) = \\tfrac12 w^\\top A w\\) dengan \\(A\\) simetris definit positif.
      Gradiennya \\(\\nabla J = Aw\\), sehingga satu langkah gradient descent memberi</p>
      $$ w_{t+1} = (I - \\eta A)\\, w_t $$
      <p>Dalam basis eigenvector, iterasi ini terurai menjadi \\(n\\) persamaan skalar yang saling bebas:
      komponen ke-\\(i\\) dikalikan \\((1 - \\eta\\lambda_i)\\) setiap langkah. Supaya semuanya mengecil,
      diperlukan \\(|1 - \\eta\\lambda_i| < 1\\) untuk setiap \\(i\\), yang karena \\(\\lambda_i > 0\\)
      menyederhana menjadi</p>
      $$ 0 < \\eta < \\frac{2}{\\lambda_{\\max}} $$
      <p>Perhatikan apa yang terjadi: batas atas ditentukan oleh \\(\\lambda_{\\max}\\), sedangkan komponen
      yang paling lambat mengecil adalah yang \\(\\lambda_{\\min}\\). Anda terpaksa memakai langkah kecil
      karena arah tercuram, lalu arah terlandai merangkak dengan langkah kecil itu. Dengan learning rate
      optimal \\(\\eta = 2/(\\lambda_{\\max} + \\lambda_{\\min})\\), galat menyusut per iterasi dengan faktor</p>
      $$ \\frac{\\kappa - 1}{\\kappa + 1} $$
      <p>Untuk \\(\\kappa = 1\\) faktornya 0: selesai dalam satu langkah. Untuk \\(\\kappa = 100\\) faktornya
      \\(0{,}980\\), dan untuk \\(\\kappa = 1000\\) faktornya \\(0{,}998\\) — artinya butuh sekitar 1150
      iterasi hanya untuk memotong galat menjadi sepersepuluh. Inilah angka yang dimaksud ketika orang
      mengatakan "normalisasi fitur mempercepat training": ia memperkecil κ.</p>` },

    { type: "visual", title: "Visualisasi", lab: "eigen", html: `
      <p>Visualizer menghitung seluruh angka di panel kanan dari matriks yang Anda atur: eigenvalue dari
      persamaan karakteristik, nilai singular dari eigenvalue \\(A^\\top A\\), dan condition number dari
      rasio keduanya. Elips yang digambar adalah citra lingkaran satuan yang dipetakan titik demi titik,
      bukan elips yang digambar agar terlihat mirip.</p>
      <p>Tiga hal yang harus Anda lihat sendiri sebelum lanjut:</p>
      <ol class="steps small">
        <li>Pada <em>Simetris definit positif</em>, kedua garis eigenvector saling tegak lurus dan berimpit
          dengan sumbu panjang serta pendek elips. Itulah teorema spektral, terlihat langsung.</li>
        <li>Pada <em>Geser (shear)</em>, eigenvalue-nya nyata tetapi kedua eigenvector <em>tidak</em> tegak
          lurus, dan κ dari nilai singular tidak sama dengan rasio eigenvalue. Ini kasus yang membuktikan
          mengapa dua definisi κ perlu dibedakan.</li>
        <li>Pada <em>Buruk terkondisi</em>, bandingkan nilai κ dengan batas learning rate yang muncul di panel,
          lalu buka simulator gradient descent dan setel keanisotropan κ ke angka yang sama. Zigzag yang Anda
          lihat di sana adalah akibat langsung dari angka yang Anda baca di sini.</li>
      </ol>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
      lab: "python/p3-l03-eigen-dan-condition-number", html: `
      <p>Di laboratorium Anda akan menghitung eigenvalue 2×2 dari trace dan determinan, lalu memverifikasinya
      terhadap <code>np.linalg.eigvals</code>. Tujuannya bukan menyaingi NumPy, melainkan memastikan Anda bisa
      memeriksa hasil NumPy ketika angkanya mencurigakan — dan itu terjadi lebih sering daripada yang dikira,
      terutama pada matriks yang nyaris singular.</p>
      <p>Pengujian terakhir membandingkan laju konvergensi gradient descent yang benar-benar dijalankan dengan
      prediksi \\((\\kappa-1)/(\\kappa+1)\\). Kalau keduanya cocok, Anda baru saja memverifikasi teori dari
      bagian matematika dengan eksperimen Anda sendiri.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Diagnosis training yang lambat.</strong> Loss turun hampir lurus dan sangat lambat meski
        learning rate sudah dinaikkan sampai nyaris divergen: gejala κ besar, bukan gejala learning rate.</li>
        <li><strong>PCA.</strong> Komponen utama adalah eigenvector dari matriks kovarians, dan eigenvalue-nya
        adalah varians yang dijelaskan tiap komponen. Materi Phase 3 lesson 11.</li>
        <li><strong>PageRank.</strong> Peringkat halaman adalah eigenvector dominan dari matriks transisi.</li>
        <li><strong>Stabilitas numerik.</strong> Condition number memberi tahu berapa banyak angka penting yang
        hilang saat menyelesaikan \\(Ax = b\\): sekitar \\(\\log_{10}\\kappa\\) digit.</li>
        <li><strong>Spectral norm dan Lipschitz.</strong> \\(\\sigma_{\\max}\\) adalah faktor pembesaran
        terbesar sebuah lapisan linear, dan itulah yang dibatasi oleh spectral normalization pada GAN.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>Eigenvalue bukan nilai singular, dan memakai yang salah menghasilkan
      angka yang terlihat masuk akal.</strong> Untuk matriks simetris definit positif keduanya berimpit, dan
      itulah sebabnya kekeliruan ini bertahan lama: sebagian besar contoh di buku teks kebetulan simetris.
      Pada matriks asimetris, rasio eigenvalue bisa memberi κ yang jauh terlalu kecil, dan Anda akan menyangka
      sistemnya terkondisi baik padahal tidak.</div>
      <ul>
        <li><strong>Mengira setiap matriks punya eigenvector nyata.</strong> Rotasi tidak punya. Diskriminan
        negatif adalah jawabannya, bukan kegagalannya.</li>
        <li><strong>Mengira eigenvector itu tunggal.</strong> Kelipatan eigenvector mana pun tetap eigenvector,
        termasuk kelipatan negatif. Library boleh mengembalikan \\(v\\) atau \\(-v\\), dan membandingkan hasil
        dua library tanpa memperhitungkan tanda akan memberi kesimpulan keliru.</li>
        <li><strong>Mengira eigenvalue besar selalu berarti buruk.</strong> Yang menentukan laju konvergensi
        adalah rasionya, bukan besarnya. Matriks \\(1000 \\cdot I\\) punya eigenvalue raksasa dan
        \\(\\kappa = 1\\): permukaannya bulat sempurna, dan hanya learning rate yang perlu diperkecil.</li>
        <li><strong>Mengira κ bisa dibandingkan antar-masalah.</strong> κ bergantung pada satuan dan
        penyekalaan fitur. Angka 50 bisa berarti "baik" pada satu dataset dan "sudah distandardisasi tetapi
        tetap buruk" pada yang lain.</li>
        <li><strong>Mengabaikan akibat numerik.</strong> Ketika κ mendekati \\(1/\\varepsilon_{\\text{mesin}}\\)
        (sekitar \\(10^{16}\\) untuk float64), hasil <code>solve</code> boleh jadi tidak punya satu pun digit
        yang benar — tanpa satu pun pesan peringatan.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Definisi</td><td class="mono">Av = λv, dengan v ≠ 0</td></tr>
          <tr><td>Persamaan karakteristik</td><td class="mono">det(A − λI) = 0</td></tr>
          <tr><td>Untuk 2×2</td><td class="mono">λ² − tr·λ + det = 0</td></tr>
          <tr><td>Pemeriksaan cepat</td><td class="mono">Σλᵢ = tr(A), Πλᵢ = det(A)</td></tr>
          <tr><td>Diskriminan negatif</td><td>eigenvalue kompleks, tidak ada arah nyata yang bertahan</td></tr>
          <tr><td>Matriks simetris</td><td class="mono">A = QΛQᵀ; λ nyata, eigenvector ortogonal</td></tr>
          <tr><td>Definit positif</td><td class="mono">semua λᵢ &gt; 0 ⇒ titik kritis adalah minimum</td></tr>
          <tr><td>Nilai singular</td><td class="mono">σᵢ = √(λᵢ(AᵀA))</td></tr>
          <tr><td>κ (umum)</td><td class="mono">σmax / σmin</td></tr>
          <tr><td>κ (simetris def. pos.)</td><td class="mono">λmax / λmin</td></tr>
          <tr><td>Batas learning rate</td><td class="mono">0 &lt; η &lt; 2/λmax</td></tr>
          <tr><td>η optimal</td><td class="mono">2/(λmax + λmin)</td></tr>
          <tr><td>Laju konvergensi</td><td class="mono">(κ − 1)/(κ + 1) per iterasi</td></tr>
          <tr><td>Digit yang hilang</td><td class="mono">≈ log₁₀ κ</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Strang. <em>Introduction to Linear Algebra</em>, edisi ke-5, Wellesley-Cambridge 2016, bab 6.
          <span class="muted">Buku teks standar.</span></li>
        <li>Trefethen, Bau. <em>Numerical Linear Algebra</em>, SIAM 1997, kuliah 12 dan 24
          (condition number dan stabilitas). <span class="muted">Buku teks, peer-reviewed.</span></li>
        <li>Boyd, Vandenberghe. <em>Convex Optimization</em>, Cambridge University Press 2004, bagian 9.3
          (laju konvergensi gradient descent sebagai fungsi κ). <span class="muted">Buku teks, peer-reviewed.</span></li>
        <li>Miyato dkk. <em>Spectral Normalization for Generative Adversarial Networks</em>, ICLR 2018.
          <span class="muted">Konferensi, peer-reviewed; contoh σmax sebagai kendala nyata.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p3-l03-eigen",
    label: "Eigenvalue 2×2 dan laju konvergensi",
    filename: "eigen.py",
    clearNames: ["eig2x2", "kappa_sym"],
    intro: `<p>Hitung eigenvalue 2×2 dari trace dan determinan, lalu buktikan sendiri bahwa laju konvergensi
      gradient descent yang benar-benar dijalankan cocok dengan prediksi \\((\\kappa-1)/(\\kappa+1)\\).
      Pengujian terakhir adalah verifikasi eksperimental terhadap teori di bagian matematika.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>eig2x2(A)</code> dan <code>kappa_sym(A)</code>.
      <code>eig2x2</code> harus mengembalikan <code>None</code> bila eigenvalue-nya kompleks.`,
    testList: [
      "Kedua fungsi terdefinisi",
      "Eigenvalue matriks diagonal benar",
      "Eigenvalue cocok dengan <code>np.linalg.eigvals</code>",
      "Rotasi dikenali sebagai kompleks (mengembalikan None)",
      "Identitas Σλ = tr dan Πλ = det terpenuhi",
      "κ cocok dengan laju konvergensi gradient descent yang dijalankan"
    ],
    onPass: `<strong>Lulus.</strong> Pengujian terakhir menjalankan gradient descent sungguhan lalu mengukur
      faktor penyusutan galat per iterasi, dan mencocokkannya dengan \\((\\kappa-1)/(\\kappa+1)\\). Teori dan
      eksperimen bertemu, dan Anda yang mempertemukannya.`,
    starter: `import numpy as np


def eig2x2(A):
    """
    A : ndarray (2, 2)
    Kembalikan tuple (lambda_besar, lambda_kecil) bila eigenvalue-nya
    nyata, atau None bila kompleks.

    Petunjuk: tr = a + d, det = ad - bc,
              disc = tr**2 - 4*det,
              lambda = (tr +/- sqrt(disc)) / 2
    """
    A = np.asarray(A, dtype=float)
    # TODO
    pass


def kappa_sym(A):
    """
    A : ndarray (2, 2) simetris definit positif
    Kembalikan condition number lambda_max / lambda_min sebagai float.
    Kembalikan float('inf') bila lambda_min <= 0.
    """
    # TODO
    pass


# Coba sendiri:
print(eig2x2(np.array([[2.0, 0.0], [0.0, 0.5]])))      # (2.0, 0.5)
print(eig2x2(np.array([[0.0, -1.0], [1.0, 0.0]])))      # None (rotasi 90 derajat)
print(kappa_sym(np.array([[3.0, 0.0], [0.0, 0.15]])))   # 20.0
`,
    solution: `import numpy as np


def eig2x2(A):
    A = np.asarray(A, dtype=float)
    a, b = A[0, 0], A[0, 1]
    c, d = A[1, 0], A[1, 1]
    tr = a + d
    det = a * d - b * c
    disc = tr * tr - 4.0 * det
    if disc < 0.0:
        return None
    s = np.sqrt(disc)
    return ((tr + s) / 2.0, (tr - s) / 2.0)


def kappa_sym(A):
    r = eig2x2(A)
    if r is None:
        return float('inf')
    hi, lo = r
    if lo <= 0.0:
        return float('inf')
    return float(hi / lo)
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_e = globals().get("eig2x2", None)
_k = globals().get("kappa_sym", None)
_check("kedua fungsi terdefinisi", _e is not None and _k is not None,
       "eig2x2=%s, kappa_sym=%s" % (_e is not None, _k is not None))

if _e is not None and _k is not None:
    _D = np.array([[2.0, 0.0], [0.0, 0.5]])
    _r = _e(_D)
    _ok1 = _r is not None and abs(_r[0] - 2.0) < 1e-9 and abs(_r[1] - 0.5) < 1e-9
    _check("eigenvalue matriks diagonal benar", _ok1, "didapat " + str(_r))

    _S = np.array([[2.0, 0.9], [0.9, 1.2]])
    _r2 = _e(_S)
    if _r2 is None:
        _check("eigenvalue cocok dengan np.linalg.eigvals", False, "mengembalikan None untuk matriks simetris")
        _check("identitas trace dan determinan terpenuhi", False, "mengembalikan None")
    else:
        _ref = np.sort(np.real(np.linalg.eigvals(_S)))[::-1]
        _got = np.array([_r2[0], _r2[1]])
        _err = float(np.max(np.abs(_got - _ref)))
        _check("eigenvalue cocok dengan np.linalg.eigvals", _err < 1e-9,
               "galat maks %.3e (acuan %s)" % (_err, np.round(_ref, 6)))
        _st = abs((_r2[0] + _r2[1]) - np.trace(_S))
        _sd = abs((_r2[0] * _r2[1]) - np.linalg.det(_S))
        _check("identitas trace dan determinan terpenuhi", _st < 1e-9 and _sd < 1e-9,
               "selisih trace %.3e, selisih det %.3e" % (_st, _sd))

    _R = np.array([[0.0, -1.0], [1.0, 0.0]])
    _check("rotasi dikenali sebagai kompleks (mengembalikan None)", _e(_R) is None,
           "didapat " + str(_e(_R)))

    # Verifikasi eksperimental: jalankan gradient descent sungguhan pada
    # J(w) = 0.5 w' A w, ukur faktor penyusutan, bandingkan dengan (k-1)/(k+1).
    _A = np.array([[4.0, 0.0], [0.0, 0.25]])
    _kap = float(_k(_A))
    _r3 = _e(_A)
    _lmax, _lmin = _r3 if _r3 else (None, None)
    if _lmax is None:
        _check("kappa cocok dengan laju konvergensi gradient descent yang dijalankan", False, "eigenvalue gagal dihitung")
    else:
        _eta = 2.0 / (_lmax + _lmin)              # learning rate optimal
        _w = np.array([1.0, 1.0])
        _errs = []
        for _ in range(60):
            _w = _w - _eta * (_A @ _w)
            _errs.append(float(np.linalg.norm(_w)))
        # rasio penyusutan asimtotik, diukur dari iterasi belakangan
        _ratio = _errs[-1] / _errs[-2]
        _pred = (_kap - 1.0) / (_kap + 1.0)
        _ok = abs(_ratio - _pred) < 1e-3 and abs(_kap - 16.0) < 1e-9
        _check("kappa cocok dengan laju konvergensi gradient descent yang dijalankan", _ok,
               "kappa=%.4f, rasio terukur=%.6f, prediksi=%.6f" % (_kap, _ratio, _pred))

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "numeric", tag: "linalg",
      stem: "Matriks \\(A = \\begin{bmatrix} 3 & 1 \\\\ 1 & 3 \\end{bmatrix}\\). Berapa eigenvalue terbesarnya?",
      answer: 4, tol: 0.001, placeholder: "contoh: 4",
      solution: "\\(\\operatorname{tr} = 6\\), \\(\\det = 9 - 1 = 8\\), jadi \\(\\lambda^2 - 6\\lambda + 8 = 0\\) memberi \\(\\lambda = 4\\) dan \\(2\\). Periksa: \\(4+2=6=\\operatorname{tr}\\) dan \\(4\\times2=8=\\det\\)." },

    { id: "q2", type: "numeric", tag: "optim",
      stem: "Hessian loss kuadratik punya \\(\\lambda_{\\max} = 8\\) dan \\(\\lambda_{\\min} = 2\\). Berapa batas atas learning rate agar iterasi tetap konvergen?",
      answer: 0.25, tol: 0.0001, placeholder: "contoh: 0.25",
      solution: "Syaratnya \\(\\eta < 2/\\lambda_{\\max} = 2/8 = 0{,}25\\). Perhatikan bahwa \\(\\lambda_{\\min}\\) tidak ikut menentukan batas atas; ia menentukan seberapa lambat arah terlandai bergerak." },

    { id: "q3", type: "mcq", tag: "linalg",
      stem: "Mengapa matriks rotasi 90° tidak punya eigenvector nyata?",
      opts: ["Karena determinannya nol",
             "Karena tidak ada satu arah pun yang dipertahankan oleh rotasi, dan diskriminan \\(\\operatorname{tr}^2 - 4\\det\\) memang negatif",
             "Karena matriksnya tidak simetris, dan matriks asimetris tidak pernah punya eigenvalue nyata",
             "Karena eigenvalue-nya nol"], correct: 1,
      why: ["Determinan rotasi adalah 1, bukan nol; rotasi justru tidak membuang informasi apa pun.",
            "Benar. Untuk rotasi 90°: \\(\\operatorname{tr}=0\\), \\(\\det=1\\), diskriminannya \\(-4\\). Geometri dan aljabar memberi jawaban yang sama.",
            "Matriks asimetris bisa punya eigenvalue nyata; matriks geser (shear) adalah contohnya.",
            "Eigenvalue-nya \\(\\pm i\\), bukan nol."] },

    { id: "q4", type: "mcq", tag: "linalg",
      stem: "Kapan condition number harus dihitung dari nilai singular, bukan dari eigenvalue?",
      opts: ["Selalu sama saja, keduanya identik",
             "Ketika matriksnya tidak simetris definit positif — pada matriks umum, rasio eigenvalue bisa memberi κ yang jauh terlalu kecil",
             "Hanya ketika matriksnya berukuran lebih dari 3×3",
             "Hanya ketika eigenvalue-nya negatif"], correct: 1,
      why: ["Keduanya berimpit hanya untuk matriks simetris definit positif, dan itulah sumber kekeliruan yang bertahan lama.",
            "Benar. Definisi κ yang benar untuk matriks umum adalah \\(\\sigma_{\\max}/\\sigma_{\\min}\\). Matriks geser memperlihatkan perbedaannya dengan jelas.",
            "Ukuran matriks tidak relevan; yang relevan sifat simetrisnya.",
            "Eigenvalue negatif memang membuat rasio eigenvalue tidak bermakna, tetapi masalahnya lebih luas daripada itu."] },

    { id: "q5", type: "mcq", tag: "optim",
      stem: "Dua permukaan loss: yang pertama \\(\\kappa = 1\\) dengan \\(\\lambda = 1000\\) di kedua arah, yang kedua \\(\\kappa = 1000\\) dengan \\(\\lambda\\) antara 1 dan 1000. Mana yang lebih sulit dioptimasi, dan mengapa?",
      opts: ["Yang pertama, karena eigenvalue-nya besar",
             "Yang kedua, karena laju konvergensi ditentukan rasio: 0,998 per iterasi melawan 0 per iterasi",
             "Sama sulitnya, karena λmax keduanya sama",
             "Yang pertama, karena batas learning rate-nya lebih kecil"], correct: 1,
      why: ["Eigenvalue besar hanya menuntut learning rate kecil; permukaannya tetap bulat sempurna dan selesai dalam satu langkah.",
            "Benar. Untuk \\(\\kappa=1\\) faktornya \\((1-1)/(1+1)=0\\) — satu langkah selesai. Untuk \\(\\kappa=1000\\) faktornya \\(0{,}998\\), butuh sekitar 1150 iterasi untuk memotong galat sepersepuluh.",
            "λmax menentukan batas learning rate, bukan jumlah iterasi yang dibutuhkan.",
            "Batas learning rate keduanya sama karena λmax keduanya 1000; yang berbeda adalah jumlah iterasinya."] },

    { id: "q6", type: "mcq", tag: "python",
      stem: "Menyelesaikan \\(Ax = b\\) dengan float64 pada matriks yang \\(\\kappa \\approx 10^{14}\\). Apa yang realistis Anda harapkan?",
      opts: ["Hasilnya tetap akurat sampai 15 digit",
             "Sekitar 14 digit presisi hilang, menyisakan satu sampai dua digit yang bisa dipercaya, dan biasanya tanpa pesan peringatan apa pun",
             "NumPy akan melempar exception",
             "Hasilnya pasti seluruhnya salah dan berisi nan"], correct: 1,
      why: ["float64 hanya punya sekitar 16 digit desimal; κ sebesar itu memakan hampir semuanya.",
            "Benar. Aturan praktisnya sekitar \\(\\log_{10}\\kappa\\) digit hilang. Yang berbahaya: hasilnya tetap berupa angka yang kelihatan wajar, tanpa peringatan.",
            "<code>np.linalg.solve</code> hanya melempar exception untuk matriks yang benar-benar singular, bukan yang nyaris singular.",
            "Hasilnya bukan nan dan tidak seluruhnya salah; justru itulah yang membuatnya berbahaya."] }
  ]
};
