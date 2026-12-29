// Zahrady rodinných domů podle data/plots.json (tools/build_plots.py): ploty, živé ploty, vjezdy, branky a sloupky. Hranice, druh plotu i vjezdy jsou odhad.
import {pause} from './pace.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box} from './street.js';
import {furniture} from './ground.js';

const dec = l => { let x = 0, y = 0; const o = []; for (let i = 0; i < l.length; i += 2) o.push((x += l[i]) / 10, (y += l[i + 1]) / 10); return o; };
export async function plots(D, F, {zat, patch, std, cells, mobile}) {
  const G = await furniture({...F, furn: {}, barriers: D.l.map(([k, h, s, l]) => [k, h / 10, dec(l), undefined, s / 100])}, zat, patch, std, cells, mobile);
  const slim = box(.07, 1, .07, 0, .5, 0, 0x4d5250), post = mergeGeometries([box(.3, 1, .3, 0, .5, 0, 0x8d897f), box(.38, .05, .38, 0, 1.02, 0, 0x77736b)]), m = patch(std({vertexColors: true}), {k: 'pp', c: 'float n=ns(vW.xz*3.+vW.y*5.);diffuseColor.rgb*=.75+.4*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.88),snow*.7*step(.5,normalize(vNormal).y));xE=diffuseColor.rgb*lampL(1.);'});
  const l = D.p.map(([x, y, a, h, t]) => [x / 10, y / 10, a / 100, h / 10, t]).filter(([x, y]) => !F.road(x, y));
  await pause(); for (const t of [0, 1]) G.add(tiled(l.filter(q => q[4] == t), t ? post : slim, m, cells, mobile ? 90 : 170, (M, [x, y, a, h]) => { M.makeRotationY(a); for (let i = 4; i < 7; i++) M.elements[i] *= h; M.setPosition(x, zat(x, y) - .05, -y); }, !mobile, 160));
  return G;
}
