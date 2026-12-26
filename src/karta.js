// Rasm va video kartalar dastasi: buyum chetga suriladi, oʻrniga shisha ramkali kartalar keladi va skroll bilan almashadi
import { Group, Mesh, VideoTexture } from "three";

export function deka(b, { suratMat, telefon, rimGeo, cardGeo, shisha, navbat, isit, sm, mix, clamp }) {
  const g = new Group(), n = b.k.length, T = b.tomon || 1; b.g.add(g); g.visible = false; g.scale.setScalar(Math.max(1, b.en / 3.35));
  let L = null, sorov = false;
  const qur = () => {
    L = b.kartalar = b.k.map((el, i) => {
      if (el.dataset.orqa) { // ilova: ikkita iPhone, oldida bosh sahifa, orqasida Jarvis bilan jonli gaplashuv
        const k = new Group(), a = telefon(el.getAttribute("src"), 3.15), c = telefon(el.dataset.orqa, 3.15);
        a.position.set(-T * 0.62, -0.1, 0.35); c.position.set(T * 0.9, 0.16, -0.6); a.rotation.z = T * 0.03; c.rotation.set(0, -T * 0.16, -T * 0.05); k.add(c, a); g.add(k);
        return { eshik: a.eshik,  k, m: null, u: { uD: { value: 1 }, uK: a.uK }, v: null };
      }
      const v = el.tagName === "VIDEO", yotiq = el.width > el.height, w = yotiq ? 3.5 : 2.72, h = yotiq ? 2.1875 : 3.4;
      const k = new Group(), m = suratMat(v ? el.getAttribute("poster") : el.getAttribute("src"), w, h, 0.2, 0.03), c = new Mesh(cardGeo(w, h), m), r = shisha(rimGeo(w + 0.07, h + 0.07, 0.23, 0.062, 0.03), { pow: 0.16 });
      c.renderOrder = n - i; k.add(c, r); g.add(k);
      const x = { eshik: { m: c, w, h }, k, yotiq, m, u: m.uniforms, v: null };
      if (v) { // sahifadagi element yashirin turadi, oʻynaydigani alohida
        const e = document.createElement("video"); e.muted = true; e.loop = true; e.playsInline = true; e.setAttribute("muted", ""); e.setAttribute("playsinline", ""); e.preload = "none"; e.src = el.getAttribute("src");
        const t = new VideoTexture(e); t.flipY = false; t.generateMipmaps = false; x.v = e;
        e.addEventListener("playing", () => { const tay = () => { if (e.readyState >= 2 && e.currentTime > 0) x.u.map.value = t; else requestAnimationFrame(tay); }; tay(); });
      }
      return x;
    });
  };
  b.esh = () => L && L[n - 1].eshik;
  const oyna = (x, ha) => { if (!x.v || x.o === ha) return; x.o = ha; if (ha) x.v.play().catch(() => { x.o = false; x.rad = (x.rad || 0) + 1; if (x.rad > 3) x.v = null; }); else x.v.pause(); };
  const f1 = (q0, u, mx, vaqt) => {
    const q = q0 - b.i; if (q > -2.2 && q < 1.6) f1.tayyorla(true);
    if (L && Math.abs(q) < 1.1) L.forEach(x => { if (x.v && x.v.preload === "none") x.v.preload = "auto"; });
    const e = b.u0 ? sm(b.u0, b.u0 + 0.42, u) : 1, ket = b.u0 ? sm(b.u0 - 0.06, b.u0 + 0.30, u) : 0;
    b.in.position.set(T * ket * ket * 6.5, ket * 0.4, -ket * 2.5); b.in.visible = ket < 0.985;
    const kor = Math.abs(q) < 0.92 && e > 0.02; g.visible = !!L && kor; if (!L) return; if (!kor) { L.forEach(x => oyna(x, false)); return; }
    const a = clamp((u - b.u0 - 0.55) / 0.62, 0, n - 1), c = Math.min(Math.floor(a), n - 1), act = c + sm(0.22, 0.80, a - c), keldi = 1 - e, kir = sm(-0.9, -0.12, q);
    const tk = 1 - (b.ot || 0); g.rotation.set((-0.02 + Math.sin(vaqt * 0.5) * 0.012) * tk, (-T * 0.20 + q * 0.9 + Math.sin(vaqt * 0.42 + b.i) * 0.035 + mx * 0.16) * tk, 0);
    g.position.set(-T * 0.16 * Math.min(n - 1 - act, 1.6), -0.16, 0); g.scale.setScalar(Math.max(1, b.en / 3.35) * (b.u0 ? 1 : Math.max(0.02, 1 - Math.pow(1 - sm(-0.92, -0.3, q), 2)))); // dasta oʻrtada tursin
    L.forEach((x, i) => {
      const f = i - act, k = x.k; k.visible = f > -0.98; k.scale.setScalar(x.yotiq ? 1 - 0.28 * sm(0, 1, f) : 1);
      if (f >= 0) { const s = Math.min(f, 3) * mix(2.2, 1, b.u0 ? e : kir); k.position.set(T * s * 0.30 + T * keldi * 1.2, s * 0.17 - keldi * 5.5, 0.3 - s * 0.62 - keldi * 3); k.rotation.set(-keldi * 0.7, T * keldi * 0.5, 0); }
      else { const t = -f; k.position.set(T * t * t * 7.5, t * 0.5, 0.3 + t * 1.3); k.rotation.set(0, -T * t * 0.8, -T * t * 0.10); }
      x.u.uD.value = 1 - 0.42 * sm(0.1, 1.2, f);
      oyna(x, f > -0.8 && f < 0.9 && Math.abs(q) < 0.6);
    });
  };
  // Oldindan, sayt ochilgach bittalab quriladi; birdan sakralsa navbatsiz
  f1.tayyorla = tez => { if (sorov) return; sorov = true; navbat[tez ? "unshift" : "push"](() => { qur(); L.forEach(x => navbat.push(() => isit(x.k))); }); };
  f1.b = b; return f1;
}
