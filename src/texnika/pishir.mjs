// Modellarni pishirish: soya (AO) oldindan hisoblanadi, maʼlumot siqiladi. Oʻquvchisi: ../texnika.js dagi yukla()
import { T } from "./yordam.mjs";
import { MeshBVH } from "three-mesh-bvh";
import { gzipSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
export function pishir(modellar, fayl, metaFayl, uzoq = {}) {
  const NUR = process.env.TEZ ? 14 : 56, dirs = []; for (let i = 0; i < NUR; i++) { const u = (i + .5) / NUR, f = i * 2.399963; dirs.push([Math.sqrt(u) * Math.cos(f), Math.sqrt(u) * Math.sin(f), Math.sqrt(1 - u)]); }
  const bolak = [], meta = {}; let off = 0;
  for (const m of modellar) {
    const d = m.yig(), n = d.P.length / 3, g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(d.P, 3)); g.setIndex(d.I.slice()); g.computeBoundingBox();
    const bb = g.boundingBox, L = Math.max(...bb.getSize(new T.Vector3()).toArray()), uz = uzoq[m.nom] ?? Math.min(L * .3, 60);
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
  const R = new URL("../../3d/", import.meta.url).pathname; mkdirSync(R, { recursive: true }); const gz = gzipSync(Buffer.concat(bolak), { level: 9 });
  writeFileSync(R + fayl, gz); writeFileSync(new URL("./" + metaFayl, import.meta.url).pathname, JSON.stringify(meta)); console.log(fayl, "jami", (off / 1024).toFixed(0), "KB, siqilgan", (gz.length / 1024).toFixed(0), "KB");
}
