# Blueprint: Personal AI/ML Academy

Dokumen ini adalah ringkasan keputusan perancangan yang mendasari repositori ini, diturunkan dari
blueprint asli tertanggal 25 Desember 2026. Ia disimpan di sini supaya alasan di balik setiap
keputusan bisa ditelusuri — dan dibantah — tanpa membuka dokumen lain.

## Strategi

**Vertical slice**, bukan perencanaan menyeluruh lebih dulu: satu jalur belajar lengkap yang
benar-benar berfungsi dari tes masuk sampai mini project, sebelum phase lain disentuh.

## Lima keputusan yang diambil, dan cara membatalkannya

| Isu | Keputusan | Alasan | Cara membatalkan |
|---|---|---|---|
| Tiga target karier sekaligus | Core bersama dulu, lalu satu percabangan: AI/LLM Engineer | Tiga jalur paralel pada 5–10 jam/minggu memakan lebih dari satu dekade. Core menutup 40–50% ketiganya | Sebut jalur lain sebagai fork pertama |
| "Cukup tes saja" untuk fundamental | Arsitektur diagnostic-first: konten beginner tidak ditulis lengkap | Tes berkalibrasi menentukan lesson mana yang dilewati; memotong beban konten sekitar separuh | Minta jalur linear penuh tanpa placement test |
| Keempat arah desain dipilih sekaligus | Sintesis berlapis: basis gelap data-dense, interaksi hanya di dalam lab, playground notebook-first, aksen futuristik dibatasi pada visualisasi | Keempatnya ditumpuk menghasilkan desain ramai yang dilarang oleh spec-nya sendiri | Pilih satu arah dominan |
| "Cari yang gratis dulu" | Semua eksekusi di browser, progress di penyimpanan lokal | Nol biaya berulang, tetap nyata. Tanpa backend berbayar | Sediakan anggaran API |
| Verifikasi konten hingga 25 Des 2026 | Fundamental ditulis sekarang; fakta volatil diverifikasi saat phase terkait dibangun dan diberi label tanggal | Pengetahuan andal berhenti Mei 2026. Sertifikasi, nama model, dan harga berubah cepat | Tidak dapat dibatalkan; ini batas nyata |

## Anggaran waktu

Pada 7,5 jam/minggu dan 48 minggu efektif per tahun: sekitar **360 jam belajar per tahun**.

| Tahap | Perkiraan jam | Durasi pada 7,5 jam/minggu | Kumulatif |
|---|---|---|---|
| Core bersama | 350 | 12 bulan | 12 bulan |
| Fork 1 — AI/LLM Engineer | 300 | 10 bulan | 22 bulan |
| Fork 2 — ML Engineer / Data Scientist | 250 | 8 bulan | 30 bulan |
| Fork 3 — Research | 800 | 27 bulan | 57 bulan |

Angka di atas perkiraan kasar berbasis volume materi, bukan data terverifikasi. Pada 5 jam/minggu
totalnya menjadi sekitar 7 tahun; pada 10 jam/minggu sekitar 3,3 tahun.

**Satu biaya tersembunyi:** waktu membangun platform ini tidak masuk anggaran di atas. Setiap 100 jam
yang dihabiskan membangun fitur adalah 3,5 bulan anggaran belajar yang hilang. Mitigasinya: laboratorium
lanjutan dijadwalkan sebagai proyek Phase 12 dan 13, sehingga jamnya terhitung dua kali.

## Kurikulum

19 phase: 9 blok core, lalu percabangan, dengan tiga phase yang berjalan berkelanjutan.

- **Core (Phase 1–9)** — Python, Data & SQL, Matematika, Probabilitas, ML Klasik, Deep Learning,
  Evaluasi, Rekayasa Perangkat Lunak, Proyek Terintegrasi
- **Fork 1 (Phase 10–14)** — LLM Internals, RAG, Agents, Fine-tuning, Deployment
- **Fork 2 (Phase 16–17)** — MLOps, Eksperimen Produk & Kausalitas
- **Fork 3** — berbasis Phase 19, dan sebagian besar memang berada di luar platform ini
- **Berkelanjutan (Phase 15, 18, 19)** — Keamanan & Etika, Komunikasi & Karier, Membaca Paper

Phase 1 dan 2 boleh berjalan paralel; selebihnya berantai ketat. Matematika tidak bisa dilewati karena
Phase 5 dan 6 menuntutnya, tetapi kedalamannya ditentukan hasil tes diagnostik.

Daftar lengkap 268 lesson beserta statusnya ada di `web/content/registry.js`, dan ditampilkan apa
adanya di halaman Kurikulum.

## Status laboratorium

| Laboratorium | Teknologi | Status | Batas |
|---|---|---|---|
| Python Playground | Pyodide (CPython di WebAssembly) | **Nyata** | NumPy, pandas, scikit-learn, SciPy tersedia. PyTorch tidak. Tanpa akses jaringan |
| Gradient Descent Simulator | JavaScript | **Nyata** | Dibatasi fungsi 2 dimensi agar permukaannya bisa digambar |
| Mathematics Visualizer | JavaScript dan kanvas | **Nyata** | Matriks 2×2. Nilai dihitung saat itu juga |
| SQL Playground | DuckDB-WASM | Belum dibangun | Direncanakan Phase 2 |
| Neural Network Playground | TensorFlow.js | Belum dibangun | Direncanakan Phase 6 |
| Tokenization Explorer | implementasi BPE sendiri | Belum dibangun | Direncanakan Phase 10 |
| Attention Visualizer | bobot precomputed | Belum dibangun | Akan berlabel **sebagian nyata** |
| RAG Pipeline Builder | embedding kecil di browser | Belum dibangun | Retrieval nyata; generasi butuh kunci API |
| LLM Fine-Tuning Simulator | state machine deterministik | Belum dibangun | Akan berlabel **simulasi**; tidak ada bobot yang diperbarui |
| MLOps Deployment Simulator | simulasi deterministik | Belum dibangun | Akan berlabel **simulasi** |

## Engine

**Diagnostic.** Setiap soal meminta dua hal: jawaban dan tingkat keyakinan. Selisih antara keyakinan
dan kebenaran memisahkan "tidak tahu" dari "salah tapi yakin". Pemilihan soal memakai tangga kesulitan
sederhana, bukan model IRT penuh — bank soal awal terlalu kecil untuk mengkalibrasi parameter item
secara jujur.

**Assessment.** Kode dinilai dengan menjalankan unit test, bukan dicocokkan teksnya. Jawaban matematis
dinilai numerik dengan toleransi.

**Gamification.** Peringatan yang relevan untuk profil Achiever dan Discipline: metrik apa pun yang
dipasang akan dioptimalkan. Karena itu XP diberikan atas skor mastery, bukan waktu belajar atau jumlah
lesson dibuka. Streak punya jatah libur dua hari per bulan. Tidak ada papan peringkat selain terhadap
performa sendiri bulan lalu.

## Kriteria penerimaan Vertical Slice 1

Diperiksa otomatis dari keadaan tersimpan, dan ditampilkan di Dashboard:

- [x] Tes diagnostik menghasilkan peta skill tag dengan status dikuasai, goyah, atau kosong, dan
      memperlihatkan di mana keyakinan meleset dari kebenaran
- [x] Roadmap yang muncul sesudahnya berubah isinya bila jawaban tes diubah
- [x] Python Playground menjalankan NumPy sungguhan dan mengembalikan error Python asli
- [x] Implementasi dari nol dinilai oleh unit test yang berjalan, bukan dicocokkan teks solusi
- [x] Simulator mengubah lintasan secara langsung saat parameter diubah, termasuk memperlihatkan
      divergensi saat learning rate terlalu besar
- [x] Kuis menolak jawaban salah dengan penjelasan spesifik per opsi
- [x] Mini project dinilai otomatis terhadap nilai galat acuan
- [x] Progress bertahan setelah browser ditutup, dan bisa dicadangkan sebagai JSON
- [x] Mode gelap dan terang keduanya terbaca, dan seluruh alur bisa dijalankan dengan papan ketik saja
- [x] Tidak ada satu pun tombol atau angka yang ditampilkan tanpa perhitungan di belakangnya

## Risiko yang diakui

| Risiko | Mengapa nyata | Mitigasi |
|---|---|---|
| Membangun platform menggantikan belajar AI | Merancang terasa lebih memuaskan daripada mengerjakan latihan | Build 1–3 dibangun di luar anggaran belajar. Lab lanjutan baru dibangun sendiri saat sudah jadi materi Phase 12 dan 13 |
| Konten tidak akan pernah lengkap | 268 lesson adalah pekerjaan bertahun-tahun | Diagnostic-first memangkas sekitar separuh. Topik tingkat rendah mengarah ke sumber resmi eksternal |
| Progress hilang | Penyimpanan lokal terikat satu browser dan bisa terhapus | Ekspor JSON tersedia sejak slice pertama, dan diuji otomatis |
| Materi menjadi usang | Tidak ada yang memperbarui konten dengan sendirinya | Tiap lesson punya kelas konten dan tanggal tinjau |
| Soal dan penjelasan bisa salah | Tidak ada peninjau sejawat | Tiap lesson menyimpan referensi beserta tingkat keandalan sumbernya |
| Belajar sendirian tanpa umpan balik manusia | Blind spot isolasi | **Platform tidak bisa menutupinya.** Kurikulum mewajibkan tiga titik keluar: kompetisi Kaggle, kontribusi open source, dan satu proyek yang direview orang lain |

## Gap yang belum ditutup

Tidak ada definisi operasional untuk "industry-ready" selain opini; tidak ada rencana penggunaan di
ponsel atau luring; lisensi dataset untuk proyek Phase 9 belum ditentukan; dan tidak ada mekanisme
yang memaksa penilaian dari manusia.

## Biaya

Nol rupiah berulang sampai diputuskan sebaliknya. Hosting (GitHub Pages), runtime (CDN publik,
lisensi sumber terbuka), penyimpanan progress (browser), dan dataset (sintetis atau berlisensi
terbuka) semuanya gratis. Yang berbayar dan berada di luar platform: kunci API untuk AI Tutor mode
otomatis, ujian sertifikasi resmi, dan GPU untuk proyek berat.
