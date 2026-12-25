/* ============================================================
   p1-l04-numpy-array-dan-vektorisasi
   Kelas konten: fundamental yang tidak lekang waktu
   (API NumPy stabil sejak 2006; versi diperiksa 25 Des 2026).
   ============================================================ */

export default {
  id: "p1-l04-numpy-array-dan-vektorisasi",
  title: "Array NumPy dan vektorisasi",
  subtitle: "Mengapa menghapus loop bukan soal gaya, melainkan soal dua orde besaran",
  estimatedMinutes: 70,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menjelaskan perbedaan representasi memori antara <code>list</code> Python dan <code>ndarray</code>.</li>
        <li>Memprediksi <code>dtype</code> dan <code>shape</code> hasil operasi tanpa menjalankannya.</li>
        <li>Menulis ulang loop eksplisit menjadi operasi vektor, dan mengukur sendiri selisih waktunya.</li>
        <li>Membedakan view dan copy, serta memprediksi kapan sebuah operasi menulis ke array asal.</li>
        <li>Mengenali tiga penyebab paling umum kebocoran memori dan hasil salah pada kode numerik.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Python dasar: list, loop, fungsi, dan slicing. Tidak perlu tahu NumPy sebelumnya. Jika tes diagnostik
      menandai Python &amp; NumPy sebagai <strong>dikuasai</strong>, langsung ke bagian view versus copy dan
      jebakan — dua bagian itulah yang paling sering masih menyimpan salah paham bahkan pada orang yang sudah
      bertahun-tahun memakai NumPy.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>List Python adalah larik penunjuk. Setiap elemen adalah objek Python tersendiri yang tersebar di
      memori, masing-masing membawa penghitung referensi dan informasi tipe. Menjumlahkan sejuta angka berarti
      sejuta kali: ikuti penunjuk, periksa tipe, bongkar nilai, jumlahkan, bungkus lagi.</p>
      <p>Array NumPy adalah satu blok memori yang berdekatan, berisi angka mentah bertipe seragam. Menjumlahkan
      sejuta angka berarti satu panggilan ke kode C yang berjalan di atas blok itu tanpa menyentuh interpreter
      Python sama sekali.</p>
      <p>Analogi yang pas: list seperti mengirim seribu surat satu per satu ke kantor pos, masing-masing dengan
      formulir sendiri. Array seperti menyerahkan satu kontainer berisi seribu paket yang sudah tersusun rapi.
      Pekerjaannya sama; birokrasinya yang hilang.</p>
      <p>Selisihnya bukan dua puluh persen. Pada operasi aritmetika sederhana selisihnya biasanya puluhan
      sampai ratusan kali, dan Anda akan mengukurnya sendiri di laboratorium — bukan mempercayai angka yang
      saya tuliskan.</p>
      <p class="muted small">Batas analogi: kontainer menyiratkan isinya bisa apa saja. Array menuntut tipe
      seragam, dan itulah harga yang dibayar untuk kecepatannya. Satu <code>None</code> yang menyelinap masuk
      mengubah seluruh array menjadi <code>dtype=object</code>, dan seluruh keuntungannya hilang.</p>` },

    { type: "math", title: "Model memori dan strides", html: `
      <h3>Tiga atribut yang menjelaskan hampir segalanya</h3>
      <p>Setiap <code>ndarray</code> membawa <code>shape</code>, <code>dtype</code>, dan <code>strides</code>.
      Yang ketiga paling jarang diperhatikan dan paling menjelaskan.</p>
      <p><code>strides</code> adalah jumlah <em>byte</em> yang harus dilompati untuk maju satu langkah pada tiap
      sumbu. Untuk array <code>float64</code> berbentuk \\((3, 4)\\) yang tersusun menurut baris:</p>
      <pre class="code">a = np.zeros((3, 4))        # float64 = 8 byte
a.strides                   # (32, 8)
#  maju satu baris  -> lompat 4 x 8 = 32 byte
#  maju satu kolom  -> lompat 1 x 8 = 8 byte</pre>
      <p>Alamat elemen \\((i, j)\\) adalah \\(\\text{base} + 32i + 8j\\). Rumus itu, dan hanya itu, yang
      menjelaskan beberapa hal sekaligus:</p>
      <ul>
        <li><strong>Mengapa transpose gratis.</strong> <code>a.T</code> tidak memindahkan satu byte pun; ia
        hanya menukar <code>shape</code> menjadi \\((4,3)\\) dan <code>strides</code> menjadi \\((8, 32)\\).
        Data yang sama, dibaca dengan aturan lompat berbeda.</li>
        <li><strong>Mengapa slicing gratis.</strong> <code>a[1:, 2:]</code> hanya menggeser base pointer dan
        menyesuaikan shape. Inilah sebabnya slicing menghasilkan <em>view</em>, bukan salinan.</li>
        <li><strong>Mengapa iterasi di sumbu terakhir lebih cepat.</strong> Stride terkecil ada di sana, jadi
        aksesnya berurutan di memori dan ramah terhadap cache CPU.</li>
      </ul>

      <h3>View versus copy: aturan yang bisa diandalkan</h3>
      <table class="tbl">
        <thead><tr><th>Operasi</th><th>Hasil</th><th>Catatan</th></tr></thead>
        <tbody>
          <tr><td><code>a[1:4]</code>, <code>a[:, 0]</code></td><td>view</td><td>slicing dasar, selalu view</td></tr>
          <tr><td><code>a.T</code>, <code>a.reshape(...)</code></td><td>view bila memungkinkan</td><td>reshape menyalin bila strides tidak bisa menyatakan bentuk baru</td></tr>
          <tr><td><code>a[a &gt; 0]</code></td><td>copy</td><td>boolean mask selalu menyalin</td></tr>
          <tr><td><code>a[[0, 2, 4]]</code></td><td>copy</td><td>fancy indexing selalu menyalin</td></tr>
          <tr><td><code>a + 0</code>, <code>a.copy()</code></td><td>copy</td><td>array baru</td></tr>
        </tbody>
      </table>
      <p>Pemeriksaan yang tidak pernah berbohong: <code>b.base is a</code> bernilai <code>True</code> bila
      <code>b</code> adalah view ke <code>a</code>.</p>
      <p>Konsekuensi yang mengejutkan banyak orang:</p>
      <pre class="code">a = np.arange(5.0)
a[a &gt; 2] = 0          # BEKERJA: ini __setitem__, mengenai a
b = a[a &gt; 2]; b[:] = 0  # TIDAK: b sudah berupa salinan</pre>
      <p>Baris pertama bekerja bukan karena mask menghasilkan view, melainkan karena penugasan ke
      <code>a[mask]</code> ditangani oleh <code>__setitem__</code> yang memang menulis ke <code>a</code>.
      Membedakan dua hal ini menghemat berjam-jam debugging.</p>

      <h3>dtype dan promosi tipe</h3>
      <p>Array menuntut tipe seragam, dan NumPy mempromosikan tipe mengikuti aturan tetap. Dua jebakan yang
      perlu diantisipasi:</p>
      <pre class="code">np.array([1, 2, 3])          # int64 -- BUKAN float
np.array([1, 2, 3]) / 2      # float64, pembagian mempromosikan
np.array([1, 2, 3]) // 2     # int64, pembagian lantai tetap int

x = np.zeros(3, dtype=np.int32)
x[0] = 3.9                   # menjadi 3, dipotong TANPA peringatan

big = np.array([2**31 - 1], dtype=np.int32)
big + 1                      # meluap; NumPy 2.x melaporkannya,
                             # NumPy 1.x diam saja</pre>
      <p>Aturan praktis untuk pekerjaan numerik: tetapkan <code>dtype=float</code> secara eksplisit saat
      membuat array yang akan diisi hasil perhitungan. Biaya ketikan beberapa karakter, dan ia menutup
      seluruh kelas bug pemotongan diam-diam.</p>

      <h3>Mengapa vektorisasi cepat</h3>
      <p>Tiga sebab, bertumpuk:</p>
      <ol>
        <li><strong>Interpreter dilewati.</strong> Satu panggilan <code>a + b</code> menjalankan satu loop C,
        bukan sejuta langkah bytecode Python.</li>
        <li><strong>Lokalitas memori.</strong> Data berdekatan, sehingga prefetch CPU bekerja dan cache miss
        jarang terjadi.</li>
        <li><strong>SIMD.</strong> Satu instruksi prosesor memproses beberapa float sekaligus.</li>
      </ol>
      <p>Yang tidak ikut hilang adalah biaya alokasi memori. <code>a + b + c</code> membuat satu array
      sementara untuk <code>a + b</code>, lalu satu lagi untuk hasil akhir. Pada array besar, biaya alokasi itu
      bisa mendominasi — dan itulah gunanya bentuk in-place <code>np.add(a, b, out=a)</code> atau
      <code>a += b</code>.</p>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
      lab: "python/p1-l04-numpy-array-dan-vektorisasi", html: `
      <p>Di laboratorium Anda akan menulis ulang tiga perhitungan dari bentuk loop menjadi bentuk vektor, lalu
      pengujian akan memeriksa dua hal sekaligus: bahwa hasilnya identik, dan bahwa kode Anda benar-benar
      tidak memakai loop Python.</p>
      <p>Pengujian terakhir menjalankan pengukuran waktu yang sesungguhnya pada mesin Anda dan menuntut
      peningkatan minimal sepuluh kali. Angka itu sengaja dibuat longgar — pada kebanyakan mesin selisihnya
      jauh lebih besar — supaya pengujian tidak gagal hanya karena browser Anda sedang sibuk.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Setiap library ML di atasnya.</strong> pandas, scikit-learn, dan SciPy semuanya menyimpan
        data sebagai <code>ndarray</code> dan berasumsi Anda lancar dengan shape serta dtype.</li>
        <li><strong>Batching.</strong> Bentuk \\((\\text{batch}, \\text{fitur})\\) adalah konvensi universal;
        seluruh operasi training ditulis agar sumbu pertama bisa diabaikan.</li>
        <li><strong>Preprocessing citra.</strong> Citra adalah array \\((H, W, C)\\); crop dan flip adalah
        operasi slicing yang tidak menyalin apa pun.</li>
        <li><strong>Tensor PyTorch.</strong> API-nya sengaja meniru NumPy, termasuk shape, broadcasting, dan
        pembedaan view versus copy. Apa yang Anda pelajari di sini terbawa langsung.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>View yang tidak disengaja adalah sumber bug yang paling sulit
      dilacak.</strong> Fungsi yang menerima array lalu mengubahnya di tempat akan mengubah data pemanggilnya,
      tanpa satu pun tanda di tanda tangan fungsinya. Gejala khasnya: hasil berubah ketika urutan pemanggilan
      diubah, atau loop pelatihan memberi angka berbeda pada epoch kedua dengan data yang sama. Kebiasaan yang
      menutup ini: jangan pernah menulis ke argumen, kecuali nama fungsinya mengatakan demikian.</div>
      <ul>
        <li><strong><code>np.array([1,2,3])</code> adalah int, bukan float.</strong> Membaginya memberi float,
        tetapi menugaskan <code>0.5</code> ke salah satu elemennya memberi <code>0</code>, diam-diam.</li>
        <li><strong><code>a == b</code> pada array bukan boolean.</strong> Ia array boolean, dan memakainya di
        <code>if</code> melempar <em>truth value is ambiguous</em>. Yang Anda maksud biasanya
        <code>np.array_equal</code> atau <code>np.allclose</code>.</li>
        <li><strong>Membandingkan float dengan <code>==</code>.</strong> <code>0.1 + 0.2 == 0.3</code> bernilai
        <code>False</code>. Pakai <code>np.isclose</code>, dan sadari bahwa toleransi bawaannya relatif.</li>
        <li><strong><code>np.append</code> di dalam loop.</strong> Ia menyalin seluruh array setiap panggilan,
        menjadikan loop yang semestinya \\(O(n)\\) menjadi \\(O(n^2)\\). Kumpulkan ke list Python lalu satu
        kali <code>np.array</code>, atau alokasikan lebih dulu dengan <code>np.empty</code>.</li>
        <li><strong>Mengira <code>reshape</code> selalu view.</strong> Pada array yang sudah ditranspose,
        strides-nya sering tidak bisa menyatakan bentuk baru, dan NumPy diam-diam menyalin. Periksa dengan
        <code>.base</code> kalau memorinya penting.</li>
        <li><strong>Mengira <code>np.dot</code> pada array 2-D adalah dot product.</strong> Ia perkalian
        matriks. Untuk dot product baris per baris, <code>np.einsum("ij,ij->i", A, B)</code> atau
        <code>(A*B).sum(axis=1)</code>.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Alamat elemen</td><td class="mono">base + Σ strides[k] · index[k]</td></tr>
          <tr><td>Transpose</td><td class="mono">gratis: tukar shape dan strides</td></tr>
          <tr><td>Slicing dasar</td><td class="mono">a[1:4] → view</td></tr>
          <tr><td>Boolean mask</td><td class="mono">a[a&gt;0] → copy</td></tr>
          <tr><td>Fancy indexing</td><td class="mono">a[[0,2]] → copy</td></tr>
          <tr><td>Uji view</td><td class="mono">b.base is a</td></tr>
          <tr><td>Penugasan ke mask</td><td class="mono">a[a&gt;0] = 0 tetap mengenai a</td></tr>
          <tr><td>Paksa float</td><td class="mono">np.zeros(n, dtype=float)</td></tr>
          <tr><td>Bandingkan float</td><td class="mono">np.isclose / np.allclose, bukan ==</td></tr>
          <tr><td>Hindari di loop</td><td class="mono">np.append → O(n²)</td></tr>
          <tr><td>Hemat alokasi</td><td class="mono">a += b, atau np.add(a, b, out=a)</td></tr>
          <tr><td>Dot per baris</td><td class="mono">(A*B).sum(axis=1)</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Harris dkk. <em>Array programming with NumPy</em>, Nature 585, 2020.
          <span class="muted">Jurnal, peer-reviewed; rujukan utama untuk model memori dan strides.</span></li>
        <li>Dokumentasi NumPy, <em>Internal organization of NumPy arrays</em> dan <em>Copies and views</em>.
          <span class="muted">Dokumentasi resmi; tabel view versus copy di atas mengikuti halaman ini.</span></li>
        <li>VanderPlas. <em>Python Data Science Handbook</em>, O'Reilly 2016, bab 2.
          <span class="muted">Buku; tersedia gratis dari penulisnya.</span></li>
        <li>NumPy 2.0 release notes, bagian tentang promosi tipe dan pelaporan luapan integer.
          <span class="muted">Dokumentasi resmi; perilaku luapan berbeda antara 1.x dan 2.x.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. API yang disebut di sini stabil
      sejak NumPy 1.x; satu-satunya perbedaan antar-versi yang disebut, yaitu pelaporan luapan integer, ditandai
      secara eksplisit di badan materi. Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p1-l04-vektorisasi",
    label: "Menghapus loop",
    filename: "vektorisasi.py",
    clearNames: ["jarak_kuadrat", "normalisasi_baris", "pasangan_dot"],
    intro: `<p>Tiga perhitungan, ditulis ulang dari bentuk loop menjadi bentuk vektor. Pengujian memeriksa dua
      hal: hasilnya identik dengan versi loop, dan kode Anda memang tidak memakai loop Python — pemeriksaan
      kedua dilakukan dengan membaca kode sumber fungsi Anda, bukan menebak dari waktunya.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi ketiga fungsi tanpa satu pun <code>for</code> atau
      <code>while</code> di dalamnya.`,
    testList: [
      "Ketiga fungsi terdefinisi",
      "<code>jarak_kuadrat</code> benar dan tanpa loop",
      "<code>normalisasi_baris</code> benar dan menangani baris nol",
      "<code>pasangan_dot</code> benar dan tanpa loop",
      "Tidak ada <code>for</code> atau <code>while</code> di ketiganya",
      "Lebih dari sepuluh kali lebih cepat daripada versi loop"
    ],
    onPass: `<strong>Lulus.</strong> Angka percepatan di panel keluaran diukur di mesin Anda sendiri, bukan
      angka yang saya tuliskan. Simpan pola ini: hampir setiap perhitungan pada data tabular bisa ditulis ulang
      dengan cara yang sama.`,
    starter: `import numpy as np


def jarak_kuadrat(A, b):
    """
    A : ndarray (n, d)
    b : ndarray (d,)
    Kembalikan ndarray (n,) berisi ||A[i] - b||^2 untuk setiap i.

    Versi loop yang harus Anda gantikan:
        out = np.empty(len(A))
        for i in range(len(A)):
            out[i] = np.sum((A[i] - b) ** 2)
    """
    # TODO: tanpa loop
    pass


def normalisasi_baris(A):
    """
    A : ndarray (n, d)
    Kembalikan A dengan setiap baris dibagi normanya sendiri.
    Baris bernorma nol dibiarkan nol, BUKAN menjadi nan.

    Petunjuk: hitung norma per baris dengan keepdims=True, lalu
    pakai np.where untuk menjaga pembagian nol.
    """
    # TODO: tanpa loop
    pass


def pasangan_dot(A, B):
    """
    A, B : ndarray (n, d)
    Kembalikan ndarray (n,) berisi A[i] . B[i] untuk setiap i.
    Perhatikan: ini BUKAN A @ B.T, yang akan memberi (n, n).
    """
    # TODO: tanpa loop
    pass


# Coba sendiri:
A = np.array([[3.0, 4.0], [1.0, 0.0], [0.0, 0.0]])
print("jarak :", jarak_kuadrat(A, np.array([0.0, 0.0])))   # [25. 1. 0.]
print("norm  :", normalisasi_baris(A))
print("dot   :", pasangan_dot(A, A))                        # [25. 1. 0.]
`,
    solution: `import numpy as np


def jarak_kuadrat(A, b):
    return np.sum((A - b) ** 2, axis=1)


def normalisasi_baris(A):
    A = np.asarray(A, dtype=float)
    n = np.linalg.norm(A, axis=1, keepdims=True)
    return np.where(n == 0, A, A / np.where(n == 0, 1.0, n))


def pasangan_dot(A, B):
    return np.sum(A * B, axis=1)
`,
    checker: `
import json
import inspect
import time
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_jk = globals().get("jarak_kuadrat", None)
_nb = globals().get("normalisasi_baris", None)
_pd = globals().get("pasangan_dot", None)
_all = _jk is not None and _nb is not None and _pd is not None
_check("ketiga fungsi terdefinisi", _all,
       "jarak_kuadrat=%s, normalisasi_baris=%s, pasangan_dot=%s"
       % (_jk is not None, _nb is not None, _pd is not None))

if _all:
    _rng = np.random.RandomState(11)
    _A = _rng.randn(200, 7)
    _b = _rng.randn(7)

    _want = np.array([np.sum((_A[i] - _b) ** 2) for i in range(len(_A))])
    _got = np.asarray(_jk(_A, _b), dtype=float).ravel()
    _e = float(np.max(np.abs(_got - _want))) if _got.shape == (200,) else 1e9
    _check("jarak_kuadrat benar", _e < 1e-9,
           "galat maks %.3e" % _e if _got.shape == (200,) else "bentuk " + str(_got.shape))

    _Z = np.vstack([_A[:5], np.zeros((1, 7))])
    _gn = np.asarray(_nb(_Z), dtype=float)
    _ok_shape = _gn.shape == (6, 7)
    _ok_finite = bool(np.all(np.isfinite(_gn)))
    _ok_unit = _ok_shape and np.allclose(np.linalg.norm(_gn[:5], axis=1), 1.0)
    _ok_zero = _ok_shape and np.allclose(_gn[5], 0.0)
    _check("normalisasi_baris benar dan menangani baris nol",
           _ok_shape and _ok_finite and _ok_unit and _ok_zero,
           "bentuk=%s finite=%s unit=%s baris_nol=%s" % (_gn.shape, _ok_finite, _ok_unit, _ok_zero))

    _B = _rng.randn(200, 7)
    _wd = np.array([float(_A[i] @ _B[i]) for i in range(len(_A))])
    _gd = np.asarray(_pd(_A, _B), dtype=float).ravel()
    _ed = float(np.max(np.abs(_gd - _wd))) if _gd.shape == (200,) else 1e9
    _check("pasangan_dot benar", _ed < 1e-9,
           "galat maks %.3e" % _ed if _gd.shape == (200,) else "bentuk " + str(_gd.shape))

    # periksa kode sumber: tidak ada loop Python
    _src = ""
    for _f in (_jk, _nb, _pd):
        try:
            _src += inspect.getsource(_f)
        except Exception:
            pass
    _has_loop = (" for " in _src or "\\nfor " in _src or "    for " in _src
                 or "while " in _src)
    _check("tidak ada for atau while di ketiga fungsi", not _has_loop,
           "ditemukan kata kunci loop di kode sumber" if _has_loop else "")

    # pengukuran waktu nyata di mesin ini
    _big = _rng.randn(60000, 12)
    _bb = _rng.randn(12)

    _t0 = time.perf_counter()
    _ = _jk(_big, _bb)
    _t_vec = time.perf_counter() - _t0

    _t0 = time.perf_counter()
    _loop_out = np.empty(2000)
    for _i in range(2000):
        _loop_out[_i] = np.sum((_big[_i] - _bb) ** 2)
    _t_loop_part = time.perf_counter() - _t0
    _t_loop = _t_loop_part * (len(_big) / 2000.0)   # diekstrapolasi

    _speed = (_t_loop / _t_vec) if _t_vec > 0 else 0.0
    _check("lebih dari sepuluh kali lebih cepat daripada versi loop", _speed > 10.0,
           "vektor %.4f ms, loop (ekstrapolasi) %.1f ms, percepatan %.0fx"
           % (_t_vec * 1000, _t_loop * 1000, _speed))

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "mcq", tag: "python",
      stem: "Berapa nilai <code>np.zeros((3, 4)).T.strides</code> jika <code>strides</code> aslinya <code>(32, 8)</code>?",
      opts: ["(32, 8)", "(8, 32)", "(32, 32)", "(8, 8)"], correct: 1,
      why: ["Itu strides sebelum transpose.",
            "Benar. Transpose menukar shape sekaligus strides; tidak ada satu byte pun yang dipindahkan.",
            "Strides pada kedua sumbu tidak mungkin sama untuk array yang bentuknya tidak persegi.",
            "Ini akan berarti langkah satu elemen pada kedua sumbu, yang tidak sesuai dengan tata letak memorinya."] },

    { id: "q2", type: "mcq", tag: "python",
      stem: "Mengapa <code>a[a &gt; 2] = 0</code> mengubah <code>a</code>, sedangkan <code>b = a[a &gt; 2]; b[:] = 0</code> tidak?",
      opts: ["Keduanya sebenarnya sama",
             "Boolean indexing menghasilkan salinan, sedangkan penugasan ke <code>a[mask]</code> ditangani <code>__setitem__</code> yang menulis langsung ke <code>a</code>",
             "<code>b[:] = 0</code> tidak pernah mengubah apa pun",
             "Array NumPy bersifat immutable"], correct: 1,
      why: ["Hasilnya berbeda, dan sebabnya adalah salah satu pembedaan paling penting di NumPy.",
            "Benar. <code>b</code> sudah berupa salinan, jadi perubahannya tidak menular. Baris pertama bekerja lewat jalur yang sama sekali berbeda.",
            "<code>b[:] = 0</code> memang mengubah isi <code>b</code>; yang tidak terjadi hanyalah perubahan itu menular ke <code>a</code>.",
            "Isi array NumPy bisa diubah; itulah justru sumber jebakan ini."] },

    { id: "q3", type: "mcq", tag: "python",
      stem: "Apa hasil <code>x = np.zeros(3, dtype=np.int32); x[0] = 3.9; print(x[0])</code>?",
      opts: ["3.9", "3", "4", "TypeError"], correct: 1,
      why: ["Array bertipe int32 tidak bisa menyimpan nilai pecahan.",
            "Benar. Nilainya dipotong menuju nol, bukan dibulatkan, dan tanpa satu pun peringatan. Inilah alasan menetapkan <code>dtype=float</code> secara eksplisit untuk array hasil perhitungan.",
            "Pemotongan tidak membulatkan ke atas; 3,9 menjadi 3, bukan 4.",
            "NumPy tidak melempar error untuk konversi ini; justru keheningannya yang berbahaya."] },

    { id: "q4", type: "mcq", tag: "python",
      stem: "Mengapa <code>np.append(arr, x)</code> di dalam loop sebanyak \\(n\\) kali berperilaku \\(O(n^2)\\)?",
      opts: ["Karena <code>append</code> memeriksa tipe setiap elemen",
             "Karena setiap panggilan mengalokasikan array baru dan menyalin seluruh isi yang lama",
             "Karena loop Python selalu kuadratik",
             "Karena <code>append</code> mengurutkan hasilnya"], correct: 1,
      why: ["Pemeriksaan tipe terjadi sekali per panggilan dan biayanya konstan, bukan sebanding panjang array.",
            "Benar. Array butuh memori berdekatan, jadi menambah satu elemen berarti menyalin semuanya. Total \\(1+2+\\dots+n = O(n^2)\\). Kumpulkan ke list lalu satu kali <code>np.array</code>.",
            "Loop Python bersifat linear terhadap jumlah iterasinya; yang kuadratik di sini adalah isi loopnya.",
            "<code>np.append</code> tidak mengurutkan apa pun."] },

    { id: "q5", type: "mcq", tag: "python",
      stem: "<code>A</code> dan <code>B</code> berbentuk (n, d). Mana yang menghitung dot product baris per baris, menghasilkan bentuk (n,)?",
      opts: ["<code>A @ B.T</code>", "<code>np.sum(A * B, axis=1)</code>",
             "<code>np.dot(A, B)</code>", "<code>A * B</code>"], correct: 1,
      why: ["Ini memberi bentuk (n, n): setiap baris A dipasangkan dengan setiap baris B, bukan hanya pasangannya sendiri.",
            "Benar. Perkalian elemen demi elemen lalu dijumlahkan sepanjang sumbu fitur. Setara dengan <code>np.einsum(\"ij,ij->i\", A, B)</code>.",
            "Ini melempar error bentuk, karena d tidak sama dengan n pada umumnya.",
            "Ini memberi bentuk (n, d); penjumlahan sepanjang sumbu fitur belum dilakukan."] },

    { id: "q6", type: "mcq", tag: "python",
      stem: "Satu nilai <code>None</code> menyelinap ke dalam list yang kemudian diubah menjadi array. Apa akibat yang paling merugikan?",
      opts: ["Tidak ada, NumPy mengubahnya menjadi nol",
             "Array menjadi <code>dtype=object</code>, sehingga seluruh keuntungan kecepatan vektorisasi hilang",
             "NumPy melempar <code>ValueError</code> seketika",
             "Hanya elemen itu yang menjadi <code>nan</code>"], correct: 1,
      why: ["NumPy tidak mengubah <code>None</code> menjadi nol; untuk itu diperlukan <code>np.nan_to_num</code> atau pembersihan eksplisit.",
            "Benar. Array <code>object</code> kembali menjadi larik penunjuk, persis seperti list Python, dan setiap operasinya kembali melewati interpreter. Gejalanya: kode yang semestinya cepat tiba-tiba lambat tanpa sebab yang jelas.",
            "Tidak ada error yang dilempar; array tetap terbentuk, hanya dengan tipe yang lain.",
            "Dengan <code>dtype=float</code> eksplisit, <code>None</code> memang menjadi <code>nan</code>; tanpa itu, seluruh array berubah tipe."] }
  ]
};
