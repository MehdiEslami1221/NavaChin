"""Rebuild NavaChin's local pronunciation data. Not needed to build Android.
See docs/FINGLISH.fa.md for the pinned CC0 corpus, tools and data boundaries.
"""
import argparse
import base64
from collections import Counter, defaultdict
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import re
import subprocess

import numpy as np
import pyarrow.parquet as pq
from sklearn.neural_network import MLPClassifier

ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
SHA256 = '6003df3dcd5d325b287d6b95f1cffc0f24cc35f2e35eff02f2e3b5c64ad24e74'
# Each character has a stable consonant and a small set of possible readings.
# The learned output is just the reading, never an arbitrary target string.
BASE = {'ا':'', 'ع':'', 'و':'', 'ی':'', 'ه':'h', 'ب':'b', 'پ':'p', 'ت':'t', 'ث':'s',
        'ج':'j', 'چ':'C', 'ح':'h', 'خ':'x', 'د':'d', 'ذ':'z', 'ر':'r', 'ز':'z',
        'ژ':'Z', 'س':'s', 'ش':'S', 'ص':'s', 'ض':'z', 'ط':'t', 'ظ':'z', 'غ':'q',
        'ف':'f', 'ق':'q', 'ک':'k', 'گ':'g', 'ل':'l', 'م':'m', 'ن':'n'}
READINGS = {'و':('u','o','v','va','ve','vo',''), 'ی':('i','y','ya','ye','yo','iy','iya','iye','iyo'),
            'ا':('a','e','o',''), 'ع':('a','e','o','')}
SUFFIX = ('','a','e','o')
LATIN = str.maketrans({'C':'ch','S':'sh','Z':'zh','x':'kh','q':'gh','u':'oo'})
TOKEN = re.compile('[ء-غف-يچگکپژیۀ\u200c]+')
REMOVE = re.compile('[\u064b-\u065f\u0640\u0670]')
FOLD = str.maketrans('يكىآأإٱؤئۀ','یکیااااویه')
RADIUS = 3
HIDDEN = 80


def words(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA256:
        raise ValueError('Unexpected corpus revision')
    pairs = defaultdict(Counter)
    for batch in pq.ParquetFile(path).iter_batches(columns=['Grapheme', 'Phoneme']):
        for raw, spoken in zip(batch[0].to_pylist(), batch[1].to_pylist()):
            if not raw or not spoken:
                continue
            ws = TOKEN.findall(REMOVE.sub('', raw).translate(FOLD))
            ps = spoken.split()
            if len(ws) != len(ps):
                continue
            for w, p in zip(ws, ps):
                # Count the joined spelling for compounds with a zero-width joiner.
                w = w.replace('\u200c', '')
                if 2 <= len(w) <= 24:
                    pairs[w][p] += 1
    return pairs


def align(word, phon):
    # Remove phrase-final linking sounds (ezafe), then require a complete
    # letter-to-sound alignment. No loose zip of unrelated words and labels.
    s = phon.replace('?', '').replace('A', 'a')
    if s.endswith('ye') and word.endswith(('ا', 'ه', 'ی', 'و')) and not s.endswith('yye'):
        s = s[:-2]
    elif s.endswith('e') and not word.endswith(('ه', 'ا')):
        s = s[:-1]
    if not re.search('[aeiou]', s):
        return
    simple = re.sub(r'([^aeiou])\1+', r'\1', s)

    @lru_cache(None)
    def visit(i, rest):
        if i == len(word):
            return () if not rest else None
        c = word[i]
        # An unwritten short vowel after a consonant belongs to that
        # consonant unless the next letter explicitly represents the vowel.
        opts = READINGS.get(c, SUFFIX)
        if c == 'ه' and (i == len(word)-1 or word[i+1] == 'ه'):
            opts = ('H', '')  # unstressed final e versus pronounced h
        for reading in opts:
            if reading == '' and c == 'و' and word[i-1:i+2] != 'خوا':
                continue
            if reading == '' and c == 'ا' and not (i == 0 and word[1:2] in ('و','ی')):
                continue
            token = 'e' if reading == 'H' else BASE[c] + reading
            if not rest.startswith(token):
                continue
            tail = visit(i+1, rest[len(token):])
            if tail is not None:
                return (reading,) + tail

    for source in dict.fromkeys((s, simple)):
        labels = visit(0, source)
        if labels is not None:
            latin = re.sub(r'([CxqZSy])\1+', r'\1', s).translate(LATIN)
            if labels[-1] == 'H':
                latin += 'h'
            if re.fullmatch('[a-z]+', latin):
                return labels, latin


def extract(pairs):
    # Vote across usages after alignment to filter homographs and noisy rows.
    corpus = {}
    for w in sorted(pairs):
        if any(c not in BASE for c in w):
            continue
        votes = Counter()
        for p, n in pairs[w].most_common(10):
            entry = align(w, p)
            if entry:
                votes[entry] += n
        if votes:
            (labels, latin), n = votes.most_common(1)[0]
            if n >= 2 and n * 2 >= sum(votes.values()):
                corpus[w] = (labels, latin, n)
    return corpus


def train(corpus):
    alphabet = ' ' + ''.join(BASE)
    rows, target = [], []
    for w, (labels, _, _) in corpus.items():
        padded = ' '*RADIUS + w + ' '*RADIUS
        ids = [alphabet.index(c) for c in padded]
        for i, label in enumerate(labels):
            rows.append(ids[i:i+2*RADIUS+1])
            target.append(label)
    x = np.eye(len(alphabet), dtype='float32')[rows].reshape(len(rows), -1)
    clf = MLPClassifier(hidden_layer_sizes=(HIDDEN,), max_iter=40, batch_size=512,
                        early_stopping=True, n_iter_no_change=4, random_state=641,
                        learning_rate_init=0.005)
    choices, ids = np.unique(target, return_inverse=True)
    clf.fit(x, ids)
    # Row-major int8, a single scale per tensor. The JavaScript evaluator
    # sums only the seven active input rows, followed by one dense layer.
    def tensor(a):
        scale = float(np.max(np.abs(a))) / 127
        data = np.rint(a / scale).clip(-127,127).astype(np.int8).tobytes()
        return [scale, base64.b64encode(data).decode('ascii')]
    return dict(base=BASE, choices=choices.tolist(), radius=RADIUS, width=HIDDEN,
                tensors=[tensor(t) for t in (clf.coefs_[0], clf.intercepts_[0],
                                             clf.coefs_[1], clf.intercepts_[1])])


def emit(corpus, model, output):
    # Prefix blocks avoid building tens of thousands of objects at startup.
    blocks = defaultdict(list)
    for w, (_, latin, _) in corpus.items():
        blocks[w[:2]].append(w[2:]+':'+latin)
    compact = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    with output.open('w', encoding='utf8', newline='\n') as out:
        out.write('// Generated by scripts/finglish_train.py from HomoRich-G2P-Persian (CC0).\n')
        out.write('const finglishData={model:'+compact(model)+',blocks:{\n')
        for prefix, rows in blocks.items():
            out.write(compact(prefix)+':'+compact(' '+' '.join(rows)+' ')+',\n')
        out.write('}};\n')


def evaluate(pairs, lex):
    """Compare the actual Android JS outputs with aligned singletons.

    This excludes words used to fit the MLP. Handwritten spellings remain
    active. The metric is literal spelling coverage, not song retrieval.
    """
    reference = {}
    for word, counts in pairs.items():
        if word in lex or len(word) > 20 or sum(counts.values()) != 1 or any(c not in BASE for c in word):
            continue
        entry = align(word, next(iter(counts)))
        if entry:
            reference[word] = entry[1]
    script = """
    const fs=require('node:fs'),vm=require('node:vm');
    const src=['discovery','finglish-data','finglish'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\\n');
    const expand=vm.runInNewContext(src+'\\nFinglish.expand',{atob});
    const ref=JSON.parse(fs.readFileSync(0,'utf8'));
    let first=0,any=0,empty=0;
    for(const [w,s] of Object.entries(ref)){
      const results=expand(w);
      if(!results.length)empty++;
      if(results[0]===s)first++;
      if(results.includes(s))any++;
    }
    console.log(JSON.stringify({total:Object.keys(ref).length,first,any,empty}));
    """
    subprocess.run(['node', '-e', script], input=json.dumps(reference), cwd=ASSETS, text=True, check=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('corpus', type=Path)
    parser.add_argument('--evaluate', action='store_true', help='Score the checked-in assets without regenerating them')
    args = parser.parse_args()
    pairs = words(args.corpus)
    lex = extract(pairs)
    print('Aligned words:', len(lex), flush=True)
    if args.evaluate:
        evaluate(pairs, lex)
    else:
        emit(lex, train(lex), ASSETS / 'finglish-data.js')
