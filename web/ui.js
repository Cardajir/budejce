// Panel hledání: ulice, zastávky, obchody a spojení MHD.
const $ = i => document.getElementById(i), mk = (t, x, k) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (k) e.className = k; return e; };
export const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const hm = m => { m = (Math.floor(m) % 1440 + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

// záhlaví: co je předpověď, simulace a jiný než skutečný čas, je vždy napsané
export function head(p, {sim, temp, off, fail, speed}) {
  const o = [[new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString('cs-CZ', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'})], sim ? ['simulace: ' + sim, 'st'] : temp != null ? [`předpověď ${Math.round(temp)} °C`.replace('-', '−')] : fail ? ['počasí se nenačetlo'] : null, speed > 1 ? [`čas běží ${speed}×`, 'st'] : off ? ['zvolený čas', 'st'] : null].filter(Boolean), k = o.join('|');
  if (head.k != k) { head.k = k; $('sub').replaceChildren(...o.map(q => mk('span', ...q))); $('speed').setAttribute('aria-label', `Rychlost času ${speed}×`); } $('time').setAttribute('aria-valuetext', hm(p.s / 60));
}
// odjezd: hodina a k ní, za kolik minut to je
export const when = (w, t) => { const b = mk('b'); if (w < 30) b.append(mk('small', t), ' ', w < 1 ? 'teď' : w + ' min'); else b.textContent = t; return b; };
// karta se po minutě překreslí, ale zůstane posunutá a klávesnice neztratí místo
export function refill(box, kids) {
  const F = () => [...box.querySelectorAll('button,[tabindex]')], n = q => q.find?.(e => e.tagName == 'H2')?.textContent, same = !box.hidden && n([...box.children]) == n(kids), i = same ? F().indexOf(document.activeElement) : -1, y0 = box.hidden ? 0 : box.scrollTop, y = same ? y0 : 0, x = same ? box.querySelector('.dirs')?.scrollLeft : 0;
  box.replaceChildren(...kids); box.hidden = false; if (y0) box.scrollTop = y; if (x) box.querySelector('.dirs')?.scrollTo(x, 0); if (i >= 0) F()[i]?.focus({preventScroll: true});
}
// začíná slovo stejně, když se jedno písmeno splete, vynechá nebo přidá?
const near = (v, w) => { let i = 0; while (i < v.length && v[i] == w[i]) i++; if (i < 2) return false; const a = v.slice(i), b = w.slice(i); return b.startsWith(a.slice(1)) || b.slice(1).startsWith(a) || b.slice(1).startsWith(a.slice(1)); };

export class Panel {
  // o: {NET, mhd, trips, places, sights, now(), pick(e), show(spojení), KIND}
  constructor(o) {
    Object.assign(this, o); const ix = this.ix = [], seen = new Map();
    for (const [n, x, y, , r] of o.NET.labels) { const m = o.NET.names[n].normalize('NFKC'), q = seen.get(m), e = {n: m, x, y, r, i: q ? q.i : new Set, sub: 'ulice', w: 1}; e.i.add(n); if (!q) { seen.set(m, e); ix.push(e); } else if (r < q.r) Object.assign(q, e); }
    for (const r of o.NET.roads) { const m = o.NET.names[r[2]]?.normalize('NFKC'), p = r[0], k = p.length >> 2 << 1; if (!m) continue; const e = seen.get(m) || {n: m, x: p[k], y: p[k + 1], r: 9, i: new Set, sub: 'ulice', w: 1}; e.i.add(r[2]); if (!seen.has(m)) { seen.set(m, e); ix.push(e); } }   // pár ulic nemá v mapě popisek
    for (const s of o.mhd.names.values()) ix.push({n: s.n, x: s.x, y: s.y, s, sub: 'zastávka', w: 2}); for (const p of o.places.list) ix.push({n: p.n, x: p.x, y: p.y, p, sub: o.KIND[p.t], w: 0}); for (const s of o.sights) ix.push({...s, w: s.kw == null ? 1.5 : 3}); for (const e of ix) { e.k = plain(e.n); e.q = ' ' + e.k + (e.kw ? ' ' + e.kw : ''); e.W = e.q.slice(1).split(' '); }
    const more = mk('details'); more.id = 'more'; more.append(mk('summary', 'Známé stavby'), ...o.sights.filter(s => s.kw != null).map(s => { const b = mk('button', s.n); b.append(mk('small', s.sub)); b.onclick = () => o.pick(s); return b; })); $('pl').append(more);
    const q = $('q'), out = $('found');
    q.oninput = () => { const v = plain(q.value); $('pl').hidden = $('conn').hidden = !!v; if (!v) return out.replaceChildren(); const m = this.find(v, 8); out.replaceChildren(...m.map(e => { const b = mk('button', e.n), st = e.p && o.places.state(e.p, o.now()); b.append(mk('small', e.p ? e.sub + (st.open == null ? '' : ', ' + st.txt) : e.sub, st && st.open != null ? st.open ? 'ok' : 'no' : '')); b.onclick = () => o.pick(e); return b; })); if (!m.length) out.append(mk('p', 'Nic takového v modelu není. Zkus jen začátek názvu.')); };
    q.onkeydown = e => { if (e.key == 'Enter') out.querySelector('button')?.click(); e.stopPropagation(); };
    // šipky chodí po výsledcích, Esc zavře otevřený panel
    $('places').addEventListener('keydown', e => { const d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (!d) return; const L = [...$('places').querySelectorAll('input,button,summary')].filter(b => b.offsetWidth), i = L.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); e.stopPropagation(); L[i + d]?.focus(); }, true);
    addEventListener('keydown', e => { if (e.key != 'Escape') return; const b = $('tools').querySelector('[aria-expanded=true]'); if (b) { e.stopPropagation(); e.preventDefault(); b.click(); b.focus(); } }, true);
    $('card').addEventListener('keydown', e => { if ((e.key == 'Enter' || e.key == ' ') && e.target.matches('li.go')) { e.preventDefault(); e.stopPropagation(); e.target.click(); } });
    this.from = this.stop($('cf')); this.to = this.stop($('ct')); $('cgo').onclick = () => this.route(); $('csw').onclick = () => { const a = $('cf').value; $('cf').value = $('ct').value; $('ct').value = a; this.route(); };
  }
  find(v, n, ok = () => true) {
    // každé slovo dotazu má začínat některé slovo názvu; když je toho málo, stačí část slova nebo překlep v jednom písmenu
    const V = v.split(' '), hit = f => this.ix.filter(e => ok(e) && V.every(t => f(e, t))); let L = hit((e, t) => e.q.includes(' ' + t)); if (L.length < 3) L = [...new Set([...L, ...hit((e, t) => e.q.includes(' ' + t) || t.length > 3 && (e.k.includes(t) || !L.length && e.W.some(w => near(t, w))))])]; const z = new Set(hit((e, t) => e.q.includes(' ' + t)));
    return L.sort((a, b) => z.has(b) - z.has(a) || (b.k == v) - (a.k == v) || b.k.startsWith(v) - a.k.startsWith(v) || b.w - a.w || a.k.length - b.k.length).slice(0, n);
  }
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
