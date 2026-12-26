// Model yasash yordamchilari. Birlik: millimetr.
import * as T from "three";
import { toCreasedNormals, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";
export { T };
const V = (x, y, z) => new T.Vector3(x, y, z);

// Qirralari silliq quti. sub: har oʻqda bolakinish (soya aniq chiqishi uchun)
export function quti(w, h, d, r = 1, s = 3, sub = [2, 2, 2]) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const H = [w / 2, h / 2, d / 2], ax = H.map((a, k) => {
    const o = [], i = a - r; for (let j = 0; j <= s; j++) o.push(-i - r * Math.cos(j / s * Math.PI / 2 * 1) * 1);
    const n = sub[k]; for (let j = 1; j <= n; j++) o.push(-i + 2 * i * j / n);
    for (let j = 1; j <= s; j++) o.push(i + r * Math.sin(j / s * Math.PI / 2)); return o;
  });
  const P = [], N = [], I = [];
  for (let k = 0; k < 3; k++) for (const sg of [-1, 1]) {
    const u = (k + 1) % 3, v = (k + 2) % 3, A = ax[u], B = ax[v], b0 = P.length / 3;
    for (const a of A) for (const b of B) {
      const p = [0, 0, 0]; p[k] = sg * H[k]; p[u] = a; p[v] = b;
      const q = p.map((x, j) => Math.max(-(H[j] - r), Math.min(H[j] - r, x))), n = V(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize();
      P.push(q[0] + n.x * r, q[1] + n.y * r, q[2] + n.z * r); N.push(n.x, n.y, n.z);
    }
    const m = B.length; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = b0 + i * m + j, b = a + m; sg > 0 ? I.push(a, b, b + 1, a, b + 1, a + 1) : I.push(a, b + 1, b, a, a + 1, b + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const qirra = (g, deg = 38) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv"); return toCreasedNormals(g, deg * Math.PI / 180); };

// Aylanma jism, oʻqi z. prof: [[r, z], ...] orqadan oldinga (tashqi tomoni). tish: [soni, chuqurligi, z0, z1]
export function tokar(prof, seg = 72, tish = null) {
  const P = [], I = [], n = prof.length; if (tish) seg = tish[0] * 4;
  for (const [r, z] of prof) for (let i = 0; i < seg; i++) {
    let R = r; if (tish && z >= tish[2] && z <= tish[3] && i % 4 > 1) R -= tish[1];
    const a = i / seg * Math.PI * 2; P.push(Math.cos(a) * R, Math.sin(a) * R, z);
  }
  for (let k = 0; k < n - 1; k++) for (let i = 0; i < seg; i++) { const a = k * seg + i, b = k * seg + (i + 1) % seg; I.push(a, b, b + seg, a, b + seg, a + seg); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return qirra(g, tish ? 25 : 38);
}
// Silindr (oʻqi z, markazda), qirrasi pahlangan
export const slr = (r, h, b = 0.6, seg = 48) => tokar([[0.001, -h / 2], [r - b, -h / 2], [r - b * 0.3, -h / 2 + b * 0.3], [r, -h / 2 + b], [r, h / 2 - b], [r - b * 0.3, h / 2 - b * 0.3], [r - b, h / 2], [0.001, h / 2]], seg);
export const tishli = (r, h, soni, chuq, b = 0.6) => tokar([[0.001, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [r, h / 2 - b], [r - b, h / 2], [0.001, h / 2]], 0, [soni, chuq, -h / 2 + b * 0.9, h / 2 - b * 0.9]);
export const gumbaz = (r, bal, seg = 48) => { const R = (r * r + bal * bal) / (2 * bal), p = []; for (let i = 0; i <= 10; i++) { const a = Math.asin(r / R) * (1 - i / 10); p.push([Math.max(0.001, Math.sin(a) * R), Math.cos(a) * R - (R - bal)]); } return tokar(p, seg); };

export function tortShakl(w, h, r, super_ = 1) {
  const s = new T.Shape(), x = w / 2, y = h / 2, n = 10, pt = [];
  for (const [cx, cy, a0] of [[x - r, y - r, 0], [-x + r, y - r, 1], [-x + r, -y + r, 2], [x - r, -y + r, 3]])
    for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * Math.PI / 2, c = Math.cos(a), q = Math.sin(a), e = 2 / super_; pt.push(new T.Vector2(cx + Math.sign(c) * Math.abs(c) ** (e / 2) * r, cy + Math.sign(q) * Math.abs(q) ** (e / 2) * r)); }
  s.setFromPoints(pt); return s;
}
// Shaklni choʻzish (z boʻyicha markazda)
export function choz(shape, d, bev = 0.6, seg = 3, max = 0, egri = 12) {
  const g = new T.ExtrudeGeometry(shape, { depth: Math.max(0.01, d - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: seg, curveSegments: egri });
  g.translate(0, 0, -d / 2 + bev); let q = qirra(g, 40); if (max) q = new TessellateModifier(max, 5).modify(q); return q;
}
// Egri yoʻl boʻylab toʻsin. yoʻl xy tekislikda; w: yoʻlga koʻndalang, d: z boʻyicha
export function tosin(yol, w, d, r = 3, n = 28) {
  const c = new T.CatmullRomCurve3(yol.map(p => V(p[0], p[1], p[2] || 0)), false, "centripetal"), sh = tortShakl(w, d, r).getPoints(1), m = sh.length, P = [], I = [];
  const W = typeof w === "number" ? () => 1 : w;
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), a = c.getTangentAt(t); a.normalize(); const N = V(-a.y, a.x, 0).normalize(); for (const q of sh) P.push(p.x + N.x * q.x * W(t), p.y + N.y * q.x * W(t), p.z + q.y); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, a + m, b + m, a, b + m, b); }
  for (const [k, s] of [[0, 1], [n, -1]]) { const p = c.getPointAt(k / n), id = P.length / 3; P.push(p.x, p.y, p.z); for (let j = 0; j < m; j++) { const a = k * m + j, b = k * m + (j + 1) % m; s > 0 ? I.push(id, a, b) : I.push(id, b, a); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return qirra(g, 40);
}
export const tekis = (w, h) => { const g = new T.PlaneGeometry(w, h); g.userData.uvli = true; return g; };
export const yumTekis = (w, h, r, k = 1) => { const g = new T.ShapeGeometry(tortShakl(w, h, r, k)), p = g.attributes.position, u = []; for (let i = 0; i < p.count; i++) u.push(p.getX(i) / w + .5, p.getY(i) / h + .5); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.userData.uvli = true; return g; };
export const doira = r => { const g = new T.CircleGeometry(r, 64); g.userData.uvli = true; return g; };
export const halqaT = (r0, r1) => { const g = new T.RingGeometry(r0, r1, 96, 1); g.userData.uvli = true; return g; };
export const nusxa = (g) => { const c = g.clone(); c.userData = { ...g.userData }; return c; };

// Bitta model: hamma qism bitta meshga yigʻiladi
export class Model {
  constructor(nom) { this.nom = nom; this.q = []; }
  add(g, mat, { p = [0, 0, 0], r = [0, 0, 0], s = 1, uv = null, kind = 0, soyasiz = false } = {}) {
    g = nusxa(g); const m = new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), typeof s === "number" ? V(s, s, s) : V(...s)); g.applyMatrix4(m);
    if (m.determinant() < 0) { const ix = g.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } else { const P = g.attributes; for (const k in P) { const A = P[k], n = A.itemSize; for (let i = 0; i < A.count; i += 3) for (let j = 0; j < n; j++) { const t = A.array[i * n + j]; A.array[i * n + j] = A.array[(i + 1) * n + j]; A.array[(i + 1) * n + j] = t; } } } }
    this.q.push({ g, mat, uv, kind, soyasiz }); return this;
  }
  yig() {
    const P = [], N = [], C = [], M = [], U = [], I = [], S = [];
    for (const { g, mat, uv, kind, soyasiz } of this.q) {
      let h = g; if (!h.index) { if (!uv) h.deleteAttribute("uv"); h = mergeVertices(h, 1e-3); }
      const b = P.length / 3, p = h.attributes.position, n = h.attributes.normal, u = h.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        P.push(p.getX(i), p.getY(i), p.getZ(i)); const nn = V(n.getX(i), n.getY(i), n.getZ(i)).normalize(); N.push(nn.x, nn.y, nn.z);
        C.push(mat[0], mat[1], mat[2]); M.push(mat[3], mat[4], mat[5] || 0, kind); S.push(soyasiz ? 1 : 0);
        if (uv && u) U.push(uv[0] + (uv[2] - uv[0]) * u.getX(i), uv[1] + (uv[3] - uv[1]) * (1 - u.getY(i))); else U.push(1, 1); // atlasning boʻsh burchagi
      }
      const ix = h.index.array; for (let i = 0; i < ix.length; i++) I.push(ix[i] + b);
    }
    return { nom: this.nom, P, N, C, M, U, I, S };
  }
}
