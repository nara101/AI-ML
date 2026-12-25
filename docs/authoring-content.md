# Menambah konten

Keputusan arsitektur yang menentukan seluruh skalabilitas proyek ini: **konten adalah data, bukan kode.**
Satu komponen generik (`web/assets/js/views/lesson.js`) merender semua lesson. Tidak ada satu baris pun
di komponen itu yang tahu tentang gradient descent atau eigenvalue.

Menambah lesson berarti menambah **satu berkas data** dan **satu baris di registry**. Tidak menyentuh
kode aplikasi.

---

## Menambah lesson

### 1. Daftarkan di `web/content/registry.js`

Cari phase yang sesuai, lalu ubah status entri lesson dari `"planned"` menjadi `"ready"`:

```js
L("p3-l06-hessian-dan-kelengkungan", "Hessian, kelengkungan, dan uji titik kritis", 70,
  ["calculus"], "ready",
  { prereq: ["p3-l05-gradien-dan-turunan-berarah"],
    unlocks: ["p3-l07-gradient-descent"] }),
```

Argumennya: `id`, `judul`, `menit`, `tag[]`, `status`, lalu objek opsional berisi `prereq` dan `unlocks`.

Aturan id: `p<nomor phase>-l<nomor lesson>-<slug>`. Validator menolak id yang nomor phase-nya tidak
cocok dengan phase tempat ia didaftarkan.

### 2. Buat `web/content/lessons/<id>.js`

```js
export default {
  id: "p3-l06-hessian-dan-kelengkungan",   // harus sama dengan nama berkas
  title: "Hessian, kelengkungan, dan uji titik kritis",
  subtitle: "Satu kalimat yang menjelaskan sudut pandangnya",
  estimatedMinutes: 70,
  contentClass: "timeless-fundamental",     // atau "volatile" bila bergantung perkembangan terbaru
  reviewedOn: "2026-12-25",                 // YYYY-MM-DD, wajib

  blocks: [ /* lihat di bawah */ ],
  exercise: { /* opsional */ },
  quiz: [ /* minimal 4 soal */ ]
};
```

### 3. Blok

Wajib ada, dan validator memaksanya: `objectives`, `prereq`, `intuition`, `math`, `pitfalls`,
`cheatsheet`, `references`. Selain itu harus ada minimal satu dari `visual` atau `implementation`.

Opsional: `applications`, dan blok `implementation` kedua dengan `mode: "library"`.

```js
{ type: "math", title: "Matematika", html: `
  <p>Teks biasa. Matematika sebaris: \\(\\nabla J(w)\\).</p>
  $$ w_{t+1} = w_t - \\eta \\nabla J(w_t) $$
  <h3>Subjudul</h3>
  <table class="tbl">…</table>
  <div class="callout danger">…</div>
` }
```

Isi `html` kurang dari 80 karakter ditolak validator — itu bukan materi, itu placeholder.

Blok yang menautkan laboratorium memakai `lab`:

```js
{ type: "visual", title: "Visualisasi", lab: "gd", html: `…` }
{ type: "implementation", mode: "from-scratch", title: "Implementasi dari nol",
  lab: "python/p3-l06-hessian-dan-kelengkungan", html: `…` }
```

Nilai `lab` yang dikenal: `gd`, `eigen`, dan `python/<id lesson>`. Yang lain ditolak validator.

### 4. Latihan berkode (opsional)

```js
exercise: {
  id: "ex-p3-l06-hessian",          // unik di seluruh proyek
  label: "Menghitung Hessian",
  filename: "hessian.py",
  clearNames: ["hessian"],          // nama yang dihapus dari namespace sebelum kode dijalankan
  forbidden: false,                 // true untuk menolak lstsq, pinv, inv, dan sejenisnya
  intro: `<p>…</p>`,
  task: `<strong>Tugas.</strong> …`,
  testList: [                       // ditampilkan ke pengguna; jumlahnya HARUS cocok
    "Fungsi <code>hessian</code> terdefinisi",
    "…"
  ],
  onPass: `<strong>Lulus.</strong> …`,
  starter: `…`,                     // wajib memuat penanda TODO
  solution: `…`,
  checker: `…`                      // lihat di bawah
}
```

Checker adalah kode Python yang dijalankan **setelah** kode pengguna, di namespace yang sama:

```python
import json
_report = []
def _check(name, ok, detail=""):
    _report.append({"name": name, "pass": bool(ok), "detail": str(detail)})

_f = globals().get("hessian", None)
_check("fungsi hessian terdefinisi", _f is not None)
# … pengujian lainnya

json.dumps(_report)      # baris terakhir, wajib
```

Dua aturan yang dipaksakan validator:

- Baris terakhir harus `json.dumps(_report)`.
- Jumlah **nama pengujian yang berbeda** harus sama dengan panjang `testList`. Satu pengujian boleh
  dipanggil dari beberapa cabang kode (jalur normal dan jalur galat) selama namanya identik.

Tulis pengujian yang benar-benar menguji perilaku, bukan mencocokkan teks. Yang paling berharga adalah
pengujian yang membuktikan klaim dari badan materi — misalnya membandingkan gradien analitik dengan
selisih terpusat, atau mengukur laju konvergensi dan mencocokkannya dengan `(κ−1)/(κ+1)`.

### 5. Kuis

Minimal empat soal. Tipe yang didukung: `mcq`, `numeric`, `truefalse`, `order`, `graph`.

```js
{ id: "q1", type: "mcq", tag: "calculus",
  stem: "…",
  opts: ["…", "…", "…", "…"],
  correct: 1,
  why: [ "…", "Benar. …", "…", "…" ] },      // SATU penjelasan per opsi, wajib

{ id: "q2", type: "numeric", tag: "linalg",
  stem: "…", answer: 1.6, tol: 0.001, placeholder: "contoh: 1.6",
  solution: "…" },                            // wajib untuk soal numerik
```

Kontraknya: setiap opsi punya penjelasan, termasuk opsi yang tidak dipilih. Validator menolak kuis
yang jumlah penjelasannya tidak sama dengan jumlah opsi, atau yang penjelasannya di bawah 15 karakter.

Soal bertipe `graph` memakai `figure` berisi SVG — dan SVG itu harus **dihitung**, bukan digambar
menyerupai. Lihat `web/content/figures.js`.

### 6. Jalankan validator

```bash
node tools/validate-content.mjs
```

---

## Menambah mini project

1. Tambahkan entri ke `PROJECT_INDEX` di `web/content/loader.js`.
2. Buat `web/content/projects/<id>.js`.

Checker project mengembalikan objek, bukan daftar:

```python
json.dumps({
  "pass": bool(...),
  "metric": float(...),     # lebih kecil lebih baik, supaya konsisten antar-project
  "summary": "...",          # kalimat yang dibaca pengguna
  "lines": [...]             # baris yang dicetak ke panel keluaran
})
```

**Ambang lulus harus dihitung saat penilaian**, dari acuan yang dilatih pada data yang sama — bukan
angka yang ditulis di berkas. Validator memperingatkan bila materi menyebut ambang tetapi checker
tidak terlihat menghitung acuan.

Data disuntikkan dari JavaScript lewat `data: { _DATA_X: ..., _DATA_Y: ... }`, dan validator memastikan
setiap kunci yang disuntikkan benar-benar dipakai checker.

Setelah menulis project, buktikan penilainya bekerja dua arah:

```bash
node tools/export-datasets.mjs > /tmp/data.json
python3 tools/verify-graders.py /tmp/data.json
```

Tambahkan kasus "harus lulus" untuk solusi acuan, dan kasus "harus ditolak" untuk kesalahan yang khas.

---

## Menambah dataset

Semua dataset di `web/content/datasets.js` memakai LCG berbenih tetap, bukan `Math.random`. Alasannya:
setiap pemuatan halaman harus menghasilkan angka yang sama persis, supaya skor antar percobaan bisa
dibandingkan dan penilaian bisa diulang.

Setiap dataset sintetis wajib diberi label sebagai sintetis di materi project-nya, beserta hubungan
yang membangkitkannya.

---

## Menambah laboratorium

Lab kanvas hidup di `web/assets/js/labs/`. Kontraknya:

```js
export function NamaLab(root, onAction) {
  // … pasang event listener pada elemen di dalam root
  return { render, repaint };   // repaint dipanggil saat tema berganti
}
```

`repaint` wajib karena kanvas menggambar dengan warna dari CSS custom property; tanpa itu, lab akan
tetap gelap setelah pengguna beralih ke tema terang.

Markup-nya ditulis di `web/assets/js/views/labs.js`, dan lab baru harus didaftarkan di `CATALOG`
beserta lencana statusnya dan satu kalimat tentang **batas** yang harus diketahui pengguna.

Nilai apa pun yang dipakai bersama antara markup dan logika lab (misalnya rentang slider) harus
diekspor dari modul lab dan diimpor oleh view, bukan ditulis dua kali. Pernah ada preset dengan nilai
di luar rentang slider; elemen input memotongnya diam-diam, dan matriks yang digambar bukan matriks
yang dijanjikan labelnya. `tools/math.test.mjs` sekarang menguji hal itu.
