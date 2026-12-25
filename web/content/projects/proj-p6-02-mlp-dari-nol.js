/* ============================================================
   proj-p6-02-mlp-dari-nol

   Ambang lulus dihitung saat penilaian: akurasi regresi logistik
   pada data yang sama dijadikan baseline, dan model Anda harus
   mengalahkannya secara meyakinkan. Data spiral memang dipilih
   supaya baseline linear mentok di sekitar 50 persen.
   ============================================================ */

import { SPIRAL_DATA } from "../datasets.js";

export default {
  id: "proj-p6-02-mlp-dari-nol",
  title: "Jaringan dua lapis dengan backpropagation tulis tangan",
  filename: "mlp.py",
  dataNote: `${SPIRAL_DATA.y.length} observasi · 2 fitur · 2 kelas`,
  forbidden: false,
  clearNames: ["train_mlp", "predict"],
  data: { _DATA_X: SPIRAL_DATA.X, _DATA_Y: SPIRAL_DATA.y },

  html: `
    <p>Dua spiral yang saling berpilin. Tidak ada satu pun garis lurus yang bisa memisahkannya — itulah
    sebabnya dataset ini dipilih, dan itulah yang membuat project ini membuktikan sesuatu.</p>
    <p>Tugas Anda: melatih jaringan satu lapis tersembunyi dengan forward dan backward pass yang Anda tulis
    sendiri. Tanpa framework, tanpa <code>autograd</code>. Persamaannya ada di lesson
    <a href="#lesson/p6-l02-backpropagation">Backpropagation</a>; yang perlu Anda lakukan adalah
    menerjemahkannya menjadi kode yang benar-benar berjalan.</p>
    <p>Penilaian dijalankan otomatis dan punya dua ambang, keduanya dihitung saat penilaian:</p>
    <ul>
      <li><strong>Baseline linear.</strong> Regresi logistik dilatih pada data latih yang sama. Pada spiral,
      ia akan mentok di sekitar separuh — dan angka itu dihitung, bukan diklaim.</li>
      <li><strong>Ambang lulus.</strong> Akurasi uji model Anda harus mencapai minimal 0,90, dan harus
      setidaknya 25 poin persentase di atas baseline linear.</li>
    </ul>
    <div class="callout warn"><strong>Dataset sintetis.</strong> Dua spiral dibangkitkan secara parametrik
    dengan derau Gaussian kecil dan pembangkit berbenih tetap. Dipakai karena batas keputusannya diketahui
    bersifat non-linear, sehingga project ini benar-benar menguji apa yang dimaksud. Ini bukan data dunia
    nyata.</div>
    <div class="callout"><strong>Catatan tentang waktu.</strong> Pelatihan berjalan di dalam browser Anda
    lewat Pyodide. Konfigurasi starter memakai 24 neuron tersembunyi dan beberapa ribu iterasi full-batch,
    yang pada mesin biasa selesai dalam beberapa detik. Menaikkan keduanya jauh lebih tinggi akan membuat tab
    Anda tampak membeku, karena Pyodide berjalan di utas yang sama dengan halaman.</div>`,

  rules: [
    "Forward dan backward pass harus Anda tulis sendiri. Mengimpor framework deep learning tidak akan berhasil: tidak satu pun tersedia di runtime browser ini.",
    "Fungsi <code>predict</code> harus mengembalikan label 0 atau 1, bukan peluang.",
    "Pembagian latih dan uji tetap, sehingga skor antar percobaan bisa dibandingkan.",
    "Baseline linear dan ambang lulus keduanya dihitung saat penilaian, pada data yang sama."
  ],

  hint: `Empat penyebab paling umum: aktivasi tersembunyi lupa dipasang (jaringan menjadi linear dan akurasinya
    mentok di baseline), gradien bias tidak dijumlahkan dengan <code>axis=0</code>, bobot diinisialisasi nol
    sehingga seluruh neuron tersembunyi belajar hal yang sama persis, atau learning rate terlalu kecil untuk
    jumlah iterasi yang diberikan.`,

  starter: `import numpy as np


def train_mlp(X, y, hidden=24, lr=0.5, n_iter=4000, seed=0):
    """
    X : ndarray (n, 2)
    y : ndarray (n,)   -- label 0 atau 1
    Kembalikan dict params dengan kunci "W1", "b1", "W2", "b2".

    Arsitektur:
        z1 = X @ W1 + b1          (n, h)
        a1 = tanh(z1)             (n, h)
        z2 = a1 @ W2 + b2         (n, 1)
        p  = sigmoid(z2)          (n, 1)
        L  = binary cross-entropy, dirata-ratakan

    Backward pass (lihat lesson p6-l02 dan p4-l06):
        d2  = (p - y_col) / n               (n, 1)
        gW2 = a1.T @ d2                     (h, 1)
        gb2 = d2.sum(axis=0)                (1,)
        d1  = (d2 @ W2.T) * (1 - a1**2)     (n, h)
        gW1 = X.T @ d1                      (2, h)
        gb1 = d1.sum(axis=0)                (h,)

    Catatan penting: JANGAN menginisialisasi W1 dengan nol. Seluruh
    neuron tersembunyi akan menerima gradien yang sama persis dan
    tetap identik selamanya. Pakai rng.randn(...) * skala kecil.
    """
    rng = np.random.RandomState(seed)
    n, d = X.shape
    y_col = np.asarray(y, dtype=float).reshape(-1, 1)

    params = {
        "W1": rng.randn(d, hidden) * (1.0 / np.sqrt(d)),
        "b1": np.zeros(hidden),
        "W2": rng.randn(hidden, 1) * (1.0 / np.sqrt(hidden)),
        "b2": np.zeros(1),
    }

    for _ in range(n_iter):
        # TODO 1: forward pass -> z1, a1, z2, p
        # TODO 2: backward pass -> gW1, gb1, gW2, gb2
        # TODO 3: perbarui setiap parameter dengan gradient descent
        pass

    return params


def predict(X, params):
    """Kembalikan label 0 atau 1, ndarray (n,)."""
    # TODO
    pass
`,

  solution: `import numpy as np


def _sigmoid(z):
    out = np.empty_like(z, dtype=float)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out


def train_mlp(X, y, hidden=24, lr=0.5, n_iter=4000, seed=0):
    rng = np.random.RandomState(seed)
    X = np.asarray(X, dtype=float)
    n, d = X.shape
    y_col = np.asarray(y, dtype=float).reshape(-1, 1)

    params = {
        "W1": rng.randn(d, hidden) * (1.0 / np.sqrt(d)),
        "b1": np.zeros(hidden),
        "W2": rng.randn(hidden, 1) * (1.0 / np.sqrt(hidden)),
        "b2": np.zeros(1),
    }

    for _ in range(n_iter):
        z1 = X @ params["W1"] + params["b1"]
        a1 = np.tanh(z1)
        z2 = a1 @ params["W2"] + params["b2"]
        p = _sigmoid(z2)

        d2 = (p - y_col) / n
        gW2 = a1.T @ d2
        gb2 = d2.sum(axis=0)
        d1 = (d2 @ params["W2"].T) * (1.0 - a1 ** 2)
        gW1 = X.T @ d1
        gb1 = d1.sum(axis=0)

        params["W2"] = params["W2"] - lr * gW2
        params["b2"] = params["b2"] - lr * gb2
        params["W1"] = params["W1"] - lr * gW1
        params["b1"] = params["b1"] - lr * gb1

    return params


def predict(X, params):
    X = np.asarray(X, dtype=float)
    a1 = np.tanh(X @ params["W1"] + params["b1"])
    z2 = a1 @ params["W2"] + params["b2"]
    return (_sigmoid(z2).ravel() >= 0.5).astype(int)
`,

  checker: `
import json
import numpy as np

_out = {"pass": False, "lines": []}
def _say(s):
    _out["lines"].append(str(s))

_X = np.array(_DATA_X, dtype=float)
_y = np.array(_DATA_Y, dtype=float)

# pembagian tetap, berselang-seling supaya kedua kelas terwakili
_idx = np.arange(len(_y))
_te = _idx[_idx % 4 == 3]
_tr = _idx[_idx % 4 != 3]
_Xtr, _ytr, _Xte, _yte = _X[_tr], _y[_tr], _X[_te], _y[_te]

_t = globals().get("train_mlp", None)
_pr = globals().get("predict", None)

if _t is None or _pr is None:
    _say("fungsi train_mlp atau predict tidak ditemukan")
else:
    _params = None
    try:
        _params = _t(_Xtr, _ytr)
    except Exception as _e:
        _say("train_mlp melempar galat: " + str(_e))

    if _params is None:
        pass
    elif not isinstance(_params, dict) or not all(_k in _params for _k in ("W1", "b1", "W2", "b2")):
        _say("train_mlp harus mengembalikan dict dengan kunci W1, b1, W2, b2; didapat "
             + str(type(_params)) + " " + str(list(_params) if isinstance(_params, dict) else ""))
    else:
        _bad = [_k for _k in ("W1", "b1", "W2", "b2")
                if not np.all(np.isfinite(np.asarray(_params[_k], dtype=float)))]
        if _bad:
            _say("parameter berisi nan atau inf: " + ", ".join(_bad))
            _say("Penyebab tersering: learning rate terlalu besar, atau sigmoid tidak stabil.")
        else:
            try:
                _yhat = np.asarray(_pr(_Xte, _params)).ravel()
            except Exception as _e:
                _yhat = None
                _say("predict melempar galat: " + str(_e))

            if _yhat is None:
                pass
            elif _yhat.shape != _yte.shape:
                _say("predict mengembalikan bentuk " + str(_yhat.shape)
                     + ", seharusnya " + str(_yte.shape))
            elif not set(np.unique(_yhat).astype(float)).issubset({0.0, 1.0}):
                _say("predict harus mengembalikan label 0 atau 1, bukan peluang. Nilai unik: "
                     + str(np.unique(_yhat)[:6]))
            else:
                _acc = float(np.mean(_yhat.astype(float) == _yte))

                # baseline linear, dihitung saat penilaian pada data yang sama
                try:
                    from sklearn.linear_model import LogisticRegression
                    _lin = LogisticRegression(max_iter=2000).fit(_Xtr, _ytr)
                    _base = float(_lin.score(_Xte, _yte))
                    _base_src = "scikit-learn LogisticRegression"
                except Exception:
                    # cadangan: regresi logistik sendiri, gradient descent sederhana
                    _w = np.zeros(2); _b = 0.0
                    for _ in range(3000):
                        _z = _Xtr @ _w + _b
                        _p = 1.0 / (1.0 + np.exp(-np.clip(_z, -500, 500)))
                        _r = _p - _ytr
                        _w -= 0.5 * (_Xtr.T @ _r) / len(_ytr)
                        _b -= 0.5 * float(_r.sum()) / len(_ytr)
                    _zp = _Xte @ _w + _b
                    _base = float(np.mean(((_zp >= 0).astype(float)) == _yte))
                    _base_src = "regresi logistik cadangan (sklearn tidak tersedia)"

                _train_acc = float(np.mean(
                    np.asarray(_pr(_Xtr, _params)).ravel().astype(float) == _ytr))

                _say("akurasi uji model Anda  : %.4f" % _acc)
                _say("akurasi latih           : %.4f" % _train_acc)
                _say("baseline linear (uji)   : %.4f  (%s)" % (_base, _base_src))
                _say("ambang lulus            : akurasi >= 0.90 DAN >= baseline + 0.25")
                _say("selisih terhadap baseline: %+.4f" % (_acc - _base))

                _ok_abs = _acc >= 0.90
                _ok_rel = _acc >= _base + 0.25
                _out["pass"] = bool(_ok_abs and _ok_rel)
                # metrik dilaporkan sebagai galat, supaya "lebih kecil lebih baik"
                # konsisten dengan project lain
                _out["metric"] = 1.0 - _acc

                if _out["pass"]:
                    _out["summary"] = (
                        "Akurasi uji %.4f terhadap baseline linear %.4f. Jaringan Anda mempelajari batas "
                        "keputusan yang melengkung, sesuatu yang tidak bisa dicapai model linear pada data "
                        "ini berapa pun lama pelatihannya. Forward dan backward pass-nya Anda tulis sendiri."
                        % (_acc, _base))
                elif not _ok_abs and abs(_acc - _base) < 0.1:
                    _out["summary"] = (
                        "Akurasi uji %.4f, nyaris sama dengan baseline linear %.4f. Pola ini khas: aktivasi "
                        "tersembunyi kemungkinan tidak terpasang, sehingga jaringan Anda runtuh menjadi model "
                        "linear." % (_acc, _base))
                else:
                    _out["summary"] = (
                        "Akurasi uji %.4f; ambangnya 0,90 dan minimal baseline + 0,25 (= %.4f). "
                        "Periksa panel keluaran." % (_acc, _base + 0.25))

json.dumps(_out)
`
};
