// Rozbalení dat z tools/pack_data.py: binární soubory jsou před gzipem po blocích rozložené na rozdíly a bajty, zabalí se pak o čtvrtinu líp.
import {pause} from './pace.js';
export async function unpack(buf) {
  const h = new Uint8Array(buf); if (h.length < 12 || h[0] != 66 || h[1] != 70 || h[2] != 49 || h[3] != 0) return buf;
  const d = new DataView(buf), n = d.getUint32(4, true), S = d.getUint32(8, true), out = new Uint8Array(n); let p = 12 + Math.ceil(n / S) * 4;
  for (let o = 0, b = 12; o < n; o += S, b += 4) {
    const w = h[b], s = h[b + 1], W = d.getUint16(b + 2, true), l = Math.min(S, n - o), m = l / w | 0, a = w == 1 ? new Uint8Array(m) : w == 2 ? new Uint16Array(m) : new Uint32Array(m), c = new Uint8Array(a.buffer);
    for (let k = 0; k < w; k++) for (let i = 0, j = k; i < m; i++, j += w) c[j] = h[p++];
    for (const e of [s, W]) if (e) for (let i = e; i < m; i++) a[i] += a[i - e];
    out.set(c, o); for (let i = m * w; i < l; i++) out[o + i] = h[p++]; if (o % 1048576 == 0) await pause();
  }
  return out.buffer;
}
