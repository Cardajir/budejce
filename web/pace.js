// Stavba po dávkách: dlouhý výpočet se občas přeruší, aby prohlížeč stihl obraz, dotyk a ukazatel postupu.
// Před prvním obrazem trvá dávka nejvýš 30 ms, za chodu 6 ms a mezi dávkami dostanou přednost snímky.
let t0 = 0, max = 30, live = false; const Q = [], ch = globalThis.document && self.MessageChannel ? new MessageChannel() : null; if (ch) ch.port1.onmessage = () => Q.shift()?.();
export const due = () => performance.now() - t0 > max;
// setTimeout má po pár opakováních prodlevu 4 ms, zpráva ji nemá
export const breathe = () => new Promise(r => { const f = () => { t0 = performance.now(); r(); }; if (live || !ch) setTimeout(f, live ? 10 : 0); else { Q.push(f); ch.port2.postMessage(0); } });
export const pause = () => due() ? breathe() : undefined;
// dostaví najednou, co se jinak staví po krocích (generátor)
export const whole = g => { let r; do r = g.next(); while (!r.done); return r.value; };
export const running = () => { live = true; max = 6; };
