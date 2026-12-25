/* ============================================================
   registry.js — peta kurikulum.

   Ini satu-satunya berkas yang dimuat di awal. Isi lesson dimuat
   on-demand lewat dynamic import, jadi menambah 200 lesson
   berikutnya tidak memperlambat pemuatan halaman pertama.

   status:
     "ready"   -> ada berkas di content/lessons/<id>.js, materi penuh
     "outline"  -> judul, tujuan, dan posisi di graf sudah pasti;
                   badan materi belum ditulis
     "planned" -> hanya judul dan perkiraan durasi

   Status di sini bukan basa-basi. Halaman kurikulum menampilkannya
   apa adanya supaya tidak ada menu yang terlihat berisi padahal kosong.
   ============================================================ */

const L = (id, title, minutes, tags, status, extra) =>
  Object.assign({ id, title, minutes, tags, status: status || "planned" }, extra || {});

export const TRACKS = {
  core: {
    key: "core",
    label: "Core bersama",
    blurb: "Fondasi yang dipakai ketiga jalur karier. Menutup 40–50% dari ketiganya sekaligus.",
    hours: 350
  },
  fork1: {
    key: "fork1",
    label: "Fork 1 — AI/LLM Engineer",
    blurb: "Percabangan yang didahulukan: paling cepat menghasilkan portfolio, paling sedikit menuntut matematika berat di awal.",
    hours: 300
  },
  fork2: {
    key: "fork2",
    label: "Fork 2 — ML Engineer / Data Scientist",
    blurb: "Lebih pendek karena menumpang berat pada Phase 7 dan 8 di core. Statistik lanjut, MLOps, eksperimen produk.",
    hours: 250
  },
  fork3: {
    key: "fork3",
    label: "Fork 3 — Research",
    blurb: "Sengaja dibiarkan tipis. Jalur ini realistis menuntut matematika pascasarjana dan publikasi, bukan hanya jam belajar mandiri; sebagian besar isinya memang berada di luar platform ini.",
    hours: 800
  },
  continuous: {
    key: "continuous",
    label: "Berkelanjutan",
    blurb: "Tidak punya posisi tetap di graf. Dikonsumsi sedikit demi sedikit sepanjang jalur, bukan dikerjakan sebagai blok.",
    hours: 120
  }
};

export const PHASES = [
  /* ===================== CORE ===================== */
  {
    no: 1, track: "core", title: "Python & Ekosistem Ilmiah", hours: 45,
    parallelWith: [2],
    summary: "Python yang cukup mahir untuk membaca kode orang lain, bukan sekadar menulis skrip sendiri. Berakhir di NumPy, karena setiap library ML di atasnya berasumsi Anda sudah lancar array.",
    lessons: [
      L("p1-l01-model-objek-python", "Model objek Python: nama, referensi, dan mutabilitas", 60, ["python"]),
      L("p1-l02-struktur-data-bawaan", "Memilih struktur data bawaan berdasarkan kompleksitasnya", 60, ["python"]),
      L("p1-l03-comprehension-iterator-generator", "Comprehension, iterator, dan generator", 70, ["python"]),
      L("p1-l04-numpy-array-dan-vektorisasi", "Array NumPy dan vektorisasi", 70, ["python"], "ready",
        { unlocks: ["p1-l05-broadcasting-dan-bentuk"] }),
      L("p1-l05-broadcasting-dan-bentuk", "Broadcasting dan membaca error bentuk", 65, ["python"], "outline",
        { prereq: ["p1-l04-numpy-array-dan-vektorisasi"] }),
      L("p1-l06-indexing-lanjut-dan-view", "Indexing lanjut, view versus copy", 55, ["python"], "outline",
        { prereq: ["p1-l04-numpy-array-dan-vektorisasi"] }),
      L("p1-l07-fungsi-dan-scope", "Fungsi, argumen, closure, dan dekorator", 65, ["python"]),
      L("p1-l08-kelas-dan-protokol", "Kelas, dataclass, dan protokol", 60, ["python"]),
      L("p1-l09-type-hint", "Type hint dan mypy untuk kode numerik", 50, ["python"]),
      L("p1-l10-error-dan-debugging", "Exception, traceback, dan pdb", 55, ["python"]),
      L("p1-l11-pengujian-pytest", "Pengujian dengan pytest dan properti numerik", 60, ["python"]),
      L("p1-l12-lingkungan-dan-paket", "Lingkungan virtual, kunci versi, dan reproduksibilitas", 45, ["python"]),
      L("p1-l13-profiling-dan-memori", "Profiling waktu dan jejak memori", 60, ["python"]),
      L("p1-l14-io-dan-format-data", "I/O: CSV, Parquet, dan format biner", 50, ["python"]),
      L("p1-l15-konkurensi-untuk-data", "Konkurensi yang relevan untuk pekerjaan data", 60, ["python"]),
      L("p1-l16-notebook-yang-sehat", "Notebook yang tidak berubah jadi utang teknis", 40, ["python"])
    ]
  },
  {
    no: 2, track: "core", title: "Data: Wrangling, SQL & EDA", hours: 40,
    parallelWith: [1],
    summary: "Boleh berjalan paralel dengan Phase 1 karena tidak menuntut Python mahir. Keahlian di sini yang paling sering dipakai setiap hari, dan paling sering dilewati orang yang belajar ML dari sisi algoritma.",
    lessons: [
      L("p2-l01-bentuk-data-rapi", "Data rapi: satu baris satu observasi", 50, ["data"]),
      L("p2-l02-pandas-dasar", "pandas: Series, DataFrame, dan indeks", 70, ["data", "python"]),
      L("p2-l03-groupby-dan-agregasi", "groupby, agregasi, dan window", 70, ["data"]),
      L("p2-l04-join-dan-reshape", "Join, pivot, melt, dan jebakan duplikasi", 65, ["data"]),
      L("p2-l05-sql-untuk-analis", "SQL untuk analis: select, join, CTE", 75, ["data"]),
      L("p2-l06-sql-window-function", "Window function dan analisis per kelompok", 65, ["data"]),
      L("p2-l07-data-hilang", "Data hilang: mekanisme MCAR, MAR, MNAR", 60, ["data", "prob"]),
      L("p2-l08-outlier-dan-robust", "Outlier, winsorisasi, dan statistik robust", 55, ["data", "prob"]),
      L("p2-l09-eda-visual", "EDA visual: distribusi, relasi, dan residu", 70, ["data"]),
      L("p2-l10-kebocoran-data", "Kebocoran data dan cara mendeteksinya lebih awal", 60, ["data", "ml"]),
      L("p2-l11-feature-engineering", "Feature engineering: skala, encoding, interaksi", 75, ["data", "ml"]),
      L("p2-l12-data-deret-waktu", "Data deret waktu: resampling dan fitur lag", 65, ["data"]),
      L("p2-l13-data-teks-dasar", "Pembersihan dan representasi data teks", 60, ["data"]),
      L("p2-l14-lisensi-dan-etika-data", "Lisensi dataset, privasi, dan jejak sumber", 45, ["data"])
    ]
  },
  {
    no: 3, track: "core", title: "Matematika: Aljabar Linear, Kalkulus & Optimasi", hours: 70,
    summary: "Tidak bisa dilewati karena Phase 5 dan 6 menuntutnya. Tapi kedalamannya ditentukan hasil tes diagnostik, bukan dibaca seluruhnya dari awal sampai akhir.",
    lessons: [
      L("p3-l01-vektor-dan-dot-product", "Vektor, norma, dan dot product sebagai proyeksi", 70, ["linalg"], "ready",
        { unlocks: ["p3-l02-matriks-sebagai-transformasi"] }),
      L("p3-l02-matriks-sebagai-transformasi", "Matriks sebagai transformasi linear", 75, ["linalg"], "outline",
        { prereq: ["p3-l01-vektor-dan-dot-product"] }),
      L("p3-l03-eigen-dan-condition-number", "Eigenvalue, eigenvector, dan condition number", 80, ["linalg"], "ready",
        { prereq: ["p3-l01-vektor-dan-dot-product"], unlocks: ["p3-l07-gradient-descent"] }),
      L("p3-l04-turunan-parsial", "Turunan parsial dan aturan rantai", 70, ["calculus"], "ready",
        { unlocks: ["p3-l05-gradien-dan-turunan-berarah"] }),
      L("p3-l05-gradien-dan-turunan-berarah", "Gradien, turunan berarah, dan Jacobian", 75, ["calculus"], "ready",
        { prereq: ["p3-l04-turunan-parsial"], unlocks: ["p3-l07-gradient-descent"] }),
      L("p3-l06-hessian-dan-kelengkungan", "Hessian, kelengkungan, dan uji titik kritis", 70, ["calculus"], "outline",
        { prereq: ["p3-l05-gradien-dan-turunan-berarah"] }),
      L("p3-l07-gradient-descent", "Gradient Descent", 75, ["calculus", "optim"], "ready",
        { prereq: ["p3-l05-gradien-dan-turunan-berarah", "p3-l03-eigen-dan-condition-number"],
          unlocks: ["p3-l08-momentum-dan-adam", "p6-l02-backpropagation"] }),
      L("p3-l08-momentum-dan-adam", "Momentum, RMSProp, dan Adam", 75, ["optim"], "ready",
        { prereq: ["p3-l07-gradient-descent"] }),
      L("p3-l09-konveksitas", "Konveksitas dan apa yang dijaminnya", 65, ["optim"], "outline",
        { prereq: ["p3-l07-gradient-descent"] }),
      L("p3-l10-dekomposisi-svd", "SVD dan aproksimasi peringkat rendah", 80, ["linalg"], "outline",
        { prereq: ["p3-l03-eigen-dan-condition-number"] }),
      L("p3-l11-pca-dari-svd", "PCA diturunkan dari SVD", 70, ["linalg", "ml"], "outline",
        { prereq: ["p3-l10-dekomposisi-svd"] }),
      L("p3-l12-ruang-vektor-dan-basis", "Ruang vektor, basis, dan peringkat", 65, ["linalg"]),
      L("p3-l13-sistem-linear", "Menyelesaikan sistem linear dan stabilitas numerik", 70, ["linalg"]),
      L("p3-l14-deret-taylor", "Deret Taylor sebagai alat aproksimasi", 55, ["calculus"]),
      L("p3-l15-integral-untuk-probabilitas", "Integral yang benar-benar dipakai di probabilitas", 55, ["calculus"]),
      L("p3-l16-optimasi-berkendala", "Optimasi berkendala dan pengali Lagrange", 70, ["optim"]),
      L("p3-l17-sub-gradien", "Sub-gradien dan optimasi tak mulus", 60, ["optim"]),
      L("p3-l18-newton-dan-quasi-newton", "Metode Newton dan quasi-Newton", 70, ["optim"]),
      L("p3-l19-aritmetika-float", "Aritmetika titik mengambang dan hilangnya presisi", 55, ["python", "linalg"]),
      L("p3-l20-diferensiasi-otomatis", "Diferensiasi otomatis: mode maju dan mundur", 75, ["calculus", "optim"])
    ]
  },
  {
    no: 4, track: "core", title: "Probabilitas & Statistik Inferensial", hours: 50,
    summary: "Bagian yang paling sering dianggap selesai padahal belum. Tujuan akhirnya bukan menghafal distribusi, melainkan bisa menjawab: seberapa yakin saya pada angka ini, dan mengapa.",
    lessons: [
      L("p4-l01-ruang-sampel-dan-aksioma", "Ruang sampel, aksioma, dan peluang bersyarat", 60, ["prob"]),
      L("p4-l02-bayes-dan-pembalikan", "Teorema Bayes dan membalik arah pertanyaan", 65, ["prob"]),
      L("p4-l03-variabel-acak", "Variabel acak, ekspektasi, dan varians", 65, ["prob"], "outline"),
      L("p4-l04-distribusi-penting", "Distribusi yang benar-benar sering muncul", 70, ["prob"]),
      L("p4-l05-hukum-bilangan-besar-clt", "Hukum bilangan besar dan teorema limit pusat", 65, ["prob"]),
      L("p4-l06-mle-dan-cross-entropy", "Maximum likelihood dan asal-usul cross-entropy", 80, ["prob", "ml"], "ready",
        { prereq: ["p3-l05-gradien-dan-turunan-berarah"], unlocks: ["p5-l03-regresi-logistik"] }),
      L("p4-l07-estimasi-dan-bias", "Estimator, bias, dan varians estimator", 65, ["prob"]),
      L("p4-l08-interval-keyakinan", "Interval keyakinan dan apa yang tidak dikatakannya", 60, ["prob"]),
      L("p4-l09-uji-hipotesis", "Uji hipotesis, p-value, dan salah tafsir yang umum", 70, ["prob"]),
      L("p4-l10-kuasa-dan-ukuran-sampel", "Kuasa uji dan penentuan ukuran sampel", 60, ["prob"]),
      L("p4-l11-banyak-perbandingan", "Masalah banyak perbandingan", 55, ["prob"]),
      L("p4-l12-bootstrap", "Bootstrap dan uji permutasi", 65, ["prob"]),
      L("p4-l13-bayesian-dasar", "Inferensi Bayesian: prior, posterior, prediktif", 75, ["prob"]),
      L("p4-l14-informasi-dan-entropi", "Entropi, KL divergence, dan informasi mutual", 70, ["prob"]),
      L("p4-l15-markov-chain", "Rantai Markov dan MCMC seadanya", 70, ["prob"]),
      L("p4-l16-simulasi-monte-carlo", "Simulasi Monte Carlo untuk menjawab pertanyaan nyata", 60, ["prob", "python"])
    ]
  },
  {
    no: 5, track: "core", title: "Machine Learning Klasik", hours: 60,
    summary: "Di sinilah matematika dari Phase 3 dan 4 mulai membayar dirinya. Setiap algoritma dipelajari dua kali: diturunkan dari nol, lalu dipanggil lewat library.",
    lessons: [
      L("p5-l01-regresi-linear-lengkap", "Regresi linear dari ujung ke ujung", 85, ["ml"], "ready",
        { prereq: ["p3-l07-gradient-descent"], unlocks: ["p5-l05-overfitting-dan-regularisasi"] }),
      L("p5-l02-evaluasi-regresi", "Metrik regresi dan analisis residu", 60, ["ml"]),
      L("p5-l03-regresi-logistik", "Regresi logistik dan sigmoid", 80, ["ml"], "outline",
        { prereq: ["p4-l06-mle-dan-cross-entropy"] }),
      L("p5-l04-evaluasi-klasifikasi", "Metrik klasifikasi: presisi, recall, ROC, kalibrasi", 75, ["ml"]),
      L("p5-l05-overfitting-dan-regularisasi", "Overfitting, regularisasi L1 dan L2", 75, ["ml"], "outline",
        { prereq: ["p5-l01-regresi-linear-lengkap"] }),
      L("p5-l06-validasi-silang", "Validasi silang dan pemilihan model yang jujur", 65, ["ml"]),
      L("p5-l07-bias-varians", "Dekomposisi bias-varians, dan batasnya", 65, ["ml", "prob"]),
      L("p5-l08-knn-dan-kurva-dimensi", "k-NN dan kutukan dimensi", 60, ["ml"]),
      L("p5-l09-naive-bayes", "Naive Bayes dan asumsi yang dilanggarnya", 55, ["ml", "prob"]),
      L("p5-l10-pohon-keputusan", "Pohon keputusan: impuritas dan pemangkasan", 70, ["ml"]),
      L("p5-l11-random-forest", "Bagging dan random forest", 65, ["ml"]),
      L("p5-l12-gradient-boosting", "Gradient boosting dan keluarga XGBoost", 80, ["ml", "optim"]),
      L("p5-l13-svm-dan-kernel", "SVM, margin, dan trik kernel", 80, ["ml", "linalg"]),
      L("p5-l14-clustering", "Clustering: k-means, GMM, dan hierarkis", 70, ["ml"]),
      L("p5-l15-reduksi-dimensi", "Reduksi dimensi: PCA, t-SNE, UMAP", 70, ["ml", "linalg"]),
      L("p5-l16-data-tak-seimbang", "Kelas tak seimbang dan ambang keputusan", 60, ["ml"]),
      L("p5-l17-pipeline-sklearn", "Pipeline scikit-learn dan pencegahan kebocoran", 60, ["ml", "python"]),
      L("p5-l18-penyetelan-hiperparameter", "Penyetelan hiperparameter: grid, acak, Bayesian", 65, ["ml", "optim"]),
      L("p5-l19-interpretabilitas", "Interpretabilitas: permutation importance, SHAP", 70, ["ml"]),
      L("p5-l20-kapan-ml-bukan-jawaban", "Kapan machine learning bukan jawabannya", 45, ["ml"])
    ]
  },
  {
    no: 6, track: "core", title: "Deep Learning: Jaringan Saraf", hours: 55,
    summary: "Dibuka oleh Gradient Descent dari Phase 3. Backpropagation bukan topik terpisah: ia hanya cara efisien menghitung gradien yang sudah Anda kenal.",
    lessons: [
      L("p6-l01-perceptron-ke-mlp", "Dari perceptron ke multilayer perceptron", 70, ["dl"], "outline",
        { prereq: ["p5-l03-regresi-logistik"] }),
      L("p6-l02-backpropagation", "Backpropagation", 85, ["dl", "calculus"], "ready",
        { prereq: ["p3-l07-gradient-descent", "p6-l01-perceptron-ke-mlp"] }),
      L("p6-l03-fungsi-aktivasi", "Fungsi aktivasi dan gradien yang hilang", 60, ["dl"]),
      L("p6-l04-inisialisasi-bobot", "Inisialisasi bobot dan skala varians", 60, ["dl", "prob"]),
      L("p6-l05-normalisasi", "Batch norm, layer norm, dan mengapa keduanya membantu", 70, ["dl"]),
      L("p6-l06-regularisasi-dl", "Dropout, weight decay, dan augmentasi", 65, ["dl"]),
      L("p6-l07-penjadwalan-learning-rate", "Penjadwalan learning rate dan warmup", 60, ["dl", "optim"]),
      L("p6-l08-loss-untuk-tugas", "Memilih fungsi loss sesuai tugas", 60, ["dl", "prob"]),
      L("p6-l09-cnn", "Convolutional network dan bias induktifnya", 80, ["dl"]),
      L("p6-l10-rnn-dan-lstm", "RNN, LSTM, dan batas memori berurutan", 75, ["dl"]),
      L("p6-l11-embedding", "Embedding dan ruang representasi", 70, ["dl", "linalg"]),
      L("p6-l12-autoencoder", "Autoencoder dan pembelajaran representasi", 65, ["dl"]),
      L("p6-l13-transfer-learning", "Transfer learning dan feature extraction", 65, ["dl"]),
      L("p6-l14-debugging-training", "Mendiagnosis training yang gagal", 75, ["dl"]),
      L("p6-l15-presisi-campuran", "Presisi campuran dan anggaran memori GPU", 60, ["dl"]),
      L("p6-l16-generatif-dasar", "Model generatif: VAE dan difusi secara ringkas", 75, ["dl", "prob"]),
      L("p6-l17-graph-neural-network", "Graph neural network sebagai perluasan", 70, ["dl"]),
      L("p6-l18-pytorch-praktis", "PyTorch praktis: tensor, autograd, modul", 80, ["dl", "python"])
    ]
  },
  {
    no: 7, track: "core", title: "Evaluasi, Eksperimen & Reproducibility", hours: 30,
    summary: "Blok yang memisahkan 'modelnya bagus di notebook saya' dari 'angkanya bisa dipertanggungjawabkan'. Fork 2 menumpang berat di sini.",
    lessons: [
      L("p7-l01-rancangan-eksperimen", "Merancang eksperimen ML yang bisa diulang", 65, ["ml"]),
      L("p7-l02-pembagian-data", "Pembagian data: acak, temporal, berkelompok", 60, ["ml", "data"]),
      L("p7-l03-benih-dan-determinisme", "Benih acak, determinisme, dan variansi antar-run", 55, ["ml", "python"]),
      L("p7-l04-baseline", "Baseline yang jujur dan mengapa ia sering menang", 50, ["ml"]),
      L("p7-l05-signifikansi-pada-model", "Menguji apakah selisih skor dua model berarti", 65, ["ml", "prob"]),
      L("p7-l06-pelacakan-eksperimen", "Pelacakan eksperimen dan versi data", 55, ["ml"]),
      L("p7-l07-analisis-galat", "Analisis galat terstruktur", 65, ["ml"]),
      L("p7-l08-pergeseran-distribusi", "Pergeseran distribusi dan deteksinya", 70, ["ml", "prob"]),
      L("p7-l09-keadilan-model", "Mengukur keadilan model dan trade-off antar-metrik", 70, ["ml"]),
      L("p7-l10-kartu-model", "Model card dan dokumentasi batas pemakaian", 45, ["ml"]),
      L("p7-l11-biaya-kesalahan", "Menerjemahkan metrik menjadi biaya keputusan", 60, ["ml"]),
      L("p7-l12-audit-ulang", "Mengaudit ulang hasil sendiri setelah jeda", 40, ["ml"])
    ]
  },
  {
    no: 8, track: "core", title: "Rekayasa Perangkat Lunak untuk ML", hours: 30,
    summary: "Kode ML yang tidak bisa dijalankan orang lain, termasuk Anda enam bulan kemudian, adalah kode yang belum selesai.",
    lessons: [
      L("p8-l01-struktur-proyek", "Struktur proyek ML yang tidak berantakan", 55, ["python"]),
      L("p8-l02-git-untuk-eksperimen", "Git untuk pekerjaan eksperimental", 60, ["python"]),
      L("p8-l03-konfigurasi", "Konfigurasi: argumen, berkas, dan override", 50, ["python"]),
      L("p8-l04-logging", "Logging yang berguna saat training gagal jam tiga pagi", 50, ["python"]),
      L("p8-l05-pengujian-kode-ml", "Menguji kode ML: unit, properti, dan regresi numerik", 70, ["python", "ml"]),
      L("p8-l06-kontainer", "Kontainer dan lingkungan yang bisa direproduksi", 60, ["python"]),
      L("p8-l07-ci-untuk-ml", "CI untuk proyek ML", 55, ["python"]),
      L("p8-l08-antarmuka-data", "Kontrak data dan validasi skema", 60, ["data", "python"]),
      L("p8-l09-kinerja-dan-batch", "Kinerja: vektorisasi, batching, dan I/O", 65, ["python"]),
      L("p8-l10-api-model", "Membungkus model menjadi API", 60, ["python"]),
      L("p8-l11-keamanan-dependensi", "Keamanan dependensi dan pickle yang tidak dipercaya", 55, ["python"]),
      L("p8-l12-dokumentasi-yang-dibaca", "Dokumentasi yang benar-benar dibaca orang", 40, ["python"])
    ]
  },
  {
    no: 9, track: "core", title: "Proyek Core Terintegrasi", hours: 30,
    summary: "Gerbang keluar core. Tiga proyek yang menggabungkan seluruh phase sebelumnya, dan satu di antaranya wajib direview manusia lain — bukan oleh platform ini.",
    lessons: [
      L("p9-l01-proyek-regresi-end-to-end", "Proyek 1: regresi end-to-end dengan data nyata", 240, ["ml", "data"]),
      L("p9-l02-proyek-klasifikasi", "Proyek 2: klasifikasi dengan kelas tak seimbang", 240, ["ml", "data"]),
      L("p9-l03-proyek-deep-learning", "Proyek 3: jaringan saraf untuk data tak terstruktur", 300, ["dl"]),
      L("p9-l04-menulis-laporan", "Menulis laporan hasil untuk pembaca non-teknis", 90, ["ml"]),
      L("p9-l05-review-oleh-manusia", "Mengajukan pekerjaan untuk direview orang lain", 60, ["ml"]),
      L("p9-l06-kompetisi-pertama", "Kompetisi pertama: Kaggle sebagai umpan balik eksternal", 180, ["ml"]),
      L("p9-l07-kontribusi-open-source", "Kontribusi open source pertama", 180, ["python"]),
      L("p9-l08-retrospektif-core", "Retrospektif core dan memilih percabangan", 60, ["ml"])
    ]
  },

  /* ===================== FORK 1 — AI/LLM ENGINEER ===================== */
  {
    no: 10, track: "fork1", title: "LLM Internals: Tokenisasi, Attention, Transformer", hours: 70,
    summary: "Bukan 'cara memakai API', melainkan apa yang terjadi di dalamnya. Tanpa blok ini, debugging sistem LLM berubah menjadi tebak-tebakan.",
    lessons: [
      L("p10-l01-tokenisasi-dan-bpe", "Tokenisasi dan algoritma BPE", 75, ["llm"]),
      L("p10-l02-embedding-dan-posisi", "Embedding token dan pengkodean posisi", 70, ["llm", "linalg"]),
      L("p10-l03-attention-dari-nol", "Self-attention diturunkan dari nol", 90, ["llm", "linalg"]),
      L("p10-l04-multi-head", "Multi-head attention dan apa yang sebenarnya dipisah", 75, ["llm"]),
      L("p10-l05-blok-transformer", "Blok transformer utuh: residual, norm, MLP", 80, ["llm", "dl"]),
      L("p10-l06-decoder-dan-masking", "Decoder, causal masking, dan KV cache", 80, ["llm"]),
      L("p10-l07-pretraining", "Pretraining: objektif, data, dan skala", 75, ["llm"]),
      L("p10-l08-hukum-penskalaan", "Hukum penskalaan dan anggaran komputasi", 70, ["llm"]),
      L("p10-l09-dekoding", "Strategi dekoding: greedy, beam, top-p, suhu", 70, ["llm"]),
      L("p10-l10-konteks-panjang", "Konteks panjang dan biaya kuadratiknya", 70, ["llm"]),
      L("p10-l11-mixture-of-experts", "Mixture of experts secara ringkas", 65, ["llm"]),
      L("p10-l12-alignment-rlhf-dpo", "Alignment: RLHF dan DPO", 80, ["llm"]),
      L("p10-l13-mini-gpt", "Membangun mini-GPT level karakter", 120, ["llm", "dl"]),
      L("p10-l14-multimodal", "Model multimodal: teks dan citra dalam satu ruang", 70, ["llm"]),
      L("p10-l15-kuantisasi", "Kuantisasi dan jejak memori inferensi", 70, ["llm"]),
      L("p10-l16-batas-arsitektur", "Apa yang arsitektur ini memang tidak bisa lakukan", 55, ["llm"])
    ]
  },
  {
    no: 11, track: "fork1", title: "Retrieval & RAG", hours: 55,
    summary: "Bagian yang paling sering dibangun asal jadi. Retrieval yang buruk tidak bisa diselamatkan oleh prompt sebagus apa pun.",
    lessons: [
      L("p11-l01-mengapa-rag", "Mengapa retrieval, dan kapan ia tidak diperlukan", 50, ["llm"]),
      L("p11-l02-embedding-teks", "Embedding teks dan geometri kemiripan", 75, ["llm", "linalg"]),
      L("p11-l03-chunking", "Chunking: ukuran, tumpang tindih, dan batas semantik", 70, ["llm"]),
      L("p11-l04-indeks-vektor", "Indeks vektor dan pencarian tetangga terdekat", 80, ["llm"]),
      L("p11-l05-pencarian-hibrida", "Pencarian hibrida: BM25 dan vektor", 70, ["llm", "data"]),
      L("p11-l06-reranking", "Reranking dan cross-encoder", 70, ["llm"]),
      L("p11-l07-evaluasi-retrieval", "Mengevaluasi retrieval terpisah dari generasi", 75, ["llm", "ml"]),
      L("p11-l08-grounding-dan-sitasi", "Grounding, sitasi, dan menolak menjawab", 70, ["llm"]),
      L("p11-l09-rag-terstruktur", "RAG di atas data terstruktur dan SQL", 75, ["llm", "data"]),
      L("p11-l10-graph-rag", "Retrieval berbasis graf", 70, ["llm"]),
      L("p11-l11-cache-dan-biaya", "Cache, biaya, dan latensi pipeline retrieval", 65, ["llm"]),
      L("p11-l12-pembaruan-indeks", "Pembaruan indeks dan data yang berubah", 60, ["llm", "data"]),
      L("p11-l13-kegagalan-rag", "Mode kegagalan RAG dan cara mendeteksinya", 70, ["llm"]),
      L("p11-l14-proyek-rag", "Proyek: RAG di atas korpus Anda sendiri", 240, ["llm"])
    ]
  },
  {
    no: 12, track: "fork1", title: "AI Agents & Orkestrasi Tool", hours: 55,
    summary: "Phase tempat Anda membangun laboratoriumnya sendiri, bukan hanya memakainya. Jam yang dihabiskan di sini terhitung dua kali: sebagai belajar dan sebagai pembangunan platform.",
    lessons: [
      L("p12-l01-apa-itu-agent", "Definisi agent yang bisa diuji, bukan slogan", 55, ["llm"]),
      L("p12-l02-tool-calling", "Tool calling dan skema argumen", 75, ["llm"]),
      L("p12-l03-perencanaan", "Perencanaan, dekomposisi, dan refleksi", 75, ["llm"]),
      L("p12-l04-memori-agent", "Memori jangka pendek dan panjang", 70, ["llm"]),
      L("p12-l05-lingkungan-dan-sandbox", "Lingkungan eksekusi dan sandboxing", 70, ["llm", "sec"]),
      L("p12-l06-multi-agent", "Multi-agent: kapan berguna, kapan hanya mahal", 70, ["llm"]),
      L("p12-l07-penanganan-galat", "Penanganan galat, retry, dan idempotensi", 65, ["llm", "python"]),
      L("p12-l08-evaluasi-agent", "Mengevaluasi agent dengan tugas berujung jelas", 80, ["llm", "ml"]),
      L("p12-l09-observabilitas", "Observabilitas: trace, span, dan biaya per tugas", 70, ["llm"]),
      L("p12-l10-manusia-dalam-loop", "Manusia dalam loop dan titik persetujuan", 60, ["llm"]),
      L("p12-l11-protokol-tool", "Protokol tool dan antarmuka yang stabil", 65, ["llm"]),
      L("p12-l12-batas-agent", "Batas nyata agent saat ini", 55, ["llm"]),
      L("p12-l13-membangun-lab-agent", "Proyek platform: membangun Agent Builder di situs ini", 300, ["llm", "python"]),
      L("p12-l14-proyek-agent", "Proyek: agent yang menyelesaikan tugas nyata Anda", 240, ["llm"])
    ]
  },
  {
    no: 13, track: "fork1", title: "Fine-tuning & Adaptasi Model", hours: 45,
    summary: "Gradient descent dari Phase 3 muncul kembali di sini, kali ini pada jutaan parameter. Sebagian besar materi ini mengajarkan kapan sebaiknya Anda tidak fine-tune.",
    lessons: [
      L("p13-l01-kapan-fine-tune", "Kapan fine-tuning benar-benar jawabannya", 60, ["llm"], "planned",
        { prereq: ["p3-l08-momentum-dan-adam"] }),
      L("p13-l02-data-untuk-fine-tune", "Menyiapkan data instruksi yang bersih", 75, ["llm", "data"]),
      L("p13-l03-full-vs-peft", "Full fine-tuning versus PEFT", 70, ["llm"]),
      L("p13-l04-lora", "LoRA dan QLoRA: matematika di baliknya", 80, ["llm", "linalg"]),
      L("p13-l05-hiperparameter-fine-tune", "Hiperparameter fine-tuning dan gejala kegagalannya", 70, ["llm", "optim"]),
      L("p13-l06-catastrophic-forgetting", "Catastrophic forgetting dan cara mengukurnya", 65, ["llm"]),
      L("p13-l07-evaluasi-setelah-tuning", "Evaluasi sebelum dan sesudah, pada hal yang sama", 70, ["llm", "ml"]),
      L("p13-l08-distilasi", "Distilasi model", 70, ["llm"]),
      L("p13-l09-biaya-dan-perangkat-keras", "Anggaran GPU, memori, dan waktu", 65, ["llm"]),
      L("p13-l10-membangun-lab-finetune", "Proyek platform: simulator fine-tuning yang jujur berlabel", 240, ["llm", "python"]),
      L("p13-l11-proyek-fine-tune", "Proyek: fine-tune model kecil untuk tugas sempit", 300, ["llm"]),
      L("p13-l12-alternatif-fine-tune", "Alternatif yang sering lebih baik: prompt, RAG, routing", 55, ["llm"])
    ]
  },
  {
    no: 14, track: "fork1", title: "Deployment, Latensi & Biaya Inferensi", hours: 40,
    summary: "Model yang tidak bisa dibayar biaya inferensinya tidak akan pernah sampai ke pengguna.",
    lessons: [
      L("p14-l01-pola-penyajian", "Pola penyajian: batch, streaming, dan antrean", 65, ["llm"]),
      L("p14-l02-latensi", "Membedah latensi: TTFT, throughput, dan antrean", 70, ["llm"]),
      L("p14-l03-batching-dinamis", "Batching dinamis dan utilisasi GPU", 70, ["llm"]),
      L("p14-l04-caching", "Caching prompt, semantik, dan hasil", 65, ["llm"]),
      L("p14-l05-routing-model", "Routing antar-model berdasarkan biaya dan kesulitan", 65, ["llm"]),
      L("p14-l06-structured-output", "Structured output dan validasi keluaran", 70, ["llm", "python"]),
      L("p14-l07-rate-limit-dan-retry", "Rate limit, backoff, dan degradasi anggun", 60, ["llm", "python"]),
      L("p14-l08-pemantauan-produksi", "Pemantauan kualitas di produksi", 70, ["llm", "ml"]),
      L("p14-l09-biaya-per-permintaan", "Menghitung biaya per permintaan dan per pengguna", 60, ["llm"]),
      L("p14-l10-privasi-data-pengguna", "Privasi data pengguna dan retensi", 60, ["llm", "sec"]),
      L("p14-l11-rollout-dan-rollback", "Rollout bertahap dan rollback model", 60, ["llm"]),
      L("p14-l12-proyek-deployment", "Proyek: layanan LLM lengkap dengan anggaran biaya", 240, ["llm"])
    ]
  },

  /* ===================== BERKELANJUTAN ===================== */
  {
    no: 15, track: "continuous", title: "AI Safety, Security & Etika", hours: 40,
    continuous: true,
    summary: "Tidak punya posisi tetap. Dikonsumsi sedikit demi sedikit: setiap kali Anda membangun sesuatu yang menyentuh pengguna nyata, satu lesson dari sini menjadi relevan.",
    lessons: [
      L("p15-l01-model-ancaman", "Model ancaman untuk sistem AI", 60, ["sec"]),
      L("p15-l02-prompt-injection", "Prompt injection langsung dan tidak langsung", 75, ["sec", "llm"]),
      L("p15-l03-kebocoran-data", "Kebocoran data lewat keluaran model", 65, ["sec", "llm"]),
      L("p15-l04-serangan-pada-model", "Serangan adversarial dan peracunan data", 70, ["sec", "ml"]),
      L("p15-l05-ekstraksi-model", "Ekstraksi model dan inferensi keanggotaan", 65, ["sec", "ml"]),
      L("p15-l06-privasi-diferensial", "Privasi diferensial secara praktis", 70, ["sec", "prob"]),
      L("p15-l07-isolasi-eksekusi", "Isolasi eksekusi untuk agent", 65, ["sec"]),
      L("p15-l08-bias-dan-dampak", "Bias, dampak tidak merata, dan siapa yang menanggungnya", 70, ["sec", "ml"]),
      L("p15-l09-transparansi", "Transparansi, jejak audit, dan hak penjelasan", 60, ["sec"]),
      L("p15-l10-regulasi", "Lanskap regulasi dan mengapa materinya cepat usang", 55, ["sec"]),
      L("p15-l11-respons-insiden", "Respons insiden untuk sistem AI", 65, ["sec"]),
      L("p15-l12-misi-insiden", "Misi: menangani insiden pada data sintetis", 120, ["sec"])
    ]
  },
  {
    no: 18, track: "continuous", title: "Komunikasi, Portfolio & Karier", hours: 40,
    continuous: true,
    summary: "Blok yang paling mudah ditunda oleh profil yang komunikasi tertulisnya lebih kuat daripada verbalnya. Justru karena itu ia dijadwalkan berkelanjutan, bukan di akhir.",
    lessons: [
      L("p18-l01-menulis-teknis", "Menulis teknis yang dibaca sampai habis", 60, ["karier"]),
      L("p18-l02-menjelaskan-model", "Menjelaskan model kepada pemangku kepentingan", 60, ["karier"]),
      L("p18-l03-portfolio", "Portfolio yang menunjukkan penilaian, bukan tutorial", 70, ["karier"]),
      L("p18-l04-membaca-kode-orang", "Membaca dan mengkritik kode orang lain", 60, ["karier", "python"]),
      L("p18-l05-review-dan-umpan-balik", "Meminta review dan menerima umpan balik", 50, ["karier"]),
      L("p18-l06-wawancara-teknis", "Wawancara teknis ML: apa yang sebenarnya diuji", 75, ["karier"]),
      L("p18-l07-studi-kasus-wawancara", "Studi kasus sistem ML dalam wawancara", 75, ["karier", "ml"]),
      L("p18-l08-negosiasi-dan-jalur", "Jalur karier dan negosiasi", 55, ["karier"]),
      L("p18-l09-belajar-berkelanjutan", "Belajar berkelanjutan tanpa mengejar setiap berita", 50, ["karier"]),
      L("p18-l10-bekerja-sendirian", "Bekerja sendirian tanpa terisolasi", 50, ["karier"])
    ]
  },
  {
    no: 19, track: "continuous", title: "Membaca & Mereproduksi Paper", hours: 40,
    continuous: true,
    summary: "Juga pintu masuk Fork 3. Mereproduksi satu paper dengan benar mengajarkan lebih banyak daripada membaca dua puluh abstrak.",
    lessons: [
      L("p19-l01-anatomi-paper", "Anatomi paper ML dan urutan membacanya", 55, ["riset"]),
      L("p19-l02-membaca-kritis", "Membaca kritis: klaim, bukti, dan celah", 70, ["riset"]),
      L("p19-l03-membaca-matematika", "Membaca notasi matematika yang asing", 70, ["riset", "linalg"]),
      L("p19-l04-ablasi", "Membaca tabel ablasi dan apa yang disembunyikannya", 65, ["riset", "ml"]),
      L("p19-l05-reproduksi-pertama", "Reproduksi pertama: paper kecil, klaim tunggal", 180, ["riset"]),
      L("p19-l06-ketika-tidak-tereproduksi", "Ketika hasil tidak tereproduksi", 60, ["riset"]),
      L("p19-l07-praprint-dan-peer-review", "Praprint, peer review, dan tingkat keandalan sumber", 50, ["riset"]),
      L("p19-l08-survei-literatur", "Survei literatur yang tidak berubah jadi daftar bacaan", 65, ["riset"]),
      L("p19-l09-eksperimen-orisinal", "Merancang eksperimen orisinal yang kecil", 90, ["riset"]),
      L("p19-l10-menulis-paper", "Menulis temuan dalam format paper", 90, ["riset"]),
      L("p19-l11-matematika-pascasarjana", "Peta matematika pascasarjana yang dibutuhkan Fork 3", 60, ["riset"]),
      L("p19-l12-realitas-jalur-riset", "Realitas jalur riset tanpa afiliasi akademik", 50, ["riset"])
    ]
  },

  /* ===================== FORK 2 — ML / DATA ENGINEER ===================== */
  {
    no: 16, track: "fork2", title: "MLOps & Pipeline Produksi", hours: 60,
    summary: "Laboratorium untuk phase ini berlabel simulasi, bukan nyata: tidak ada kontainer, cluster, atau endpoint sungguhan di dalam browser. Pekerjaan nyatanya terjadi di mesin Anda.",
    lessons: [
      L("p16-l01-daur-hidup-model", "Daur hidup model dari eksperimen ke produksi", 60, ["mlops"]),
      L("p16-l02-pipeline-data", "Pipeline data: orkestrasi dan ketergantungan", 75, ["mlops", "data"]),
      L("p16-l03-feature-store", "Feature store dan konsistensi latih-saji", 75, ["mlops", "data"]),
      L("p16-l04-registry-model", "Registry model dan versi artefak", 60, ["mlops"]),
      L("p16-l05-training-terjadwal", "Training terjadwal dan pelatihan ulang", 65, ["mlops"]),
      L("p16-l06-penyajian-model", "Penyajian model: batch, online, dan tepi", 70, ["mlops"]),
      L("p16-l07-pemantauan", "Pemantauan: data, prediksi, dan bisnis", 75, ["mlops", "ml"]),
      L("p16-l08-deteksi-drift", "Deteksi drift dan pemicu pelatihan ulang", 70, ["mlops", "prob"]),
      L("p16-l09-pengujian-shadow", "Shadow deployment dan canary", 65, ["mlops"]),
      L("p16-l10-infrastruktur-sebagai-kode", "Infrastruktur sebagai kode untuk ML", 70, ["mlops"]),
      L("p16-l11-biaya-infrastruktur", "Mengendalikan biaya infrastruktur", 60, ["mlops"]),
      L("p16-l12-keandalan", "Keandalan: SLO, alerting, dan on-call", 65, ["mlops"]),
      L("p16-l13-pipeline-streaming", "Pipeline streaming dan jendela waktu", 70, ["mlops", "data"]),
      L("p16-l14-penyimpanan-dan-format", "Penyimpanan, partisi, dan format kolumnar", 65, ["mlops", "data"]),
      L("p16-l15-tata-kelola-data", "Tata kelola data dan silsilah", 60, ["mlops", "data"]),
      L("p16-l16-proyek-mlops", "Proyek: pipeline pelatihan ulang otomatis", 300, ["mlops"])
    ]
  },
  {
    no: 17, track: "fork2", title: "Eksperimen Produk & Inferensi Kausal", hours: 50,
    summary: "Bagian yang membedakan data scientist dari pembuat dashboard: menjawab apakah perubahan ini menyebabkan perbaikan, bukan hanya berkorelasi dengannya.",
    lessons: [
      L("p17-l01-kausalitas-vs-korelasi", "Kausalitas versus korelasi, secara operasional", 60, ["kausal", "prob"]),
      L("p17-l02-ab-testing", "A/B testing: rancangan dan pelaksanaan", 75, ["kausal", "prob"]),
      L("p17-l03-metrik-dan-proksi", "Memilih metrik dan bahaya metrik proksi", 65, ["kausal"]),
      L("p17-l04-ukuran-sampel-produk", "Ukuran sampel, durasi, dan efek minimum", 65, ["kausal", "prob"]),
      L("p17-l05-pengintipan-hasil", "Pengintipan hasil dan uji sekuensial", 65, ["kausal", "prob"]),
      L("p17-l06-heterogenitas-efek", "Heterogenitas efek antar-segmen", 70, ["kausal", "ml"]),
      L("p17-l07-eksperimen-berjaringan", "Eksperimen pada pengguna yang saling terhubung", 70, ["kausal"]),
      L("p17-l08-kuasi-eksperimen", "Kuasi-eksperimen: difference-in-differences", 75, ["kausal"]),
      L("p17-l09-variabel-instrumen", "Variabel instrumen dan regresi diskontinuitas", 80, ["kausal"]),
      L("p17-l10-dag-kausal", "DAG kausal dan memilih variabel kontrol", 75, ["kausal"]),
      L("p17-l11-uplift-modeling", "Uplift modeling dan penargetan", 70, ["kausal", "ml"]),
      L("p17-l12-peramalan", "Peramalan deret waktu untuk keputusan produk", 75, ["ml", "data"]),
      L("p17-l13-analisis-kohort", "Analisis kohort dan retensi", 60, ["data"]),
      L("p17-l14-proyek-eksperimen", "Proyek: analisis eksperimen dari ujung ke ujung", 240, ["kausal"])
    ]
  }
];

/* ---------- indeks turunan ---------- */
export const LESSON_INDEX = (() => {
  const m = new Map();
  for (const ph of PHASES) {
    for (const l of ph.lessons) {
      m.set(l.id, Object.assign({}, l, { phase: ph.no, phaseTitle: ph.title, track: ph.track }));
    }
  }
  return m;
})();

export const READY_LESSONS = [...LESSON_INDEX.values()].filter((l) => l.status === "ready");

export function lessonMeta(id) {
  return LESSON_INDEX.get(id) || null;
}

export function phaseOf(no) {
  return PHASES.find((p) => p.no === no) || null;
}

/* Urutan belajar yang disarankan: hanya di antara lesson yang
   materinya sudah ada, mengikuti urutan phase lalu urutan di phase. */
export function readyPath() {
  const out = [];
  for (const ph of PHASES) {
    for (const l of ph.lessons) {
      if (l.status === "ready") out.push(LESSON_INDEX.get(l.id));
    }
  }
  return out;
}

export const STATS = (() => {
  let total = 0, ready = 0, outline = 0, minutes = 0;
  for (const ph of PHASES) {
    for (const l of ph.lessons) {
      total++;
      minutes += l.minutes || 0;
      if (l.status === "ready") ready++;
      else if (l.status === "outline") outline++;
    }
  }
  return { total, ready, outline, planned: total - ready - outline, minutes, phases: PHASES.length };
})();
