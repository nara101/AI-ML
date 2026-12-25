/* ============================================================
   p4-l06-mle-dan-cross-entropy
   Kelas konten: fundamental yang tidak lekang waktu.
   ============================================================ */

export default {
  id: "p4-l06-mle-dan-cross-entropy",
  title: "Maximum likelihood dan asal-usul cross-entropy",
  subtitle: "Mengapa MSE untuk regresi dan cross-entropy untuk klasifikasi bukan pilihan selera",
  estimatedMinutes: 80,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menulis fungsi likelihood sebuah model dan menjelaskan mengapa logaritmanya yang dimaksimalkan.</li>
        <li>Menurunkan MSE dari asumsi derau Gaussian, langkah demi langkah.</li>
        <li>Menurunkan cross-entropy dari asumsi Bernoulli, langkah demi langkah.</li>
        <li>Menjelaskan hubungan cross-entropy dengan entropi dan KL divergence.</li>
        <li>Menjelaskan mengapa menggabungkan sigmoid dan log secara terpisah tidak stabil secara numerik.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Peluang bersyarat dan variabel acak (Phase 4 lesson 1 sampai 3), serta gradien dan aturan rantai
      (Phase 3 lesson 4 dan 5). Lesson ini adalah tempat probabilitas dan optimasi bertemu, dan itulah sebabnya
      ia butuh keduanya.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Pertanyaan yang jarang diajukan di kelas ML: dari mana fungsi loss berasal? Kenapa MSE dan bukan
      rata-rata nilai mutlak? Kenapa cross-entropy dan bukan akurasi?</p>
      <p>Jawaban yang paling memuaskan: loss bukan dipilih, melainkan <em>diturunkan</em>. Setiap fungsi loss
      yang umum dipakai adalah konsekuensi dari satu asumsi eksplisit tentang bagaimana data Anda dihasilkan.
      Ganti asumsinya, dan loss-nya ikut berganti dengan sendirinya.</p>
      <p>Prinsipnya begini. Model Anda, dengan parameter tertentu, memberi peluang pada setiap kemungkinan data.
      Anda sudah melihat data sebenarnya. Maka pilih parameter yang membuat data yang <em>sudah Anda lihat itu</em>
      paling mungkin terjadi. Itulah maximum likelihood.</p>
      <p>Analogi: ada tiga kantong kelereng yang isinya berbeda komposisi. Anda mengambil sepuluh kelereng dari
      satu kantong yang tidak diketahui, dan dapat delapan merah dua biru. Kantong mana yang paling mungkin
      Anda ambil? Yang komposisinya paling cocok dengan delapan-dua. Anda tidak menghitung peluang kantongnya;
      Anda menghitung peluang <em>hasilnya</em>, untuk setiap kantong, lalu memilih yang tertinggi.</p>
      <p class="muted small">Batas analogi: tiga kantong adalah pilihan diskret. Parameter model bersifat
      kontinu dan tak terhingga banyaknya, jadi memilih yang tertinggi dilakukan dengan kalkulus, bukan dengan
      membandingkan satu per satu.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Likelihood dan log-likelihood</h3>
      <p>Untuk data \\(\\mathcal{D} = \\{(x_i, y_i)\\}_{i=1}^n\\) yang diasumsikan saling bebas:</p>
      $$ L(\\theta) = p(\\mathcal{D} \\mid \\theta) = \\prod_{i=1}^{n} p(y_i \\mid x_i, \\theta) $$
      <p>Dua alasan logaritmanya yang dipakai, dan keduanya praktis:</p>
      <ol>
        <li><strong>Hasil kali menjadi jumlah.</strong> Turunan jumlah jauh lebih mudah daripada turunan hasil
        kali bersuku \\(n\\).</li>
        <li><strong>Meluap jika tidak.</strong> Mengalikan seribu peluang yang masing-masing sekitar 0,1
        menghasilkan \\(10^{-1000}\\), yang pada float64 dibulatkan menjadi nol. Bukan nyaris nol: nol, dan
        seluruh gradiennya ikut hilang.</li>
      </ol>
      <p>Karena \\(\\log\\) monoton naik, memaksimalkan \\(\\log L\\) memberi \\(\\theta\\) yang sama persis
      dengan memaksimalkan \\(L\\). Konvensi optimasi memilih meminimalkan, jadi yang dipakai
      <strong>negative log-likelihood</strong>:</p>
      $$ \\text{NLL}(\\theta) = -\\sum_{i=1}^{n} \\log p(y_i \\mid x_i, \\theta) $$

      <h3>Turunan 1: MSE dari asumsi Gaussian</h3>
      <p>Asumsikan \\(y_i = f_\\theta(x_i) + \\epsilon_i\\) dengan \\(\\epsilon_i \\sim \\mathcal{N}(0, \\sigma^2)\\)
      dan \\(\\sigma\\) tetap. Maka</p>
      $$ p(y_i \\mid x_i, \\theta) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}}
         \\exp\\!\\left(-\\frac{(y_i - f_\\theta(x_i))^2}{2\\sigma^2}\\right) $$
      <p>Ambil logaritmanya:</p>
      $$ \\log p(y_i \\mid x_i, \\theta) = -\\frac{(y_i - f_\\theta(x_i))^2}{2\\sigma^2}
         - \\underbrace{\\tfrac12\\log(2\\pi\\sigma^2)}_{\\text{tidak bergantung }\\theta} $$
      <p>Jumlahkan, balik tandanya, dan buang suku yang konstan terhadap \\(\\theta\\):</p>
      $$ \\text{NLL}(\\theta) = \\frac{1}{2\\sigma^2}\\sum_{i=1}^{n}\\left(y_i - f_\\theta(x_i)\\right)^2 + \\text{konstanta} $$
      <p>Faktor \\(1/(2\\sigma^2)\\) hanya menskalakan, sehingga titik minimumnya tidak bergeser. Maka:
      <strong>meminimalkan MSE sama persis dengan maximum likelihood di bawah asumsi derau Gaussian
      bervarians tetap.</strong></p>
      <p>Kalimat itu membawa konsekuensi yang jarang dieja. Kalau derau data Anda <em>tidak</em> Gaussian — misalnya
      berekor berat dengan banyak pencilan — maka MSE bukan lagi pilihan yang dibenarkan, dan kepekaannya
      terhadap pencilan bukan cacat melainkan perilaku yang memang diminta oleh asumsinya. Ganti asumsinya
      menjadi distribusi Laplace, dan turunan yang sama persis akan menghasilkan rata-rata nilai mutlak (MAE).
      Loss bukan selera; ia pernyataan tentang data.</p>

      <h3>Turunan 2: cross-entropy dari asumsi Bernoulli</h3>
      <p>Untuk klasifikasi biner, \\(y_i \\in \\{0, 1\\}\\) dan model memberi \\(\\hat{p}_i = \\sigma(z_i)\\).
      Satu pengamatan Bernoulli:</p>
      $$ p(y_i \\mid x_i, \\theta) = \\hat{p}_i^{\\,y_i}\\,(1-\\hat{p}_i)^{1-y_i} $$
      <p>Trik eksponen itu hanya cara ringkas menuliskan dua kasus dalam satu baris: untuk \\(y_i = 1\\) ia
      memberi \\(\\hat p_i\\), untuk \\(y_i = 0\\) ia memberi \\(1-\\hat p_i\\). Logaritmanya:</p>
      $$ \\log p(y_i \\mid x_i, \\theta) = y_i \\log \\hat{p}_i + (1-y_i)\\log(1-\\hat{p}_i) $$
      <p>Jumlahkan dan balik tandanya, dan yang muncul adalah binary cross-entropy:</p>
      $$ \\text{BCE} = -\\sum_{i=1}^{n}\\left[y_i\\log\\hat{p}_i + (1-y_i)\\log(1-\\hat{p}_i)\\right] $$
      <p>Untuk \\(K\\) kelas dengan softmax, turunan yang sama dari distribusi kategorikal memberi</p>
      $$ \\text{CE} = -\\sum_{i=1}^{n}\\sum_{k=1}^{K} y_{ik}\\log \\hat{p}_{ik} $$
      <p>Karena \\(y_{ik}\\) berbentuk one-hot, hanya satu suku per sampel yang bertahan: cross-entropy sama
      dengan <em>minus log peluang yang diberikan model pada kelas yang benar</em>. Itulah seluruh isinya.</p>

      <h3>Gradien yang mengejutkan rapi</h3>
      <p>Untuk regresi logistik dengan \\(z = w^\\top x\\) dan \\(\\hat p = \\sigma(z)\\), gabungan sigmoid dan
      cross-entropy memberi</p>
      $$ \\frac{\\partial \\text{BCE}}{\\partial z_i} = \\hat{p}_i - y_i
         \\quad\\Longrightarrow\\quad
         \\nabla_w \\text{BCE} = \\sum_{i=1}^{n}(\\hat{p}_i - y_i)\\,x_i $$
      <p>Faktor \\(\\sigma'(z) = \\hat p(1-\\hat p)\\) yang muncul dari aturan rantai <em>hilang</em>, karena
      ia tepat ditiadakan oleh turunan \\(\\log\\). Ini bukan kebetulan matematis yang manis saja: bandingkan
      dengan memakai MSE pada keluaran sigmoid, yang gradiennya ikut mengandung \\(\\hat p(1-\\hat p)\\).
      Ketika model sangat salah dan sangat yakin (\\(\\hat p \\approx 0\\) padahal \\(y = 1\\)), faktor itu
      mendekati nol dan gradiennya ikut nyaris nol — model berhenti belajar justru di tempat yang paling perlu
      diperbaiki.</p>
      <p>Inilah alasan teknis, bukan kebiasaan, mengapa MSE tidak dipakai untuk klasifikasi.</p>

      <h3>Hubungan dengan entropi dan KL divergence</h3>
      <p>Untuk distribusi sebenarnya \\(p\\) dan prediksi \\(q\\):</p>
      $$ H(p, q) = -\\sum_k p_k \\log q_k, \\qquad
         H(p) = -\\sum_k p_k \\log p_k, \\qquad
         D_{\\mathrm{KL}}(p \\parallel q) = \\sum_k p_k \\log\\frac{p_k}{q_k} $$
      $$ H(p, q) = H(p) + D_{\\mathrm{KL}}(p \\parallel q) $$
      <p>Karena \\(H(p)\\) hanya bergantung pada data dan bukan pada model, meminimalkan cross-entropy
      <em>sama dengan</em> meminimalkan KL divergence antara distribusi sebenarnya dan prediksi Anda. Jadi tiga
      hal yang terdengar berbeda — maximum likelihood, minimasi cross-entropy, dan minimasi KL divergence —
      adalah pekerjaan yang sama, dilihat dari tiga sudut.</p>

      <h3>Stabilitas numerik</h3>
      <p>Menghitung \\(\\log(\\sigma(z))\\) dalam dua langkah terpisah adalah bug yang menunggu terjadi.
      Untuk \\(z = -800\\), \\(\\sigma(z)\\) dibulatkan menjadi tepat \\(0{,}0\\) pada float64, dan
      \\(\\log(0)\\) memberi \\(-\\infty\\) yang kemudian merusak seluruh gradien.</p>
      <p>Solusinya menggabungkan keduanya secara aljabar:</p>
      $$ -\\log \\sigma(z) = \\log\\left(1 + e^{-z}\\right) = \\operatorname{softplus}(-z) $$
      <p>dan mengevaluasinya dengan bentuk yang stabil di kedua ujung:</p>
      $$ \\operatorname{softplus}(x) = \\max(x, 0) + \\log\\left(1 + e^{-|x|}\\right) $$
      <p>Inilah sebabnya setiap framework menyediakan <code>binary_cross_entropy_with_logits</code> yang
      menerima \\(z\\), bukan \\(\\hat p\\). Namanya panjang, tetapi memakai yang pendek adalah salah satu
      penyebab <code>nan</code> paling sering di kode orang yang menulis loss sendiri.</p>` },

    { type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
      lab: "python/p4-l06-mle-dan-cross-entropy", html: `
      <p>Di laboratorium Anda akan menulis cross-entropy yang stabil secara numerik, lalu membuktikan
      kestabilannya: pengujian memanggil fungsi Anda dengan logit sebesar \\(\\pm 800\\), nilai yang pasti
      memberi <code>nan</code> atau <code>inf</code> pada implementasi naif.</p>
      <p>Satu pengujian lagi memverifikasi identitas \\(\\partial \\text{BCE}/\\partial z = \\hat p - y\\)
      terhadap pemeriksaan gradien numerik — jadi klaim paling penting di bagian matematika akan Anda buktikan
      sendiri, bukan Anda percayai.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Setiap model klasifikasi.</strong> Dari regresi logistik sampai LLM, objektif
        pelatihannya adalah cross-entropy. Pretraining LLM adalah cross-entropy pada token berikutnya.</li>
        <li><strong>Perplexity.</strong> Metrik standar model bahasa adalah \\(\\exp\\) dari rata-rata
        cross-entropy; keduanya satu besaran dalam dua satuan.</li>
        <li><strong>Memilih loss dari bentuk derau.</strong> Data hitung cacah menyarankan likelihood Poisson,
        bukan Gaussian. Data berekor berat menyarankan Laplace, yang memberi MAE.</li>
        <li><strong>Kalibrasi.</strong> Karena cross-entropy adalah proper scoring rule, meminimalkannya
        mendorong peluang keluaran yang terkalibrasi — berbeda dari akurasi, yang tidak peduli seberapa yakin
        model Anda.</li>
        <li><strong>Regularisasi sebagai prior.</strong> Penalti L2 setara dengan prior Gaussian pada bobot,
        dan L1 dengan prior Laplace, bila MLE diganti MAP. Materi Phase 5 lesson 5.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>Menghitung sigmoid lalu log secara terpisah menghasilkan
      <code>nan</code> pada logit ekstrem.</strong> Dan ia tidak muncul di epoch pertama: ia muncul setelah
      model menjadi yakin, yaitu tepat ketika pelatihan tampak berjalan baik. Gejalanya loss mendadak menjadi
      <code>nan</code> pada epoch keberapa pun tanpa perubahan apa pun pada kode. Selalu pakai bentuk
      "with logits".</div>
      <ul>
        <li><strong>Mengira MSE netral terhadap asumsi.</strong> Ia mengasumsikan derau Gaussian bervarians
        tetap. Pada data dengan varians yang berubah-ubah (heteroskedastis), asumsi itu salah dan estimasinya
        tidak lagi efisien.</li>
        <li><strong>Memakai MSE pada keluaran sigmoid.</strong> Gradiennya mengandung faktor
        \\(\\hat p(1-\\hat p)\\) yang mendekati nol justru saat model paling salah. Model berhenti belajar di
        tempat yang paling perlu diperbaiki.</li>
        <li><strong>Mengira likelihood adalah peluang parameter.</strong> \\(L(\\theta) = p(\\mathcal{D}\\mid\\theta)\\)
        adalah peluang <em>data</em>, bukan peluang \\(\\theta\\). Menukar keduanya adalah inti kekeliruan
        penafsiran p-value, dan hal yang sama berlaku di sini.</li>
        <li><strong>Lupa bahwa MLE bias untuk varians.</strong> Estimator MLE varians membagi dengan \\(n\\),
        bukan \\(n-1\\), sehingga meremehkan varians sebenarnya. MLE punya banyak sifat baik, tetapi
        ketidakbiasan bukan salah satunya.</li>
        <li><strong>Mengira cross-entropy rendah berarti akurasi tinggi.</strong> Keduanya bisa bergerak
        berlawanan arah. Model yang benar tetapi tidak yakin dihukum oleh cross-entropy dan diberi nilai penuh
        oleh akurasi.</li>
        <li><strong>Menjumlahkan alih-alih merata-ratakan tanpa menyesuaikan learning rate.</strong> Mengubah
        \\(\\sum\\) menjadi \\(\\frac1n\\sum\\) mengubah skala gradien sebesar \\(n\\) kali, dan learning rate
        lama langsung tidak sesuai.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Likelihood</td><td class="mono">L(θ) = Π p(yᵢ | xᵢ, θ)</td></tr>
          <tr><td>Negative log-likelihood</td><td class="mono">NLL = −Σ log p(yᵢ | xᵢ, θ)</td></tr>
          <tr><td>Derau Gaussian</td><td class="mono">⇒ MSE</td></tr>
          <tr><td>Derau Laplace</td><td class="mono">⇒ MAE</td></tr>
          <tr><td>Bernoulli</td><td class="mono">⇒ binary cross-entropy</td></tr>
          <tr><td>Kategorikal</td><td class="mono">⇒ cross-entropy, −log p(kelas benar)</td></tr>
          <tr><td>Poisson</td><td class="mono">⇒ Poisson deviance (data cacah)</td></tr>
          <tr><td>Gradien sigmoid+BCE</td><td class="mono">∂L/∂z = p̂ − y (faktor σ′ hilang)</td></tr>
          <tr><td>Identitas entropi</td><td class="mono">H(p,q) = H(p) + D_KL(p‖q)</td></tr>
          <tr><td>Akibatnya</td><td>minimasi CE = minimasi KL = maximum likelihood</td></tr>
          <tr><td>Softplus stabil</td><td class="mono">max(x,0) + log(1 + e^(−|x|))</td></tr>
          <tr><td>Aturan praktis</td><td class="mono">selalu pakai *_with_logits</td></tr>
          <tr><td>Perplexity</td><td class="mono">exp(rata-rata cross-entropy)</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Bishop. <em>Pattern Recognition and Machine Learning</em>, Springer 2006, bab 1.2.5 dan 4.3.
          <span class="muted">Buku teks, peer-reviewed; turunan MSE dan cross-entropy mengikuti bab ini.</span></li>
        <li>Goodfellow, Bengio, Courville. <em>Deep Learning</em>, MIT Press 2016, bab 5.5 dan 6.2.
          <span class="muted">Buku teks, peer-reviewed.</span></li>
        <li>Cover, Thomas. <em>Elements of Information Theory</em>, edisi ke-2, Wiley 2006, bab 2.
          <span class="muted">Buku teks, peer-reviewed; sumber identitas entropi dan KL.</span></li>
        <li>Guo dkk. <em>On Calibration of Modern Neural Networks</em>, ICML 2017.
          <span class="muted">Konferensi, peer-reviewed; hubungan cross-entropy dan kalibrasi.</span></li>
        <li>Dokumentasi PyTorch, <code>binary_cross_entropy_with_logits</code>.
          <span class="muted">Dokumentasi resmi; rujukan bentuk stabil yang dipakai di lab.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p4-l06-bce",
    label: "Cross-entropy yang stabil secara numerik",
    filename: "cross_entropy.py",
    clearNames: ["bce_with_logits", "bce_grad"],
    intro: `<p>Dua fungsi: cross-entropy yang menerima logit (bukan peluang), dan gradiennya terhadap logit.
      Pengujian memanggil keduanya dengan logit sebesar \\(\\pm 800\\) — nilai yang pasti menghasilkan
      <code>nan</code> pada implementasi naif.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>bce_with_logits(z, y)</code> dan <code>bce_grad(z, y)</code>.
      Jangan menghitung <code>sigmoid</code> lalu <code>log</code> secara terpisah.`,
    testList: [
      "Kedua fungsi terdefinisi",
      "Nilai benar pada logit biasa",
      "Tetap terhingga pada logit ±800 (uji kestabilan)",
      "Gradien sama dengan <code>sigmoid(z) − y</code>",
      "Gradien cocok dengan pemeriksaan numerik",
      "Loss minimum ketika logit sejalan dengan label"
    ],
    onPass: `<strong>Lulus.</strong> Pengujian ketiga adalah alasan keberadaan
      <code>binary_cross_entropy_with_logits</code> di setiap framework, dan pengujian keempat membuktikan
      identitas \\(\\partial L/\\partial z = \\hat p - y\\) yang membuat sigmoid dan cross-entropy begitu cocok
      satu sama lain.`,
    starter: `import numpy as np


def bce_with_logits(z, y):
    """
    z : ndarray, logit (BUKAN peluang)
    y : ndarray, label 0 atau 1
    Kembalikan rata-rata binary cross-entropy sebagai float.

    JANGAN menghitung sigmoid lalu log secara terpisah: pada
    z = -800 nilai sigmoid dibulatkan menjadi 0 dan log(0) = -inf.

    Bentuk yang stabil, untuk satu elemen:
        L = max(z, 0) - z*y + log(1 + exp(-|z|))

    Turunkan sendiri kalau mau: mulai dari
    L = -[y*log(sigma(z)) + (1-y)*log(1-sigma(z))].
    """
    z = np.asarray(z, dtype=float)
    y = np.asarray(y, dtype=float)
    # TODO
    pass


def bce_grad(z, y):
    """
    Kembalikan gradien rata-rata BCE terhadap z, bentuknya sama
    seperti z. Ingat pembagi n karena loss-nya dirata-ratakan.

    Petunjuk: (sigmoid(z) - y) / n
    """
    z = np.asarray(z, dtype=float)
    y = np.asarray(y, dtype=float)
    # TODO
    pass


# Coba sendiri:
z = np.array([0.0, 2.0, -3.0])
y = np.array([0.0, 1.0, 0.0])
print("loss :", bce_with_logits(z, y))
print("grad :", bce_grad(z, y))
print("ekstrem:", bce_with_logits(np.array([800.0, -800.0]), np.array([1.0, 0.0])))
`,
    solution: `import numpy as np


def _softplus(x):
    # log(1 + exp(x)) yang stabil di kedua ujung
    return np.maximum(x, 0.0) + np.log1p(np.exp(-np.abs(x)))


def bce_with_logits(z, y):
    z = np.asarray(z, dtype=float)
    y = np.asarray(y, dtype=float)
    loss = np.maximum(z, 0.0) - z * y + np.log1p(np.exp(-np.abs(z)))
    return float(np.mean(loss))


def bce_grad(z, y):
    z = np.asarray(z, dtype=float)
    y = np.asarray(y, dtype=float)
    # sigmoid stabil
    p = np.where(z >= 0, 1.0 / (1.0 + np.exp(-z)),
                 np.exp(np.minimum(z, 0.0)) / (1.0 + np.exp(np.minimum(z, 0.0))))
    return (p - y) / z.size
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_L = globals().get("bce_with_logits", None)
_G = globals().get("bce_grad", None)
_check("kedua fungsi terdefinisi", _L is not None and _G is not None,
       "bce_with_logits=%s, bce_grad=%s" % (_L is not None, _G is not None))

if _L is not None and _G is not None:
    _z = np.array([0.0, 2.0, -3.0])
    _y = np.array([0.0, 1.0, 0.0])
    # acuan dihitung dengan float128-free tapi logit moderat sehingga aman
    _p = 1.0 / (1.0 + np.exp(-_z))
    _ref = float(np.mean(-(_y * np.log(_p) + (1 - _y) * np.log(1 - _p))))
    _got = float(_L(_z, _y))
    _check("nilai benar pada logit biasa", abs(_got - _ref) < 1e-10,
           "didapat %.10f, acuan %.10f" % (_got, _ref))

    _ze = np.array([800.0, -800.0, 800.0, -800.0])
    _ye = np.array([1.0, 0.0, 0.0, 1.0])
    _ext = float(_L(_ze, _ye))
    _check("tetap terhingga pada logit +/-800 (uji kestabilan)",
           np.isfinite(_ext),
           "didapat %s; implementasi naif memberi inf atau nan" % _ext)

    _zg = np.array([0.4, -1.7, 2.9, 0.0])
    _yg = np.array([1.0, 0.0, 1.0, 1.0])
    _pg = 1.0 / (1.0 + np.exp(-_zg))
    _want = (_pg - _yg) / _zg.size
    _gg = np.asarray(_G(_zg, _yg), dtype=float).ravel()
    _e = float(np.max(np.abs(_gg - _want))) if _gg.shape == _zg.shape else 1e9
    _check("gradien sama dengan (sigmoid(z) - y) / n", _e < 1e-12,
           "galat maks %.3e" % _e if _gg.shape == _zg.shape else "bentuk " + str(_gg.shape))

    # pemeriksaan gradien numerik terhadap loss yang ditulis pengguna sendiri
    _h = 1e-6
    _num = np.zeros_like(_zg)
    for _i in range(_zg.size):
        _zp = _zg.copy(); _zp[_i] += _h
        _zm = _zg.copy(); _zm[_i] -= _h
        _num[_i] = (float(_L(_zp, _yg)) - float(_L(_zm, _yg))) / (2 * _h)
    _e2 = float(np.max(np.abs(_gg - _num))) if _gg.shape == _zg.shape else 1e9
    _check("gradien cocok dengan pemeriksaan numerik", _e2 < 1e-6,
           "galat maks %.3e" % _e2)

    # loss lebih kecil ketika logit sejalan dengan label
    _good = float(_L(np.array([5.0, -5.0]), np.array([1.0, 0.0])))
    _bad = float(_L(np.array([-5.0, 5.0]), np.array([1.0, 0.0])))
    _check("loss minimum ketika logit sejalan dengan label", _good < _bad and _good < 0.1,
           "sejalan %.6f, berlawanan %.6f" % (_good, _bad))

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "mcq", tag: "prob",
      stem: "Asumsi apa yang membuat meminimalkan MSE setara dengan maximum likelihood?",
      opts: ["Data terdistribusi uniform",
             "Derau Gaussian dengan varians tetap dan sampel saling bebas",
             "Label bersifat biner",
             "Modelnya linear"], correct: 1,
      why: ["Distribusi uniform tidak menghasilkan suku kuadratik sama sekali pada log-likelihood-nya.",
            "Benar. Suku eksponensial \\(-(y-f)^2/2\\sigma^2\\) dari Gaussian menjadi suku kuadratik setelah dilogaritmakan, dan sisanya konstanta terhadap \\(\\theta\\).",
            "Label biner mengarah ke Bernoulli, yang menghasilkan cross-entropy, bukan MSE.",
            "Turunannya tidak memakai asumsi kelinearan \\(f_\\theta\\) sama sekali; \\(f\\) boleh berupa jaringan saraf."] },

    { id: "q2", type: "mcq", tag: "prob",
      stem: "Mengapa log-likelihood yang dimaksimalkan, bukan likelihood itu sendiri?",
      opts: ["Karena log-likelihood selalu bernilai positif",
             "Karena logaritma mengubah hasil kali menjadi jumlah dan mencegah hasil kali ribuan peluang meluap menjadi nol, sementara titik maksimumnya tidak bergeser",
             "Karena likelihood tidak bisa diturunkan",
             "Karena log-likelihood memberi hasil yang berbeda dan lebih baik"], correct: 1,
      why: ["Log-likelihood justru biasanya negatif, karena logaritma peluang di bawah satu bernilai negatif.",
            "Benar. Dua alasan praktis sekaligus, dan karena \\(\\log\\) monoton naik, \\(\\theta\\) yang optimal sama persis.",
            "Likelihood bisa diturunkan; hanya jauh lebih merepotkan karena berbentuk hasil kali bersuku \\(n\\).",
            "Hasilnya identik, bukan berbeda. Itulah justru yang membuat penggantian ini sah."] },

    { id: "q3", type: "mcq", tag: "ml",
      stem: "Mengapa MSE tidak dipakai pada keluaran sigmoid untuk klasifikasi?",
      opts: ["Karena MSE tidak bisa diturunkan pada sigmoid",
             "Karena gradiennya mengandung faktor \\(\\hat p(1-\\hat p)\\) yang mendekati nol justru ketika model sangat salah dan sangat yakin",
             "Karena MSE hanya bekerja pada data kontinu secara matematis",
             "Karena MSE selalu memberi nilai lebih besar"], correct: 1,
      why: ["MSE pada sigmoid bisa diturunkan tanpa masalah; masalahnya ada pada bentuk gradiennya.",
            "Benar. Dengan cross-entropy faktor itu tepat ditiadakan oleh turunan \\(\\log\\), menyisakan \\(\\hat p - y\\), sehingga model yang sangat salah justru mendapat gradien besar.",
            "Tidak ada halangan matematis memakai MSE pada label biner; halangannya praktis.",
            "Besar kecilnya nilai loss tidak menentukan baik buruknya; yang menentukan adalah perilaku gradiennya."] },

    { id: "q4", type: "numeric", tag: "prob",
      stem: "Model memberi peluang 0,25 pada kelas yang benar. Berapa kontribusi cross-entropy sampel itu, dalam nat (logaritma natural)? Bulatkan ke tiga desimal.",
      answer: 1.386, tol: 0.005, placeholder: "contoh: 1.386",
      solution: "Cross-entropy satu sampel adalah \\(-\\log p_{\\text{benar}} = -\\log 0{,}25 = \\log 4 \\approx 1{,}386\\) nat. Dalam bit (log basis 2) nilainya tepat 2." },

    { id: "q5", type: "mcq", tag: "prob",
      stem: "Diketahui \\(H(p,q) = H(p) + D_{\\mathrm{KL}}(p\\parallel q)\\). Apa akibatnya untuk pelatihan model?",
      opts: ["Cross-entropy tidak bisa dipakai sebagai loss",
             "Karena \\(H(p)\\) tidak bergantung pada model, meminimalkan cross-entropy sama dengan meminimalkan KL divergence",
             "KL divergence selalu nol saat pelatihan",
             "Entropi data harus dihitung lebih dulu sebelum melatih"], correct: 1,
      why: ["Identitas ini justru yang membenarkan pemakaiannya sebagai loss.",
            "Benar. \\(H(p)\\) adalah konstanta aditif, jadi titik minimumnya sama. Tiga sudut pandang — likelihood, cross-entropy, KL — menunjuk pekerjaan yang sama.",
            "KL nol hanya bila prediksi sama persis dengan distribusi sebenarnya, yang praktis tidak pernah terjadi.",
            "Tidak perlu: justru karena ia konstanta, ia bisa diabaikan sepenuhnya."] },

    { id: "q6", type: "mcq", tag: "python",
      stem: "Loss pelatihan berjalan normal selama sepuluh epoch lalu mendadak menjadi <code>nan</code>, tanpa perubahan kode apa pun. Apa penyebab paling mungkin bila loss ditulis sebagai <code>-y*log(sigmoid(z))</code>?",
      opts: ["Learning rate terlalu kecil",
             "Model menjadi yakin sehingga sebagian logit mencapai nilai ekstrem, <code>sigmoid</code> dibulatkan menjadi 0 atau 1, dan <code>log(0)</code> memberi −inf",
             "Datanya habis",
             "NumPy kehabisan memori"], correct: 1,
      why: ["Learning rate kecil memperlambat, tidak menghasilkan <code>nan</code>.",
            "Benar. Dan waktunya khas: ia muncul setelah pelatihan tampak berhasil, karena justru keyakinan model yang memicunya. Perbaikannya memakai bentuk <em>with logits</em>.",
            "Habisnya data akan menghentikan loop, bukan memberi <code>nan</code>.",
            "Kehabisan memori melempar <code>MemoryError</code>, bukan menghasilkan <code>nan</code>."] }
  ]
};
