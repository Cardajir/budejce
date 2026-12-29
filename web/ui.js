// Panel hledání: ulice, zastávky, obchody a spojení MHD.
const $ = i => document.getElementById(i), mk = (t, x, k) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (k) e.className = k; return e; };
export const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const hm = m => { m = (Math.floor(m) % 1440 + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

export class Panel {
  // o: {NET, mhd, trips, places, now(), pick(e), show(spojení), KIND}
  constructor(o) {
    Object.assign(this, o); const ix = this.ix = [], seen = new Map();
    for (const [n, x, y, , r] of o.NET.labels) { const q = seen.get(n), e = {n: o.NET.names[n], x, y, r, i: n, sub: 'ulice', w: 1}; if (!q) { seen.set(n, e); ix.push(e); } else if (r < q.r) Object.assign(q, e); }
    for (const s of o.mhd.names.values()) ix.push({n: s.n, x: s.x, y: s.y, s, sub: 'zastávka', w: 2}); for (const p of o.places.list) ix.push({n: p.n, x: p.x, y: p.y, p, sub: o.KIND[p.t], w: 0}); for (const e of ix) { e.k = plain(e.n); e.q = ' ' + e.k; }
    const q = $('q'), out = $('found');
    q.oninput = () => { const v = plain(q.value); $('pl').hidden = $('conn').hidden = !!v; if (!v) return out.replaceChildren(); const m = this.find(v, 8); out.replaceChildren(...m.map(e => { const b = mk('button', e.n), st = e.p && o.places.state(e.p, o.now()); b.append(mk('small', e.p ? e.sub + (st.open == null ? '' : ', ' + st.txt) : e.sub, st && st.open != null ? st.open ? 'ok' : 'no' : '')); b.onclick = () => o.pick(e); return b; })); if (!m.length) out.append(mk('p', 'Nic takového v modelu není. Zkus jen začátek názvu.')); };
    q.onkeydown = e => { if (e.key == 'Enter') out.querySelector('button')?.click(); e.stopPropagation(); };
    this.from = this.stop($('cf')); this.to = this.stop($('ct')); $('cgo').onclick = () => this.route(); $('csw').onclick = () => { const a = $('cf').value; $('cf').value = $('ct').value; $('ct').value = a; this.route(); };
  }
  find(v, n, ok = () => true) { return this.ix.filter(e => ok(e) && (e.q.includes(' ' + v) || v.length > 3 && e.k.includes(v))).sort((a, b) => (b.k == v) - (a.k == v) || b.k.startsWith(v) - a.k.startsWith(v) || b.w - a.w || a.k.length - b.k.length).slice(0, n); }
  // pole se zastávkou s našeptáváním
  stop(inp) {
    const l = mk('div', null, 'sug'); l.hidden = true; inp.after(l); const run = () => { const v = plain(inp.value), m = v ? this.find(v, 5, e => e.s) : []; l.replaceChildren(...m.map(e => { const b = mk('button', e.n); b.type = 'button'; b.onmousedown = q => q.preventDefault(); b.onclick = () => { inp.value = e.n; l.hidden = true; $('ct').value ? this.route() : $('ct').focus(); }; return b; })); l.hidden = !m.length || m[0].n == inp.value; };
    inp.oninput = run; inp.onblur = () => setTimeout(() => { l.hidden = true; }, 150); inp.onkeydown = e => { e.stopPropagation(); if (e.key == 'Enter') l.hidden ? this.route() : l.querySelector('button').click(); };
  }
  resolve(t) { const v = plain(t); return v ? this.find(v, 1, e => e.s)[0]?.n : null; }
  route(a = this.resolve($('cf').value), b = this.resolve($('ct').value)) {
    const out = $('cres'); if (!a || !b) { const x = [[a, 'cf'], [b, 'ct']].find(([r, i]) => !r && $(i).value.trim()); return out.replaceChildren(mk('p', x ? `Zastávku „${$(x[1]).value.trim()}“ neznám.` : 'Vyber výchozí a cílovou zastávku.')); } $('cf').value = a; $('ct').value = b; const p = this.now(), R = this.trips.find(a, b, p), N = this.trips.N; if (!R.length) return out.replaceChildren(mk('p', a == b ? 'To je stejná zastávka.' : 'V nejbližších hodinách spojení nejede.'));
    out.replaceChildren(...R.map(r => { const e = mk('button', null, 'trip'), h = mk('b', `${hm(r.dep)} – ${hm(r.end)}`), w = Math.round(r.dep - p.s / 60); h.append(mk('span', ` ${Math.round(r.end - r.dep)} min` + (w >= 0 && w < 60 ? `, za ${w} min` : ''))); e.append(h); for (const l of r.legs) { const d = mk('div'); if (l.t) d.append(mk('span', l.t.l.line, 'n ' + (l.t.l.kind == 'T' ? '' : 'a')), ` ${hm(l.t.m + l.t.tm[l.i])} ${N[l.a].n} → ${N[l.b].n}`); else d.append(mk('span', '🚶', 'n w'), ` ${l.walk} min na ${N[l.b].n}`); e.append(d); } e.onclick = () => this.show(r); return e; }), mk('p', 'Podle jízdního řádu, bez zpoždění.'));
  }
}
