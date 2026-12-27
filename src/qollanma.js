// Yoʻriqnoma: 3D iPhone ekranida saytning oʻzi qanday ishlashi koʻrsatiladi (surish, rasmni bosish, menyu)
import { CanvasTexture, Group } from "three";

const EN = 440, BOY = 944, DAVR = 9.6;
const sil = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const orasi = (a, b, t) => sil((t - a) / (b - a));

export function qollanma({ telefon, boy, qatorlar }) {
  const g = new Group(), tel = telefon("video/dokon-ish.webp", boy); g.add(tel);
  const c = document.createElement("canvas"); c.width = EN; c.height = BOY; const x = c.getContext("2d");
  const t = new CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = 1006; // LinearFilter
  const rasm = ["video/dokon-ish.webp", "video/ronin.webp", "img/odam/umidjon-nazarov.webp"].map(s => { const i = new Image(); i.src = s; return i; });
  const quti = (X, Y, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); };
  const chet = (X, Y, w, h, r, f, q = 3) => { x.strokeStyle = f; x.lineWidth = q; x.beginPath(); x.roundRect(X, Y, w, h, r); x.stroke(); };

  function sahifa(i, y) {
    if (y < -BOY || y > BOY) return;
    const X = 52, Y = y + 178, w = EN - 104, h = 440, m = rasm[i];
    x.save(); x.beginPath(); x.roundRect(X, Y, w, h, 40); x.clip(); x.fillStyle = "#5b2bd0"; x.fillRect(X, Y, w, h);
    if (m.complete && m.naturalWidth) { const k = Math.max(w / m.naturalWidth, h / m.naturalHeight); x.drawImage(m, X + (w - m.naturalWidth * k) / 2, Y + (h - m.naturalHeight * k) / 2, m.naturalWidth * k, m.naturalHeight * k); }
    x.restore(); chet(X, Y, w, h, 40, "rgba(214,196,255,.9)", 6);
    quti(30, y + 690, EN - 60, 168, 40, "rgba(30,10,82,.62)"); chet(30, y + 690, EN - 60, 168, 40, "rgba(255,255,255,.4)");
    quti(62, y + 726, [210, 240, 190][i], 26, 13, "#fff"); quti(62, y + 774, 300, 14, 7, "rgba(228,217,255,.6)"); quti(62, y + 804, 230, 14, 7, "rgba(228,217,255,.6)");
  }
  function barmoq(X, Y, a, bos) {
    if (a < 0.01) return; x.globalAlpha = a; const r = 40 - bos * 9;
    x.fillStyle = "rgba(255,255,255,.34)"; x.beginPath(); x.arc(X, Y, r + 14, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.arc(X, Y, r * 0.72, 0, 7); x.fill(); x.globalAlpha = 1;
  }
  const halqa = (X, Y, k) => { if (k <= 0 || k >= 1) return; x.globalAlpha = 1 - k; x.strokeStyle = "#fff"; x.lineWidth = 6; x.beginPath(); x.arc(X, Y, 34 + k * 90, 0, 7); x.stroke(); x.globalAlpha = 1; };

  function chiz(v) {
    const f = x.createLinearGradient(0, 0, EN * 0.5, BOY); f.addColorStop(0, "#3a13a6"); f.addColorStop(0.5, "#6a2fe0"); f.addColorStop(1, "#250b6e"); x.fillStyle = f; x.fillRect(0, 0, EN, BOY);
    // 0-4.2 ikki marta surish, 4.2-6.9 odam rasmini bosish, 6.9-9.6 menyu
    const joy = orasi(0.7, 1.5, v) + orasi(2.7, 3.5, v) - 2 * orasi(8.0, 8.9, v);
    for (let i = 0; i < 3; i++) sahifa(i, (i - joy) * BOY);
    // odam rasmi bosilganda Instagram belgisi chiqadi
    const ig = orasi(5.35, 5.75, v) * (1 - orasi(6.7, 7.0, v)); if (ig > 0.01) {
      const r = 74 * (0.6 + 0.4 * ig) * (1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (v - 5.35) / 0.6)) * Math.PI)), Y = 398; x.globalAlpha = ig; const q = x.createLinearGradient(EN / 2 - r, Y + r, EN / 2 + r, Y - r); q.addColorStop(0, "#feda75"); q.addColorStop(0.35, "#fa7e1e"); q.addColorStop(0.65, "#d62976"); q.addColorStop(1, "#5b51d8");
      quti(EN / 2 - r, Y - r, r * 2, r * 2, r * 0.46, q); const e = r * 0.58; chet(EN / 2 - e, Y - e, e * 2, e * 2, e * 0.55, "#fff", 9); x.beginPath(); x.arc(EN / 2, Y, e * 0.48, 0, 7); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(EN / 2 + e * 0.55, Y - e * 0.55, 6, 0, 7); x.fill(); x.globalAlpha = 1;
    }
    // menyu
    const mb = orasi(7.6, 7.8, v) * (1 - orasi(9.0, 9.4, v));
    quti(26, 74, EN - 52, 76, 38, "rgba(40,14,108,.72)"); chet(26, 74, EN - 52, 76, 38, "rgba(255,255,255,.45)");
    quti(46, 100, 62, 24, 12, "#fff"); if (mb > 0.01) quti(126, 84, 92, 56, 28, `rgba(255,255,255,${0.3 * mb})`);
    for (let i = 0; i < 3; i++) { quti(138 + i * 92, 100, 68, 9, 4, "rgba(255,255,255,.9)"); quti(144 + i * 92, 116, 54, 9, 4, "rgba(255,255,255,.9)"); }
    // barmoq
    for (const s of [0, 2]) { const u = v - s; barmoq(EN * 0.62, 760 - 400 * orasi(0.65, 1.25, u), orasi(0.25, 0.5, u) * (1 - orasi(1.25, 1.55, u)), orasi(0.45, 0.65, u)); }
    barmoq(EN * 0.5, 430, orasi(4.6, 4.95, v) * (1 - orasi(5.4, 5.7, v)), orasi(5.1, 5.25, v) * (1 - orasi(5.3, 5.45, v))); halqa(EN * 0.5, 430, (v - 5.2) / 0.6);
    barmoq(172, 122, orasi(7.1, 7.4, v) * (1 - orasi(8.0, 8.3, v)), orasi(7.6, 7.72, v) * (1 - orasi(7.8, 7.95, v))); halqa(172, 122, (v - 7.7) / 0.6);
  }

  let v = 0, kech = 1, bor = false, qator = -1; chiz(0);
  return { g, tel, yur(dt, faol) {
    if (!faol) { if (bor) { bor = false; v = 0; } return; }
    if (!bor) { bor = true; kech = 1; }
    v = (v + dt) % DAVR; kech += dt; if (kech < 0.03) return; kech = 0; // sekundiga 30 kadr yetadi
    chiz(v); t.needsUpdate = true; const m = tel.eshik.m.material.uniforms.map; if (m.value !== t) m.value = t;
    const q = v < 4.2 ? 0 : v < 6.9 ? 1 : 2; if (q !== qator) { qator = q; qatorlar.forEach((e, i) => e.classList.toggle("hozir", i === q)); }
  } };
}
