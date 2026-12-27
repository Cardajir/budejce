// Šetření pamětí. Telefon zavře stránku, která jí vezme moc, proto se po nahrání na grafickou kartu
// zahodí kopie obrázků, pláten i sítí, které už procesor nepotřebuje.
import * as T from 'three';

// obrázek nebo plátno textury po nahrání uvolnit; keep: plátno se bude ještě překreslovat
export const freeTex = t => { t.onUpdate = () => { const i = t.image; t.onUpdate = null; if (!i) return; if (i.close) i.close(); else if (i.getContext) i.width = i.height = 1; }; return t; };
// pole sítě po nahrání uvolnit; skip: názvy atributů, které se ještě mění
export function freeGeo(g, skip = []) {
  g.boundingSphere || g.computeBoundingSphere();
  const f = a => { if (a && a.isBufferAttribute && !a.isInstancedBufferAttribute) a.onUpload(function () { this.array = new this.array.constructor(0); }); };
  for (const k in g.attributes) if (!skip.includes(k)) f(g.attributes[k]); f(g.index); return g;
}
// z proměnlivého pole poslat na kartu jen použitý začátek
export function part(a, n) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }

// Hlídač pádů: když se stránka zavřela bez rozloučení, příště se spustí úsporný režim.
export function guard(on) {
  const K = 'budejce-beh', L = 'budejce-uspora', st = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };
  if (!on) return {lite: false, crash() {}};
  const t = +st(K); if (t && Date.now() - t < 6e5) st(L, Date.now());
  const lite = Date.now() - (+st(L) || 0) < 7 * 864e5, mark = () => { if (document.visibilityState == 'visible') st(K, Date.now()); };
  mark(); setInterval(mark, 5e3); addEventListener('pagehide', () => st(K, null)); addEventListener('pageshow', mark); document.addEventListener('visibilitychange', () => document.visibilityState == 'visible' ? mark() : st(K, null));
  return {lite, crash() { st(L, Date.now()); st(K, null); }, full() { st(L, null); st(K, null); }};
}
