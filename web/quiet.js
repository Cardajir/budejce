// Klid při jízdě a chůzi na počítači: tlačítka jsou malé ikony s popiskem, po chvíli bez myši zmizí a nápověda se po kousku cesty sama zavře.
import {FINE} from './controls.js';
const $ = i => document.getElementById(i), B = document.body, KEY = {foto: 'P', hide: 'H', view: 'V', bell: 'B', hop: 'mezerník', bike: 'K', leave: 'Esc', ask2: '?'}, SEL = '#tools>button,#acts>button,#bike,#leave,#ask2', WAIT = 4500;
export const DESK = FINE && matchMedia('(pointer:fine)').matches;
export class Quiet {
  constructor() {
    if (!DESK) return; B.classList.add('desk'); const t = this.t = document.createElement('div'); t.id = 'lbl'; t.className = 'g'; t.hidden = true; t.setAttribute('aria-hidden', true); B.append(t); this.d = 0; let px = 0, py = 0;
    // tažení a zamčená myš je rozhlížení, to tlačítka nebudí
    addEventListener('pointermove', e => { if (e.buttons || document.pointerLockElement || Math.abs(e.clientX - px) + Math.abs(e.clientY - py) < 3) return; px = e.clientX; py = e.clientY; this.wake(); });
    addEventListener('focusin', e => { this.wake(); const b = e.target.closest?.(SEL); if (b?.matches(':focus-visible')) this.label(b); }); addEventListener('focusout', () => this.label(null));
    addEventListener('pointerover', e => { if (e.pointerType == 'mouse') this.label(e.target.closest?.(SEL)); });
    // po kliknutí myší se klávesnice vrátí jízdě, mezerník by jinak tlačítko stiskl znovu
    addEventListener('click', e => { const b = e.target.closest?.(SEL); if (!b || !B.classList.contains('walk')) return; this.wake(); if (e.detail && b == document.activeElement) b.blur(); this.label(e.detail ? b : null); });
    $('tb').onclick = () => $('tb').setAttribute('aria-pressed', B.classList.toggle('tbar')); this.wake();
  }
  wake() { B.classList.remove('quiet'); clearTimeout(this.tm); this.tm = setTimeout(() => this.rest(), WAIT); }
  rest() { if (document.querySelector('#tools>:is(#places,#info,#wxp):not([hidden])') || document.activeElement?.matches?.('button:focus-visible')) return this.wake(); B.classList.add('quiet'); this.label(null); }
  label(b) {
    const t = this.t; if (!b || !B.classList.contains('walk')) { t.hidden = true; return; } const r = b.getBoundingClientRect(); if (!r.width) { t.hidden = true; return; } t.textContent = b.textContent + (KEY[b.id] ? ` (${KEY[b.id]})` : ''); t.hidden = false;
    t.style.right = Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, innerWidth - (r.left + r.right + t.offsetWidth) / 2)) + 'px'; t.style.top = (r.top > innerHeight / 2 ? r.top - t.offsetHeight - 8 : r.bottom + 8) + 'px';
  }
  // kolik metrů člověk s otevřenou nápovědou urazil; otevřenou ručně (data-keep) nezavírá
  moved(x, y) {
    if (!DESK) return; const h = $('help'), l = Math.hypot(x - this.x, y - this.y) || 0; this.x = x; this.y = y; if (h.hidden || h.dataset.keep) { this.d = 0; return; } if (l < 8) this.d += l; if (this.d > (B.classList.contains('ride') ? 60 : 20)) { this.d = 0; $('hx').click(); }
  }
}
