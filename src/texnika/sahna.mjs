// Yoʻldagi sahnalar: doʻkon, SABUM binosi (haqiqiy rasmidan), BIR Group belgisi, archa, qalpoqcha, qor.
// Natija: ../../3d/sahna.gz + meta2.json
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { T, quti, tokar, slr, choz, tosin, Model } from "./yordam.mjs";
import { pishir } from "./pishir.mjs";
import { HARF, shakl } from "../shakl.js";
import { readFileSync } from "node:fs";
const kq = (w, h, d) => new T.BoxGeometry(w, h, d); // mayda qismlar: 24 nuqta
const silliq = g => { g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g, 1e-3); g.computeVertexNormals(); return g; };
const PI = Math.PI, H = PI / 2, modellar = [], oqi = f => JSON.parse(readFileSync(new URL(process.env.TX + f, "file:///").pathname));
const QOR = [.60, .60, .70, .9, 0, .5], OQ = [.56, .54, .66, .45, 0], VIO = [.34, .17, .78, .4, 0], TOQ = [.10, .05, .24, .5, 0], YOG = [.46, .38, .68, .5, 0];
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const Yq = (m, g, mat, p, o = {}) => m.add(g, mat, { p, r: [-H, 0, 0], ...o }); // oʻqi y ga qaragan tokar

// ---------- archa ----------
const archaG = (h, r, q = 5, seg = 40) => { // h balandlik, r eni; qavatlari tishli
  const P = [], S = [];
  for (let k = 0; k < q; k++) { const y0 = h * (.14 + .80 * k / q), y1 = y0 + h * .80 / q * 1.75, R = r * (1 - k / q * .86); P.push([R, y0, Math.min(y1, h)]); }
  return P.map(([R, y0, y1]) => {
    const tolqin = (g, t0, q) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), l = Math.hypot(x, y), a = Math.atan2(y, x), w = l / R, c = Math.cos(a * 9 + t0), k = 1 + .13 * w * w * c; let z = p.getZ(i) - .049 * R * w * w * (1 + c); if (q) { const e = Math.max(0, w - .5) * 2; z += e * R * .07 * Math.sin(a * 5 + t0 * 2); } p.setXYZ(i, x * k, y * k, z); } return silliq(g); };
    const Y = f => y0 + (y1 - y0) * f, yas = t0 => tolqin(tokar([[R * .30, Y(.10)], [R * .96, y0], [R, Y(.05)], [R * .72, Y(.30)], [R * .34, Y(.70)], [.001, y1]], seg), t0);
    const qor = t0 => tolqin(tokar([[R * .74, Y(.27)], [R * .80, Y(.262)], [R * .82, Y(.285)], [R * .77, Y(.345)], [R * .56, Y(.545)], [R * .38, Y(.74)], [R * .05 + .001, y1 + h * .012], [.001, y1 + h * .016]], seg), t0, 1);
    return { yas, qor, R, y0, y1 };
  });
};
function archa(m, x, y, z, h, r, seg = 40, mq = m) {
  Yq(m, slr(r * .13, h * .2, .1, 14), [.20, .11, .16, .8, 0], [x, y + h * .1, z]);
  archaG(h, r, 5, seg).forEach(({ yas, qor }) => { const t = rnd() * 6; Yq(m, yas(t), [.085, .20, .205, .75, 0, .4], [x, y, z]); Yq(mq, qor(t), QOR, [x, y, z]); });
}
// ---------- doʻkon ----------
{ const m = new Model("dokon"), sh = new Model("shisha"), mq = new Model("dokonq"); // birlik: sm
  const BOT = [[.001, 0], [3.6, 0], [4, .5], [4, 11], [3.6, 13], [1.6, 15.2], [1.45, 17.4], [1.7, 17.6], [1.7, 18.2], [1.2, 18.2]];
  const suyuq = (h) => tokar([[.001, .5], [3.35, .5], [3.55, .9], [3.55, h], [.001, h + .02]], 14), qop = tokar([[.001, 17.6], [1.95, 17.6], [2, 18], [2, 20.4], [1.8, 20.8], [.001, 20.8]], 14), bot = tokar(BOT, 20);
  const RANG = [[.95, .50, .10, .12, 0], [.98, .72, .22, .12, 0], [.50, .25, .95, .12, 0], [.93, .36, .62, .12, 0]];
  const shisha = (x, y, z, i) => { Yq(sh, bot, OQ, [x, y, z], { soyasiz: true }); if (i % 3) Yq(m, suyuq(6 + (i * 7 % 5)), RANG[i * 5 % 4], [x, y, z]); Yq(m, qop, i % 2 ? OQ : VIO, [x, y, z]); };
  // javon: orqa devor, ikki yon, toʻrt tokcha
  m.add(quti(150, 172, 3, 1, 1, [10, 12, 1]), [.23, .11, .55, .6, 0], { p: [0, 86, -26] });
  for (const s of [-1, 1]) m.add(quti(4, 176, 30, 1.2, 3, [1, 16, 3]), OQ, { p: [s * 76, 88, -13] });
  m.add(quti(156, 4, 31, 1.2, 3, [14, 1, 3]), OQ, { p: [0, 176, -13] });
  for (const y of [62, 98, 134]) { m.add(quti(149, 2.6, 27, .8, 2, [16, 1, 3]), OQ, { p: [0, y, -12] }); m.add(quti(149, 3.6, .8, .3, 1, [10, 1, 1]), VIO, { p: [0, y - .2, 1.8] }); }
  // tepa va oʻrta tokcha: kanistr, quti, banka
  const kan = (x, y, z, c, s = 1) => { m.add(quti(11 * s, 17 * s, 8 * s, 1.8, 2, [1, 2, 1]), c, { p: [x, y + 8.5 * s, z] }); m.add(kq(8 * s, 8 * s, .4), YOG, { p: [x, y + 7 * s, z + 4.05 * s] }); Yq(m, slr(2.2 * s, 3 * s, .4, 18), TOQ, [x - 2.6 * s, y + 18 * s, z]); m.add(tosin([[-1, 16, 0], [0, 20.5, 0], [4, 20.5, 0], [5, 16, 0]].map(p => p.map(v => v * s)), 1.5 * s, 2 * s, .6, 12), c, { p: [x, y, z] }); };
  const KR = [[.86, .84, .93, .4, 0], [.86, .17, .20, .4, 0], [.95, .66, .13, .4, 0], [.13, .52, .33, .45, 0], [.42, .20, .90, .4, 0]];
  let i = 0; for (let x = -66; x <= 67; x += 14.7) kan(x, 135.4, -12 + rnd() * 3, KR[[0, 2, 0, 4, 3, 0, 1, 0, 4, 2][i++ % 10]], 1 + rnd() * .06);
  i = 0; for (let x = -68; x <= 69; x += 9.75) { const h = 15 + (i * 5 % 4) * 1.6, c = KR[[4, 0, 3, 0, 0, 2, 4, 0, 1, 0, 3, 4, 0, 2, 0][i % 15]]; if (i % 5 === 2) { m.add(quti(8.4, h + 2, 9, .5, 2, [2, 3, 2]), c, { p: [x, 63.4 + h / 2 + 1, -10] }); m.add(kq(6, 5, .3), OQ, { p: [x, 63.4 + h * .55, -5.4] }); } else { Yq(m, tokar([[.001, 0], [4, 0], [4.3, .4], [4.3, h - 3], [3.9, h - 2.4], [3.9, h], [.001, h]], 26), c, [x, 63.4, -10]); Yq(m, tokar([[4.36, 4], [4.4, 4.2], [4.4, h - 5.2], [4.36, h - 5]], 26), OQ, [x, 63.4, -10]); Yq(m, slr(4.2, 2, .5, 26), TOQ, [x, 63.4 + h + 1, -10]); } i++; }
  i = 0; for (let x = -68; x <= 69; x += 9.1) shisha(x, 99.4, -8 + (i % 2) * 1.2, i++);
  // peshtaxta: usti oyna, ostida qator shishalar
  m.add(quti(132, 40, 38, 2, 4, [14, 5, 4]), [.40, .24, .80, .35, 0], { p: [-6, 20, 34] }); m.add(quti(133, 3, 39, 1, 3, [14, 1, 4]), OQ, { p: [-6, 41, 34] }); for (const y of [6, 33]) m.add(quti(133, 1.6, 38.8, .5, 1, [14, 1, 4]), YOG, { p: [-6, y, 34] });
  i = 1; for (let x = -66; x <= -6; x += 9.6) { shisha(x, 42.6, 43, i++); if (x < -20) shisha(x + 4.4, 42.6, 30, i++); }
  // monitor, klaviatura, sichqoncha: oʻyin videolari shu yerda montaj qilingan
  m.add(quti(66, 39, 2.6, 1.1, 3, [6, 4, 1]), [.05, .045, .07, .35, .1], { p: [28, 71, 32], r: [-.05, 0, 0] }); m.add(quti(40, 22, 3, 1.4, 3), [.07, .06, .10, .4, 0], { p: [28, 70, 30], r: [-.05, 0, 0] });
  m.add(quti(6, 16, 2, .8, 2), KULT(), { p: [28, 51, 28.4] }); m.add(quti(22, 1.4, 15, .6, 2), KULT(), { p: [28, 43.2, 31] });
  m.add(quti(34, 1.6, 11, .7, 3), [.09, .08, .12, .5, 0], { p: [24, 43.4, 46] }); for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) m.add(kq(2, .7, 1.9), [.24, .20, .36, .5, 0], { p: [9 + c * 2.5, 44.4, 42.2 + r * 2.5], soyasiz: true });
  m.add(quti(5, 2.6, 8, 1.2, 4), [.10, .09, .13, .3, 0], { p: [48, 43.8, 46] });
  // soyabon: yoʻl-yoʻl, usti qor
  for (let k = 0; k < 12; k++) { const x = -77 + k * 14; const g = quti(14.02, 2, 46, .5, 2, [2, 1, 6]); m.add(g, k % 2 ? OQ : [.42, .16, .92, .5, 0], { p: [x, 186, 4], r: [.42, 0, 0] }); const f = new T.Shape(); f.moveTo(-7, 0); f.lineTo(-7, -5); f.bezierCurveTo(-7, -11.5, 7, -11.5, 7, -5); f.lineTo(7, 0); m.add(choz(f, 1.6, .5, 2), k % 2 ? OQ : [.42, .16, .92, .5, 0], { p: [x, 177.3, 25] }); }
  const qr = (w, h, d, x, y, z, r = [0, 0, 0]) => { const g = quti(w, h, d, h * .48, 5, [30, 1, 5]), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i); if (p.getY(i) > 0) p.setY(i, p.getY(i) * (1 + .28 * Math.sin(X * .13 + 1) + .2 * Math.sin(X * .31 + Z * .2))); p.setZ(i, Z + Math.sign(Z) * 1.1 * Math.sin(X * .22 + Math.sign(Z))); } mq.add(silliq(g), QOR, { p: [x, y, z], r }); };
  qr(170, 6, 42, 0, 189.6, 2, [.42, 0, 0]); qr(22, 3, 14, -48, 197, -16);
  modellar.push(m, sh, mq);
}
function KULT() { return [.30, .27, .40, .35, .4]; }

// ---------- SABUM binosi ---------- birlik: 1 = rasmdagi 10 piksel (~0,6 m)
const BR = [.300, .135, .085, .42, .35], BR2 = [.20, .088, .062, .5, .3], TOSH = [.085, .075, .098, .35, .1, .5], ORQ = [.98, .30, .06, .45, 0];
{ const m = new Model("bino"), mq = new Model("binoq"), D = 24, z = D / 2, Q = (x0, x1, y0, y1, z0, z1, mat, r = .25, sub) => m.add(quti(x1 - x0, y1 - y0, z1 - z0, r, 1, sub ?? [Math.max(1, Math.round((x1 - x0) / 9)), Math.max(1, Math.round((y1 - y0) / 9)), 2]), mat, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // birinchi qavat: toʻq tosh, panjurlar
  Q(-34, 34, 0, 12.4, -z, z - 2.4, TOSH, .3); for (const [a, b] of [[-34, -31], [-24.4, -21.6], [-8.6, -5], [6, 9.4], [23, 26], [31.6, 34]]) Q(a, b, 0, 12.6, z - 3, z - .4, TOSH, .3);
  for (const [a, b] of [[-31, -24.4], [-21.6, -8.6], [-5, 6], [9.4, 23], [26, 31.6]]) for (let y = 3.4; y < 11.4; y += .62) m.add(kq(b - a - .5, .46, .5), [.50, .47, .56, .35, .5], { p: [(a + b) / 2, y, z - 2.2] });
  Q(-36, 36, -1.6, .6, -z - 1, z + 4, [.30, .27, .36, .7, 0], .3); Q(-34, 30, .6, 2.6, z - 2.2, z + 1.8, TOSH, .3); for (let x = -33; x < 30; x += 1.5) m.add(kq(.16, 2, .16), BR2, { p: [x, 3.7, z + 1.5] }); Q(-34, 30, 4.6, 4.9, z + 1.35, z + 1.65, BR2, .1);
  // orasidagi tasma va toʻq sariq chiziq
  Q(-35, 35.6, 12.2, 17.6, -z - .6, z + 1.2, [.055, .05, .07, .4, .2], .3); m.add(tosin([[-35, 17, 0], [0, 17, 0], [35.6, 17, 0]], .75, .5, .1, 14), ORQ, { p: [0, 0, z + 1.35] });
  { const s = new T.Shape(), a = [[-35, 15.9], [-24.6, 15.9], [-21, 13.3], [17.4, 13.1], [21, 15.7], [35.6, 15.7]], w = .42; a.forEach(([x, y], i) => i ? s.lineTo(x, y + w) : s.moveTo(x, y + w)); [...a].reverse().forEach(([x, y]) => s.lineTo(x, y - w)); s.closePath(); m.add(choz(s, .5, .08, 1), ORQ, { p: [0, 0, z + 1.35] }); }
  // bronza romlar
  Q(-34.4, -33.5, 17.4, 54.6, z - .9, z + .5, BR); Q(-22.9, -19.7, 17.4, 56.6, z - 1.6, z + 1.6, BR); Q(-34.6, 5.4, 53.9, 55.4, -z, z + .7, BR);
  Q(5, 8.3, 17.4, 66.2, z - 2.6, z + 2, BR); Q(5, 30, 62.8, 66.4, -z, z + 2, BR); Q(28.9, 29.8, 17.4, 63, z - 1.6, z + 1.2, BR); Q(29.4, 34.9, 61.4, 66.6, -z, z - .4, BR); Q(5, 8, 55, 66.2, -z, z, BR);
  Q(-8, 5.4, 61.6, 64, -z + 2, z - 3, BR); Q(-7.4, -6.2, 55, 62, z - 6, z - 4.6, BR); Q(-7.4, -6.6, 55, 62, -z + 3, z - 5, BR2);
  Q(-34, 34, 17.4, 54, -z, -z + .8, BR2); Q(5, 34, 54, 63, -z, -z + .8, BR2);
  // tom: panjara
  for (let x = -33; x < -7; x += 2.6) m.add(kq(.2, 2, .2), [.75, .55, .30, .3, .8], { p: [x, 56.3, z - .4] }); m.add(kq(26.5, .3, .3), [.75, .55, .30, .3, .8], { p: [-20.4, 57.3, z - .4] });
  // yozuv ustunlari va qor
  for (const x of [-.6, 1.6, 3.8]) Q(x - .12, x + .12, 63.6, 67.4, 2.4, 2.7, BR2, .05); for (let x = 7; x < 30; x += 3.7) Q(x - .12, x + .12, 66, 67.2, 2.4, 2.7, BR2, .05);
  const qr = (x0, x1, y, z0, z1, h) => { const w = x1 - x0, d = z1 - z0, g = quti(w, h, d, h * .48, 3, [Math.round(w), 1, 4]), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x0, Z = p.getZ(i); if (p.getY(i) > 0) p.setY(i, p.getY(i) * (1 + .35 * Math.sin(X * .7) + .25 * Math.sin(X * 1.7 + Z))); p.setZ(i, Z + Math.sign(Z) * .22 * Math.sin(X * 1.3)); } mq.add(silliq(g), QOR, { p: [(x0 + x1) / 2, y + h * .3, (z0 + z1) / 2] }); };
  qr(-34.4, 4.8, 55.4, -z, z - 1.4, 1.1); qr(5, 34.6, 66.5, -z, z + 1.6, 1.2); qr(-7.8, 4.8, 64, -z + 2, z - 3.4, .9); qr(-34.6, 35.2, 17.6, z + .3, z + 1.4, .5); qr(-35.8, 35.8, .7, z + 1.9, z + 4, .5);
  for (const [x, zz, h, r] of [[-31, z + 8, 13, 4.2], [-24, z + 11, 9, 3.2], [22, z + 9, 11, 3.8], [31, z + 7, 14.5, 4.6], [-12, z + 12, 6.5, 2.5]]) archa(m, x, 0, zz, h, r, 18, mq);
  modellar.push(m, mq);
  // tomdagi yozuv: haqiqiy logotip shakli
  const b = new Model("belgi"), K = oqi("sabum.json").map(k => k.map(p => new T.Vector2(p[0], p[1]))), ichida = (p, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i].y > p.y) !== (L[j].y > p.y) && p.x < (L[j].x - L[i].x) * (p.y - L[i].y) / (L[j].y - L[i].y) + L[i].x) c = !c; return c; };
  const teshik = K.map((k, i) => K.some((L, j) => j !== i && ichida(k[0], L)));
  K.forEach((k, i) => { if (teshik[i]) return; const s = new T.Shape(T.ShapeUtils.isClockWise(k) ? [...k].reverse() : k); K.forEach((t, j) => { if (teshik[j] && ichida(t[0], k)) s.holes.push(new T.Path(t)); }); b.add(choz(s, .17, .012, 1), [.93, .90, 1, .4, 0], { s: 5.4 }); });
  modellar.push(b);
}
// ---------- shisha belgi: BIR ----------
const shishaModel = (nom, g) => { const m = new Model(nom); g.deleteAttribute("uv"); m.add(g, OQ, { soyasiz: true }); modellar.push(m); };
{ // chiziq oʻlchamlari haqiqiy logotipdan: balandlik 1, chiziq eni .107
  const t = .0535, { abs, max, min, hypot } = Math, box = (x, y, x0, x1, y0, y1) => { const a = max(x0 - x, x - x1), b = max(y0 - y, y - y1); return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0); };
  const yoy = (x, y, cx, cy, R) => x >= cx - .06 ? abs(hypot(x - cx, y - cy) - R) - t : min(hypot(x - cx, abs(abs(y - cy) - R)) - 0, 9), yol = (x, y, x0, x1, c) => box(x, y, x0, x1 + .05, c - t, c + t);
  const oyoq = (x, y) => { const dx = .296 / .595, dy = -.516 / .595, px = x - .84, py = y - .516; return max(abs(px * -dy + py * dx) - .062, -y, y - .5); };
  const d2 = (x, y) => min(yol(x, y, -1.197, -.4745, .947), yol(x, y, -1.197, -.4655, .516), yol(x, y, -1.197, -.4655, .055), yoy(x, y, -.4745, .7315, .2155), yoy(x, y, -.4655, .2855, .2305), box(x, y, -.0535, .0575, 0, 1),
    yol(x, y, .205, .9125, .947), yol(x, y, .205, .9125, .516), yoy(x, y, .9125, .7315, .2155), oyoq(x, y));
  const S = 1.5, r = .055, h = .15; // oʻlcham, qirra radiusi, yarim qalinlik
  const sdf = (x, y, z) => { const a = d2(x / S, y / S + .5) * S - .012 + r, b = Math.abs(z) - h + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
  shishaModel("bir", shakl({ sdf, box: [-1.9, 1.9, -.86, .86], z: .24 }, .03)); }
// ---------- "bew." harflari ustidagi qor ----------
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; };
for (const [k, nom] of [["b", "qb"], ["e", "qe"], ["w", "qw"], [".", "qn"]]) {
  const L = HARF[k], f = (x, y, z) => { const q = .165 + .04 * Math.sin(x * 5.1 + 1) + .025 * Math.sin(x * 11 + z * 7); return smax(L.sdf(x, y - q, z) + .035, -(L.sdf(x, y, z) + .006), .07); };
  const m = new Model(nom), [x0, x1, y0, y1] = L.box, g = shakl({ sdf: f, box: [x0 - .1, x1 + .1, y0, y1 + .3], z: .42 }, .042); g.deleteAttribute("uv"); m.add(g, QOR); modellar.push(m);
}
// ---------- qalpoqcha ----------
{ const m = new Model("qalpoq"), n = 22, pr = [[1.0, 0]]; for (let i = 1; i <= n; i++) { const t = i / n; pr.push([Math.max(.10, 1.0 * (1 - t) ** .82 * (1 + .05 * Math.sin(t * 16))), t * 1.7]); } pr.push([.001, 1.74]);
  const g = tokar(pr, 56), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = z / 1.7, a = t * t * 1.75; p.setXYZ(i, x * Math.cos(a) + t * t * .95, y, x * -Math.sin(a) + z * (1 - .34 * t * t)); } 
  Yq(m, silliq(g), [.86, .09, .16, .7, 0, .8], [0, 0, 0]);
  const tor = tokar(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * PI * 2; return [1.0 + Math.cos(a) * .19, Math.sin(a) * .17]; }), 56), q = tor.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), s = 1 + .018 * Math.sin(Math.atan2(y, x) * 17) * Math.sin(z * 30 + Math.atan2(y, x) * 5); q.setXYZ(i, x * s, y * s, z); } Yq(m, silliq(tor), QOR, [0, 0, 0]);
  const e = pr.at(-2); const t = 1, a = 1.75, X = e[0] * 0 + .95, Z = 1.7 * .66; m.add(new T.SphereGeometry(.27, 28, 20), QOR, { p: [X + .1, Z - .02, 0] });
  modellar.push(m);
}
// ---------- katta archa va sovgʻalar (oxirgi bekat) ----------
{ const m = new Model("archa"); archa(m, 0, 0, 0, 30, 10.5, 54);
  const CH = [[.95, .30, .45, .15, .2], [1, .72, .25, .15, .4], [.55, .32, 1, .15, .2], [.92, .90, 1, .15, .2]]; let k = 0;
  archaG(30, 10.5).forEach(({ R, y0 }, j) => { const n = 9 - j; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + j * .7; m.add(new T.SphereGeometry(.75 - j * .05, 18, 14), CH[k++ % 4], { p: [Math.cos(a) * R * 1.02, y0 - .4, Math.sin(a) * R * 1.02] }); } });
  { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + H, r = i % 2 ? .85 : 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); m.add(choz(s, .7, .2, 2), [1, .74, .25, .25, .5], { p: [0, 31, 0] }); }
  const sov = (x, z, w, h, c, t) => { m.add(quti(w, h, w, .35, 3, [3, 3, 3]), c, { p: [x, h / 2, z], r: [0, x, 0] }); for (const q of [0, 1]) m.add(quti(q ? .9 : w + .15, h + .15, q ? w + .15 : .9, .1, 1), t, { p: [x, h / 2, z], r: [0, x, 0] }); for (const q of [-1, 1]) m.add(tokar([[1.0, -.3], [1.25, 0], [1.0, .3], [.75, 0], [1.0, -.3]], 24), t, { p: [x + q * .95, h + .8, z], r: [0, 0, q * .5], s: [1, .7, 1] }); };
  sov(-8.5, 6, 5.4, 4.6, [.45, .20, .95, .35, 0], [.95, .90, 1, .35, 0]); sov(6.8, 7.5, 4.4, 5.6, [.92, .88, 1, .35, 0], [.92, .25, .45, .35, 0]); sov(-1.5, 10.5, 3.8, 3, [.92, .28, .46, .35, 0], [1, .78, .3, .3, .3]);
  modellar.push(m);
}
pishir(modellar, "sahna.gz", "meta2.json", { dokon: 30, dokonq: 30, bino: 9, binoq: 9, belgi: 3 });
