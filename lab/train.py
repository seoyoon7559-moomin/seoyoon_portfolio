"""Run the four pre-specified Landsat experiments on the fixed UCI split."""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parent
LABELS = [1, 2, 3, 4, 5, 7]


def load(path, n):
    rows = np.loadtxt(path)
    if rows.shape != (n, 37) or not np.isin(rows, np.arange(256)).all():
        raise ValueError(f"Bad feature dimensions or DN values in {path}")
    if np.unique(rows[:, -1]).tolist() != LABELS:
        raise ValueError("Unexpected labels")
    return rows.astype(int)


def run(train, test, out):
    out.mkdir(exist_ok=True, parents=True)
    if set(map(tuple, train[:, :-1])) & set(map(tuple, test[:, :-1])):
        raise ValueError("Identical patches in both partitions")
    y, truth = train[:, -1], test[:, -1]
    data = {"classes": LABELS, "models": {}, "hashes": []}
    for rows in (train, test):
        data["hashes"].append(hashlib.sha256(rows.astype('uint8').tobytes()).hexdigest())
    preds = []
    for region, cols in [('center', slice(16, 20)), ('patch', slice(0, 36))]:
        scale = StandardScaler().fit(train[:, cols])
        x = scale.transform(train[:, cols])
        z = scale.transform(test[:, cols])
        for name, clf in [
            ('linear', LogisticRegression(C=1, max_iter=2000)),
            ('mlp', MLPClassifier(hidden_layer_sizes=(32,), activation='relu',
                                  random_state=42, solver='adam', batch_size=64,
                                  max_iter=400, n_iter_no_change=15, tol=1e-4))
        ]:
            clf.fit(x, y)
            probs = clf.predict_proba(z)
            pred = clf.classes_[probs.argmax(axis=1)]
            preds.append(probs)
            weights = clf.coefs_ if name=='mlp' else [clf.coef_.T]
            biases = clf.intercepts_ if name=='mlp' else [clf.intercept_]
            key = region + '_' + name
            cm = confusion_matrix(truth, pred, labels=LABELS)
            f1 = f1_score(truth, pred, average='macro')
            acc = accuracy_score(truth, pred)
            print(key, acc, f1, 'iterations',clf.n_iter_)
            print(cm)
            data['models'][key] = dict(mean=scale.mean_.tolist(), sd=scale.scale_.tolist(),
                layers=[dict(w=w.tolist(), b=b.tolist()) for w,b in zip(weights, biases)],
                accuracy=acc, macroF1=f1, confusion=cm.tolist())
    (out/'models.json').write_text(json.dumps(data, separators=(',',':')))
    np.savetxt(out/'test.txt', test, fmt='%d')
    return np.array(preds)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('train', type=Path)
    parser.add_argument('test', type=Path)
    parser.add_argument('--out', type=Path, default=ROOT)
    parser.add_argument('--reference', type=Path)
    args = parser.parse_args()
    p = run(load(args.train, 4435), load(args.test, 2000), args.out)
    if args.reference:
        args.reference.write_text(json.dumps(p.tolist()))
