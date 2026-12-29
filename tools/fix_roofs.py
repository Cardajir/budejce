"""Členité střechy (půdorysy do L, U, s dvory) dostanou správné hřebeny, nároží a úžlabí: web/data/buildings.bin + bins v city.json.
Každá hrana okapu má jednu rovinu; tvar je přímá kostra obrysu (zmenšuje se rovnoběžným posunem hran). Stěna přitisknutá
k sousednímu domu (příznak 1 v detail.bin) má místo valby štít. Sklon a výška zůstávají z měření ČÚZK, tvar je odhad z půdorysu.
Spouštět po build_detail.py (potřebuje příznaky stěn), před pack_data.py. Opakované spuštění nic nezmění.
python3 tools/fix_roofs.py [složka dat] [složka výstupu]"""
import json, math, sys, pathlib, numpy as np, shapely as S, mapbox_earcut as ec
from shapely.geometry import Polygon
D = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / 'web/data')
O = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else D

def skeleton(rings, cap, seed=7):
    """rings: obrysy, vnější proti směru hodin, dvory po směru. Vrací [(hrana, [(x, y, t), ...])] a zbylý rovný vršek"""
    rnd = np.random.default_rng(seed); Q = []; N = []; Dr = []; ed = 0; loops = []
    for r in rings:
        n = len(r); loops.append(range(ed, ed + n))
        for i in range(n):
            a, b = r[i], r[(i + 1) % n]; d = (b - a) / math.hypot(*(b - a)); w = rnd.uniform(-1, 1) * 2e-4; d = np.array([d[0] - d[1] * w, d[1] + d[0] * w]); Q.append((a + b) / 2 + rnd.uniform(-1, 1) * .004 * np.array([-d[1], d[0]])); Dr.append(d); N.append([-d[1], d[0]]); ed += 1
    Q, N, Dr = np.array(Q), np.array(N), np.array(Dr); C = (Q * N).sum(1)
    def meet(i, j):   # poloha a rychlost průsečíku dvou posouvaných hran: n·p = c + t
        k = N[i][0] * N[j][1] - N[i][1] * N[j][0]
        if abs(k) < 1e-9: return None
        f = lambda u, v: np.array([(u * N[j][1] - v * N[i][1]) / k, (N[i][0] * v - N[j][0] * u) / k])
        return f(C[i], C[j]), f(1., 1.)
    P0, VE, L, R, nx, pv, st = [], [], [], [], [], [], []; act = set(); face = {i: [] for i in range(ed)}
    def new(i, j, t, p=None):
        m = meet(i, j)
        if m is None: raise ValueError
        k = len(P0); P0.append(m[0]); VE.append(m[1]); L.append(i); R.append(j); nx.append(-1); pv.append(-1); st.append((*(m[0] + m[1] * t if p is None else p), t)); act.add(k); return k
    def end(k, p, t):
        s = (st[k], (*p, t)); act.discard(k)
        for e in (L[k], R[k]): face[e].append(s)
    for lp in loops:
        ks = [new(i - 1 if i > lp[0] else lp[-1], i, 0.) for i in lp]
        for a, b in zip(ks, ks[1:] + ks[:1]): nx[a] = b; pv[b] = a
    t = 0.
    for it in range(8 * ed + 20):
        if not act: break
        A = np.array(sorted(act)); P, V = np.array([P0[k] for k in A]), np.array([VE[k] for k in A]); NX = np.array([nx[k] for k in A]); ix = {k: q for q, k in enumerate(A)}; nq = np.array([ix[k] for k in NX]); e = np.array([R[k] for k in A]); el = np.array([L[k] for k in A])
        g = ((P[nq] - P) * Dr[e]).sum(1); dg = ((V[nq] - V) * Dr[e]).sum(1); tc = np.where(dg < -1e-9, -g / np.where(dg < -1e-9, dg, 1), 1e9); tc = np.where(tc < t - 1e-6, np.where(g + dg * t < 1e-6, t, 1e9), tc); q = int(tc.argmin()); best = (tc[q], 0, A[q], None)
        refl = np.where(Dr[el][:, 0] * Dr[e][:, 1] - Dr[el][:, 1] * Dr[e][:, 0] < -1e-6)[0]
        for r in refl:
            k = A[r]; den = 1 - (V[r] * N[e]).sum(1); num = (P[r] * N[e]).sum(1) - C[e]; ts = np.where(den > 1e-9, num / np.where(den > 1e-9, den, 1), 1e9)
            bad = (ts < t - 1e-6) | (ts >= best[0]) | (A == k) | (NX == k) | (e == el[r]) | (e == e[r]) | (NX[r] == A) & (e == e[r]); 
            for s in np.where(~bad)[0][np.argsort(ts[~bad])]:
                p = P[r] + V[r] * ts[s]; a = P[s] + V[s] * ts[s]; b = P[nq[s]] + V[nq[s]] * ts[s]; d = Dr[e[s]]
                if np.dot(p - a, d) > -1e-6 and np.dot(b - p, d) > -1e-6: best = (ts[s], 1, k, A[s]); break
        te, typ, k, a = best
        if te >= cap: t = cap; break
        t = max(t, te)
        if typ == 0:
            b = nx[k]; p = P0[k] + VE[k] * t
            if pv[k] == b:   # zbyla jen hrana hřebene
                q2 = P0[b] + VE[b] * t; end(k, p, t); end(b, q2, t); s = ((*p, t), (*q2, t))
                for f in (R[k], L[k]): face[f].append(s)
                continue
            i, j, u, w = L[k], R[b], pv[k], nx[b]; end(k, p, t); end(b, p, t)
            if u == w:   # trojúhelník: všechny tři konce v jednom bodě
                end(u, p, t); continue
            try: c = new(i, j, t, p)
            except ValueError: raise
            nx[u] = c; pv[c] = u; nx[c] = w; pv[w] = c
        else:
            b = nx[a]; f = R[a]; p = P0[k] + VE[k] * t; u, w, i, j = pv[k], nx[k], L[k], R[k]; end(k, p, t)
            c1 = new(i, f, t, p); c2 = new(f, j, t, p); nx[u] = c1; pv[c1] = u; nx[c1] = b; pv[b] = c1; nx[a] = c2; pv[c2] = a; nx[c2] = w; pv[w] = c2
            for c in (c1, c2):   # smyčka o dvou vrcholech je hotový hřeben
                o = nx[c]
                if c in act and nx[o] == c: q1, q2 = P0[c] + VE[c] * t, P0[o] + VE[o] * t; end(c, p, t); end(o, q2, t); s = ((*p, t), (*q2, t)); face[R[c]].append(s); face[L[c]].append(s)
    else: raise ValueError
    top = []
    if act:
        seen = set()
        for k in list(act):
            if k in seen: continue
            lp = []; c = k
            while c not in seen: seen.add(c); lp.append((*(P0[c] + VE[c] * t), t)); c = nx[c]
            top.append(lp)
            for a, b in zip(lp, lp[1:] + lp[:1]): pass
        for c in list(act): b = nx[c]; face[R[c]].append(((*(P0[c] + VE[c] * t), t), (*(P0[b] + VE[b] * t), t)))
        for c in list(act): end(c, P0[c] + VE[c] * t, t)
    return face, top

def roof(rings, slope, H, party, seed):
    flat = [p for r in rings for p in r]; P = Polygon(rings[0], rings[1:]); face, top = skeleton(rings, H / slope if H else 1e9, seed)
    nodes = [(*p, 0.) for p in flat]
    def nid(p):
        for k, q in enumerate(nodes):
            if abs(q[0] - p[0]) + abs(q[1] - p[1]) + abs(q[2] - p[2]) < .12: return k
        nodes.append(tuple(map(float, p))); return len(nodes) - 1
    e = 0; F = []
    for r in rings:
        o = e
        for i in range(len(r)):
            a, b = o + i, o + (i + 1) % len(r); g = {}; 
            def add(u, v):
                if u != v: g.setdefault(u, []).append(v); g.setdefault(v, []).append(u)
            segs = {frozenset((nid(s[0]), nid(s[1]))) for s in face[e]}; segs.add(frozenset((a, b)))
            for s in segs:
                if len(s) == 2: add(*s)
            # slepé konce po slití bodů pryč
            while True:
                d = [k for k, v in g.items() if len(v) == 1]
                if not d: break
                for k in d:
                    for u in g.pop(k, []):
                        if u in g and k in g[u]: g[u].remove(k)
                        if u in g and not g[u]: g.pop(u)
            if a not in g or b not in g or any(len(v) != 2 for v in g.values()): F.append((e, None)); e += 1; continue
            lp = [a, b]
            while True:
                n = [u for u in g[lp[-1]] if u != lp[-2]]
                if not n or n[0] == a: break
                lp.append(n[0])
                if len(lp) > 200: raise ValueError
            F.append((e, lp)); e += 1
    if any(l is None for _, l in F): raise ValueError('obrys')
    Z = np.array(nodes); gab = []
    # štít místo valby u stěny společné se sousedem
    use = {}
    for e, l in F:
        for k in l: use.setdefault(k, []).append(e)
    drop = set()
    for e, l in F:
        if e < len(party) and party[e] and len(l) == 3 and len(use[l[2]]) == 3:
            a, b, c = l; A, B = Z[a], Z[b]; W = math.hypot(*(B - A)[:2])
            if 3 < W < 16: Z[c, :2] = (A[:2] + B[:2]) / 2; gab.append([a, b, c]); drop.add(e)
    tris = []; ar = 0
    for l in [l for e, l in F if e not in drop] + [[nid(p) for p in lp] for lp in top]:
        l = [k for i, k in enumerate(l) if k != l[i - 1]]
        if len(l) < 3: continue
        t = ec.triangulate_float64(Z[l][:, :2].astype(float), np.array([len(l)], np.uint32)).reshape(-1, 3)
        for q in t:
            a, b, c = (l[k] for k in q); n = (Z[b, 0] - Z[a, 0]) * (Z[c, 1] - Z[a, 1]) - (Z[b, 1] - Z[a, 1]) * (Z[c, 0] - Z[a, 0])
            if abs(n) < .004: continue
            tris.append([a, b, c] if n > 0 else [a, c, b]); ar += abs(n) / 2
    if abs(ar - P.area) > .012 * P.area + .3: raise ValueError(f'plocha {ar:.1f} {P.area:.1f}')
    Z[:, 2] *= slope; return Z, tris, gab

def main():
    C = json.load(open(D / 'city.json')); raw = (D / 'buildings.bin').read_bytes(); M = C['bins']['buildings']; b = {k: np.frombuffer(raw, v[1], v[2], v[0]).copy() for k, v in M.items()}
    E = json.load(open(D / 'detail.json'))['bins']['we']; we = np.frombuffer((D / 'detail.bin').read_bytes(), E[1], E[2], E[0])
    rp, rv, tr = b['rp'].reshape(-1, 2) / 100., b['rv'].reshape(-1, 3), b['ri'].reshape(-1, 3); RV, RI, nv, nf, ng = [], [], b['nv'].copy(), b['nf'].copy(), b['ng'].copy(); a = r0 = v0 = f0 = ok = bad = gb = 0; err = {}
    for i in range(len(nv)):
        ls = b['rl'][r0:r0 + int(b['nr'][i])].astype(int); r0 += len(ls); n = int(ls.sum()); o = a; a += n; V = rv[v0:v0 + int(nv[i])]; T = tr[f0:f0 + int(nf[i]) + int(ng[i])]; v0 += int(b['nv'][i]); f0 += int(b['nf'][i]) + int(b['ng'][i]); st = b['st'][i]
        if not st & 16 and (st & 15) not in (6, 7) and len(V) != 6 and len(V) != ls[0] + 1 and ng[i] == 0 and V[:, 2].max() > 30 and n < 260:
            rings = []; q = o
            for m in ls: rings.append(rp[q:q + m]); q += m
            try:
                P = Polygon(rings[0], rings[1:]); h = V[:, 2] / 100.; h1 = h[h > .15].min(); lv = S.distance(S.points(V[abs(h - h1) < .02][:, :2] / 100.), P.boundary); d = np.median(lv); s = h1 / d
                if not .1 < s < 2 or not P.is_valid: raise ValueError('sklon')
                lo, hi = 0., 60.
                for _ in range(12):
                    m = (lo + hi) / 2
                    if P.buffer(-m, join_style='mitre', mitre_limit=6).is_empty: hi = m
                    else: lo = m
                H = 0 if h.max() / s > lo * .93 else h.max()
                cc = [r if (Polygon(r).exterior.is_ccw) == (k == 0) else None for k, r in enumerate(rings)]
                if any(c is None for c in cc): raise ValueError('směr')
                for k in range(14):   # jiné nepatrné posuny hran, když souběžné hrany nevyjdou
                    try: Z, t, g = roof(rings, s, H, we[o:o + n] & 1, 7 + k); break
                    except (ValueError, IndexError):
                        if k == 13: raise
                if len(Z) in (6, ls[0] + 1): Z = np.vstack([Z, Z[-1], Z[-1]])
                if len(g) > 255: raise ValueError('štíty')
                V = np.clip(np.round(Z * 100), -32767, 32767).astype(np.int16); T = np.array(t + g, np.uint16).reshape(-1, 3); nv[i] = len(V); nf[i] = len(t); ng[i] = len(g); ok += 1; gb += len(g)
            except Exception as x: bad += 1; k = (type(x).__name__ + ' ' + str(x))[:22]; err[k] = err.get(k, 0) + 1
        RV.append(V); RI.append(T)
    b.update(nv=nv, nf=nf, ng=ng, rv=np.vstack(RV).ravel(), ri=np.vstack(RI).astype(np.uint16).ravel()); o = 0; m = {}; out = b''
    for k, x in b.items(): out += b'\0' * (-o % 4); o += -o % 4; m[k] = [o, x.dtype.str[1:], x.size]; out += x.tobytes(); o += x.nbytes
    C['bins']['buildings'] = m; (O / 'buildings.bin').write_bytes(out); (O / 'city.json').write_text(json.dumps(C, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('opraveno', ok, 'beze změny', bad, err, 'štítů', gb, 'bajtů', len(raw), '->', len(out))
if __name__ == '__main__': main()
