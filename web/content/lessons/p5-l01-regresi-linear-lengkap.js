/* ============================================================
   p5-l01-regresi-linear-lengkap
   Kelas konten: fundamental yang tidak lekang waktu.
   ============================================================ */

export default {
  id: "p5-l01-regresi-linear-lengkap",
  title: "Regresi linear dari ujung ke ujung",
  subtitle: "Model paling sederhana yang masih mengajarkan hampir semua yang penting",
  estimatedMinutes: 85,
  contentClass: "timeless-fundamental",
  reviewedOn: "2026-12-25",

  blocks: [
    { type: "objectives", title: "Tujuan pembelajaran", html: `
      <ul>
        <li>Menurunkan persamaan normal dan menjelaskan kapan ia lebih baik daripada gradient descent.</li>
        <li>Menjelaskan apa yang sebenarnya dikatakan dan tidak dikatakan oleh \\(R^2\\).</li>
        <li>Membaca plot residu dan menyebutkan asumsi mana yang dilanggar oleh pola tertentu.</li>
        <li>Menjelaskan mengapa multikolinearitas merusak interpretasi koefisien, bukan prediksi.</li>
        <li>Memilih antara solusi tertutup, gradient descent, dan library berdasarkan ukuran masalah.</li>
      </ul>` },

    { type: "prereq", title: "Prasyarat", html: `
      <p>Gradient descent (Phase 3 lesson 7), eigenvalue dan condition number (Phase 3 lesson 3), serta
      maximum likelihood (Phase 4 lesson 6) untuk memahami dari mana MSE berasal. Ketiganya bertemu di sini,
      dan itulah sebabnya lesson ini ditempatkan sebagai pembuka Machine Learning Klasik, bukan sebagai
      materi pengantar.</p>` },

    { type: "intuition", title: "Intuisi", html: `
      <p>Regresi linear sering diperkenalkan sebagai "menarik garis lurus melalui titik-titik", yang benar
      tetapi menyesatkan karena terdengar sepele. Bingkai yang jauh lebih berguna: regresi linear adalah
      <em>proyeksi</em>.</p>
      <p>Vektor target \\(y\\) hidup di \\(\\mathbb{R}^n\\), satu dimensi per observasi. Kolom-kolom
      \\(X\\) merentang sebuah subruang di dalam \\(\\mathbb{R}^n\\) — biasanya berdimensi jauh lebih kecil.
      Pada umumnya \\(y\\) tidak berada di dalam subruang itu, jadi tidak ada \\(w\\) yang membuat \\(Xw = y\\)
      tepat. Yang bisa dilakukan: cari titik di dalam subruang yang <em>paling dekat</em> dengan \\(y\\).</p>
      <p>Titik terdekat dari sebuah subruang selalu diperoleh dengan proyeksi tegak lurus, dan "tegak lurus"
      di sini punya arti yang sangat konkret: vektor residu \\(y - Xw\\) harus tegak lurus terhadap setiap
      kolom \\(X\\). Tuliskan syarat itu sebagai persamaan, dan persamaan normal muncul dengan sendirinya —
      tanpa satu pun turunan.</p>
      <p>Mengapa bingkai ini lebih berguna: ia langsung menjelaskan beberapa hal yang kalau tidak akan terasa
      seperti fakta hafalan. Mengapa residu selalu berjumlah nol ketika ada suku bias. Mengapa menambah fitur
      tidak pernah menaikkan MSE latih. Mengapa kolom yang nyaris sejajar membuat koefisien menjadi liar
      padahal prediksinya tetap baik.</p>
      <p class="muted small">Batas analogi: proyeksi mudah dibayangkan di tiga dimensi. Di sini subruangnya
      berdimensi \\(d\\) di dalam ruang berdimensi \\(n\\), dengan \\(n\\) bisa puluhan ribu. Yang tidak
      berubah: aljabarnya.</p>` },

    { type: "math", title: "Matematika", html: `
      <h3>Model dan loss</h3>
      <p>Dengan \\(X \\in \\mathbb{R}^{n\\times d}\\) yang sudah memuat kolom bias bernilai satu:</p>
      $$ \\hat{y} = Xw, \\qquad J(w) = \\frac{1}{n}\\lVert Xw - y \\rVert^2 $$
      <p>Dari lesson maximum likelihood kita tahu MSE bukan pilihan selera: ia konsekuensi dari asumsi derau
      Gaussian bervarians tetap. Menuliskannya di sini sebagai pengingat, karena seluruh interpretasi
      statistik di bawah bergantung pada asumsi itu.</p>

      <h3>Persamaan normal, diturunkan dua kali</h3>
      <p><strong>Lewat geometri.</strong> Residu harus tegak lurus terhadap setiap kolom \\(X\\):</p>
      $$ X^{\\top}(y - Xw) = 0 \\quad\\Longrightarrow\\quad X^{\\top}X\\,w = X^{\\top}y $$
      <p><strong>Lewat kalkulus.</strong> Setel gradien ke nol:</p>
      $$ \\nabla J(w) = \\frac{2}{n}X^{\\top}(Xw - y) = 0 \\quad\\Longrightarrow\\quad X^{\\top}X\\,w = X^{\\top}y $$
      <p>Dua jalan, satu tujuan. Bila \\(X^\\top X\\) dapat dibalik:</p>
      $$ w^{*} = (X^{\\top}X)^{-1}X^{\\top}y $$
      <p>Ini salah satu dari sedikit model dalam machine learning yang punya solusi tertutup eksak. Nikmati
      selagi bisa: mulai dari regresi logistik di lesson berikutnya, solusi semacam ini tidak ada lagi.</p>

      <h3>Jangan pernah menghitung inversnya</h3>
      <p>Secara matematis \\(w^* = (X^\\top X)^{-1}X^\\top y\\) benar. Secara numerik, menuliskannya sebagai
      <code>np.linalg.inv(X.T @ X) @ X.T @ y</code> adalah praktik buruk, dan alasannya bisa dihitung:
      condition number \\(X^\\top X\\) adalah <em>kuadrat</em> dari condition number \\(X\\).</p>
      $$ \\kappa(X^{\\top}X) = \\kappa(X)^2 $$
      <p>Jadi \\(X\\) dengan \\(\\kappa = 10^4\\) — sama sekali tidak ekstrem — menghasilkan
      \\(\\kappa(X^\\top X) = 10^8\\), yang memakan delapan dari sekitar enam belas digit presisi float64
      sebelum satu pun operasi dilakukan. Gunakan <code>np.linalg.lstsq</code>, yang bekerja langsung pada
      \\(X\\) lewat dekomposisi QR atau SVD dan tidak pernah membentuk \\(X^\\top X\\).</p>

      <h3>Kapan gradient descent justru pilihan yang lebih buruk</h3>
      <table class="tbl">
        <thead><tr><th>Situasi</th><th>Pilihan</th><th>Alasan</th></tr></thead>
        <tbody>
          <tr><td>\\(d\\) kecil (&lt; beberapa ribu), data muat di memori</td><td>lstsq</td>
              <td>eksak, satu langkah, tanpa hiperparameter</td></tr>
          <tr><td>\\(d\\) besar atau \\(n\\) sangat besar</td><td>SGD</td>
              <td>\\(O(d^3)\\) pada solusi tertutup menjadi tidak praktis</td></tr>
          <tr><td>Data mengalir atau tidak muat di memori</td><td>SGD</td>
              <td>bisa diperbarui per batch</td></tr>
          <tr><td>Ada regularisasi L1</td><td>iteratif</td>
              <td>tidak ada solusi tertutup untuk L1</td></tr>
          <tr><td>Belajar cara kerjanya</td><td>gradient descent</td>
              <td>satu-satunya alasan yang berlaku di mini project ini</td></tr>
        </tbody>
      </table>
      <p>Perlu dikatakan terus terang: untuk regresi linear berukuran kecil, gradient descent adalah pilihan
      yang <em>lebih buruk</em> daripada solusi tertutup. Ia tak tergantikan hanya ketika data tidak muat di
      memori, atau ketika modelnya tidak punya solusi tertutup — yang berlaku untuk hampir semua jaringan saraf.</p>

      <h3>Ridge: ketika \\(X^\\top X\\) nyaris singular</h3>
      $$ w_{\\text{ridge}} = (X^{\\top}X + \\lambda I)^{-1}X^{\\top}y $$
      <p>Menambahkan \\(\\lambda\\) ke diagonal menggeser setiap eigenvalue naik sebesar \\(\\lambda\\),
      sehingga eigenvalue terkecil tidak lagi mendekati nol dan \\(\\kappa\\) mengecil. Jadi ridge bukan hanya
      alat statistik melawan overfitting; ia juga alat numerik melawan sistem yang buruk terkondisi, dan kedua
      peran itu adalah hal yang sama dilihat dari dua sisi.</p>

      <h3>\\(R^2\\): apa yang dikatakannya dan apa yang tidak</h3>
      $$ R^2 = 1 - \\frac{\\sum_i (y_i - \\hat{y}_i)^2}{\\sum_i (y_i - \\bar{y})^2}
             = 1 - \\frac{\\text{SS}_{\\text{res}}}{\\text{SS}_{\\text{tot}}} $$
      <p>Bacaannya: proporsi varians \\(y\\) yang dijelaskan model, relatif terhadap baseline yang hanya
      menebak rata-rata. Yang <em>tidak</em> dikatakannya:</p>
      <ul>
        <li>Bahwa modelnya benar. \\(R^2\\) tinggi bisa diperoleh model yang salah spesifikasinya.</li>
        <li>Bahwa modelnya berguna. Pada deret waktu, memprediksi "nilai kemarin" sering memberi \\(R^2\\)
        di atas 0,99 tanpa satu pun informasi baru.</li>
        <li>Bahwa menambah fitur membantu. \\(R^2\\) latih <strong>tidak pernah turun</strong> ketika fitur
        ditambah, bahkan fitur acak sekalipun — langsung terbaca dari bingkai proyeksi: menambah kolom hanya
        memperbesar subruang, dan titik terdekat dari subruang yang lebih besar tidak mungkin lebih jauh.
        Itulah sebabnya \\(R^2\\) terkoreksi ada, dan itulah sebabnya ia tetap tidak cukup tanpa data uji.</li>
      </ul>
      <p>\\(R^2\\) pada data uji bisa bernilai <em>negatif</em>, dan itu bukan bug: artinya model Anda lebih
      buruk daripada sekadar menebak rata-rata.</p>

      <h3>Membaca residu</h3>
      <p>Plot residu terhadap nilai prediksi lebih informatif daripada metrik tunggal mana pun. Empat pola dan
      artinya:</p>
      <table class="tbl">
        <thead><tr><th>Pola</th><th>Asumsi yang dilanggar</th><th>Tindakan</th></tr></thead>
        <tbody>
          <tr><td>Melengkung seperti huruf U</td><td>linearitas</td><td>tambahkan suku kuadratik atau transformasi</td></tr>
          <tr><td>Melebar seperti corong</td><td>varians tetap (homoskedastisitas)</td><td>transformasi log, atau weighted least squares</td></tr>
          <tr><td>Berpola sepanjang urutan data</td><td>kebebasan sampel</td><td>model deret waktu, bukan regresi biasa</td></tr>
          <tr><td>Beberapa titik sangat jauh</td><td>normalitas derau</td><td>periksa titiknya; pertimbangkan Huber loss</td></tr>
        </tbody>
      </table>

      <h3>Multikolinearitas</h3>
      <p>Bila dua kolom nyaris sejajar, \\(X^\\top X\\) nyaris singular dan \\(w^*\\) menjadi sangat peka
      terhadap perubahan kecil pada data. Yang perlu dipahami: <strong>prediksinya tetap baik</strong>,
      yang rusak adalah <em>interpretasi koefisiennya</em>.</p>
      <p>Intuisinya jelas dari bingkai proyeksi. Kalau \\(x_1 \\approx x_2\\), maka \\(3x_1 - 1x_2\\) dan
      \\(1x_1 + 1x_2\\) menghasilkan prediksi yang hampir sama. Model tidak punya dasar untuk memilih di antara
      keduanya, sehingga koefisiennya ditentukan oleh derau. Menyimpulkan "fitur 1 berpengaruh tiga kali lebih
      besar" dari koefisien semacam itu adalah kekeliruan yang serius.</p>
      <p>Diagnosisnya memakai VIF: \\(\\text{VIF}_j = 1/(1-R_j^2)\\), dengan \\(R_j^2\\) dari meregresikan
      fitur ke-\\(j\\) terhadap seluruh fitur lain. Nilai di atas 10 lazim dianggap bermasalah, meski ambang itu
      konvensi, bukan hasil teorema.</p>` },

    { type: "visual", title: "Visualisasi", lab: "gd", html: `
      <p>Di simulator, permukaan <em>Bowl</em> dengan κ yang bisa diatur adalah model langsung dari permukaan
      loss regresi linear: untuk MSE, Hessian-nya tepat \\(\\frac{2}{n}X^\\top X\\), jadi eigenvalue yang Anda
      atur dengan slider κ adalah eigenvalue dari matriks itu.</p>
      <p>Satu hal untuk dibuktikan sendiri: setel κ = 1 dan jalankan dengan learning rate mendekati
      \\(1/\\lambda_{\\max}\\). Lintasannya menuju minimum nyaris dalam satu langkah, karena permukaan yang
      bulat sempurna berarti arah tercuram sekaligus arah tercepat. Itulah yang dilakukan fitur yang sudah
      distandardisasi dan saling tidak berkorelasi — dan itulah alasan numerik di balik nasihat "selalu
      standardisasi fitur Anda".</p>` },

    { type: "implementation", mode: "library", title: "Implementasi dengan library", html: `
      <pre class="code">import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, SGDRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# 1. Solusi tertutup, cara yang BENAR secara numerik.
#    Tidak pernah membentuk X.T @ X, jadi kappa tidak dikuadratkan.
w, *_ = np.linalg.lstsq(X, y, rcond=None)

# 2. Cara yang SALAH, ditampilkan supaya dikenali saat ditemui:
# w = np.linalg.inv(X.T @ X) @ X.T @ y     # kappa dikuadratkan

# 3. scikit-learn: bias ditangani terpisah lewat intercept_
model = LinearRegression().fit(X, y)
model.coef_, model.intercept_

# 4. Ridge, untuk X yang buruk terkondisi atau d besar
Ridge(alpha=1.0).fit(X, y)

# 5. SGD, untuk data yang tidak muat di memori.
#    Penyekalaan WAJIB di sini, bukan opsional: lihat bagian
#    condition number. Pipeline memastikan statistik penyekalaan
#    dihitung dari data latih saja, sehingga tidak ada kebocoran.
make_pipeline(StandardScaler(),
              SGDRegressor(learning_rate="constant", eta0=0.01,
                           max_iter=1000, random_state=0)).fit(X, y)</pre>
      <p>Baris terakhir memuat dua pelajaran sekaligus. Pertama, <code>SGDRegressor</code> tanpa penyekalaan
      hampir selalu berkinerja buruk, dan penyebabnya geometri permukaan loss, bukan implementasinya. Kedua,
      <code>make_pipeline</code> bukan kerapian gaya: menghitung mean dan standar deviasi dari seluruh dataset
      sebelum membagi latih dan uji adalah kebocoran data, dan pipeline-lah yang mencegahnya secara struktural.</p>` },

    { type: "applications", title: "Penerapan nyata", html: `
      <ul>
        <li><strong>Baseline yang sering menang.</strong> Pada data tabular berukuran sedang, regresi linear
        teregularisasi sering mengalahkan model rumit yang disetel asal-asalan — dan ia selalu menjadi
        pembanding yang jujur.</li>
        <li><strong>Lapisan terakhir jaringan saraf.</strong> Hampir setiap jaringan regresi berakhir pada
        lapisan linear; yang dipelajari lapisan sebelumnya adalah fiturnya.</li>
        <li><strong>Ekonometrika dan ilmu sosial.</strong> Di sana yang dicari justru koefisiennya, bukan
        prediksinya — dan itulah mengapa multikolinearitas menjadi masalah besar di bidang itu dan relatif
        kecil di machine learning prediktif.</li>
        <li><strong>Analisis eksperimen.</strong> Uji-t pada A/B testing setara dengan regresi linear
        terhadap variabel indikator perlakuan. Materi Phase 17.</li>
        <li><strong>Kalibrasi model lain.</strong> Platt scaling adalah regresi logistik di atas keluaran
        model, dan ide yang sama dipakai untuk mengkalibrasi keluaran regresi.</li>
      </ul>` },

    { type: "pitfalls", title: "Jebakan dan salah paham", html: `
      <div class="callout danger"><strong>\\(R^2\\) tinggi pada data latih tidak mengatakan apa pun tentang
      kualitas model.</strong> Nilainya tidak pernah turun ketika fitur ditambah, termasuk fitur yang
      dibangkitkan secara acak. Dengan \\(d \\ge n\\), \\(R^2\\) latih bisa mencapai 1,0 tepat pada data yang
      seluruhnya derau. Satu-satunya angka yang berarti adalah kinerja pada data yang belum pernah dilihat
      model.</div>
      <ul>
        <li><strong>Menghitung invers secara eksplisit.</strong> \\(\\kappa(X^\\top X) = \\kappa(X)^2\\), jadi
        separuh presisi Anda hilang sebelum perhitungan dimulai. Pakai <code>lstsq</code>.</li>
        <li><strong>Lupa kolom bias.</strong> Tanpa intercept, garis dipaksa melewati titik asal. Gejalanya:
        residu tidak berjumlah nol, dan prediksinya meleset dengan pergeseran yang konsisten.</li>
        <li><strong>Menafsirkan koefisien pada fitur yang berkorelasi.</strong> Prediksinya tetap baik,
        koefisiennya tidak bermakna. Periksa VIF sebelum menuliskan kalimat apa pun tentang "pengaruh" sebuah
        fitur.</li>
        <li><strong>Menafsirkan koefisien sebagai sebab-akibat.</strong> Regresi mengukur asosiasi. Beralih ke
        klaim kausal menuntut rancangan eksperimen atau asumsi identifikasi yang eksplisit — seluruh Phase 17
        membahas ini.</li>
        <li><strong>Menstandardisasi sebelum membagi data.</strong> Mean dan standar deviasi harus dihitung
        dari data latih saja. Melanggarnya membuat estimasi kinerja terlalu optimistis dengan cara yang
        sulit terdeteksi.</li>
        <li><strong>Membandingkan koefisien antar-fitur yang satuannya berbeda.</strong> Koefisien pada fitur
        bersatuan rupiah dan fitur bersatuan tahun tidak sebanding. Standardisasi lebih dulu bila ingin
        membandingkan besarannya.</li>
        <li><strong>Mengabaikan plot residu karena metriknya sudah bagus.</strong> MSE rendah dengan residu
        berbentuk U berarti model Anda salah bentuk, dan satu angka tidak akan pernah memberi tahu Anda hal itu.</li>
      </ul>` },

    { type: "cheatsheet", title: "Ringkasan", html: `
      <table class="tbl">
        <tbody>
          <tr><td>Model</td><td class="mono">ŷ = Xw</td></tr>
          <tr><td>Loss</td><td class="mono">J(w) = (1/n)‖Xw − y‖²</td></tr>
          <tr><td>Gradien</td><td class="mono">∇J = (2/n) Xᵀ(Xw − y)</td></tr>
          <tr><td>Persamaan normal</td><td class="mono">XᵀX w = Xᵀy</td></tr>
          <tr><td>Syarat ortogonalitas</td><td class="mono">Xᵀ(y − Xw) = 0</td></tr>
          <tr><td>Cara yang benar</td><td class="mono">np.linalg.lstsq(X, y, rcond=None)</td></tr>
          <tr><td>Bahaya invers</td><td class="mono">κ(XᵀX) = κ(X)²</td></tr>
          <tr><td>Ridge</td><td class="mono">(XᵀX + λI)⁻¹Xᵀy; menaikkan λmin, menurunkan κ</td></tr>
          <tr><td>R²</td><td class="mono">1 − SSres/SStot; latih tidak pernah turun saat fitur ditambah</td></tr>
          <tr><td>R² uji negatif</td><td>lebih buruk daripada menebak rata-rata</td></tr>
          <tr><td>Residu U</td><td>linearitas dilanggar</td></tr>
          <tr><td>Residu corong</td><td>varians tidak tetap</td></tr>
          <tr><td>VIF</td><td class="mono">1/(1 − R²ⱼ); &gt; 10 lazim dianggap bermasalah</td></tr>
          <tr><td>Multikolinearitas</td><td>merusak interpretasi, bukan prediksi</td></tr>
        </tbody>
      </table>` },

    { type: "references", title: "Referensi", html: `
      <ul class="small">
        <li>Hastie, Tibshirani, Friedman. <em>The Elements of Statistical Learning</em>, edisi ke-2,
          Springer 2009, bab 3. <span class="muted">Buku teks, peer-reviewed; tersedia gratis dari penulis.</span></li>
        <li>Strang. <em>Introduction to Linear Algebra</em>, edisi ke-5, bab 4 (proyeksi dan kuadrat terkecil).
          <span class="muted">Buku teks standar; sumber bingkai proyeksi yang dipakai di sini.</span></li>
        <li>Trefethen, Bau. <em>Numerical Linear Algebra</em>, SIAM 1997, kuliah 11 dan 18.
          <span class="muted">Buku teks, peer-reviewed; sumber \\(\\kappa(X^\\top X) = \\kappa(X)^2\\).</span></li>
        <li>Dokumentasi scikit-learn, <code>LinearRegression</code>, <code>Ridge</code>, dan
          <code>SGDRegressor</code>. <span class="muted">Dokumentasi resmi.</span></li>
        <li>Dokumentasi NumPy, <code>numpy.linalg.lstsq</code>.
          <span class="muted">Dokumentasi resmi; penjelasan metode dekomposisi yang dipakai.</span></li>
      </ul>
      <p class="small muted">Kelas konten: fundamental yang tidak lekang waktu. Ambang VIF &gt; 10 ditandai
      secara eksplisit sebagai konvensi, bukan hasil teorema. Ditinjau 25 Desember 2026.</p>` }
  ],

  exercise: {
    id: "ex-p5-l01-ols",
    label: "Kuadrat terkecil, R², dan diagnosis residu",
    filename: "regresi.py",
    clearNames: ["fit_ols", "r2_score_", "vif"],
    intro: `<p>Tiga fungsi yang menutup seluruh alur kerja regresi: menemukan bobot tanpa membentuk
      \\(X^\\top X\\), mengukur \\(R^2\\), dan mendiagnosis multikolinearitas dengan VIF. Salah satu pengujian
      secara khusus membuktikan klaim bahwa \\(R^2\\) latih tidak pernah turun ketika fitur acak ditambahkan.</p>`,
    task: `<strong>Tugas.</strong> Lengkapi <code>fit_ols</code>, <code>r2_score_</code>, dan <code>vif</code>.
      <code>fit_ols</code> boleh memakai <code>lstsq</code> — di sini justru itulah yang benar.`,
    testList: [
      "Ketiga fungsi terdefinisi",
      "<code>fit_ols</code> memulihkan bobot sebenarnya pada data tanpa derau",
      "Residu tegak lurus terhadap setiap kolom X",
      "<code>r2_score_</code> cocok dengan definisi dan bernilai 1 pada fit sempurna",
      "R² latih tidak turun ketika fitur acak ditambahkan",
      "<code>vif</code> mendeteksi kolom yang nyaris sejajar"
    ],
    onPass: `<strong>Lulus.</strong> Pengujian kelima adalah bukti numerik dari argumen proyeksi: menambah
      kolom hanya memperbesar subruang, dan titik terdekat dari subruang yang lebih besar tidak mungkin lebih
      jauh. Inilah sebabnya \\(R^2\\) latih tidak pernah bisa dipakai untuk memilih model.`,
    starter: `import numpy as np


def fit_ols(X, y):
    """
    X : ndarray (n, d) -- sudah memuat kolom bias bila diinginkan
    y : ndarray (n,)
    Kembalikan w : ndarray (d,)

    Pakai np.linalg.lstsq, JANGAN np.linalg.inv(X.T @ X):
    condition number X.T @ X adalah kuadrat dari milik X.
    """
    # TODO
    pass


def r2_score_(y, y_pred):
    """
    Kembalikan R^2 = 1 - SSres/SStot sebagai float.
    SStot memakai rata-rata y sebagai baseline.
    Bila SStot == 0, kembalikan 0.0.
    """
    # TODO
    pass


def vif(X, j):
    """
    Variance inflation factor untuk kolom ke-j dari X.
    Regresikan kolom j terhadap SELURUH kolom lain (plus intercept),
    lalu kembalikan 1 / (1 - R^2) sebagai float.
    Kembalikan float('inf') bila R^2 >= 1 - 1e-12.

    Catatan: X di sini TIDAK memuat kolom bias; tambahkan sendiri
    intercept saat meregresikan.
    """
    # TODO
    pass


# Coba sendiri:
rng = np.random.RandomState(0)
Xr = rng.randn(60, 2)
Xb = np.c_[np.ones(60), Xr]
yr = Xb @ np.array([1.0, 2.0, -0.5])
w = fit_ols(Xb, yr)
print("w      :", w, "(harus ~[1, 2, -0.5])")
print("R2     :", r2_score_(yr, Xb @ w), "(harus ~1.0)")
print("VIF[0] :", vif(Xr, 0), "(harus ~1 untuk kolom tak berkorelasi)")
`,
    solution: `import numpy as np


def fit_ols(X, y):
    w, *_ = np.linalg.lstsq(np.asarray(X, dtype=float),
                            np.asarray(y, dtype=float), rcond=None)
    return w


def r2_score_(y, y_pred):
    y = np.asarray(y, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    ss_res = float(np.sum((y - y_pred) ** 2))
    ss_tot = float(np.sum((y - y.mean()) ** 2))
    if ss_tot == 0.0:
        return 0.0
    return 1.0 - ss_res / ss_tot


def vif(X, j):
    X = np.asarray(X, dtype=float)
    target = X[:, j]
    others = np.delete(X, j, axis=1)
    A = np.c_[np.ones(len(X)), others]
    w = fit_ols(A, target)
    r2 = r2_score_(target, A @ w)
    if r2 >= 1.0 - 1e-12:
        return float('inf')
    return 1.0 / (1.0 - r2)
`,
    checker: `
import json
import numpy as np

_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_f = globals().get("fit_ols", None)
_r = globals().get("r2_score_", None)
_v = globals().get("vif", None)
_all = _f is not None and _r is not None and _v is not None
_check("ketiga fungsi terdefinisi", _all,
       "fit_ols=%s, r2_score_=%s, vif=%s" % (_f is not None, _r is not None, _v is not None))

if _all:
    _rng = np.random.RandomState(3)
    _Xr = _rng.randn(80, 3)
    _X = np.c_[np.ones(80), _Xr]
    _wt = np.array([1.5, 2.0, -0.7, 0.3])
    _y = _X @ _wt

    _w = np.asarray(_f(_X, _y), dtype=float).ravel()
    _e = float(np.max(np.abs(_w - _wt))) if _w.shape == (4,) else 1e9
    _check("fit_ols memulihkan bobot sebenarnya pada data tanpa derau", _e < 1e-8,
           "galat maks %.3e" % _e if _w.shape == (4,) else "bentuk " + str(_w.shape))

    if _w.shape == (4,):
        _resid = _y - _X @ _w
        _orth = float(np.max(np.abs(_X.T @ _resid)))
        _check("residu tegak lurus terhadap setiap kolom X", _orth < 1e-8,
               "maks |Xᵀ r| = %.3e" % _orth)
    else:
        _check("residu tegak lurus terhadap setiap kolom X", False, "bobot bentuknya salah")

    # R^2 pada fit sempurna, dan terhadap definisinya
    _yn = _y + _rng.randn(80) * 0.4
    _wn = np.asarray(_f(_X, _yn), dtype=float).ravel()
    _pred = _X @ _wn
    _ssr = float(np.sum((_yn - _pred) ** 2))
    _sst = float(np.sum((_yn - _yn.mean()) ** 2))
    _ref = 1.0 - _ssr / _sst
    _got = float(_r(_yn, _pred))
    _perfect = float(_r(_y, _X @ _w)) if _w.shape == (4,) else 0.0
    _check("r2_score_ cocok dengan definisi dan bernilai 1 pada fit sempurna",
           abs(_got - _ref) < 1e-12 and abs(_perfect - 1.0) < 1e-8,
           "berderau %.9f (acuan %.9f), sempurna %.9f" % (_got, _ref, _perfect))

    # R^2 latih tidak pernah turun ketika fitur acak ditambahkan
    _r2s = [_got]
    _Xa = _X.copy()
    for _k in range(5):
        _Xa = np.c_[_Xa, _rng.randn(80)]
        _wa = np.asarray(_f(_Xa, _yn), dtype=float).ravel()
        _r2s.append(float(_r(_yn, _Xa @ _wa)))
    _mono = all(_r2s[_i + 1] >= _r2s[_i] - 1e-10 for _i in range(len(_r2s) - 1))
    _check("R2 latih tidak turun ketika fitur acak ditambahkan", _mono,
           "urutan R2: " + ", ".join("%.5f" % _x for _x in _r2s))

    # VIF: kolom ketiga dibuat nyaris sejajar dengan kolom pertama
    _Xc = _rng.randn(120, 3)
    _Xc[:, 2] = _Xc[:, 0] + _rng.randn(120) * 0.01
    _v0 = float(_v(_Xc, 0))
    _Xi = _rng.randn(120, 3)
    _vi = float(_v(_Xi, 0))
    _check("vif mendeteksi kolom yang nyaris sejajar", _v0 > 50.0 and _vi < 1.5,
           "VIF kolinear %.1f (harus besar), VIF mandiri %.3f (harus ~1)" % (_v0, _vi))

json.dumps(_report)
`
  },

  quiz: [
    { id: "q1", type: "mcq", tag: "linalg",
      stem: "Persamaan normal \\(X^\\top X w = X^\\top y\\) bisa diturunkan tanpa kalkulus sama sekali. Dari syarat apa?",
      opts: ["Dari asumsi bahwa \\(y\\) berada di dalam ruang kolom \\(X\\)",
             "Dari syarat bahwa residu \\(y - Xw\\) tegak lurus terhadap setiap kolom \\(X\\)",
             "Dari syarat bahwa \\(w\\) bernorma minimum",
             "Dari asumsi bahwa \\(X\\) dapat dibalik"], correct: 1,
      why: ["Justru karena \\(y\\) pada umumnya <em>tidak</em> berada di ruang kolom \\(X\\) maka proyeksi diperlukan.",
            "Benar. Titik terdekat dari sebuah subruang diperoleh dengan proyeksi tegak lurus, dan menuliskan syarat itu sebagai \\(X^\\top(y-Xw)=0\\) langsung memberi persamaan normal.",
            "Norma minimum adalah kriteria yang berbeda; ia relevan untuk memilih di antara solusi ketika sistemnya kurang ditentukan.",
            "\\(X\\) biasanya tidak persegi, jadi &quot;dapat dibalik&quot; tidak bermakna untuknya."] },

    { id: "q2", type: "mcq", tag: "python",
      stem: "Mengapa <code>np.linalg.inv(X.T @ X) @ X.T @ y</code> dihindari meski rumusnya benar secara matematis?",
      opts: ["Karena <code>inv</code> lebih lambat daripada <code>lstsq</code>",
             "Karena \\(\\kappa(X^\\top X) = \\kappa(X)^2\\), sehingga separuh digit presisi hilang sebelum perhitungan dimulai",
             "Karena <code>inv</code> tidak bekerja pada matriks non-persegi",
             "Karena hasilnya berbeda dari persamaan normal"], correct: 1,
      why: ["Kecepatan memang berbeda, tetapi presisinya yang menjadi alasan utama.",
            "Benar. \\(X\\) dengan \\(\\kappa = 10^4\\) menghasilkan \\(\\kappa(X^\\top X) = 10^8\\), memakan delapan dari sekitar enam belas digit float64. <code>lstsq</code> bekerja langsung pada \\(X\\) lewat QR atau SVD.",
            "\\(X^\\top X\\) memang persegi, jadi <code>inv</code> bisa dipanggil; itulah yang membuat jebakan ini tidak kentara.",
            "Secara matematis hasilnya sama; yang berbeda hanya galat numeriknya."] },

    { id: "q3", type: "mcq", tag: "ml",
      stem: "Lima fitur yang dibangkitkan secara acak ditambahkan ke model. Apa yang terjadi pada \\(R^2\\) data latih?",
      opts: ["Pasti turun karena fiturnya tidak informatif",
             "Tidak pernah turun, dan biasanya naik sedikit — langsung mengikuti dari argumen proyeksi",
             "Tetap persis sama",
             "Menjadi negatif"], correct: 1,
      why: ["Fitur tidak informatif pun tetap memperbesar ruang kolom, dan itu tidak mungkin memperburuk fit latih.",
            "Benar. Menambah kolom memperbesar subruang; titik terdekat dari subruang yang lebih besar tidak mungkin lebih jauh. Inilah sebabnya \\(R^2\\) latih tidak pernah bisa dipakai untuk memilih model.",
            "Ia tetap sama hanya pada kasus kebetulan ketika kolom barunya tepat berada di ruang kolom lama.",
            "\\(R^2\\) latih dari kuadrat terkecil tidak bisa negatif; \\(R^2\\) <em>uji</em> yang bisa."] },

    { id: "q4", type: "mcq", tag: "ml",
      stem: "Plot residu terhadap prediksi memperlihatkan bentuk corong yang melebar ke kanan. Asumsi mana yang dilanggar?",
      opts: ["Linearitas", "Varians derau yang tetap (homoskedastisitas)",
             "Kebebasan sampel", "Tidak ada yang dilanggar"], correct: 1,
      why: ["Pelanggaran linearitas memberi pola melengkung seperti huruf U, bukan melebar.",
            "Benar. Corong berarti besar derau tumbuh seiring nilai prediksi, padahal MSE mengasumsikan varians tetap. Tindakannya: transformasi log pada target, atau weighted least squares.",
            "Pelanggaran kebebasan terlihat sebagai pola sepanjang urutan data atau waktu, bukan terhadap nilai prediksi.",
            "Residu yang sehat terlihat seperti pita acak dengan lebar seragam; corong jelas bukan itu."] },

    { id: "q5", type: "mcq", tag: "ml",
      stem: "Dua fitur punya korelasi 0,99. Apa akibat yang paling tepat?",
      opts: ["Prediksi menjadi buruk dan koefisien tetap bermakna",
             "Prediksi tetap baik, tetapi koefisien menjadi sangat tidak stabil dan tidak bisa ditafsirkan",
             "Model menolak untuk dilatih",
             "\\(R^2\\) menjadi nol"], correct: 1,
      why: ["Terbalik. Prediksi justru bagian yang selamat.",
            "Benar. Kalau \\(x_1 \\approx x_2\\), maka \\(3x_1 - x_2\\) dan \\(x_1 + x_2\\) memberi prediksi hampir sama, sehingga koefisiennya ditentukan derau. Inilah sebabnya multikolinearitas jadi masalah besar di ekonometrika dan relatif kecil di ML prediktif.",
            "Model tetap dilatih; <code>lstsq</code> akan memberi salah satu solusi yang sah.",
            "\\(R^2\\) justru bisa tetap tinggi, dan itulah yang membuat masalah ini mudah terlewat."] },

    { id: "q6", type: "mcq", tag: "optim",
      stem: "Untuk regresi linear dengan 500 observasi dan 3 fitur, mana pilihan yang paling tepat dan mengapa?",
      opts: ["Gradient descent, karena selalu lebih stabil",
             "Solusi tertutup lewat <code>lstsq</code>, karena eksak, satu langkah, dan tanpa hiperparameter",
             "SGD dengan batch kecil, karena lebih modern",
             "Adam, karena konvergen paling cepat"], correct: 1,
      why: ["Gradient descent di sini justru menambahkan learning rate sebagai hiperparameter tanpa memberi keuntungan apa pun.",
            "Benar. Untuk masalah sekecil ini gradient descent adalah pilihan yang lebih buruk. Ia tak tergantikan hanya ketika data tidak muat di memori, atau ketika modelnya tidak punya solusi tertutup.",
            "Kebaruan bukan kriteria. SGD dirancang untuk data yang tidak muat di memori; 500 baris jelas muat.",
            "Adam adalah optimizer iteratif juga, jadi ia tetap kalah dari solusi eksak satu langkah di sini."] }
  ]
};
