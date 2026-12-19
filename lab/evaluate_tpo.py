"""Evaluate exported TPO scores across the entire test split, keyed by sample ID."""
import argparse
import csv
import json
import numpy as np
from sklearn.metrics import average_precision_score

LABELS = ['business', 'wedding', 'date', 'sport', 'comfort']


def read_table(path):
    with open(path, encoding='utf-8-sig', newline='') as f:
        reader = csv.DictReader(f)
        if reader.fieldnames != ['id', *LABELS]:
            raise ValueError('Expected id,' + ','.join(LABELS))
        rows = {}
        for row in reader:
            key = (row['id'] or '').strip()
            if not key or key in rows or None in row:
                raise ValueError('Missing/duplicate ID or unexpected field')
            rows[key] = [float(row[label]) for label in LABELS]
        if not rows or not np.isfinite(list(rows.values())).all():
            raise ValueError('Missing or nonfinite data')
        return rows


def evaluate(truth, scores):
    if truth.keys() != scores.keys():
        raise ValueError('Sample IDs do not match')
    y = np.asarray(list(truth.values()))
    s = np.asarray([scores[i] for i in truth])
    if y.shape != s.shape or y.shape != (len(truth), 5) or not np.isfinite(s).all():
        raise ValueError('Expected finite N x 5 scores')
    if not np.isin(y, [0, 1]).all() or np.any(y.sum(0)==0) or np.any(y.sum(0)==len(y)):
        raise ValueError('Each binary label needs positive and negative examples')
    if np.isin(s, [0, 1]).all():
        raise ValueError('Export continuous scores before argmax or thresholding')
    ap = average_precision_score(y, s, average=None)
    return dict(samples=len(y), AP=dict(zip(LABELS, ap.tolist())), mAP=float(ap.mean()))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('truth')
    parser.add_argument('scores')
    args = parser.parse_args()
    print(json.dumps(evaluate(read_table(args.truth), read_table(args.scores)), indent=2))
