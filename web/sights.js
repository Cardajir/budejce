// Známé stavby pro hledání, seznam míst a prohlídku. Kamera stojí proti průčelí: A a u jsou z návrhu domu, d míří do ulice.
import {xy} from './kit.js';
const at = (A, u, c, dist, side, h) => { const [x, y] = xy({A, u}, c, 0), [a, b] = xy({A, u}, c + side, dist); return [x, y, a - x, b - y, h]; };
// [název, druh, jiná jména pro hledání, pohled x, y, dx, dy, výška kamery, text do prohlídky]
export const SIGHTS = [
  ['Radnice', 'náměstí', 'magistrat mesto', [-51, -42, 62, 26, 26]],
  ['Samsonova kašna', 'náměstí', 'kasna samson fontana', [16, -22, 26, -34, 16]],
  ['Bílá věž a klášterní kostel', 'Piaristické náměstí', 'dominikansky klaster obetovani panny marie piaristicke', at([-199.1, 113], [.9795, -.2015], 44, -112, -36, 62), 'Kostel Obětování Panny Marie patří k dominikánskému klášteru.'],
  ['Solnice', 'Piaristické náměstí', 'sul zbrojnice', at([-165.4, 136.3], [.1184, .993], 8, 34, -14, 22)],
  ['Masné krámy', 'Krajinská', 'pivnice restaurace', at([-36.4, 128.4], [.155, .988], 6, 22, -7, 44)],
  ['Rabenštejnská věž', 'hradby', 'rabstejnska hradby opevneni', at([-163.7, 319.1], [.6457, -.7636], -2, 30, -14, 24)],
  ['Železná panna', 'hradby', 'vez hradby opevneni', at([-122.9, -205.1], [.8069, -.5907], 4, 32, 14, 24)],
  ['Jihočeské muzeum', 'muzeum', 'dukelska', at([208, -274.1], [-.4507, .8927], 34, 74, -30, 34), 'Průčelí je vymodelované podle fotografií.'],
  ['Jihočeské divadlo', 'divadlo', 'dr stejskala', at([39, -267.5], [.9692, -.2464], 25, 52, 24, 34), 'Stojí na břehu Malše, průčelí je podle fotografií.'],
  ['Slavie', 'dům kultury', 'ks slavie koncert', at([121.2, -331.4], [.896, .444], 22, 56, -24, 32)],
  ['Justiční palác', 'soud', 'krajsky soud', at([0, -412], [1, 0], -20, 48, 78, 42)],
  ['Jirsíkův národní dům', 'Lannova třída', 'lannovka', at([413.8, -45], [-.99529, .09694], 8, 34, -22, 24), 'Stojí na začátku Lannovy třídy a je vymodelovaný podle fotografií.'],
  ['Prior', 'obchodní dům', 'lannova', at([706.6, -41], [-.99539, -.09594], 28, 62, 34, 38)],
  ['Autobusové nádraží', 'na střeše Mercury centra', 'mercury centrum autobus', at([925.3, -216.3], [.958, .2865], 40, 120, -60, 70)],
  ['Poliklinika Sever', 'zdravotnictví', 'lekar na sadech', at([223.9, 308.8], [.9812, .1929], 30, 58, 24, 34)],
  ['Vodní elektrárna', 'na Vltavě', 'turbina jez hotel budweis', at([-460.8, 167.3], [-.2927, .9562], 7, 46, 22, 24), 'Před elektrárnou je vystavená turbína.'],
  ['Lannův rodný dům a loděnice', 'levý břeh Vltavy', 'lod lodenice', at([-663.77, 426.27], [-.4213, .9069], 28, 62, -34, 34)],
  ['Dlouhý most', 'most', 'vltava', [-565, 332, 40, -110, 42], 'Most přes Vltavu má tvar podle fotografií.'],
  ['Zlatý most', 'most', 'malse', [27, -301, 44, -40, 17]],
  ['Modrý most', 'most', 'malse lavka', [271, -962, 50, -56, 30], 'Tvar je podle laserového měření ČÚZK.'],
  ['Koh-i-noor', 'továrna', 'tuzky hardtmuth', at([-139.9, -597.1], [-.0982, -.99517], 38, 66, 40, 42)],
  ['Budvar aréna', 'zimní stadion', 'hokej motor stadion led', at([-222, -503], [.1703, .9854], 45, 92, -85, 46), 'Zimní stadion je vymodelovaný podle fotografií.'],
  ['Fotbalový stadion', 'Střelecký ostrov', 'dynamo hriste stadion strelecky', [-478, -871, 110, 90, 95], 'Leží na Střeleckém ostrově. Tribuny jsou podle fotografií.'],
  ['Vědeckotechnický park', 'Lipová', 'jvtp', at([-1405.4, 293.4], [-.97594, -.21811], 28, 62, 30, 36)],
  ['Kampus Jihočeské univerzity', 'univerzita', 'aula rektorat branisovska skola', at([-1827.7, 324.1], [.9715, .237], 22, 80, -46, 44)],
  ['Teplárna', 'Novohradská', 'komin', [840, -790, 190, -230, 120]],
].map(([n, sub, kw, [x, y, dx, dy, h], txt]) => ({n, sub, kw, x, y, g: ['', x, y, dx, dy, h], txt}));
// záběr do prohlídky: pomalý oblouk kolem stejného místa
export function shot(name) {
  const s = SIGHTS.find(q => q.n == name), [, x, y, dx, dy, h] = s.g, az = Math.atan2(dx, dy) * 180 / Math.PI, d = Math.hypot(dx, dy);
  return [s.n, s.txt, x, y, h * .22, az - 16, az + 12, d * 1.2, d * .95, h * 1.15, h * .9, 11];
}
