# Arsitektur

## Empat lapisan, satu dependensi eksternal opsional

```
┌──────────────────────────────────────────────────────────────┐
│  Tampilan      index.html · styles.css · views/*.js          │
├──────────────────────────────────────────────────────────────┤
│  Engine        main.js (router) · state.js · ui.js           │
├──────────────────────────────────────────────────────────────┤
│  Eksekusi      labs/gdsim.js · labs/eigenviz.js              │
│                labs/pyruntime.js  ──►  Pyodide (CDN)         │
├──────────────────────────────────────────────────────────────┤
│  Konten        registry.js · lessons/*.js · projects/*.js    │
│                diagnostic.js · datasets.js · figures.js      │
└──────────────────────────────────────────────────────────────┘
                          │
                   localStorage
```

Tidak ada backend, tidak ada autentikasi, tidak ada basis data server. Konsekuensinya jujur: progress
terikat pada satu browser di satu perangkat, jadi ekspor JSON bukan fitur tambahan melainkan mekanisme
cadangan utama.

Jika nanti sinkronisasi lintas perangkat diinginkan, satu-satunya komponen yang perlu ditambahkan
adalah penyimpanan terkelola — bukan penulisan ulang arsitektur. `state.js` sudah menjadi satu-satunya
tempat progress dibaca dan ditulis, jadi perubahannya terbatas pada satu berkas.

## Router

Rute berbentuk `#nama/param`. Setiap view mengekspor `render(ctx)` yang boleh `async`, dan
mengembalikan `{ html, mount? }`.

```js
export async function render(ctx) {
  const lesson = await loadLesson(ctx.params[0]);   // dynamic import
  return {
    html: `…`,
    mount(root, ctx) { /* pasang event listener */ }
  };
}
```

Router bertanggung jawab atas tiga hal yang mudah terlewat:

1. **Membersihkan interval** sebelum view berganti, supaya tidak ada pengawas yang tertinggal hidup.
2. **Membuang instance lab**, supaya kanvas lama tidak dicat ulang setelah halamannya hilang.
3. **Mengabaikan anchor dalam halaman** (`#blk-…`), yang bukan rute melainkan tautan daftar isi.

Ada token render (`renderToken`) untuk membuang hasil render yang sudah kedaluwarsa: karena view
bersifat async, navigasi cepat bisa membuat render lama selesai setelah render baru.

## Pemuatan konten

`registry.js` adalah satu-satunya berkas konten yang dimuat di awal — berisi peta 268 lesson tanpa
badan materinya. Isi lesson dimuat lewat `import()` saat halamannya dibuka, dan di-cache.

Konsekuensi yang diinginkan: menambah 200 lesson berikutnya tidak memperlambat pemuatan pertama
sedikit pun. Konsekuensi yang harus diterima: aplikasinya memakai ES module, jadi harus di-*serve*
lewat HTTP, bukan dibuka lewat `file://`.

## State

```js
{
  v: 2, theme, xp, days: [],
  diagnostic: { at, skills, answers, calib },
  mastery:   { <tag>: { score, n, at } },
  lessons:   { <lessonId>: { read, readAt } },
  quizzes:   { <lessonId>: { best, total, attempts, at } },
  exercises: { <exerciseId>: { code, passed, attempts } },
  projects:  { <projectId>: { code, passed, attempts, best } },
  labs:      { <labId>: { runs, flags } },
  xpLog: []
}
```

Dua keputusan yang perlu dijelaskan:

**Mastery adalah rata-rata bergerak** (`0,45 × lama + 0,55 × baru`), bukan nilai terakhir. Satu kuis
bagus tidak langsung membuat sebuah tag menjadi "dikuasai", dan satu kuis buruk tidak menghapus riwayat.

**Streak punya jatah libur dua hari per bulan.** Ini keputusan desain, bukan bug: metrik apa pun yang
dipasang akan dioptimalkan, dan streak tanpa toleransi berubah menjadi sumber rasa bersalah alih-alih
alat bantu.

`state.js` memuat migrasi dari format versi artifact (`aiacademy.slice1.v1`), karena progress nyata
tidak boleh hilang hanya karena struktur foldernya berubah. Migrasinya diuji di `tools/interaction.mjs`.

## Status eksekusi

Setiap laboratorium membawa lencana, dan ini kontrak antarmuka, bukan hiasan:

| Lencana | Artinya |
|---|---|
| **nyata** | Perhitungan sungguhan terjadi di browser pada saat itu juga. |
| **sebagian nyata** | Sebagian dihitung, sebagian butuh kunci API atau bobot yang dihitung di luar. |
| **simulasi berlabel** | State machine deterministik. Tidak ada bobot yang benar-benar diperbarui. |

Lab yang belum dibangun tampil sebagai kartu **tanpa tombol** — bukan tombol yang tidak melakukan
apa-apa.

## Apa yang dipaksakan CI

`tools/validate-content.mjs` memaksakan janji yang dibuat materi:

- lesson berstatus `ready` punya berkasnya, dan berkas yang ada terdaftar di registry
- blok wajib ada di setiap lesson yang ditulis
- setiap `prereq` dan `unlocks` menunjuk lesson yang nyata, dan grafnya bebas siklus
- setiap soal punya penjelasan untuk setiap opsi
- jumlah pengujian yang dijanjikan ke pengguna cocok dengan yang dijalankan checker
- rujukan lab menunjuk rute yang ada
- setiap tag terdaftar, dan setiap tag diagnostik punya soal di ketiga tingkat kesulitan
- checker project menetapkan `pass` dan `summary`, dan memakai setiap data yang disuntikkan

`tools/math.test.mjs` menguji matematikanya, bukan tampilannya: eigenvalue terhadap identitas trace
dan determinan, gradien analitik terhadap selisih terpusat, batas `2/λmax` yang diuji dengan
menjalankan iterasinya, dan determinisme pembangkit dataset.

## Yang sengaja tidak dibangun

- **Bundler.** Tidak ada langkah build. Berkas yang ditulis adalah berkas yang dijalankan.
- **Framework.** Router dan render manual berukuran sekitar 200 baris, dan tidak ada ketergantungan
  yang perlu diperbarui.
- **Model IRT penuh untuk diagnostik.** Bank 46 soal terlalu kecil untuk mengkalibrasi parameter item
  secara jujur. Yang dipakai tangga kesulitan sederhana, dan materinya mengatakan demikian.
