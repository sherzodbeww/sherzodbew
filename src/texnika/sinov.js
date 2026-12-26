import { WebGLRenderer, Scene, PerspectiveCamera, TextureLoader, LinearSRGBColorSpace, ColorManagement } from "three";
import META from "./meta.json";
import META2 from "./meta2.json";
import { yukla, texnikaMat, jism } from "../texnika.js";
ColorManagement.enabled = false;
window.tayyor = (async () => { const M = Object.assign(await yukla("../../3d/texnika.gz", META), await yukla("../../3d/sahna.gz", META2).catch(() => ({}))), t = await new TextureLoader().loadAsync("../../3d/atlas.webp"); t.anisotropy = 8; t.flipY = false; t.needsUpdate = true;
  const r = new WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = LinearSRGBColorSpace; r.setClearColor(0x3b1a8f); const cam = new PerspectiveCamera(30, 1, .1, 50); cam.position.z = 6.4;
  window.ol = (nom, ry, rx = 0, W = 460, z = 1, qop = 1.9) => { r.setSize(W, W); const s = new Scene(), mt = texnikaMat({ value: t }); const b = { fx30: 138, iphone: 148, macbook: 330, qopqoq: 330, lark: 125, larktx: 32, rs4: 421, ronin: 421 }[nom] ?? ({dokon:205,shisha:205,bino:80,belgi:34,bir:4,qb:2.2,qe:2.2,qw:2.2,qalpoq:3.2,archa:36})[nom] ?? 400, o = jism(M, nom, mt, 2.9 / b * z, nom !== "macbook"); if (nom === "macbook") { const q = jism(M, "qopqoq", mt, 2.9 / b * z, false); q.position.set(0, 5.6 * 2.9 / b * z, -109 * 2.9 / b * z); q.rotation.x = H - qop; o.add(q); o.position.y = -.7; } if (nom === "ronin") { const k = 2.9 / b * z, f = jism(M, "fx30", mt, k, false), c = M.ronin.c; f.children[0].position.x -= c[0] * k; f.position.set(0, (304 - c[1]) * k, -c[2] * k); o.add(f); } s.add(o); o.rotation.set(rx, ry, 0); r.render(s, cam); return c.toDataURL("image/png"); }; return 1; })();
const H = Math.PI / 2;
