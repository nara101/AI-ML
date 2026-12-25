/* ============================================================
   p3-l01-vektor-dan-dot-product
   Kelas konten: fundamental yang tidak lekang waktu.
   ============================================================ */

export default {
  id: "p3-l01-vektor-dan-dot-product",
  title: "Vektor, norma, dan dot product sebagai proyeksi",
  subtitle: "Satu operasi yang muncul di setiap lapisan setiap model",
  estimatedMinutes: 70,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menghitung norma L1, L2, dan L∞, serta menjelaskan kapan masing-masing dipakai.</li>
        <li>Menjelaskan dot product dalam dua bahasa sekaligus: aljabar dan geometri.</li>
        <li>Menurunkan rumus proyeksi dan membaca dot product sebagai "seberapa banyak satu arah ada di arah lain".</li>
        <li>Menghitung cosine similarity dan menjelaskan mengapa ia mengabaikan panjang.</li>
        <li>Menjelaskan mengapa normalisasi fitur mengubah geometri permukaan loss, bukan sekadar skalanya.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Tidak ada prasyarat matematika selain aritmetika dan teorema Pythagoras. Jika tes diagnostik menandai
      Aljabar Linear sebagai <strong>dikuasai</strong>, lewati Intuisi dan Matematika, dan langsung ke bagian
      jebakan serta laboratorium — di situlah salah paham yang paling bertahan biasanya tersembunyi.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Dot product punya dua wajah yang menjelaskan hal berbeda, dan sebagian besar kebingungan datang dari
      hanya mengenal satu di antaranya.</p>
      <p><strong>Wajah aljabar:</strong> kalikan pasangan komponen, jumlahkan. Mekanis, cepat, dan tidak
      menjelaskan apa-apa tentang maknanya.</p>
      <p><strong>Wajah geometri:</strong> \\(a^\\top b\\) mengukur seberapa banyak \\(a\\) menunjuk ke arah yang
      sama dengan \\(b\\), dikalikan panjang keduanya. Positif berarti sehaluan, nol berarti tegak lurus,
      negatif berarti berlawanan.</p>
      <p>Analogi yang berguna: bayangkan \\(b\\) sebagai berkas cahaya matahari dan \\(a\\) sebagai tongkat.
      Dot product sebanding dengan panjang bayangan tongkat pada arah sinarnya. Tongkat yang tegak lurus sinar
      tidak memberi bayangan ke arah itu sama sekali — dot product-nya nol.</p>
      <p>Mengapa ini penting sampai muncul di setiap lapisan model: baris pertama setiap jaringan saraf adalah
      \\(z = w^\\top x + b\\), dan itu adalah dot product. Neuron tidak melakukan hal rumit; ia hanya bertanya
      "seberapa mirip masukan ini dengan pola yang saya cari", lalu menjawab dengan satu angka.</p>
      <p class="muted small">Batas analogi: bayangan menyiratkan ruang tiga dimensi yang bisa dilihat.
      Embedding teks hidup di ratusan atau ribuan dimensi, tempat intuisi visual gagal total — tetapi
      aritmetikanya identik.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Norma: tiga cara mengukur panjang</h3>
      <p>Untuk \\(x \\in \\mathbb{R}^n\\):</p>
      $$ \\lVert x \\rVert_1 = \\sum_i |x_i|, \\qquad
         \\lVert x \\rVert_2 = \\sqrt{\\sum_i x_i^2}, \\qquad
         \\lVert x \\rVert_\\infty = \\max_i |x_i| $$
      <p>Ketiganya memenuhi aksioma norma, tetapi bentuk "bola satuan"-nya berbeda: L2 memberi lingkaran,
      L1 memberi belah ketupat dengan sudut tajam di sumbu, L∞ memberi persegi. Bentuk itu bukan hiasan.
      Sudut tajam L1 tepat berada di sumbu, tempat sebagian koordinat bernilai nol, dan itulah alasan
      geometris mengapa regularisasi L1 menghasilkan bobot yang jarang (<em>sparse</em>) sementara L2 tidak.
      Argumen lengkapnya di Phase 5 lesson 5; akarnya ada di sini.</p>

      <h3>Dot product: dua definisi, satu nilai</h3>
      $$ a^{\\top}b = \\sum_{i=1}^{n} a_i b_i = \\lVert a \\rVert\\,\\lVert b \\rVert \\cos\\theta $$
      <p>Kesamaan kedua bentuk itu adalah teorema, bukan definisi, dan dibuktikan dengan hukum kosinus.
      Konsekuensi praktisnya: sudut antara dua vektor bisa dihitung tanpa pernah menggambar apa pun.</p>

      <h3>Proyeksi</h3>
      <p>Proyeksi \\(a\\) pada arah \\(b\\) adalah</p>
      $$ \\operatorname{proj}_b a = \\frac{a^{\\top}b}{\\lVert b \\rVert^2}\\, b $$
      <p>Pecahannya adalah skalar yang mengatakan "berapa kali \\(b\\)", dan \\(b\\) di ujung mengembalikannya
      menjadi vektor. Panjang proyeksinya \\(a^\\top b / \\lVert b \\rVert\\) — inilah "panjang bayangan" dari
      analogi di atas, sekarang dalam bentuk rumus.</p>
      <p>Satu kasus khusus yang akan terus muncul: bila \\(\\lVert b \\rVert = 1\\), proyeksinya menyederhana
      menjadi \\((a^\\top b)\\,b\\). Itulah sebabnya vektor satuan muncul di mana-mana: ia membuang pembagi.</p>

      <h3>Cosine similarity</h3>
      $$ \\cos\\theta = \\frac{a^{\\top}b}{\\lVert a \\rVert\\,\\lVert b \\rVert} \\in [-1, 1] $$
      <p>Ukuran ini sengaja membuang informasi panjang dan menyisakan arah saja. Untuk embedding teks itu
      biasanya yang diinginkan: dokumen panjang punya vektor bernorma besar, tetapi panjang dokumen bukan
      ukuran relevansi. Dua dokumen tentang topik yang sama menunjuk ke arah yang sama meski satu sepuluh kali
      lebih panjang.</p>
      <p>Hubungan dengan jarak Euclidean pantas dicatat, karena sering disalahpahami sebagai dua ukuran yang
      tak berhubungan. Untuk vektor yang sudah dinormalkan (\\(\\lVert a \\rVert = \\lVert b \\rVert = 1\\)):</p>
      $$ \\lVert a - b \\rVert^2 = 2 - 2\\,a^{\\top}b $$
      <p>Jadi pada bola satuan, mengurutkan menurut cosine similarity dan menurut jarak Euclidean menghasilkan
      urutan yang <em>sama persis</em>. Perbedaannya baru muncul ketika vektornya tidak dinormalkan.</p>

      <h3>Ketaksamaan Cauchy–Schwarz</h3>
      $$ |a^{\\top}b| \\le \\lVert a \\rVert\\,\\lVert b \\rVert $$
      <p>Terlihat seperti kuriositas, tetapi inilah yang membuktikan bahwa negatif gradien adalah arah
      penurunan tercuram (Phase 3 lesson 5), dan yang menjamin \\(\\cos\\theta\\) tidak pernah keluar dari
      \\([-1,1]\\). Kesamaan tercapai tepat ketika kedua vektor sejajar.</p>

      <h3>Mengapa penyekalaan fitur bukan ritual</h3>
      <p>Misalkan fitur pertama bersatuan rupiah (orde \\(10^7\\)) dan fitur kedua bersatuan tahun (orde
      \\(10^1\\)). Kolom \\(X^\\top X\\) yang dihasilkan punya elemen diagonal yang berbeda sekitar 12 orde
      besaran. Eigenvalue-nya ikut terpisah sejauh itu, condition number menjadi raksasa, dan permukaan loss
      berubah menjadi lembah yang sangat sempit.</p>
      <p>Perhatikan bahwa yang rusak bukan "skala angkanya", melainkan <em>bentuk geometris</em> permukaan
      yang dioptimasi. Itulah sebabnya standardisasi bukan kosmetik: ia memperbaiki geometri, dan perbaikan itu
      bisa diukur sebagai penurunan κ. Lesson eigenvalue menunjukkan cara mengukurnya.</p>` },

    { type: "visual", title: "Visualisasi", lab: "eigen", html: `
      <p>Di visualizer transformasi linear, vektor uji hitam adalah \\(v\\) dan panah oranye adalah \\(Av\\).
      Setiap komponen \\(Av\\) adalah dot product antara satu baris \\(A\\) dan \\(v\\) — jadi yang Anda lihat
      bergerak di layar secara harfiah adalah dua dot product yang dihitung ulang setiap kali Anda mengklik.</p>
      <p>Satu hal untuk dicoba: pilih <em>Identitas</em>, lalu klik di beberapa tempat. Panah oranye selalu
      menimpa panah hitam, karena \\(Iv = v\\). Lalu pilih <em>Peregangan sumbu</em> dan klik tepat di sumbu
      datar: panahnya tetap searah, hanya berubah panjang. Itulah definisi eigenvector, dilihat sebelum
      namanya diperkenalkan.</p>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
      lab: "python/p3-l01-vektor-dan-dot-product", html: `
      <p>Di laboratorium Anda akan menulis proyeksi dan cosine similarity, lalu membuktikan secara numerik
      dua klaim dari bagian matematika: bahwa sisa setelah proyeksi selalu tegak lurus terhadap arah proyeksi,
      dan bahwa pada vektor ternormalkan urutan menurut cosine sama dengan urutan menurut jarak Euclidean.</p>
      <p>Klaim kedua itu yang paling berguna secara praktis: ia yang menjelaskan mengapa indeks vektor pada
      sistem RAG bisa memakai dot product sebagai ganti cosine, asalkan vektornya dinormalkan lebih dulu —
      dan dot product jauh lebih murah dihitung.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Setiap lapisan jaringan saraf.</strong> \\(z = Wx + b\\) adalah sekumpulan dot product
        yang dihitung sekaligus sebagai perkalian matriks.</li>
        <li><strong>Attention.</strong> Skor attention adalah dot product antara query dan key, dibagi
        \\(\\sqrt{d_k}\\) supaya variansnya tidak membesar seiring dimensi. Materi Phase 10.</li>
        <li><strong>Pencarian semantik dan RAG.</strong> Kemiripan dokumen dihitung dengan cosine similarity
        antar-embedding. Materi Phase 11.</li>
        <li><strong>Sistem rekomendasi.</strong> Matrix factorization memprediksi rating sebagai dot product
        antara vektor pengguna dan vektor item.</li>
        <li><strong>Regularisasi.</strong> Penalti L2 adalah \\(\\lVert w \\rVert_2^2\\), penalti L1 adalah
        \\(\\lVert w \\rVert_1\\). Pilihan norma menentukan apakah bobot menjadi kecil atau menjadi nol.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>Cosine similarity tinggi tidak berarti "mirip" dalam arti yang
      Anda maksud.</strong> Ia hanya berarti kedua vektor menunjuk ke arah yang sama di ruang yang dibuat oleh
      model embedding tertentu. Dua kalimat dengan makna berlawanan bisa punya cosine tinggi kalau topik dan
      gaya bahasanya sama. Kegagalan retrieval yang paling membingungkan di Phase 11 hampir selalu berakar di
      sini, bukan di kodenya.</div>
      <ul>
        <li><strong>Mengira dot product besar berarti sudut kecil.</strong> Dot product mencampur sudut dan
        panjang. Vektor panjang dengan sudut 80° bisa mengalahkan vektor pendek dengan sudut 10°. Kalau yang
        Anda maksud memang kemiripan arah, pakai cosine.</li>
        <li><strong>Lupa <code>np.dot</code> pada array 2-D bukan dot product.</strong> Ia menjadi perkalian
        matriks. Untuk vektor pakai <code>a @ b</code> atau <code>np.dot</code> pada array 1-D; untuk kejelasan
        pada array berdimensi lebih, <code>np.einsum</code> atau <code>np.tensordot</code>.</li>
        <li><strong>Mengira <code>norm</code> selalu berarti L2.</strong> <code>np.linalg.norm(x, ord=1)</code>
        memberi L1, dan pada matriks nilai bawaannya adalah norma Frobenius, bukan norma operator. Salah baca
        di sini menghasilkan angka yang terlihat masuk akal tetapi mengukur hal lain.</li>
        <li><strong>Menormalkan vektor nol.</strong> Pembagian dengan nol menghasilkan <code>nan</code> yang
        kemudian menyebar ke seluruh perhitungan tanpa pesan error. Selalu jaga kasus ini.</li>
        <li><strong>Mengira jarak Euclidean dan cosine selalu berbeda urutannya.</strong> Pada vektor
        ternormalkan keduanya menghasilkan urutan yang sama persis, karena
        \\(\\lVert a-b\\rVert^2 = 2 - 2a^\\top b\\). Mengetahui ini menghemat banyak perdebatan tak perlu.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Dot product (aljabar)</td><td class="mono">aᵀb = Σ aᵢbᵢ</td></tr>
          <tr><td>Dot product (geometri)</td><td class="mono">aᵀb = ‖a‖‖b‖cos θ</td></tr>
          <tr><td>Norma L2</td><td class="mono">‖x‖₂ = √(Σ xᵢ²)</td></tr>
          <tr><td>Norma L1</td><td class="mono">‖x‖₁ = Σ |xᵢ|, bola satuannya bersudut tajam di sumbu</td></tr>
          <tr><td>Proyeksi</td><td class="mono">proj_b a = (aᵀb / ‖b‖²) b</td></tr>
          <tr><td>Panjang proyeksi</td><td class="mono">aᵀb / ‖b‖</td></tr>
          <tr><td>Cosine similarity</td><td class="mono">aᵀb / (‖a‖‖b‖) ∈ [−1, 1]</td></tr>
          <tr><td>Pada vektor satuan</td><td class="mono">‖a − b‖² = 2 − 2aᵀb</td></tr>
          <tr><td>Cauchy–Schwarz</td><td class="mono">|aᵀb| ≤ ‖a‖‖b‖</td></tr>
          <tr><td>Tegak lurus</td><td class="mono">aᵀb = 0</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Strang. <em>Introduction to Linear Algebra</em>, edisi ke-5, Wellesley-Cambridge 2016, bab 1.
          <span class="muted">Buku teks standar.</span></li>
        <li>Deisenroth, Faisal, Ong. <em>Mathematics for Machine Learning</em>, Cambridge University Press 2020,
          bab 3 (geometri analitik). <span class="muted">Buku teks, tersedia gratis dari penerbit.</span></li>
        <li>Vaswani dkk. <em>Attention Is All You Need</em>, NeurIPS 2017, bagian 3.2.1 tentang penskalaan
          \\(1/\\sqrt{d_k}\\). <span class="muted">Konferensi, peer-reviewed.</span></li>
        <li>Dokumentasi NumPy, <code>numpy.linalg.norm</code> dan <code>numpy.dot</code>.
          <span class="muted">Dokumentasi resmi; rujukan untuk perilaku <code>ord</code> dan array 2-D.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p3-l01-proyeksi",
    label: "Proyeksi dan cosine similarity",
    filename: "proyeksi.py",
    clearNames: ["project", "cosine_sim"],
    intro: `<p>Dua fungsi pendek, lalu dua klaim dari bagian matematika dibuktikan secara numerik oleh
      pengujiannya: sisa setelah proyeksi tegak lurus terhadap arah proyeksi, dan pada vektor ternormalkan
      urutan cosine sama dengan urutan jarak Euclidean.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>project(a, b)</code> dan <code>cosine_sim(a, b)</code>.
      Keduanya harus menangani vektor nol tanpa menghasilkan <code>nan</code>.`,
    testList: [
      "Kedua fungsi terdefinisi",
      "Proyeksi pada sumbu datar membuang komponen tegak",
      "Sisa setelah proyeksi tegak lurus terhadap b",
      "Proyeksi pada vektor nol mengembalikan vektor nol",
      "Cosine vektor sejajar bernilai 1, berlawanan bernilai −1",
      "Urutan cosine sama dengan urutan jarak pada vektor ternormalkan"
    ],
    onPass: `<strong>Lulus.</strong> Pengujian terakhir adalah alasan teknis mengapa indeks vektor di sistem
      RAG boleh memakai dot product sebagai ganti cosine, asalkan embedding-nya dinormalkan lebih dulu —
      dan dot product jauh lebih murah.`,
    starter: `import numpy as np


def project(a, b):
    """
    Kembalikan proyeksi vektor a pada arah b, sebagai ndarray
    dengan bentuk yang sama seperti a.

    Petunjuk: (a . b / ||b||^2) * b
    Jaga kasus ||b|| == 0: kembalikan vektor nol, bukan nan.
    """
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    # TODO
    pass


def cosine_sim(a, b):
    """
    Kembalikan cosine similarity antara a dan b sebagai float.
    Jaga kasus salah satu bernorma nol: kembalikan 0.0.
    """
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    # TODO
    pass


# Coba sendiri:
print("proyeksi:", project([3.0, 4.0], [1.0, 0.0]))   # harus [3. 0.]
print("cosine  :", cosine_sim([1.0, 0.0], [0.0, 1.0]))  # harus 0.0
`,
    solution: `import numpy as np


def project(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    denom = float(b @ b)
    if denom == 0.0:
        return np.zeros_like(a)
    return (float(a @ b) / denom) * b


def cosine_sim(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    na = float(np.linalg.norm(a))
    nb = float(np.linalg.norm(b))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return float((a @ b) / (na * nb))
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_p = globals().get("project", None)
_c = globals().get("cosine_sim", None)
_check("kedua fungsi terdefinisi", _p is not None and _c is not None,
       "project=%s, cosine_sim=%s" % (_p is not None, _c is not None))

if _p is not None and _c is not None:
    _a = np.array([3.0, 4.0])
    _b = np.array([1.0, 0.0])
    _r = np.asarray(_p(_a, _b), dtype=float).ravel()
    _check("proyeksi pada sumbu datar membuang komponen tegak",
           _r.shape == (2,) and np.allclose(_r, [3.0, 0.0]),
           "didapat " + str(_r))

    _a2 = np.array([1.0, 2.0, -3.0])
    _b2 = np.array([2.0, -1.0, 0.5])
    _r2 = np.asarray(_p(_a2, _b2), dtype=float).ravel()
    if _r2.shape == (3,):
        _resid = _a2 - _r2
        _dot = float(_resid @ _b2)
        _check("sisa setelah proyeksi tegak lurus terhadap b", abs(_dot) < 1e-9,
               "sisa . b = %.3e" % _dot)
    else:
        _check("sisa setelah proyeksi tegak lurus terhadap b", False, "bentuk " + str(_r2.shape))

    _rz = np.asarray(_p(_a, np.zeros(2)), dtype=float).ravel()
    _check("proyeksi pada vektor nol mengembalikan vektor nol",
           _rz.shape == (2,) and np.all(np.isfinite(_rz)) and np.allclose(_rz, 0.0),
           "didapat " + str(_rz))

    _c1 = float(_c([1.0, 2.0], [2.0, 4.0]))
    _c2 = float(_c([1.0, 2.0], [-2.0, -4.0]))
    _check("cosine vektor sejajar 1, berlawanan -1",
           abs(_c1 - 1.0) < 1e-9 and abs(_c2 + 1.0) < 1e-9,
           "sejajar %.6f, berlawanan %.6f" % (_c1, _c2))

    # pada vektor ternormalkan, urutan cosine = urutan jarak Euclidean
    _rng = np.random.RandomState(7)
    _q = _rng.randn(8); _q /= np.linalg.norm(_q)
    _docs = []
    for _ in range(12):
        _v = _rng.randn(8); _v /= np.linalg.norm(_v)
        _docs.append(_v)
    _by_cos = sorted(range(12), key=lambda i: -float(_c(_q, _docs[i])))
    _by_dist = sorted(range(12), key=lambda i: float(np.linalg.norm(_q - _docs[i])))
    _check("urutan cosine sama dengan urutan jarak pada vektor ternormalkan",
           _by_cos == _by_dist,
           "cosine %s vs jarak %s" % (_by_cos[:4], _by_dist[:4]))

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "numeric", tag: "linalg",
      stem: "Berapa \\(a^\\top b\\) untuk \\(a = (2, -1, 3)\\) dan \\(b = (1, 4, 2)\\)?",
      answer: 4, tol: 0.001, placeholder: "contoh: 4",
      solution: "\\(2(1) + (-1)(4) + 3(2) = 2 - 4 + 6 = 4\\). Suku negatif di tengah mudah terlewat." },

    { id: "q2", type: "mcq", tag: "linalg",
      stem: "Dua vektor punya dot product nol. Apa yang pasti benar?",
      opts: ["Keduanya vektor nol", "Keduanya tegak lurus, atau setidaknya satu di antaranya vektor nol",
             "Keduanya sejajar", "Panjangnya sama"], correct: 1,
      why: ["Vektor tegak lurus yang tidak nol juga memberi dot product nol.",
            "Benar. Dari \\(\\lVert a\\rVert\\lVert b\\rVert\\cos\\theta = 0\\), entah salah satu normanya nol, entah \\(\\cos\\theta = 0\\).",
            "Vektor sejajar justru memberi dot product maksimum, bukan nol.",
            "Panjang tidak ada hubungannya dengan dot product bernilai nol."] },

    { id: "q3", type: "mcq", tag: "linalg",
      stem: "Dokumen A punya embedding yang panjangnya sepuluh kali embedding dokumen B, tetapi arahnya identik. Apa yang terjadi pada dot product dan pada cosine similarity terhadap sebuah query?",
      opts: ["Keduanya sama untuk A dan B",
             "Dot product A sepuluh kali lebih besar; cosine similarity keduanya sama",
             "Cosine similarity A sepuluh kali lebih besar; dot product sama",
             "Keduanya sepuluh kali lebih besar untuk A"], correct: 1,
      why: ["Dot product jelas terpengaruh panjang, jadi keduanya tidak mungkin sama.",
            "Benar. Dot product mencampur sudut dan panjang; cosine membagi panjangnya habis, menyisakan arah saja. Inilah alasan sistem retrieval biasanya memakai cosine atau menormalkan embedding lebih dulu.",
            "Terbalik: justru cosine yang kebal terhadap panjang.",
            "Cosine dibatasi \\([-1,1]\\), jadi ia tidak bisa membesar sepuluh kali."] },

    { id: "q4", type: "mcq", tag: "linalg",
      stem: "Mengapa bola satuan norma L1 berbentuk belah ketupat bersudut tajam tepat di sumbu, dan mengapa itu penting?",
      opts: ["Tidak penting, hanya kuriositas geometris",
             "Sudut tajam berada di tempat sebagian koordinat bernilai nol, sehingga solusi berkendala L1 cenderung menyentuh sudut itu dan menghasilkan bobot nol",
             "Karena L1 selalu lebih kecil daripada L2",
             "Karena L1 tidak memenuhi aksioma norma"], correct: 1,
      why: ["Justru dari bentuk inilah seluruh perbedaan perilaku Lasso dan Ridge bisa dijelaskan secara geometris.",
            "Benar. Kontur loss yang menyentuh daerah kendala L1 paling sering mengenai sudut, dan sudut artinya sebagian koordinat nol. L2 tidak punya sudut, jadi bobotnya mengecil tetapi tidak menjadi nol.",
            "Hubungan besar-kecilnya bergantung vektor; untuk \\((1,1)\\) nilai L1 adalah 2 dan L2 adalah \\(\\sqrt2\\), tetapi ini bukan alasan sparsity.",
            "L1 memenuhi seluruh aksioma norma."] },

    { id: "q5", type: "mcq", tag: "python",
      stem: "Fitur pertama bersatuan rupiah (orde 10⁷), fitur kedua bersatuan tahun (orde 10¹). Mengapa ini memperlambat gradient descent?",
      opts: ["Karena NumPy kehilangan presisi pada angka besar",
             "Karena eigenvalue \\(X^\\top X\\) terpisah jauh, condition number membesar, dan permukaan loss menjadi lembah sempit",
             "Karena gradiennya menjadi nol",
             "Karena learning rate harus bilangan bulat"], correct: 1,
      why: ["float64 menangani orde \\(10^7\\) tanpa masalah presisi yang berarti di sini.",
            "Benar. Yang rusak bukan skala angkanya melainkan bentuk geometris permukaan yang dioptimasi, dan kerusakan itu bisa diukur sebagai κ yang besar.",
            "Gradien tidak menjadi nol; justru komponennya menjadi sangat tidak seimbang.",
            "Learning rate adalah bilangan riil positif, tanpa syarat semacam itu."] },

    { id: "q6", type: "numeric", tag: "linalg",
      stem: "Berapa panjang proyeksi \\(a = (3, 4)\\) pada arah \\(b = (0, 2)\\)?",
      answer: 4, tol: 0.001, placeholder: "contoh: 4",
      solution: "Panjang proyeksi \\(= a^\\top b / \\lVert b \\rVert = (0 + 8)/2 = 4\\). Karena \\(b\\) searah sumbu tegak, hasilnya memang persis komponen tegak dari \\(a\\). Jawaban 8 berarti lupa membagi dengan \\(\\lVert b \\rVert\\)." }
  ]
};
