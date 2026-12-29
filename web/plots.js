// Zahrady rodinných domů podle data/plots.json (tools/build_plots.py): ploty, živé ploty, vjezdy, branky a sloupky. Hranice, druh plotu i vjezdy jsou odhad.
import {pause} from './pace.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box} from './street.js';
import {furniture} from './ground.js';

const dec = l => { let x = 0, y = 0; const o = []; for (let i = 0; i < l.length; i += 2) o.push((x += l[i]) / 10, (y += l[i + 1]) / 10); return o; };
// ploty a živé ploty zahrádkářské kolonie u Litvínovické a U Lučního jezu podél ulic a cest z mapy: vedení i druh jsou odhad
const KOL = [[0,14,60,[-9073,-8400,34,-131]],[2,15,0,[-8994,-8657,43,-69,36,-41]],[0,14,60,[-9180,-8400,61,-238]],[0,14,60,[-9061,-8745,26,-43,48,-54]],[0,14,60,[-7705,-10931,-148,-589]],[0,14,60,[-8147,-8748,295,-682,169,-454]],[0,14,60,[-8903,-8735,29,33,237,302]],[2,15,0,[-8612,-8537,107,137]],[0,14,60,[-10077,-11622,170,-146]],[2,15,0,[-9866,-11803,1276,-1097]],[2,15,0,[-10249,-11559,1617,-1388]],[0,14,60,[-9638,-10475,838,-723]],[2,15,0,[-8758,-11235,187,-161]],[0,14,60,[-9680,-10523,459,-396]],[2,15,0,[-9129,-10999,459,-396]],[2,15,0,[-9071,-9844,-537,-618]],[2,15,0,[-9689,-10555,-700,-806]],[2,15,0,[-9369,-9912,-1169,-1346,-262,-308]],[0,14,60,[-10539,-9913,449,144]],[0,14,60,[-10006,-9742,235,75,84,47]],[2,15,0,[-8162,-8789,-709,-823]],[2,15,0,[-8903,-9649,-148,-172]],[0,14,60,[-9629,-9432,613,578]],[0,14,60,[-9603,-9551,709,670]],[0,14,60,[-8421,-10083,-461,400,-6,6]],[0,14,60,[-8392,-10024,-447,388,-7,8]]];
export async function plots(D, F, {zat, patch, std, cells, mobile}) {
  const G = await furniture({...F, furn: {}, barriers: D.l.concat(KOL).map(([k, h, s, l]) => [k, h / 10, dec(l), undefined, s / 100])}, zat, patch, std, cells, mobile);
  const slim = box(.07, 1, .07, 0, .5, 0, 0x4d5250), post = mergeGeometries([box(.3, 1, .3, 0, .5, 0, 0x8d897f), box(.38, .05, .38, 0, 1.02, 0, 0x77736b)]), m = patch(std({vertexColors: true}), {k: 'pp', c: 'float n=ns(vW.xz*3.+vW.y*5.);diffuseColor.rgb*=.75+.4*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.88),snow*.7*step(.5,normalize(vNormal).y));xE=diffuseColor.rgb*lampL(1.);'});
  const l = D.p.map(([x, y, a, h, t]) => [x / 10, y / 10, a / 100, h / 10, t]).filter(([x, y]) => !F.road(x, y));
  await pause(); for (const t of [0, 1]) G.add(tiled(l.filter(q => q[4] == t), t ? post : slim, m, cells, mobile ? 90 : 170, (M, [x, y, a, h]) => { M.makeRotationY(a); for (let i = 4; i < 7; i++) M.elements[i] *= h; M.setPosition(x, zat(x, y) - .05, -y); }, !mobile, 160));
  return G;
}
