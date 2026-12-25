/* ============================================================
   proj-p3-07-regresi-linear — mini project regresi linear.

   Ambang lulus dihitung saat penilaian dari solusi kuadrat
   terkecil pada data latih yang sama. Tidak ada angka ambang
   yang ditulis tangan di berkas ini.
   ============================================================ */

import { REG_DATA } from "../datasets.js";

export default {
  id: "proj-p3-07-regresi-linear",
  title: "Regresi linear multivariat dengan gradient descent",
  filename: "fit.py",
  dataNote: `${REG_DATA.y.length} observasi · 2 fitur`,
  forbidden: true,
  clearNames: ["fit"],
  data: { _DATA_X: REG_DATA.X, _DATA_Y: REG_DATA.y },

  html: `
    <p>Dataset berisi ${REG_DATA.y.length} observasi dengan dua fitur. Tugas Anda: melengkapi
    <code>fit</code> sehingga mempelajari bobot dan bias memakai gradient descent, bukan solusi tertutup.</p>
    <p>Penilaian dijalankan otomatis: data dibagi 60 latih dan 20 uji dengan pembagian tetap, dan model Anda
    lulus bila MSE pada data uji tidak lebih dari 1,10 kali MSE solusi kuadrat terkecil pada data yang sama.
    Ambang itu dihitung saat penilaian, bukan angka yang dikarang.</p>
    <div class="callout warn"><strong>Dataset sintetis.</strong> Data dibangkitkan dari hubungan
    <span class="mono">y = 1,8 + 2,5·x₁ − 1,1·x₂ + derau</span> dengan pembangkit berbenih tetap. Dipakai
    karena jawaban sebenarnya diketahui, sehingga penilaian bisa jujur. Ini bukan data dunia nyata.</div>`,

  rules: [
    "Wajib gradient descent. Pemakaian <code>lstsq</code>, <code>pinv</code>, <code>inv</code>, <code>solve</code>, <code>polyfit</code>, atau <code>LinearRegression</code> ditolak sebelum kode dijalankan.",
    "Pembagian latih dan uji tetap, sehingga skor antar percobaan bisa dibandingkan.",
    "Ambang lulus dihitung dari solusi kuadrat terkecil pada data latih yang sama."
  ],

  hint: `Dua penyebab paling umum: jumlah iterasi terlalu sedikit sehingga belum konvergen, atau bias
    <code>b</code> tidak ikut diperbarui.`,

  starter: `import numpy as np

def fit(X, y, lr=0.05, n_iter=3000):
    """
    X : ndarray (n, 2)  -- dua fitur, TANPA kolom bias
    y : ndarray (n,)
    Kembalikan (w, b): w ndarray (2,), b skalar float

    Wajib memakai gradient descent. Jangan memakai np.linalg.lstsq,
    pinv, atau solusi tertutup lainnya -- penilai memeriksanya.
    """
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0

    for _ in range(n_iter):
        # TODO: prediksi, residu, gradien untuk w dan b, lalu perbarui
        pass

    return w, b
`,
  solution: `import numpy as np

def fit(X, y, lr=0.05, n_iter=3000):
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(n_iter):
        pred = X @ w + b
        resid = pred - y
        gw = (2.0 / n) * (X.T @ resid)
        gb = (2.0 / n) * resid.sum()
        w = w - lr * gw
        b = b - lr * gb
    return w, b
`,
  checker: `
import json
import numpy as np

_out = {"pass": False, "lines": []}
def _say(s):
    _out["lines"].append(str(s))

_X = np.array(_DATA_X, dtype=float)
_y = np.array(_DATA_Y, dtype=float)

# pembagian tetap: 60 latih, 20 uji (setiap indeks kelipatan 4 masuk uji)
_idx = np.arange(len(_y))
_te = _idx[_idx % 4 == 3]
_tr = _idx[_idx % 4 != 3]
_Xtr, _ytr, _Xte, _yte = _X[_tr], _y[_tr], _X[_te], _y[_te]

_f = globals().get("fit", None)
if _f is None:
    _say("fungsi fit tidak ditemukan")
else:
    _r = _f(_Xtr, _ytr)
    try:
        _w, _b = _r
        _w = np.asarray(_w, dtype=float).ravel()
        _b = float(_b)
    except Exception as _e:
        _w, _b = None, None
        _say("fit harus mengembalikan pasangan (w, b): " + str(_e))

    if _w is not None and _w.shape == (2,):
        _pred = _Xte @ _w + _b
        _mse = float(np.mean((_pred - _yte) ** 2))

        # acuan: kuadrat terkecil pada data latih yang sama
        _A = np.c_[_Xtr, np.ones(len(_ytr))]
        _sol = np.linalg.lstsq(_A, _ytr, rcond=None)[0]
        _ref = float(np.mean((np.c_[_Xte, np.ones(len(_yte))] @ _sol - _yte) ** 2))
        _lim = _ref * 1.10

        _say("MSE model Anda   : %.5f" % _mse)
        _say("MSE acuan OLS    : %.5f" % _ref)
        _say("Ambang lulus      : %.5f  (1,10 x acuan)" % _lim)
        _say("Bobot  w = [%.4f, %.4f], b = %.4f" % (_w[0], _w[1], _b))
        _say("Nilai sebenarnya  w = [2.5000, -1.1000], b = 1.8000")
        _out["pass"] = bool(_mse <= _lim)
        _out["metric"] = _mse
        _out["ref"] = _ref
        _out["summary"] = ("MSE uji Anda %.5f terhadap ambang %.5f. Bobot yang Anda temukan mendekati "
                           "nilai sebenarnya, dan Anda menemukannya lewat iterasi, bukan lewat aljabar."
                           % (_mse, _lim)) if _out["pass"] else (
                          "MSE uji Anda %.5f, ambangnya %.5f. Periksa panel keluaran." % (_mse, _lim))
    elif _w is not None:
        _say("w harus berbentuk (2,), didapat " + str(_w.shape))

json.dumps(_out)
`
};
