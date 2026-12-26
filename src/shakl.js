// Suyuq shisha shakllari: SDF -> surface nets -> silliq mesh (tayyor 3D fayl yuklanmaydi).
import { BufferGeometry, BufferAttribute } from "three";

const { sqrt, abs, max, min, hypot, atan2, PI } = Math;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const seg = (x, y, ax, ay, bx, by) => {
  const px = x - ax, py = y - ay, dx = bx - ax, dy = by - ay;
  const t = max(0, min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
  return hypot(px - dx * t, py - dy * t);
};
const ring = (x, y, cx, cy, r) => abs(hypot(x - cx, y - cy) - r);
const tube = (d2, z, r) => sqrt(d2 * d2 + z * z) - r;

const Q = 0.27, U = 0.62;
export const HARF = {
  b: { sdf: (x, y, z) => smin(tube(seg(x, y, -U, 0, -U, 1.45), z, Q), tube(ring(x, y, 0, 0, U), z, Q), 0.2), box: [-1, 1, -1, 1.85], w: 1.78 },
  e: {
    sdf: (x, y, z) => {
      const a = atan2(y, x) * 180 / PI, r = 294;
      const ang = a < 0 ? a + 360 : a;
      const e = r * PI / 180;
      const arc = ang <= r ? ring(x, y, 0, 0, U) : min(hypot(x - U, y), hypot(x - U * Math.cos(e), y - U * Math.sin(e)));
      return smin(tube(arc, z, Q), tube(seg(x, y, -U + 0.1, 0.04, U - 0.02, 0.04), z, Q * 0.74), 0.12);
    }, box: [-1, 1, -1, 1], w: 1.78
  },
  w: {
    sdf: (x, y, z) => {
      const s = (a, b, c, d) => tube(seg(x, y, a, b, c, d), z, Q);
      return smin(smin(s(-0.92, 0.62, -0.46, -0.62), s(-0.46, -0.62, 0, 0.5), 0.16), smin(s(0, 0.5, 0.46, -0.62), s(0.46, -0.62, 0.92, 0.62), 0.16), 0.16);
    }, box: [-1.3, 1.3, -1, 1], w: 2.38
  },
  ".": { sdf: (x, y, z) => hypot(x, y + 0.6, z) - 0.31, box: [-0.4, 0.4, -1, -0.2], w: 0.62 }
};

const rbox = (x, y, z, a, b, c, r) => {
  const qx = abs(x) - a + r, qy = abs(y) - b + r, qz = abs(z) - c + r;
  return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r;
};
// Doʻkon sumkasi: tepasi toraygan yumshoq quti va ikki dasta
export const SUMKA = {
  sdf: (x, y, z) => {
    const k = 1 - (y + 0.3) * 0.09;
    const body = rbox(x / k, y + 0.38, z / k, 0.98, 1.05, 0.46, 0.24);
    const h = (zz) => tube(y > 0.62 ? ring(x, y, 0, 0.62, 0.46) : min(abs(abs(x) - 0.46) + max(0.4 - y, 0), 9), z - zz, 0.085);
    return smin(body, min(h(0.24), h(-0.24)), 0.1);
  }, box: [-1.25, 1.25, -1.6, 1.35], z: 0.62
};
// Play tugmasi
export const PLAY = {
  sdf: (x, y, z) => {
    const s = 0.86, k = 1.7320508;
    let px = abs(y) - s, py = x + s / k;
    if (px + k * py > 0) { const t = px; px = (t - k * py) / 2; py = (-k * t - py) / 2; }
    px -= max(-2 * s, min(0, px));
    const d2 = -hypot(px, py) * Math.sign(py);
    return hypot(max(d2, 0), max(abs(z) - 0.08, 0)) + min(max(d2, abs(z) - 0.08), 0) - 0.34;
  }, box: [-1.1, 1.6, -1.4, 1.4], z: 0.55
};

export function shakl({ sdf, box, z = 0.36 }, cell = 0.05) {
  const [x0, x1, y0, y1] = box, z0 = -z;
  const nx = Math.ceil((x1 - x0) / cell) + 1, ny = Math.ceil((y1 - y0) / cell) + 1, nz = Math.ceil(2 * z / cell) + 1;
  const v = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1);
  const I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[I(i, j, k)] = sdf(x0 + i * cell, y0 + j * cell, z0 + k * cell);
  const pos = [], nor = [], tri = [], E = 1e-3;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) {
      if (c & (1 << a)) continue;
      const d = c | (1 << a);
      const p = v[I(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))], q = v[I(i + (d & 1), j + (d >> 1 & 1), k + (d >> 2))];
      if (p < 0 === q < 0) continue;
      const t = p / (p - q);
      sx += (c & 1) + (a === 0 ? t : 0); sy += (c >> 1 & 1) + (a === 1 ? t : 0); sz += (c >> 2) + (a === 2 ? t : 0); n++;
    }
    if (!n) continue;
    let x = x0 + (i + sx / n) * cell, y = y0 + (j + sy / n) * cell, zz = z0 + (k + sz / n) * cell, gx, gy, gz;
    for (let r = 0; r < 2; r++) {
      gx = sdf(x + E, y, zz) - sdf(x - E, y, zz); gy = sdf(x, y + E, zz) - sdf(x, y - E, zz); gz = sdf(x, y, zz + E) - sdf(x, y, zz - E);
      const l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      const d = max(-cell, min(cell, sdf(x, y, zz))); x -= gx * d; y -= gy * d; zz -= gz * d;
    }
    id[I(i, j, k)] = pos.length / 3; pos.push(x, y, zz); nor.push(gx, gy, gz);
  }
  const quad = (a, b, c, d, f) => { if (min(a, b, c, d) < 0) return; f ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = v[I(i, j, k)] < 0;
    if (s !== v[I(i + 1, j, k)] < 0) quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], s);
    if (s !== v[I(i, j + 1, k)] < 0) quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], s);
    if (s !== v[I(i, j, k + 1)] < 0) quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], s);
  }
  // uchburchaklar tashqariga qarasin
  { const [a, b, c] = [tri[0] * 3, tri[1] * 3, tri[2] * 3], e = (i, j) => [pos[j] - pos[i], pos[j + 1] - pos[i + 1], pos[j + 2] - pos[i + 2]], u = e(a, b), w = e(a, c);
    if ((u[1] * w[2] - u[2] * w[1]) * nor[a] + (u[2] * w[0] - u[0] * w[2]) * nor[a + 1] + (u[0] * w[1] - u[1] * w[0]) * nor[a + 2] < 0) for (let i = 0; i < tri.length; i += 3) { const t = tri[i]; tri[i] = tri[i + 1]; tri[i + 1] = t; } }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setIndex(tri);
  return g;
}
