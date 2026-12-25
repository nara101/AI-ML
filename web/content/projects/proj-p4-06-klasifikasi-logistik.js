/* ============================================================
   proj-p4-06-klasifikasi-logistik

   Ambang lulus dihitung saat penilaian dari log-loss acuan yang
   dilatih oleh scikit-learn pada data latih yang sama. Tidak ada
   angka ambang yang ditulis tangan di berkas ini.
   ============================================================ */

import { LOGIT_DATA } from "../datasets.js";

const nPos = LOGIT_DATA.y.filter((v) => v === 1).length;

export default {
  id: "proj-p4-06-klasifikasi-logistik",
  title: "Regresi logistik dari nol dengan maximum likelihood",
  filename: "logistik.py",
  dataNote: `${LOGIT_DATA.y.length} observasi · 2 fitur · ${nPos} positif`,
  forbidden: true,
  clearNames: ["fit_logistic", "predict_proba"],
  data: { _DATA_X: LOGIT_DATA.X, _DATA_Y: LOGIT_DATA.y },

  html: `
    <p>Turunkan gradien log-likelihood Bernoulli, lalu implementasikan gradient descent-nya.
    Dataset berisi ${LOGIT_DATA.y.length} observasi dengan dua fitur dan ${nPos} label positif.</p>
    <p>Dari lesson <a href="#lesson/p4-l06-mle-dan-cross-entropy">Maximum likelihood dan asal-usul
    cross-entropy</a> Anda sudah tahu bahwa gradien gabungan sigmoid dan cross-entropy menyederhana menjadi
    \\(\\nabla_w = \\frac{1}{n}X^\\top(\\hat p - y)\\), tanpa faktor \\(\\sigma'\\). Di sinilah hasil itu
    dipakai.</p>
    <p>Penilaian dijalankan otomatis: data dibagi dengan pembagian tetap, lalu model Anda lulus bila
    <strong>log-loss</strong> pada data uji tidak lebih dari 1,10 kali log-loss
    <code>LogisticRegression</code> scikit-learn yang dilatih pada data latih yang sama. Ambang itu dihitung
    saat penilaian, bukan angka yang dikarang.</p>
    <p>Log-loss dipakai sebagai metrik, bukan akurasi, karena akurasi tidak peduli seberapa yakin model Anda —
    dan keyakinan yang terkalibrasi adalah justru yang dilatih oleh maximum likelihood.</p>
    <div class="callout warn"><strong>Dataset sintetis.</strong> Label dibangkitkan dari
    \\(P(y=1) = \\sigma(1{,}2x_1 - 0{,}9x_2 + 0{,}4)\\) dengan pembangkit berbenih tetap, sehingga batas
    keputusan sebenarnya diketahui dan penilaian bisa jujur. Ini bukan data dunia nyata, dan kelasnya memang
    saling tumpang tindih — log-loss acuan tidak akan mendekati nol.</div>`,

  rules: [
    "Wajib gradient descent pada log-likelihood. Pemakaian <code>LogisticRegression</code>, <code>lstsq</code>, <code>pinv</code>, <code>inv</code>, <code>solve</code>, atau <code>polyfit</code> ditolak sebelum kode dijalankan.",
    "Hitung sigmoid dengan bentuk yang stabil; logit ekstrem tidak boleh menghasilkan <code>nan</code>.",
    "Pembagian latih dan uji tetap, sehingga skor antar percobaan bisa dibandingkan.",
    "Ambang lulus dihitung dari model acuan yang dilatih pada data latih yang sama, saat penilaian."
  ],

  hint: `Tiga penyebab paling umum: bias <code>b</code> tidak ikut diperbarui, gradien memakai
    \\((y - \\hat p)\\) alih-alih \\((\\hat p - y)\\) sehingga arahnya terbalik, atau jumlah iterasi
    terlalu sedikit sehingga belum konvergen.`,

  starter: `import numpy as np


def sigmoid(z):
    """Sigmoid yang stabil untuk z besar maupun sangat negatif."""
    out = np.empty_like(z, dtype=float)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out


def fit_logistic(X, y, lr=0.5, n_iter=4000):
    """
    X : ndarray (n, 2)  -- dua fitur, TANPA kolom bias
    y : ndarray (n,)    -- label 0 atau 1
    Kembalikan (w, b): w ndarray (2,), b skalar float

    Gradien log-likelihood Bernoulli (lihat lesson p4-l06):
        p   = sigmoid(X @ w + b)
        g_w = (1/n) * X.T @ (p - y)
        g_b = (1/n) * (p - y).sum()

    Perhatikan arahnya: (p - y), bukan (y - p). Membaliknya membuat
    model bergerak menjauhi solusi.
    """
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0

    for _ in range(n_iter):
        # TODO 1: hitung p = sigmoid(X @ w + b)
        # TODO 2: hitung g_w dan g_b
        # TODO 3: perbarui w dan b
        pass

    return w, b


def predict_proba(X, w, b):
    """Kembalikan peluang kelas 1, ndarray (n,)."""
    # TODO
    pass
`,

  solution: `import numpy as np


def sigmoid(z):
    out = np.empty_like(z, dtype=float)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out


def fit_logistic(X, y, lr=0.5, n_iter=4000):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(n_iter):
        p = sigmoid(X @ w + b)
        resid = p - y
        g_w = (X.T @ resid) / n
        g_b = float(resid.sum()) / n
        w = w - lr * g_w
        b = b - lr * g_b
    return w, b


def predict_proba(X, w, b):
    return sigmoid(np.asarray(X, dtype=float) @ np.asarray(w, dtype=float) + float(b))
`,

  checker: `
import json
import numpy as np

_out = {"pass": False, "lines": []}
def _say(s):
    _out["lines"].append(str(s))

_X = np.array(_DATA_X, dtype=float)
_y = np.array(_DATA_Y, dtype=float)

# pembagian tetap: setiap indeks kelipatan 4 sisa 3 masuk uji
_idx = np.arange(len(_y))
_te = _idx[_idx % 4 == 3]
_tr = _idx[_idx % 4 != 3]
_Xtr, _ytr, _Xte, _yte = _X[_tr], _y[_tr], _X[_te], _y[_te]

def _logloss(p, y):
    p = np.clip(np.asarray(p, dtype=float), 1e-12, 1 - 1e-12)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))

_f = globals().get("fit_logistic", None)
_pp = globals().get("predict_proba", None)

if _f is None or _pp is None:
    _say("fungsi fit_logistic atau predict_proba tidak ditemukan")
else:
    _w, _b = None, None
    try:
        _r = _f(_Xtr, _ytr)
        _w, _b = _r
        _w = np.asarray(_w, dtype=float).ravel()
        _b = float(_b)
    except Exception as _e:
        _say("fit_logistic harus mengembalikan pasangan (w, b): " + str(_e))

    if _w is not None and _w.shape == (2,):
        _p_te = np.asarray(_pp(_Xte, _w, _b), dtype=float).ravel()

        if _p_te.shape != (_yte.shape[0],):
            _say("predict_proba mengembalikan bentuk " + str(_p_te.shape)
                 + ", seharusnya " + str((_yte.shape[0],)))
        elif not np.all(np.isfinite(_p_te)):
            _say("predict_proba menghasilkan nilai tidak terhingga (nan atau inf)")
            _say("Periksa kestabilan sigmoid Anda pada logit besar.")
        elif _p_te.min() < 0.0 or _p_te.max() > 1.0:
            _say("predict_proba mengembalikan nilai di luar [0, 1]: min %.4f, maks %.4f"
                 % (_p_te.min(), _p_te.max()))
        else:
            _ll = _logloss(_p_te, _yte)

            # acuan: LogisticRegression dilatih pada data latih yang sama
            try:
                from sklearn.linear_model import LogisticRegression
                _ref_model = LogisticRegression(C=1e6, max_iter=5000).fit(_Xtr, _ytr)
                _ref = _logloss(_ref_model.predict_proba(_Xte)[:, 1], _yte)
                _ref_src = "scikit-learn LogisticRegression"
            except Exception as _e:
                # cadangan bila sklearn tidak tersedia di runtime ini:
                # acuan dihitung dari parameter pembangkit yang sebenarnya
                _z = 1.2 * _Xte[:, 0] - 0.9 * _Xte[:, 1] + 0.4
                _ref = _logloss(1.0 / (1.0 + np.exp(-_z)), _yte)
                _ref_src = "parameter pembangkit sebenarnya (sklearn tidak tersedia)"

            _lim = _ref * 1.10
            _acc = float(np.mean((_p_te >= 0.5).astype(float) == _yte))

            _say("log-loss model Anda : %.5f" % _ll)
            _say("log-loss acuan      : %.5f  (%s)" % (_ref, _ref_src))
            _say("ambang lulus        : %.5f  (1,10 x acuan)" % _lim)
            _say("akurasi uji         : %.3f  (bukan kriteria lulus)" % _acc)
            _say("bobot  w = [%.4f, %.4f], b = %.4f" % (_w[0], _w[1], _b))
            _say("parameter pembangkit w = [1.2000, -0.9000], b = 0.4000")

            _out["pass"] = bool(_ll <= _lim)
            _out["metric"] = _ll
            _out["summary"] = (
                ("Log-loss uji Anda %.5f terhadap ambang %.5f. Bobot yang Anda temukan mendekati parameter "
                 "pembangkit, dan Anda menemukannya dengan memaksimalkan likelihood, bukan dengan menebak."
                 % (_ll, _lim))
                if _out["pass"] else
                ("Log-loss uji Anda %.5f, ambangnya %.5f. Periksa panel keluaran." % (_ll, _lim)))
    elif _w is not None:
        _say("w harus berbentuk (2,), didapat " + str(_w.shape))

json.dumps(_out)
`
};
