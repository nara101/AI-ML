/* ============================================================
   views/about.js — apa ini, apa batasnya, dan apa yang tidak
   bisa ditutupi oleh platform ini.
   ============================================================ */

import { STATS } from "../../../content/registry.js";
import { DIAGNOSTIC } from "../../../content/diagnostic.js";
import { PROJECT_INDEX } from "../../../content/loader.js";
import { crumb, badge } from "../ui.js";

export async function render() {
  return {
    html: `${crumb([{ label: "Tentang" }])}
      <h1>Tentang platform ini</h1>
      <p class="lede">Satu jalur belajar AI dan machine learning berbahasa Indonesia yang dibangun sebagai
      <em>vertical slice</em>: satu alur lengkap yang benar-benar berfungsi lebih dulu, bukan dua puluh empat
      dokumen perencanaan.</p>

      <div class="panel">
        <div class="panel-head"><span class="panel-title">Isi saat ini, apa adanya</span></div>
        <table class="tbl">
          <tbody>
            <tr><td>Phase dipetakan</td><td class="mono">${STATS.phases}</td></tr>
            <tr><td>Lesson dipetakan</td><td class="mono">${STATS.total}</td></tr>
            <tr><td>Lesson dengan materi penuh</td><td class="mono">${STATS.ready}</td></tr>
            <tr><td>Lesson berupa kerangka</td><td class="mono">${STATS.outline}</td></tr>
            <tr><td>Lesson baru berupa judul</td><td class="mono">${STATS.planned}</td></tr>
            <tr><td>Soal tes diagnostik</td><td class="mono">${DIAGNOSTIC.length}</td></tr>
            <tr><td>Mini project dinilai otomatis</td><td class="mono">${PROJECT_INDEX.length}</td></tr>
            <tr><td>Laboratorium yang benar-benar menghitung</td><td class="mono">3</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Aturan yang dipegang</h2>
      <div class="prose">
        <ol>
          <li><strong>Tidak ada tombol palsu.</strong> Setiap lab membawa lencana status eksekusi
            ${badge("real")} ${badge("partial")} ${badge("sim")}, dan yang belum dibangun tampil sebagai kartu
            tanpa tombol, bukan sebagai tombol yang tidak melakukan apa-apa.</li>
          <li><strong>Tidak ada angka tanpa perhitungan.</strong> Kurva loss di soal kuis dihasilkan dengan
            menjalankan iterasinya. Ambang lulus project dihitung dari acuan pada data yang sama, saat penilaian.
            Eigenvalue dihitung dari persamaan karakteristik, bukan diketik.</li>
          <li><strong>Penjelasan per opsi, bukan benar atau salah.</strong> Setiap soal menjelaskan mengapa
            opsi yang tidak Anda pilih pun salah atau benar.</li>
          <li><strong>XP atas mastery, bukan waktu.</strong> Membuka halaman menghasilkan sedikit; lulus unit
            test menghasilkan banyak. Tidak ada papan peringkat selain terhadap performa Anda sendiri.</li>
          <li><strong>Status konten ditampilkan apa adanya.</strong> Dari ${STATS.total} lesson yang dipetakan,
            hanya ${STATS.ready} yang sudah ditulis penuh, dan halaman kurikulum mengatakannya tanpa dipoles.</li>
        </ol>
      </div>

      <h2>Batas yang perlu Anda tahu sekarang, bukan di bulan keempat</h2>
      <div class="prose">
        <ul>
          <li><strong>Progress terikat satu browser.</strong> Tidak ada akun dan tidak ada server. Membersihkan
            data situs menghapus progress Anda. Karena itu ekspor JSON di halaman Progress bukan fitur
            tambahan, melainkan mekanisme cadangan utama.</li>
          <li><strong>PyTorch tidak tersedia.</strong> Runtime Python di browser menyediakan NumPy, pandas,
            scikit-learn, dan SciPy. Materi deep learning menunjukkan kode PyTorch sebagai bacaan, bukan
            sebagai sesuatu yang bisa dijalankan di sini.</li>
          <li><strong>Dataset project sintetis.</strong> Dibangkitkan dari hubungan yang diketahui supaya
            penilaian bisa jujur. Lulus di sini bukan bukti bahwa model Anda bekerja pada data nyata.</li>
          <li><strong>Soal dan penjelasan bisa salah.</strong> Tidak ada peninjau sejawat di sistem ini.
            Setiap lesson mencantumkan referensinya supaya klaimnya bisa ditelusuri dan dibantah.</li>
          <li><strong>Materi punya tanggal tinjau.</strong> Fundamental matematika tidak lekang waktu;
            nama model, harga API, dan daftar sertifikasi berubah cepat dan tidak ditulis di sini sebelum
            diverifikasi ke sumber resmi.</li>
          <li><strong>Platform ini tidak bisa menggantikan umpan balik manusia.</strong> Belajar sendirian
            tanpa orang lain yang mengoreksi adalah celah nyata, dan tidak ada fitur yang bisa menutupinya.
            Kurikulum mewajibkan tiga titik keluar: kompetisi, kontribusi open source, dan satu proyek yang
            direview orang lain.</li>
        </ul>
      </div>

      <h2>Peringatan yang paling mudah diabaikan</h2>
      <div class="callout warn">
        <p style="margin:0"><strong>Membangun platform bisa menggantikan belajar AI.</strong> Merancang terasa
        lebih memuaskan daripada mengerjakan latihan, dan setiap 100 jam yang dihabiskan menambah fitur adalah
        sekitar 3,5 bulan anggaran belajar yang hilang pada ritme 7,5 jam per minggu. Mitigasinya sudah
        dipasang di kurikulum: laboratorium lanjutan dijadwalkan sebagai proyek Phase 12 dan 13, supaya jam
        membangunnya terhitung dua kali — sebagai belajar sekaligus sebagai pembangunan. Di luar itu,
        menambah fitur adalah pengalihan, bukan kemajuan.</p>
      </div>

      <h2>Pintasan papan ketik</h2>
      <table class="tbl">
        <tbody>
          <tr><td><kbd>1</kbd>–<kbd>7</kbd></td><td>Pindah halaman utama</td></tr>
          <tr><td><kbd>T</kbd></td><td>Ganti tema gelap dan terang</td></tr>
          <tr><td><kbd>Ctrl</kbd>+<kbd>Enter</kbd></td><td>Jalankan kode di editor</td></tr>
          <tr><td><kbd>Tab</kbd></td><td>Sisipkan empat spasi di editor</td></tr>
        </tbody>
      </table>

      <p class="small muted">Seluruh alur bisa dijalankan dengan papan ketik saja, dan kedua tema dirancang
      agar tetap terbaca. Warna data mengikuti palet yang tervalidasi untuk colour-vision deficiency, dan
      setiap status selalu disertai ikon serta label teks, tidak hanya warna.</p>`
  };
}
