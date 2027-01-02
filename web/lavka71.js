// Opravy výšek mostů, kde se výškopis zmýlil. Lávka přes silnici u vodárny: mapa dává polohu, výška mostovky je z nejvyšších bodů DMP (úzkou lávku průměr stírá),
// poslední metry pod stromy a sklon rampy jsou odhad.
const LAV = [1.2, 1.9, 2.4, 2.8, 3.2, 3.5, 3.9, 4.3, 4.6, 4.8, 5, 5.05, 5.1, 5.1, 5, 4.95, 4.9, 4.8, 4.6, 4.5, 4.3, 4.1], RAMPA = [[-636.8, -692.9, 4.1], [-632.2, -697.1, 3], [-629.9, -699.3, 2.5], [-627.7, -696.9, 1.9], [-633.7, -689.6, .3], [-639.7, -682.4, -1.4]];
// D: mostovky z bridges.json, land(x, y) terén
export function vysky(D, land) {
  const o = D.map(d => {
    const p = d.p, n = p.length / 2; let L = 0; for (let i = 2; i < n * 2; i += 2) L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    if (d.k == 'foot' && Math.hypot(p[0] + 683.4, p[1] + 653.6) < 1 && n == LAV.length) return {...d, h: LAV.map(v => v * 100), q: 6.3};
    // most kratší než polovina své výšky neexistuje: změřily se koruny stromů, mostovka patří na terén
    if (L < 12 && d.q > L * 2) { const a = land(p[0], p[1]), b = land(p[n * 2 - 2], p[n * 2 - 1]); return {...d, h: d.h.map((_, i) => (a + (b - a) * i / (n - 1)) * 100 + 10), q: .5}; }
    return d;
  });
  if (o.some((d, i) => d != D[i] && d.q == 6.3)) { const s = RAMPA.reduce((a, q, k) => k ? a + Math.hypot(q[0] - RAMPA[k - 1][0], q[1] - RAMPA[k - 1][1]) : 0, 0); o.push({n: '', k: 'foot', t: 'beam', y: '', p: RAMPA.flatMap(q => [q[0], q[1]]), h: RAMPA.map(q => q[2] * 100), o: [-1.2, 1.2], e: [0, s, 0, s], c: [], s: [8, 20], q: 3.5, w: 'asphalt'}); }
  return o;
}
