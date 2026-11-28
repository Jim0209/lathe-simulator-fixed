#!/usr/bin/env python3
"""
Build index.html from src/lathe.src.html.

- Extracts every Traditional Chinese UI string from the source.
- English: taken from src/i18n/en.json (key = Traditional Chinese text,
  `${...}` placeholders must be kept exactly as in the source).
- Simplified Chinese: generated with OpenCC (tw2sp) + src/i18n/zh-CN-terms.json.
- Injects the dictionaries and the three.js CDN path into index.html.

Usage:  pip install opencc-python-reimplemented
        python tools/build.py            # writes ./index.html
Missing English strings are listed so you can add them to en.json.

Copyright (c) 2026 Sam Lin <samlin0925@gmail.com> - MIT License
"""
import json, re, sys, pathlib
try:
    import opencc
except ImportError:
    sys.exit('Please run: pip install opencc-python-reimplemented')

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'lathe.src.html'
OUT = ROOT / 'index.html'
THREE = 'https://cdn.jsdelivr.net/npm/three@0.160.0'
CJK = re.compile(r'[㐀-鿿]')

def extract(s):
    segs, seen = [], set()
    def add(t):
        t = t.strip()
        if t and CJK.search(t) and t not in seen:
            seen.add(t); segs.append(t)
    h_end = s.index('<script type="module">')
    html = re.sub(r'<style>.*?</style>', '', s[:h_end], flags=re.S)
    html = re.sub(r'<!--.*?-->', '', html, flags=re.S)
    for m in re.finditer(r'>([^<>]+)<', html): add(m.group(1))
    for m in re.finditer(r'(?:title|placeholder|content)="([^"]*)"', html): add(m.group(1))
    js = re.sub(r'//[^\n]*', '', s[h_end:])
    for m in re.finditer(r"`((?:[^`\\]|\\.)*)`|'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"", js):
        t = next(g for g in m.groups() if g is not None)
        for part in re.split(r'<[^>]+>', t): add(part)
    return segs

def split_tpl(s):
    out, i, buf = [], 0, ''
    while i < len(s):
        if s.startswith('${', i):
            j, d, q = i + 2, 1, None
            while j < len(s) and d > 0:
                c = s[j]
                if q:
                    if c == q: q = None
                elif c in "'\"`": q = c
                elif c == '{': d += 1
                elif c == '}': d -= 1
                j += 1
            if d: return None
            out += [('lit', buf), ('expr', s[i + 2:j - 1])]; buf = ''; i = j
        else:
            buf += s[i]; i += 1
    out.append(('lit', buf)); return out

def jsre(t): return re.sub(r'([.*+?^${}()|\[\]\\/])', r'\\\1', t)

def build(keys, get):
    X, P = {}, []
    for src in keys:
        tgt = get(src)
        if tgt is None: continue
        parts = split_tpl(src) if '${' in src else None
        if parts and any(k == 'expr' for k, _ in parts):
            lits = ''.join(v for k, v in parts if k == 'lit')
            if not CJK.search(lits): continue
            exprs = [v for k, v in parts if k == 'expr']
            rx = '^' + ''.join(jsre(v) if k == 'lit' else '([\\s\\S]*?)' for k, v in parts) + '$'
            used = [False] * len(exprs)
            def ref(e):
                for n, x in enumerate(exprs):
                    if x == e and not used[n]: used[n] = True; return '$' + str(n + 1)
                for n, x in enumerate(exprs):
                    if x == e: return '$' + str(n + 1)
                raise SystemExit(f'Placeholder ${{{e}}} not found in source: {src}')
            tp = split_tpl(tgt)
            if tp is None: raise SystemExit('Bad template: ' + tgt)
            P.append((len(lits), rx, ''.join(v if k == 'lit' else ref(v) for k, v in tp)))
        else:
            X[src] = tgt
    P.sort(key=lambda x: -x[0])
    return {'x': X, 'p': [[a, b] for _, a, b in P]}

def main():
    s = SRC.read_text(encoding='utf8')
    segs = extract(s)
    en = json.loads((ROOT / 'src/i18n/en.json').read_text(encoding='utf8'))
    terms = sorted(json.loads((ROOT / 'src/i18n/zh-CN-terms.json').read_text(encoding='utf8')), key=lambda x: -len(x[0]))
    cc, c1 = opencc.OpenCC('tw2sp'), opencc.OpenCC('t2s')
    def to_cn(t):
        o = cc.convert(t)
        for a, b in terms: o = o.replace(a, b)
        return o
    def cn_get(src):
        if '${' not in src: return to_cn(src)
        toks, txt = [], ''
        for k, v in split_tpl(src):
            if k == 'lit': txt += v
            else: toks.append(v); txt += f'⟦{len(toks)-1}⟧'
        return re.sub(r'⟦(\d+)⟧', lambda m: '${' + toks[int(m.group(1))] + '}', to_cn(txt))
    keys = list(dict.fromkeys(segs + list(en.keys())))
    missing = [k for k in segs if k not in en]
    data = {'en': build(keys, en.get), 'cn': build(keys, cn_get),
            'cm': {c: c1.convert(c) for c in set(CJK.findall(s)) if c1.convert(c) != c}}
    out = s.replace('__I18N__', json.dumps(data, ensure_ascii=False)).replace('__THREE__', THREE)
    OUT.write_text(out, encoding='utf8')
    print(f'Wrote {OUT} ({len(out)//1024} KB). Strings: {len(segs)}, EN missing: {len(missing)}')
    for k in missing: print('  missing EN:', k)

if __name__ == '__main__':
    main()
