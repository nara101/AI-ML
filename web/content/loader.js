/* ============================================================
   loader.js — pemuat konten on-demand.

   Lesson dimuat lewat dynamic import saat halamannya dibuka, bukan
   di awal. Konsekuensi yang diinginkan: menambah 200 lesson
   berikutnya tidak memperlambat pemuatan pertama sedikit pun.
   ============================================================ */

const lessonCache = new Map();
const projectCache = new Map();

export async function loadLesson(id) {
  if (lessonCache.has(id)) return lessonCache.get(id);
  const p = import(`./lessons/${id}.js`)
    .then((m) => m.default)
    .catch((e) => {
      console.warn("[loader] lesson gagal dimuat:", id, e && e.message);
      return null;
    });
  lessonCache.set(id, p);
  return p;
}

export async function loadProject(id) {
  if (projectCache.has(id)) return projectCache.get(id);
  const p = import(`./projects/${id}.js`)
    .then((m) => m.default)
    .catch((e) => {
      console.warn("[loader] project gagal dimuat:", id, e && e.message);
      return null;
    });
  projectCache.set(id, p);
  return p;
}

/* Daftar project bersifat kecil dan dibutuhkan di halaman indeks,
   jadi metadatanya ditulis di sini, bukan dimuat satu per satu. */
export const PROJECT_INDEX = [
  {
    id: "proj-p3-07-regresi-linear",
    title: "Regresi linear multivariat dengan gradient descent",
    lesson: "p3-l07-gradient-descent",
    phase: 3,
    grading: "real",
    data: "synthetic",
    minutes: 90,
    blurb: "Melengkapi fit() sehingga mempelajari bobot dan bias lewat iterasi. Dinilai terhadap MSE solusi kuadrat terkecil yang dihitung saat penilaian."
  },
  {
    id: "proj-p4-06-klasifikasi-logistik",
    title: "Regresi logistik dari nol dengan maximum likelihood",
    lesson: "p4-l06-mle-dan-cross-entropy",
    phase: 4,
    grading: "real",
    data: "synthetic",
    minutes: 100,
    blurb: "Menurunkan gradien log-likelihood lalu mengimplementasikannya. Dinilai terhadap log-loss acuan dari scikit-learn pada data uji yang sama."
  },
  {
    id: "proj-p6-02-mlp-dari-nol",
    title: "Jaringan dua lapis dengan backpropagation tulis tangan",
    lesson: "p6-l02-backpropagation",
    phase: 6,
    grading: "real",
    data: "synthetic",
    minutes: 150,
    blurb: "Forward dan backward pass ditulis sendiri tanpa framework. Dinilai dari akurasi pada data uji yang tidak bisa dipisahkan garis lurus."
  }
];

export function projectMeta(id) {
  return PROJECT_INDEX.find((p) => p.id === id) || null;
}

export function projectsForLesson(lessonId) {
  return PROJECT_INDEX.filter((p) => p.lesson === lessonId);
}
