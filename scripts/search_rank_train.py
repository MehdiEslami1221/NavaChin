"""Reproduce the small search reranker. No network, private data or ML libraries.

python scripts/search_rank_train.py [--write]
Features: base confidence, performer, ordered title, edition, catalogue,
performer conflict, lyric evidence, word-order/repetition conflict, support.
"""
import math
import re
import sys
from pathlib import Path

# First 18 observations from build 677. New synthetic cases explore
# version collisions, curated aliases, phrase order and independent sources.
BASE = [
    [1,1,1,1,1,0,0,1],[.94,1,1,1,0,0,0,1],[.8,1,0,1,0,0,0,1],
    [.6,1,1,1,0,0,0,1],[.62,0,1,1,1,0,0,1],[1,0,1,1,0,0,0,1],
    [.45,0,0,1,1,0,1,1],[.5,0,0,1,0,0,1,1],[.72,1,0,1,1,0,0,1],
    [.35,0,0,1,0,0,0,0],[.7,0,1,1,0,1,0,0],[.62,0,0,0,0,0,0,0],
    [.94,1,1,0,0,0,0,0],[.4,0,0,1,1,0,0,0],[.8,0,0,1,0,1,0,0],
    [.8,1,0,0,1,0,0,0],[.4,0,0,0,0,0,1,0],[.6,0,0,1,0,0,0,0],
]
rows = [x[:-1]+[0,0,x[-1]] for x in BASE]
for level in [.76,.88,.94,1.0]:
    for catalog in [0,1]:
        for support in [0,1]:
            rows.extend([
                [level-.55,0,0,1,catalog,0,0,0,support,0], # weak incidental overlap
                [level,1,1,1,catalog,0,0,0,support,1], # ordered recording
                [level,0,1,1,catalog,0,0,0,support,1], # correct title only
                [level,1,.75,1,catalog,0,0,0,support,1], # script/spacing
                [level,1,0,1,catalog,0,0,1,support,0], # word order
                [level,0,0,1,catalog,0,0,1,support,0], # repeated form in other sources
                [level,0,1,1,catalog,1,0,0,support,0], # different performer
                [level,1,1,0,catalog,0,0,0,support,0], # different version
                [level,1,.5,1,0,0,0,0,support,support], # ambiguous title, independent agreement
            ])

def predict(w, x):
    return 1/(1+math.exp(-sum(a*b for a,b in zip(w,x+[1]))))

# Batch updates with L2 regularization, fixed iteration count and zero seed.
weights = [0.0]*10
for _ in range(1200):
    gradient = [0.0]*10
    for row in rows:
        err = row[-1]-predict(weights,row[:-1])
        for j,v in enumerate(row[:-1]+[1]):
            gradient[j] += err*v
    weights = [v+.65*(g/len(rows)-(.004*v if j<9 else 0))
               for j,(v,g) in enumerate(zip(weights,gradient))]
assert weights[0]>0 and weights[5]<0 and weights[7]<0
for v in (.79,.93,.97):
    best = [v,1,1,1,0,0,0,0,0]
    for wrong in [[v,0,1,1,1,1,0,0,1],[v,1,1,0,1,0,0,0,1],[v,1,0,1,1,0,0,1,0]]:
        assert predict(weights,best)>predict(weights,wrong)
    assert predict(weights,best[:-1]+[1])>predict(weights,best)
code = 'const rankWeights=['+','.join(f'{v:.7f}' for v in weights)+'];'
path = Path(__file__).resolve().parents[1]/'app/src/main/assets/finder.js'
text = path.read_text()
if '--write' in sys.argv:
    text = re.sub(r'const rankWeights=\[.*?\];',code,text,count=1)
    path.write_text(text)
assert code in text
print(len(rows), 'synthetic examples, coefficient check and pairwise ordering checks passed')
