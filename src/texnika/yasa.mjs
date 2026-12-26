// Besh texnikaning 3D modeli. Natija: ../../3d/texnika.bin + texnika.json (soyasi oldindan hisoblangan)
import { T, quti, tokar, slr, tishli, gumbaz, tortShakl, choz, tosin, tekis, yumTekis, doira, halqaT, Model } from "./yordam.mjs";
import { MeshBVH } from "three-mesh-bvh";
import { gzipSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
const PI = Math.PI, H = PI / 2, J = (x, y, w, h) => [x / 1024, y / 1024, (x + w) / 1024, (y + h) / 1024];
// [r, g, b, gʻadir, metall, don]
const QORA = [.075, .075, .085, .42, .1], CHARM = [.062, .062, .070, .62, 0, 1], KUL = [.27, .268, .288, .46, .3, .28], KUL2 = [.18, .18, .195, .42, .3, .2],
  TEMIR = [.52, .52, .56, .25, 1], CHUQUR = [.018, .018, .022, .8, 0], YALT = [.02, .02, .026, .08, 0], REZ = [.05, .05, .056, .7, 0], QIZIL = [.80, .10, .07, .4, .1];
const modellar = [];

export const KLAV = (() => { // MacBook klaviaturasi
  const t = []; const qator = (y, h, L) => { let x = 0; for (const [b, e] of L) { t.push({ x, y, e, h, b }); x += e; } };
  qator(0, 1, [["esc", 1.5], ..."F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12".split(" ").map(b => [b, 1]), ["", 1]]);
  qator(1, 1, [..."` 1 2 3 4 5 6 7 8 9 0 - =".split(" ").map(b => [b, 1]), ["delete", 1.5]]);
  qator(2, 1, [["tab", 1.5], ..."Q W E R T Y U I O P [ ] \\".split(" ").map(b => [b, 1])]);
  qator(3, 1, [["caps", 1.75], ..."A S D F G H J K L ; '".split(" ").map(b => [b, 1]), ["return", 1.75]]);
  qator(4, 1, [["shift", 2.25], ..."Z X C V B N M , . /".split(" ").map(b => [b, 1]), ["shift", 2.25]]);
  qator(5, 1, [["fn", 1], ["ctrl", 1], ["opt", 1], ["cmd", 1.25], ["", 5], ["cmd", 1.25], ["opt", 1]]);
  t.push({ x: 11.5, y: 5.5, e: 1, h: .5, b: "" }, { x: 12.5, y: 5, e: 1, h: .5, b: "" }, { x: 12.5, y: 5.5, e: 1, h: .5, b: "" }, { x: 13.5, y: 5.5, e: 1, h: .5, b: "" });
  return { w: 14.5, h: 6, t };
})();

// ===== Sony FX30 + E PZ 10-20 G =====
{
  const m = new Model("fx30");
  m.add(quti(100, 70, 44, 5, 4, [16, 12, 6]), KUL, { p: [14, 0, 0] });
  m.add(quti(101, .5, 44.6, .2, 1, [8, 1, 4]), CHUQUR, { p: [14, 23.5, 0] });
  // orqa qism, ekran
  m.add(quti(96, 64, 10, 3, 3, [8, 6, 2]), KUL2, { p: [14, -1, -24] });
  m.add(quti(77, 52, 6, 2, 3, [6, 4, 1]), QORA, { p: [18, -3, -30] }); m.add(quti(70, 46, .8, .3, 1, [2, 2, 1]), YALT, { p: [18, -3, -33] });
  for (const [x, y] of [[-28, 12], [-28, 0], [-28, -13], [-20, 26], [44, 27]]) m.add(slr(4, 3, .7, 28), QORA, { p: [x, y, -30] });
  // dasta
  const s = new T.Shape(); s.moveTo(-33, -20); s.lineTo(-54, -20); s.bezierCurveTo(-63, -20, -66, -14, -66, -4); s.lineTo(-66, 18); s.bezierCurveTo(-66, 34, -60, 40, -51, 40); s.bezierCurveTo(-41, 40, -38, 33, -38, 22); s.lineTo(-33, 18); s.closePath();
  m.add(choz(s, 63, 4, 5, 9, 20), CHARM, { p: [0, -4, 0], r: [H, 0, 0], s: [1, 1, -1] });
  const u = new T.Shape(); u.moveTo(-31, -20); u.lineTo(-54, -20); u.bezierCurveTo(-64, -20, -67, -14, -67, -4); u.lineTo(-67, 18); u.bezierCurveTo(-67, 35, -61, 41.5, -51, 41.5); u.bezierCurveTo(-39, 41.5, -36, 33, -35, 22); u.lineTo(-31, 14); u.closePath();
  m.add(choz(u, 13, 3, 4, 8, 20), QORA, { p: [0, 30, -1], r: [H + .13, 0, 0], s: [1, 1, -1] });
  m.add(tishli(9.5, 7, 34, .7, .8), QORA, { p: [-50, 38.5, 17], r: [-H + .13, 0, 0] }); m.add(slr(6.6, 3, .8, 40), REZ, { p: [-50, 42.4, 16.5], r: [-H + .13, 0, 0] });
  m.add(quti(5, 4.5, 14, 1.6, 3), REZ, { p: [-50, 42, 26], r: [.13, .25, 0] });
  m.add(tishli(8.2, 15, 30, .8, .8), REZ, { p: [-52, 24, 35], r: [0, H, 0] });
  // tugmalar
  const tug = (x, z, b, r = 4.2) => { m.add(slr(r + 1.1, 1.4, .3, 32), KUL2, { p: [x, 35.2, z], r: [-H, 0, 0] }); m.add(slr(r, 3.2, .7, 32), QORA, { p: [x, 35.9, z], r: [-H, 0, 0] }); if (b) m.add(tekis(4.6, 4.6), [...QORA.slice(0, 5)], { p: [x, 37.62, z], r: [-H, 0, 0], uv: b }); };
  tug(-28, 8, J(704, 720, 40, 40)); tug(-19, -4, J(744, 720, 40, 40)); tug(-28, -12, J(784, 720, 40, 40), 3.6); tug(-12, -14, J(824, 720, 40, 40), 3.6);
  m.add(slr(7, 1.6, .4, 40), QIZIL, { p: [2, 35.2, -12], r: [-H, 0, 0] }); m.add(slr(6, 3.4, .8, 40), QORA, { p: [2, 35.9, -12], r: [-H, 0, 0] }); m.add(tekis(9.4, 5.2), QORA, { p: [2, 37.72, -12], r: [-H, 0, 0], uv: J(870, 726, 60, 30) });
  // issiq bashmak
  m.add(quti(23, 1.6, 20, .5, 2, [4, 1, 4]), QORA, { p: [22, 35.6, -6] }); m.add(quti(18, .8, 18, .2, 1), CHUQUR, { p: [22, 36.4, -5] });
  for (const q of [-1, 1]) { m.add(quti(1.6, 3.6, 19, .4, 2), QORA, { p: [22 + q * 10.4, 37.6, -6] }); m.add(quti(3.4, 1, 19, .3, 2), QORA, { p: [22 + q * 9.2, 39, -6] }); }
  m.add(quti(16, 1.8, 1.4, .3, 1), QORA, { p: [22, 37, -15] });
  for (const [x, z] of [[-6, 6], [42, 7], [56, 9], [22, 12]]) { m.add(tokar([[3.7, 0], [3.7, .5], [3.2, .8], [2.5, .8], [2.4, .1]], 36), TEMIR, { p: [x, 34.9, z], r: [-H, 0, 0] }); m.add(slr(2.5, .3, .05, 24), CHUQUR, { p: [x, 35.05, z], r: [-H, 0, 0] }); }
  m.add(tekis(26, 7), KUL, { p: [48, 35.12, -3], r: [-H, 0, PI], uv: J(540, 716, 160, 34) }); m.add(tekis(15, 6), KUL, { p: [48, 35.12, -11], r: [-H, 0, PI], uv: J(570, 750, 100, 38) });
  // old yuz
  m.add(tokar([[2.6, 0], [2.6, .8], [2.1, 1], [1.9, .5]], 32), TEMIR, { p: [-26, 27.5, 21.7] }); m.add(slr(1.9, .8, .1, 24), CHUQUR, { p: [-26, 27.5, 21.9] });
  m.add(tekis(14.5, 13), KUL, { p: [50, 14.5, 22.14], uv: J(306, 714, 90, 80) });
  m.add(tekis(11, 4.6), KUL, { p: [52, -14, 22.14], uv: J(400, 718, 72, 32) }); m.add(slr(5.4, 2, .5, 36), KUL2, { p: [52, -23, 22] }); m.add(slr(4.5, 4, .9, 36), QORA, { p: [52, -23, 22.4] }); m.add(tekis(5, 5), QORA, { p: [52, -23, 24.55], uv: J(414, 754, 44, 40) });
  m.add(slr(4, 5, 1, 32), QORA, { p: [42, -30, 21] });
  // yon panjara (sovitish)
  m.add(quti(3, 54, 22, 1, 2, [1, 6, 3]), CHUQUR, { p: [63.4, 0, -8] }); for (let i = 0; i < 8; i++) m.add(quti(2.6, 52, 1.3, .4, 2, [1, 5, 1]), QORA, { p: [64.6, 0, -17 + i * 2.7] });
  m.add(quti(3, 20, 9, 1, 2), KUL2, { p: [64, 8, 12] }); m.add(quti(3, 20, 9, 1, 2), KUL2, { p: [64, -16, 12] });
  m.add(tokar([[4, -1.2], [5, 0], [4, 1.2], [3, 0], [4, -1.2]], 32), TEMIR, { p: [66, 28, 4], r: [0, 0, 0] });
  // obyektiv
  const L = [2, -5, 0];
  m.add(tokar([[29, 20], [35.5, 20], [35.5, 23.6], [34.8, 24.4], [29, 24.4]], 96), TEMIR, { p: L });
  m.add(tokar([[33, 24], [33.4, 25], [33.4, 29], [34.4, 30.4], [34.4, 41], [33.7, 41.6], [33.7, 42.6]], 96), QORA, { p: L });
  m.add(tokar([[33.7, 42], [35, 42.8], [35, 55.2], [33.7, 56]], 0, [100, .75, 42.7, 55.3]), REZ, { p: L });
  m.add(tokar([[33.7, 55.6], [33.7, 56.6], [34.7, 57.3], [34.7, 61.6], [34, 62.2], [34, 63], [34.9, 63.8], [34.9, 76.4], [34.2, 77.2], [32.6, 77.2], [32, 76.6], [32, 74.2]], 96), QORA, { p: L });
  m.add(tokar([[32, 74.4], [31.2, 74.2], [24.4, 73.2], [24, 72.4], [23.6, 70.6], [21.8, 70.2], [21.4, 68.2], [19.4, 67.8], [18.9, 65.6], [16.9, 65.2], [16.4, 63]], 96), [.045, .045, .052, .5, 0], { p: L });
  m.add(halqaT(24.6, 31.1), [.045, .045, .052, .5, 0], { p: [L[0], L[1], 74.55], uv: J(150 - 146, 864 - 146, 292, 292) });
  m.add(gumbaz(16.6, 5.4, 64), [.02, .02, .05, .04, 0], { p: [L[0], L[1], 62.6], kind: 1 });
  m.add(slr(1.1, .5, .1, 16), [.9, .42, .2, .5, 0], { p: [L[0] - 9, L[1] + 33.4, 45], r: [-H, 0, 0] });
  { const a = .67, R = 34.65; m.add(tekis(7.4, 7.8), QORA, { p: [L[0] + Math.cos(a) * (R + .15), L[1] + Math.sin(a) * (R + .15), 35.6], r: [0, H, 0].map((v, i) => i === 1 ? H : 0), uv: J(474, 716, 46, 54) }); m.q.at(-1).g.copy(yonBelgi(7.4, 7.8, R + .3, a, 35.6, L)); }
  modellar.push(m);
}
// Silindr sirtiga yopishgan kichik yozuv
function yonBelgi(w, h, R, a, z, L) { const g = new T.PlaneGeometry(w, h, 8, 1), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const t = a - p.getX(i) / R; const c = Math.cos(t), s = Math.sin(t), y = p.getY(i); p.setXYZ(i, L[0] + c * R, L[1] + s * R, z - y); n.setXYZ(i, c, s, 0); } g.userData.uvli = true; return g; }

// ===== iPhone 14 Pro =====
{
  const m = new Model("iphone"), ST = [.36, .30, .42, .16, 1], ORQA = [.235, .195, .285, .42, .25], PL = [.17, .145, .215, .16, .2];
  m.add(choz(tortShakl(71.5, 147.5, 13.2, 1.12), 7.7, 1.1, 4), ST);
  m.add(choz(tortShakl(70, 146, 12.5, 1.12), .8, .3, 2, 14), ORQA, { p: [0, 0, -3.75] });
  m.add(choz(tortShakl(70, 146, 12.5, 1.12), .8, .3, 2), YALT, { p: [0, 0, 3.75] });
  m.add(yumTekis(66.4, 142.4, 10.6, 1.12), [.0, .0, .0, .1, 0], { p: [0, 0, 4.24], uv: J(0, 0, 330, 708), kind: 2, soyasiz: true });
  for (const [x, y, h] of [[-35.9, 45, 7], [-35.9, 29, 11.5], [-35.9, 15, 11.5], [35.9, 24, 18]]) m.add(quti(1.2, h, 3.2, .5, 3), ST, { p: [x, y, 0] });
  for (const [x, y] of [[-35.76, 58], [35.76, 58], [-35.76, -58], [35.76, -58]]) m.add(quti(.12, 1.3, 7.1, .02, 1), [.25, .21, .30, .5, .2], { p: [x, y, 0] });
  m.add(quti(8.6, .4, 2.6, .19, 2), CHUQUR, { p: [0, -73.7, 0] }); for (let i = 0; i < 6; i++) m.add(slr(.75, .3, .05, 14), CHUQUR, { p: [11 + i * 2.6, -73.72, 0], r: [H, 0, 0] });
  // kamera bolakimi (orqadan qaraganda chap yuqorida => x musbat)
  const K = [15.6, 53.2]; m.add(choz(tortShakl(36, 37.4, 9.5, 1.12), 2.2, .9, 5, 9), PL, { p: [K[0], K[1], -4.7] });
  const linza = (x, y, r) => { const q = { r: [0, PI, 0] }; m.add(tokar([[r, 0], [r, 1.6], [r - .35, 2], [r - 1, 2], [r - 1.1, 1.6]], 64), ST, { p: [K[0] + x, K[1] + y, -5.6], ...q }); m.add(slr(r - 1, .8, .1, 48), YALT, { p: [K[0] + x, K[1] + y, -7] }); m.add(tokar([[r * .56, 0], [r * .56, .3], [r * .46, .3], [r * .42, .05]], 48), [.1, .1, .13, .3, .6], { p: [K[0] + x, K[1] + y, -7.42], ...q }); m.add(gumbaz(r * .43, .7, 40), [.02, .03, .10, .04, 0], { p: [K[0] + x, K[1] + y, -7.42], ...q, kind: 1 }); };
  linza(8, 8.4, 7.6); linza(8, -8.8, 7.6); linza(-8.2, -.2, 7.6);
  m.add(slr(3.1, .8, .2, 32), [.93, .90, .84, .35, 0], { p: [K[0] - 8.2, K[1] + 12.4, -5.7] }); m.add(slr(2.9, .6, .1, 32), CHUQUR, { p: [K[0] - 8.2, K[1] - 12.4, -5.7] }); m.add(slr(.5, .4, .1, 12), CHUQUR, { p: [K[0] - 1.4, K[1] - 9, -5.75] });
  m.add(tekis(15.2, 17.6), ORQA, { p: [0, 1, -4.29], r: [0, PI, 0], uv: J(740, 790, 132, 152) });
  modellar.push(m);
}

// ===== MacBook Pro 14 (M1 Pro) =====
const ALU = [.40, .40, .425, .40, .5];
{
  const m = new Model("macbook"), W = 312.6, D = 221.2;
  m.add(choz(tortShakl(W, D, 11, 1.1), 10.6, 1.6, 4, 16), ALU, { r: [-H, 0, 0], p: [0, 0, 0] });
  m.add(quti(52, 1.6, 5, .7, 2), [.22, .22, .25, .5, .4], { p: [0, 4.75, D / 2 - 1.2] });
  const KW = 281, KD = 110, kz = -36, y = 5.32; m.add(choz(tortShakl(KW, KD, 4), .5, .1, 1, 16), [.035, .035, .042, .55, 0], { r: [-H, 0, 0], p: [0, y, kz] });
  const bx = (KW - 5) / KLAV.w, bz = (KD - 4) / KLAV.h;
  for (const t of KLAV.t) { const w = t.e * bx - 2.4, d = t.h * bz - (t.h < 1 ? 1 : 2.4), x = -KW / 2 + 2.5 + (t.x + t.e / 2) * bx, z = kz - KD / 2 + 2 + (t.y + t.h / 2) * bz; const Q = [.062, .062, .072, .5, 0];
    m.add(quti(w, 1.5, d, .55, 2, [1, 1, 1]), Q, { p: [x, y + 1, z] }); if (t.b) m.add(tekis(w - 1.4, d - 1.4), Q, { p: [x, y + 1.79, z], r: [-H, 0, 0], uv: (() => { const k = 688 / KLAV.w, v = 250 / KLAV.h, fx = .7 / bx, fz = .7 / bz; return J(336 + (t.x + fx + 1.2 / bx) * k, 436 + (t.y + fz + 1.2 / bz) * v, (t.e - 2 * fx - 2.4 / bx) * k, (t.h - 2 * fz - 2.4 / bz) * v); })() }); }
  m.add(choz(tortShakl(131, 81, 4), .3, .05, 1), [.24, .24, .27, .4, .6], { r: [-H, 0, 0], p: [0, 5.2, 66] }); m.add(choz(tortShakl(130, 80, 3.6), .3, .05, 1, 14), [.42, .42, .45, .3, .7], { r: [-H, 0, 0], p: [0, 5.26, 66] });
  for (const q of [-1, 1]) for (let i = 0; i < 1; i++) m.add(tekis(9.5, 106), ALU, { r: [-H, 0, 0], p: [q * 148.6, 5.42, kz], uv: J(641, 850, 88, 146) });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.add(slr(9, 1.6, .5, 32), REZ, { r: [H, 0, 0], p: [x * 132, -5.7, z * 88] });
  for (const [s, z, w, h] of [[-1, -88, 16, 3], [-1, -66, 8.4, 2.8], [-1, -53, 8.4, 2.8], [-1, -38, 3.6, 3.6], [1, -84, 15, 5], [1, -62, 8.4, 2.8], [1, -34, 25, 2.2]]) m.add(quti(.7, h, w, .3, 2), CHUQUR, { p: [s * W / 2, .3, z] });
  modellar.push(m);
  const q = new Model("qopqoq"); // sharnir y=0 da, qopqoq +y ga qaraydi, ekran +z
  q.add(choz(tortShakl(W, D - 2, 11, 1.1), 4, 1.4, 4, 18), ALU, { p: [0, D / 2 - 1, -2] });
  q.add(choz(tortShakl(W - 5, D - 7, 8.6), .7, .2, 2), YALT, { p: [0, D / 2 - 1, .1] });
  q.add(tekis(W - 12, (W - 12) * 430 / 688), [0, 0, 0, .1, 0], { p: [0, D / 2 + 3.6, .52], uv: J(336, 0, 688, 430), kind: 2, soyasiz: true });
  q.add(tekis(46, 53), ALU, { p: [0, D / 2, -4.1], r: [0, PI, 0], uv: J(740, 790, 132, 152) });
  q.add(slr(3.4, 250, .8, 24), [.05, .05, .055, .5, .2], { p: [0, 1, -2.2], r: [0, H, 0] });
  modellar.push(q);
}

// ===== Hollyland Lark M2 =====
const DENG = [.20, .235, .30, .36, .45], TOQ = [.10, .105, .115, .5, .1], OLTIN = [.80, .72, .50, .32, .9], SARIQ = [.95, .82, .05, .45, 0], KOK = [.25, .75, 1, .4, 0], LOGO = J(307, 801, 178, 178);
{
  const m = new Model("lark"), W = 98, D = 40;
  m.add(choz(tortShakl(W, D, 10), 38, 2.4, 5, 8), DENG, { r: [-H, 0, 0], p: [0, -10, 0] });
  m.add(choz(tortShakl(W + .6, D + .6, 10.2), 1.5, .5, 2), OLTIN, { r: [-H, 0, 0], p: [0, 9.6, 0] });
  m.add(choz(tortShakl(W, D, 10), 19.6, 4.4, 6, 8), DENG, { r: [-H, 0, 0], p: [0, 20, 0] });
  m.add(quti(26, 3.4, 1.6, .6, 2), OLTIN, { p: [4, 8.4, D / 2] });
  m.add(choz(tortShakl(80, 33, 4), 1, .4, 3, 8), [.165, .195, .25, .4, .4], { p: [0, -10.4, D / 2] });
  m.add(choz(tortShakl(80, 11, 4), 1, .4, 3, 8), [.165, .195, .25, .4, .4], { p: [0, 19, D / 2] });
  m.add(tokar([[15.6, 0], [15.6, 1.6], [15, 2.2], [13.9, 2.2], [13.5, 1.7]], 80), [.30, .33, .39, .3, .8], { p: [0, -10.4, D / 2] }); m.add(slr(13.6, 1, .1, 64), TOQ, { p: [0, -10.4, D / 2 + 1.3] });
  m.add(doira(13.3), TOQ, { p: [0, -10.4, D / 2 + 1.95], uv: LOGO });
  m.add(tekis(17, 3.2), [.165, .195, .25, .4, .4], { p: [27, -23.4, D / 2 + .64], uv: J(508, 800, 224, 42) });
  for (const x of [-24, -20.6]) m.add(slr(.6, .4, .1, 12), [.8, .85, .9, .4, 0], { p: [x, -22.6, D / 2 + .6] });
  // kamera qabul qilgichi
  const a = { p: [-39, -20, D / 2 + 13], q: [.02, .22, 0] }, joy = (x, y, z, A = a) => { const v = new T.Vector3(x, y, z).applyEuler(new T.Euler(...A.q)); return [v.x + A.p[0], v.y + A.p[1], v.z + A.p[2]]; };
  m.add(quti(45, 27, 12, 3, 4, [6, 4, 2]), DENG, { p: a.p, r: a.q }); m.add(tishli(11.6, 5, 46, .7, .7), QORA, { p: joy(-7, 0, 7.6), r: a.q }); m.add(slr(9.9, 1, .3, 56), TOQ, { p: joy(-7, 0, 10.1), r: a.q }); m.add(doira(9.3), TOQ, { p: joy(-7, 0, 10.74), r: a.q, uv: LOGO });
  m.add(tekis(17, 3.2), DENG, { p: joy(17.4, 0, 6.14), r: [a.q[0], a.q[1], H], uv: J(508, 800, 224, 42) }); for (const y of [6, 1, -4]) m.add(quti(1.5, 1.7, .4, .15, 1), KOK, { p: joy(8.6, y, 6), r: a.q, kind: 2 });
  // telefon qabul qilgichi (Lightning)
  const b = { p: [51, -15, D / 2 + 9], q: [0, -.1, 0] };
  m.add(quti(19, 47, 9, 3, 4, [3, 6, 2]), DENG, { p: b.p, r: b.q }); m.add(quti(3, 12.5, 7.4, 1.4, 3), SARIQ, { p: joy(-10.2, 0, 0, b), r: b.q }); m.add(quti(8, 7, 1.8, .7, 3), [.80, .80, .82, .28, .8], { p: joy(-15.4, 0, 0, b), r: b.q }); for (let i = 0; i < 6; i++) m.add(quti(3.6, .6, .2, .08, 1), OLTIN, { p: joy(-16, -2.4 + i * .96, .95, b), r: b.q });
  m.add(slr(7, 1.4, .4, 48), [.26, .29, .35, .3, .7], { p: joy(0, 0, 4.6, b), r: b.q }); m.add(doira(5.9), TOQ, { p: joy(0, 0, 5.44, b), r: b.q, uv: LOGO });
  m.add(tekis(12, 2.4), DENG, { p: joy(4, -15.6, 4.64, b), r: [0, b.q[1], H], uv: J(508, 800, 224, 42) }); m.add(tekis(12, 2.4), DENG, { p: joy(2, 16, 4.64, b), r: [0, b.q[1], H], uv: J(744, 956, 112, 28) });
  // USB-C qabul qilgichi, oldinda yotibdi
  const c = { p: [22, -28.6, D / 2 + 26], q: [0, .28, 0] };
  m.add(quti(46, 9, 18, 3, 4, [6, 2, 3]), DENG, { p: c.p, r: c.q }); m.add(quti(12.5, 7.4, 3.4, 1.6, 3), SARIQ, { p: joy(-4, 0, 9.8, c), r: c.q }); m.add(quti(8.8, 2.8, 8, 1.3, 4), [.72, .72, .75, .25, .9], { p: joy(-4, 0, 14.6, c), r: c.q }); m.add(quti(6.8, 1, .4, .19, 2), CHUQUR, { p: joy(-4, 0, 18.5, c), r: c.q });
  m.add(slr(6.6, 1.2, .3, 40), TOQ, { p: joy(-4, 4.7, 0, c), r: [-H, 0, .28] });
  modellar.push(m);
  // yoqaga taqiladigan mikrofon
  const t = new Model("larktx");
  t.add(tokar([[.001, -6], [10.6, -6], [12.6, -4.6], [13.6, -1.4], [13.6, 2.6], [12.7, 4.6], [11.6, 5.4], [11.2, 5.1]], 80), DENG); t.add(slr(11.3, 1, .1, 64), TOQ, { p: [0, 0, 4.75] }); t.add(doira(11.1), TOQ, { p: [0, 0, 5.38], uv: LOGO });
  t.add(quti(5, 1.1, .5, .2, 2), KOK, { p: [0, 12.7, 3.9], r: [-.9, 0, 0], kind: 2 }); t.add(quti(2.4, 7.4, 3.6, 1, 3), SARIQ, { p: [-13.2, -1.5, .4] }); for (let i = 0; i < 3; i++) t.add(quti(1.6, 1.2, 1.2, .3, 2), SARIQ, { p: [1.5 + i * 2.6, -13.2 + i * .35, 1] });
  t.add(tishli(9.6, 3.4, 40, .5, .5), REZ, { p: [0, 0, -7] }); t.add(quti(8, 17, 1.6, .7, 3), QORA, { p: [0, 0, -9.4] });
  modellar.push(t);
}

// ===== DJI RS 4 =====
{
  const m = new Model("rs4"), Q = [.085, .085, .095, .42, .25], M2 = [.13, .13, .145, .36, .45], KAR = [.11, .11, .122, .30, .3, .3], SH = [.06, .06, .068, .6, 0, .7];
  const Y = (g, mat, p, o = {}) => m.add(g, mat, { p, r: [-H, 0, 0], ...o });
  // uch oyoq
  Y(slr(19, 16, 2, 56), Q, [0, 4, 0]); Y(tishli(19.8, 6, 48, .6, .6), M2, [0, 8, 0]);
  for (const a of [1.32, 3.40, 5.95]) { const c = Math.cos(a), s = Math.sin(a), e = -.20, L = 142;
    const oy = tosin([[8, 0, 0], [50, -9, 0], [100, -20, 0], [L, -31, 0]], 13, 21, 5, 22); m.add(oy, Q, { r: [0, -a, 0], p: [0, 2, 0] });
    m.add(tosin([[L - 26, -27, 0], [L + 1, -33, 0]], 15, 23, 6, 6), SH, { r: [0, -a, 0], p: [0, 1, 0] }); m.add(quti(30, 14, 22, 4, 3), M2, { p: [c * 22, 0, s * 22], r: [0, -a, e] }); }
  // dasta
  Y(tokar([[.001, -54], [20.4, -54], [22.4, -52], [22.4, -40], [21.4, -38], [21.4, 48], [23, 52], [23, 56], [.001, 56]], 72), Q, [0, 66, 0]);
  m.add(choz(tortShakl(40, 80, 9), 40, 7, 6, 9), SH, { p: [0, 70, 3] }); m.add(quti(26, 9, 3, 1, 2), M2, { p: [0, 21, 21.6] }); m.add(slr(2.2, 1, .2, 20), REZ, { p: [0, 21, 23.2] });
  // boshqaruv qismi
  m.add(choz(tortShakl(56, 66, 10), 46, 5, 5, 9), Q, { p: [3, 150, 0] });
  m.add(quti(31, 37, 4, 2, 3, [3, 3, 1]), YALT, { p: [13, 160, 23.4] }); m.add(tekis(26, 31.6), YALT, { p: [13, 160, 25.45], uv: J(500, 850, 120, 146), kind: 2, soyasiz: true });
  m.add(tishli(8.4, 6, 32, .7, .6), M2, { p: [4, 130, 24.6] }); m.add(slr(4.6, 5, 1.4, 32), REZ, { p: [4, 130, 28] });
  m.add(slr(4.2, 4, .8, 28), QIZIL, { p: [22, 137, 23.6] }); m.add(slr(4.2, 4, .8, 28), REZ, { p: [22, 126, 23.6] }); m.add(quti(6, 13, 4, 1.4, 3), TEMIR, { p: [-14, 137, 24], r: [0, 0, .3] });
  m.add(quti(8, 24, 16, 3, 3), M2, { p: [-26, 158, 6] }); m.add(tokar([[7, -3], [7, 3], [5.6, 4], [4.4, 3.4], [3.4, 0]], 40), REZ, { p: [-30, 158, 6], r: [0, -H, 0] }); m.add(quti(14, 2.4, 3, .8, 2), QIZIL, { p: [-19, 143, 21.6] });
  m.add(quti(10, 30, 14, 4, 4), SH, { p: [2, 146, -26], r: [.25, 0, 0] });
  // burilish motori (pan)
  Y(tokar([[.001, -11], [27, -11], [29.5, -9], [29.5, 2], [28.6, 3], [28.6, 4], [29.5, 5], [29.5, 9], [27.5, 11], [.001, 11]], 72), Q, [0, 194, 0]); Y(slr(21, 2, .7, 56), M2, [0, 205.6, 0]); m.add(quti(46, 9, 30, 3, 3), M2, { p: [-10, 203, 0] });
  m.add(quti(13, 8, 12, 2, 3), TEMIR, { p: [-31, 203, 14] });
  // pastki yelka
  const YZ = -4; m.add(tosin([[6, 205, YZ], [34, 204, YZ], [52, 212, YZ], [64, 232, YZ], [74, 252, YZ]], 16, 24, 5, 34), Q);
  m.add(tosin([[47, 208, YZ], [57, 219, YZ], [64, 232, YZ]], 16.8, 24.8, 5, 12), KAR); m.add(tosin([[56.4, 217.4, YZ], [59.8, 223.6, YZ]], 17.4, 25.4, 5, 4), QIZIL);
  m.add(tekis(19, 5), Q, { p: [42, 206, YZ + 12.2], uv: J(900, 760, 122, 32) });
  // roll motori
  const rm = [80, 262, 0]; m.add(tokar([[.001, -20], [26, -20], [28.4, -17.6], [28.4, 4], [27.2, 5], [27.2, 6.4], [28.4, 7.4], [28.4, 14], [25.6, 17.4], [21, 18.4], [20.4, 17.6], [.001, 17.6]], 88), Q, { p: rm }); m.add(slr(16.5, 1.2, .4, 64), M2, { p: [rm[0], rm[1], 18] });
  // yuqori yelka (karbon)
  m.add(tosin([[96, 278, -8], [101, 297, -8], [92, 320, -8], [72, 341, -8], [48, 358, -8]], 17, 26, 5, 40), KAR);
  m.add(tosin([[94, 274, -8], [99.4, 288, -8], [100.4, 297, -8]], 18.4, 27.4, 5.5, 14), Q); m.add(tosin([[100.2, 292, -8], [100, 300, -8]], 18.8, 27.8, 5.5, 4), QIZIL); m.add(tosin([[66, 346, -8], [44, 360, -8]], 18.6, 27.6, 5.5, 8), Q);
  // tilt motori
  m.add(slr(25, 34, 3, 80), Q, { p: [38, 356, -2], r: [0, H, 0] }); m.add(slr(19, 3, 1, 64), M2, { p: [56, 356, -2], r: [0, H, 0] }); m.add(tokar([[25.2, -1.4], [25.6, 0], [25.2, 1.4]], 80), M2, { p: [30, 356, -2], r: [0, H, 0] });
  // tik panja va taglik
  m.add(quti(15, 122, 26, 3, 4, [2, 14, 3]), M2, { p: [15, 306, 0] }); for (let i = 0; i < 12; i++) m.add(quti(.4, .5, i % 4 ? 5 : 9, .1, 1), [.62, .62, .68, .5, 0], { p: [22.6, 278 + i * 4.6, 6] });
  m.add(quti(18, 10, 9, 2, 3), QIZIL, { p: [4, 342, 6], r: [0, 0, .5] }); m.add(quti(22, 20, 32, 4, 4), Q, { p: [17, 266, 0] });
  m.add(quti(128, 9, 34, 2, 3, [16, 2, 5]), Q, { p: [-42, 276, 0] }); for (const z of [-9, 9]) m.add(quti(118, 1.2, 3, .3, 1, [12, 1, 1]), CHUQUR, { p: [-44, 280.6, z] }); for (let i = 0; i < 18; i++) m.add(quti(.5, i % 5 ? 3 : 5, .4, .1, 1), [.62, .62, .68, .5, 0], { p: [-98 + i * 4, 276, 17.1] });
  m.add(quti(54, 9, 46, 2.4, 3, [6, 2, 5]), M2, { p: [-36, 285, 0] }); m.add(quti(46, 6, 38, 1.6, 3, [6, 1, 5]), Q, { p: [-34, 292, 0] }); m.add(quti(38, 1.6, 30, .5, 2, [5, 1, 4]), REZ, { p: [-34, 295.4, 0] }); Y(slr(4.6, 6, .8, 32), TEMIR, [-34, 296, 0]);
  m.add(quti(13, 13, 10, 2, 3), TEMIR, { p: [-57, 291, 18] }); m.add(tishli(8, 13, 26, .8, .8), TEMIR, { p: [-88, 270, 22] }); m.add(slr(3, 8, .5, 20), Q, { p: [-88, 270, 14] }); m.add(tishli(7, 10, 24, .8, .8), M2, { p: [-14, 268, 24] });
  modellar.push(m);
}

// ---------- soyani hisoblash va yozish ----------
const NUR = process.env.TEZ ? 14 : 56, dirs = []; for (let i = 0; i < NUR; i++) { const u = (i + .5) / NUR, f = i * 2.399963; dirs.push([Math.sqrt(u) * Math.cos(f), Math.sqrt(u) * Math.sin(f), Math.sqrt(1 - u)]); }
const bolak = [], meta = {}; let off = 0;
for (const m of modellar) {
  const d = m.yig(), n = d.P.length / 3, g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(d.P, 3)); g.setIndex(d.I.slice()); g.computeBoundingBox();
  const bb = g.boundingBox, L = Math.max(...bb.getSize(new T.Vector3()).toArray()), uz = m.nom === "macbook" || m.nom === "qopqoq" ? 30 : Math.min(L * .3, 60);
  const bvh = new MeshBVH(g), ray = new T.Ray(), N = new T.Vector3(), A = new T.Vector3(), Bv = new T.Vector3(), AO = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (d.S[i]) { AO[i] = 1; continue; }
    N.fromArray(d.N, i * 3); A.set(Math.abs(N.x) < .8 ? 1 : 0, Math.abs(N.x) < .8 ? 0 : 1, 0).cross(N).normalize(); Bv.crossVectors(N, A);
    ray.origin.fromArray(d.P, i * 3).addScaledVector(N, .35); let s = 0;
    for (const [x, y, z] of dirs) { ray.direction.set(0, 0, 0).addScaledVector(A, x).addScaledVector(Bv, y).addScaledVector(N, z); const h = bvh.raycastFirst(ray, T.DoubleSide, 0, uz); s += h ? Math.min(1, Math.sqrt(h.distance / uz)) * .75 : 1; }
    AO[i] = s / NUR;
  }
  // Siqish: har ustun alohida, qoʻshni farqi, past va yuqori bayt ajratilgan
  if (n > 65535) throw new Error("nuqta koʻp: " + m.nom);
  const c = bb.getCenter(new T.Vector3()), k = L / 2 / 8000, buf = [];
  const u8 = f => { let o = 0; for (let i = 0; i < n; i++) { const v = f(i) & 255; buf.push((v - o) & 255); o = v; } };
  const u16 = (f, N = n) => { const lo = [], hi = []; let o = 0; for (let i = 0; i < N; i++) { const v = f(i) & 65535; let q = (v - o) & 65535; if (q > 32767) q -= 65536; q = q < 0 ? -q * 2 - 1 : q * 2; lo.push(q & 255); hi.push(q >> 8); o = v; } for (const x of lo) buf.push(x); for (const x of hi) buf.push(x); };
  for (let j = 0; j < 3; j++) u16(i => Math.round((d.P[i * 3 + j] - c.getComponent(j)) / k));
  for (let j = 0; j < 3; j++) u8(i => Math.round(d.N[i * 3 + j] * 127));
  for (let j = 0; j < 3; j++) u8(i => Math.round(Math.min(1, d.C[i * 3 + j]) * 255));
  u8(i => Math.round(AO[i] * 63) * 4); for (let j = 0; j < 3; j++) u8(i => Math.round(Math.min(1, d.M[i * 4 + j]) * 255)); u8(i => d.M[i * 4 + 3]);
  for (let j = 0; j < 2; j++) u16(i => Math.round(d.U[i * 2 + j] * 65535)); u16(i => d.I[i], d.I.length);
  const B = Buffer.from(buf); bolak.push(B); meta[m.nom] = { n, i: d.I.length, k: +k.toPrecision(7), c: c.toArray().map(v => +v.toFixed(3)), o: off }; off += B.length;
  console.log(m.nom, "nuqta", n, "uchburchak", d.I.length / 3, "oʻlcham", bb.getSize(new T.Vector3()).toArray().map(Math.round).join("x"));
}
const R = new URL("../../3d/", import.meta.url).pathname; mkdirSync(R, { recursive: true }); const gz = gzipSync(Buffer.concat(bolak), { level: 9 }); writeFileSync(R + "texnika.gz", gz); writeFileSync(new URL("./meta.json", import.meta.url).pathname, JSON.stringify(meta)); console.log("jami", (off / 1024).toFixed(0), "KB, siqilgan", (gz.length / 1024).toFixed(0), "KB");
writeFileSync(new URL("./klav.json", import.meta.url).pathname, JSON.stringify(KLAV));
