// Uložené výpočty pro příští návštěvu (Cache API). Patří k otisku celého programu: po změně kteréhokoli souboru se počítá znovu a staré uložení se smaže.
// Nic z toho není nutné: když úložiště chybí, je plné nebo neodpovídá, všechno se prostě spočítá jako poprvé.
const P = 'budejce-stavba-', on = globalThis.caches && globalThis.crypto?.subtle && !/[?&]test\b/.test(location.search); let todo = [], name = '';
const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, null))]).catch(() => null);
const ready = on ? wait((async () => {
  const map = document.querySelector('script[type=importmap]')?.textContent || '', L = [...new Set([...[...document.querySelectorAll('link[rel=modulepreload]')].map(l => l.href), ...performance.getEntriesByType('resource').map(r => r.name)])].filter(u => u.startsWith(location.origin) && /\.js(\?|$)/.test(u)).sort();
  const B = await Promise.all(L.map(u => fetch(u, {cache: 'force-cache'}).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }))), A = new Uint8Array(B.reduce((n, b) => n + b.byteLength, 0)); let o = 0; for (const b of B) { A.set(new Uint8Array(b), o); o += b.byteLength; }
  const h = async a => [...new Uint8Array(await crypto.subtle.digest('SHA-256', a))].map(v => v.toString(16).padStart(2, '0')).join('').slice(0, 24); name = P + await h(new TextEncoder().encode(await h(A) + map + L.map((u, i) => u.slice(location.origin.length) + B[i].byteLength)));
  return await caches.has(name) ? caches.open(name) : null;
})(), 2500) : Promise.resolve(null);
// uložené pole bajtů, nebo null
export const recall = async k => wait((async () => { const r = await (await ready)?.match('/' + k); return r ? r.arrayBuffer() : null; })(), 3000);
// f vrátí části k uložení; zavolá se, až když je první obraz hotový
export const keep = (k, f) => { if (on) todo.push([k, f]); };
export async function flush() {
  const T = todo; todo = []; if (!on) return;
  try { await ready; if (!name) return; if (T.length) { const c = await caches.open(name); for (const [k, f] of T) await c.put('/' + k, new Response(new Blob(f()))); } for (const n of await caches.keys()) if (n.startsWith(P) && n != name) await caches.delete(n); }
  catch (e) { console.info('uložení stavby', e.message); if (name) caches.delete(name).catch(() => {}); }
}
