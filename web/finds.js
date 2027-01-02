// Objevy: skutečná místa s krátkým příběhem a pár kousků na kole. Fakta o místech jsou z průvodce města a z kudyznudy.cz,
// souřadnice v metrech od náměstí. Co už kdo našel, si pamatuje jen jeho prohlížeč.
const $ = i => document.getElementById(i), KEY = 'budejce-objevy';
// [klíč, název, text, nápověda, x, y, okruh, podmínka (p = pražský čas)]
export const PLACES = [
  ['kasna', 'Samson krotí lva', 'Kašna je z let 1721 až 1727 a nádrž měří napříč 17 metrů. Voda do ní přitékala z vodárenské věže.', 'Největší nádrž na náměstí.', 8, -31, 22],
  ['bludny', 'Bludný kámen', 'V dlažbě u kašny leží oblý kámen s křížkem. Kdo ho v noci nevědomky překročí, prý netrefí domů.', 'Vrať se ke kašně po desáté večer.', 28, -26, 8, p => p.s > 79200 || p.s < 14400],
  ['radnice', 'Vídeňský loket', 'V podloubí radnice je zapuštěná míra dlouhá 77,8 centimetru. Podle takové míry se měřila látka.', 'Dům se třemi věžemi.', -51, -42, 24],
  ['vez', 'Černá věž', 'Má 72 metrů a na ochoz vede 225 schodů. Největší zvon Bumerin váží přes tři tuny.', 'Nejvyšší věž v centru.', 122.5, 85.2, 26],
  ['kramy', 'Masné krámy', 'Řezníci tu prodávali maso do konce 19. století. Od roku 1953 je v krámech restaurace.', 'Dlouhý dům v Krajinské, kde se dřív prodávalo maso.', -36, 128, 20],
  ['solnice', 'Tři hlavy na Solnici', 'Dům z roku 1531 byl zbrojnice, sýpka i sklad soli. Hlavy ve štítu prý patří zlodějům, kteří vykradli kostel.', 'Vysoký štít na Piaristickém náměstí.', -163, 148, 18],
  ['zaba', 'Kamenná žába', 'Na zdi klášterního kostela sedí chrlič podobný žábě. Až prý vyleze na střechu, nastane konec světa.', 'Nejstarší kostel ve městě.', -162, 128, 14],
  ['panna', 'Železná panna', 'Věž ze 14. století má jméno po mučicím nástroji. Jeho kopii v ní najdeš dodnes.', 'Hranatá věž nad slepým ramenem Malše.', -122.5, -206, 26],
  ['rabsej', 'Rabenštejnská věž', 'Sloužila jako městská šatlava. Přízemí nemělo dveře, dovnitř se lezlo po žebříku z prvního patra.', 'Hradební věž na severu starého města.', -164, 318, 26],
  ['soutok', 'Tady končí Malše', 'Malše má 96 kilometrů a tady se vlévá do Vltavy.', 'Kde se potkají dvě řeky.', -150, -330, 60],
  ['hvezdy', 'Hvězdárna', 'Otevřeli ji roku 1937. Otočná kopule má napříč pět metrů.', 'Kopule blízko soutoku.', -265.5, -250.5, 34],
  ['konka', 'Koňmo do Lince', 'Tohle je strážní domek číslo 1 koněspřežky. Trať do Lince se stavěla v letech 1825 až 1832, poslední koňský vlak jel v prosinci 1872.', 'Malý domek v Mánesově ulici.', 191, -651.5, 30],
  ['tuzky', 'Koh-i-noor', 'Tady se dělaly tuhy do tužek ze směsi grafitu a jemného jílu.', 'Továrna, kterou zná každý školák.', -140.5, -596.5, 60],
  ['divadlo', 'Jihočeské divadlo', 'Budova je z roku 1819 a stojí na místě bývalého pivního skladu.', 'Divadlo na břehu Malše.', 55.5, -272.5, 32],
  ['muzeum', 'Jihočeské muzeum', 'Muzeum vzniklo roku 1877, tahle budova se stavěla v letech 1899 až 1901.', 'Dům s vycpanými zvířaty a pravěkem.', 200, -240, 42],
  ['vodarna', 'Vodárenská věž', 'Dokončili ji roku 1724. Nádrž v ní posílala vodu z Vltavy až do kašny na náměstí.', 'Odkud tekla voda k Samsonovi.', -376, -815, 42],
  ['lanna', 'Lannova loděnice', 'Vojtěch Lanna stavěl lodě i koněspřežku. Loděnice na břehu je prý už z poloviny 16. století.', 'Levý břeh Vltavy, kde se stavěly lodě.', -655, 440, 48],
  ['nadrazi', 'Nádraží', 'První vlaky do Plzně odsud vyjely roku 1868. Dnešní budova je z roku 1908.', 'Tam, kde všechny cesty začínají.', 985, -10, 60],
  ['budvar', 'Budějovický Budvar', 'Pivovar založili roku 1895 a první várku uvařili 7. října téhož roku.', 'Jeď na sever za vůní sladu.', 143.5, 2358.5, 130],
  ['bagr', 'Stromovka', 'Místní parku říkají Dlouhá louka a rybníku uprostřed Bagr.', 'Park s rybníkem za řekou.', -1095, -850, 130],
];
export const TRICKS = [
  ['km', 'První kilometr', 'Kilometr v sedle. Nohy to zatím nepoznaly.', 'Ujeď na kole kilometr.'],
  ['deset', 'Desítka', 'Deset kilometrů po městě, to už je výlet.', 'Ujeď deset kilometrů.'],
  ['ctyricet', 'Rychle z kopce', 'Přes 32 kilometrů v hodině. Drž řídítka.', 'Najdi kopec a jeď rychleji než 32 km/h.'],
  ['cink', 'Cink', 'Kdo zvoní, ten se dočká volné cesty.', 'Zazvoň na zvonek.'],
  ['hop', 'Přes obrubník', 'Obě kola ve vzduchu.', 'Poskoč s kolem za jízdy.'],
  ['zadni', 'Po zadním', 'Tři vteřiny na zadním kole.', 'Drž kolo tři vteřiny na zadním.'],
  ['noc', 'Noční jízda', 'Prázdné ulice a světla lamp.', 'Projeď se na kole po jedenácté večer.'],
  ['most', 'Na druhý břeh', 'Řeka je pod tebou.', 'Přejeď na kole most.'],
  ['svezeni', 'Nastupovat', 'Odteď jedeš podle řádu.', 'Nastup na zastávce do vozu MHD.'],
  ['foto', 'Pohlednice', 'Jedna fotka z města.', 'Vyfoť, co právě vidíš.'],
];
export class Finds {
  constructor(o) {
    Object.assign(this, o); let a = []; try { a = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* soukromé okno */ }
    this.got = new Set(a.filter(k => [...PLACES, ...TRICKS].some(q => q[0] == k))); this.all = PLACES.length + TRICKS.length; this.m = 0; this.q = []; this.list();
  }
  has(k) { return this.got.has(k); }
  add(k) {
    if (this.got.has(k)) return; const q = [...PLACES, ...TRICKS].find(q => q[0] == k); this.got.add(k); try { localStorage.setItem(KEY, JSON.stringify([...this.got])); } catch { /* bez paměti */ }
    this.q.push([q[1], q[2], this.got.size]); if (!this.tm) this.next(); this.list();
  }
  next() {
    const e = $('find'), q = this.q.shift(); if (!q) { e.classList.remove('on'); this.tm = 0; return; }
    e.replaceChildren(...[['b', q[0]], ['span', q[1]], ['small', `Objev ${q[2]} z ${this.all}`]].map(([t, x]) => Object.assign(document.createElement(t), {textContent: x}))); e.classList.add('on'); this.ding?.(); this.tm = setTimeout(() => this.next(), 4200 + q[1].length * 45);
  }
  // w: postava, p: čas; volá se několikrát za vteřinu
  step(w, p) {
    for (const [k, , , , x, y, r, ok] of PLACES) if (!this.got.has(k) && Math.hypot(w.x - x, w.y - y) < r && (!ok || ok(p))) { this.add(k); break; }
    if (w.ride) this.add('svezeni'); const b = w.bike; if (!b) { this.px = null; return; }
    if (this.px != null) { const d = Math.hypot(w.x - this.px, w.y - this.py); if (d < 12) this.m += d; } this.px = w.x; this.py = w.y; if (this.m > 1000) this.add('km'); if (this.m > 10000) this.add('deset');
    if (b.v * 3.6 > 32) this.add('ctyricet'); if ((p.s > 82800 || p.s < 14400) && b.v > 2) this.add('noc'); if (b.v > 2 && w.deck(w.x, w.y) && w.water(w.x, w.y)) this.add('most');
  }
  list() {
    const u = $('finds'); if (!u) return; $('finh').textContent = `Objevy (${this.got.size} z ${this.all})`;
    u.replaceChildren(...[...PLACES, ...TRICKS].map(q => { const y = this.got.has(q[0]), pl = q.length > 4, e = document.createElement(pl ? 'button' : 'p'), s = document.createElement('small'); e.textContent = y ? '✓ ' + q[1] : q[3]; if (y) { s.textContent = q[2]; e.append(s); } else if (pl) { s.textContent = 'Ukázat místo'; e.append(s); } if (pl) e.onclick = () => this.show(q); return e; }));
  }
}
