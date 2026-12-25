#!/usr/bin/env python3
"""
verify-graders.py — memeriksa bahwa penilai mini project benar-benar
meluluskan solusi acuannya sendiri, DAN masih menolak solusi yang salah.

Penilai yang sebenarnya berjalan di Pyodide di dalam browser. Berkas ini
menjalankan logika penilaian yang sama di CPython, pada data yang sama
persis, supaya ambang lulus bisa diperiksa tanpa memuat browser.

Ini penting karena ambang yang terlalu longgar membuat project kehilangan
maknanya, dan ambang yang terlalu ketat membuat solusi benar ditolak.
Keduanya diperiksa di sini.

Jalankan:
    node tools/export-datasets.mjs > /tmp/data.json
    python3 tools/verify-graders.py /tmp/data.json
"""
import sys
import json
import numpy as np

_path = sys.argv[1] if len(sys.argv) > 1 else "data.json"
D = json.load(open(_path))

results = []


def report(project, case, expect_pass, got_pass, detail):
    ok = (expect_pass == got_pass)
    results.append(ok)
    verdict = "ok  " if ok else "FAIL"
    want = "harus lulus" if expect_pass else "harus ditolak"
    print(f"  {verdict} {case:<34} ({want})  {detail}")


def split(X, y):
    idx = np.arange(len(y))
    return X[idx % 4 != 3], y[idx % 4 != 3], X[idx % 4 == 3], y[idx % 4 == 3]


def sigmoid(z):
    out = np.empty_like(z, dtype=float)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out


def logloss(p, y):
    p = np.clip(np.asarray(p, dtype=float), 1e-12, 1 - 1e-12)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))


# ============================================================
# proj-p3-07 — regresi linear, ambang 1,10 x MSE kuadrat terkecil
# ============================================================
print("proj-p3-07-regresi-linear")
X = np.array(D["reg"]["X"], float)
y = np.array(D["reg"]["y"], float)
Xtr, ytr, Xte, yte = split(X, y)

A = np.c_[Xtr, np.ones(len(ytr))]
sol = np.linalg.lstsq(A, ytr, rcond=None)[0]
ref = float(np.mean((np.c_[Xte, np.ones(len(yte))] @ sol - yte) ** 2))
limit = ref * 1.10


def fit_reg(lr, iters, update_bias=True, sign=-1.0):
    n, d = Xtr.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(iters):
        resid = (Xtr @ w + b) - ytr
        w = w + sign * lr * (2.0 / n) * (Xtr.T @ resid)
        if update_bias:
            b = b + sign * lr * (2.0 / n) * resid.sum()
        if not np.all(np.isfinite(w)):
            return None, None
    return w, b


w, b = fit_reg(0.05, 3000)
mse = float(np.mean((Xte @ w + b - yte) ** 2))
report("reg", "solusi acuan", True, mse <= limit, f"MSE {mse:.5f} <= {limit:.5f}")

w2, b2 = fit_reg(0.05, 3000, update_bias=False)
mse2 = float(np.mean((Xte @ w2 + b2 - yte) ** 2))
report("reg", "lupa memperbarui bias", False, mse2 <= limit, f"MSE {mse2:.5f} vs {limit:.5f}")

# 30 iterasi sudah cukup untuk lolos (MSE 0.1334): masalah ini memang
# konvergen cepat, dan itu bukan celah — gradient descent-nya memang
# benar-benar belajar. Yang harus ditolak adalah yang belum konvergen.
w3, b3 = fit_reg(0.05, 15)
mse3 = float(np.mean((Xte @ w3 + b3 - yte) ** 2))
report("reg", "berhenti sebelum konvergen (15 iterasi)", False, mse3 <= limit,
       f"MSE {mse3:.5f} vs {limit:.5f}")

w3b, b3b = fit_reg(0.05, 30)
mse3b = float(np.mean((Xte @ w3b + b3b - yte) ** 2))
report("reg", "30 iterasi sudah cukup konvergen", True, mse3b <= limit,
       f"MSE {mse3b:.5f} vs {limit:.5f}")

mse4 = float(np.mean((0.0 - yte) ** 2))
report("reg", "selalu memprediksi nol", False, mse4 <= limit, f"MSE {mse4:.5f} vs {limit:.5f}")

# ============================================================
# proj-p4-06 — regresi logistik, ambang 1,10 x log-loss acuan
# ============================================================
print("\nproj-p4-06-klasifikasi-logistik")
X = np.array(D["logit"]["X"], float)
y = np.array(D["logit"]["y"], float)
Xtr, ytr, Xte, yte = split(X, y)


def fit_logit(lr, iters, sign=-1.0, update_bias=True):
    n, d = Xtr.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(iters):
        resid = sigmoid(Xtr @ w + b) - ytr
        w = w + sign * lr * (Xtr.T @ resid) / n
        if update_bias:
            b = b + sign * lr * float(resid.sum()) / n
        if not np.all(np.isfinite(w)):
            return None, None
    return w, b


# acuan: MLE yang sudah konvergen penuh (yang ditemukan sklearn)
w_ref, b_ref = fit_logit(0.5, 60000)
ref_ll = logloss(sigmoid(Xte @ w_ref + b_ref), yte)
limit_ll = ref_ll * 1.10

w, b = fit_logit(0.5, 4000)
ll = logloss(sigmoid(Xte @ w + b), yte)
report("logit", "solusi acuan", True, ll <= limit_ll, f"log-loss {ll:.5f} <= {limit_ll:.5f}")

wf, bf = fit_logit(0.5, 4000, sign=+1.0)
llf = logloss(sigmoid(Xte @ wf + bf), yte) if wf is not None else 1e9
report("logit", "gradien arahnya terbalik", False, llf <= limit_ll, f"log-loss {llf:.5f} vs {limit_ll:.5f}")

ll_half = logloss(np.full(len(yte), 0.5), yte)
report("logit", "selalu memprediksi 0,5", False, ll_half <= limit_ll, f"log-loss {ll_half:.5f} vs {limit_ll:.5f}")

ll_conf = logloss(np.full(len(yte), 0.99), yte)
report("logit", "selalu yakin kelas 1", False, ll_conf <= limit_ll, f"log-loss {ll_conf:.5f} vs {limit_ll:.5f}")

# ============================================================
# proj-p6-02 — MLP pada spiral, ambang akurasi >= 0,90 DAN >= baseline + 0,25
# ============================================================
print("\nproj-p6-02-mlp-dari-nol")
X = np.array(D["spiral"]["X"], float)
y = np.array(D["spiral"]["y"], float)
Xtr, ytr, Xte, yte = split(X, y)

# baseline linear, dihitung seperti di penilai
wl = np.zeros(2)
bl = 0.0
for _ in range(3000):
    r = sigmoid(Xtr @ wl + bl) - ytr
    wl -= 0.5 * (Xtr.T @ r) / len(ytr)
    bl -= 0.5 * float(r.sum()) / len(ytr)
base = float(np.mean(((Xte @ wl + bl) >= 0).astype(float) == yte))
need = max(0.90, base + 0.25)


def train_mlp(hidden=24, lr=0.5, iters=4000, seed=0, use_activation=True, zero_init=False):
    rng = np.random.RandomState(seed)
    n, d = Xtr.shape
    yc = ytr.reshape(-1, 1)
    if zero_init:
        P = {"W1": np.zeros((d, hidden)), "b1": np.zeros(hidden),
             "W2": np.zeros((hidden, 1)), "b2": np.zeros(1)}
    else:
        P = {"W1": rng.randn(d, hidden) / np.sqrt(d), "b1": np.zeros(hidden),
             "W2": rng.randn(hidden, 1) / np.sqrt(hidden), "b2": np.zeros(1)}
    act = np.tanh if use_activation else (lambda v: v)
    dact = (lambda a: 1.0 - a ** 2) if use_activation else (lambda a: np.ones_like(a))
    for _ in range(iters):
        a1 = act(Xtr @ P["W1"] + P["b1"])
        p = sigmoid(a1 @ P["W2"] + P["b2"])
        d2 = (p - yc) / n
        gW2 = a1.T @ d2
        gb2 = d2.sum(axis=0)
        d1 = (d2 @ P["W2"].T) * dact(a1)
        P["W2"] -= lr * gW2
        P["b2"] -= lr * gb2
        P["W1"] -= lr * (Xtr.T @ d1)
        P["b1"] -= lr * d1.sum(axis=0)
    return P, act


def acc_of(P, act, Z, yy):
    a1 = act(Z @ P["W1"] + P["b1"])
    pred = (sigmoid(a1 @ P["W2"] + P["b2"]).ravel() >= 0.5).astype(float)
    return float(np.mean(pred == yy))


P, act = train_mlp()
acc = acc_of(P, act, Xte, yte)
print(f"  baseline linear {base:.4f}, ambang {need:.4f}")
report("mlp", "solusi acuan", True, acc >= need, f"akurasi {acc:.4f} >= {need:.4f}")

P2, act2 = train_mlp(use_activation=False)
acc2 = acc_of(P2, act2, Xte, yte)
report("mlp", "lupa aktivasi tersembunyi", False, acc2 >= need, f"akurasi {acc2:.4f} vs {need:.4f}")

P3, act3 = train_mlp(zero_init=True)
acc3 = acc_of(P3, act3, Xte, yte)
report("mlp", "inisialisasi bobot nol", False, acc3 >= need, f"akurasi {acc3:.4f} vs {need:.4f}")

P4, act4 = train_mlp(iters=30)
acc4 = acc_of(P4, act4, Xte, yte)
report("mlp", "iterasi terlalu sedikit", False, acc4 >= need, f"akurasi {acc4:.4f} vs {need:.4f}")

# ============================================================
print()
failed = results.count(False)
print(f"{results.count(True)} lulus, {failed} gagal")
sys.exit(1 if failed else 0)
