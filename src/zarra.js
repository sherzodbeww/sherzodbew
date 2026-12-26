// Zarralar: har bekatda boshqa belgi boʻlib yigʻiladi, oʻtishda girdob boʻlib kamera bilan uchadi, kursor va barmoqdan qochadi
import { Points, BufferGeometry, BufferAttribute, ShaderMaterial, Vector2, AdditiveBlending } from "three";

const TAU = Math.PI * 2;
// 200x200 tuvalda chiziladigan belgilar
const CHIZ = {
  bosh: x => { for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(100, 100, 94 - i * 17, 40 - i * 8, -0.35 + i * 0.06, 0, TAU); x.stroke(); } },
  dokon: x => { x.beginPath(); x.moveTo(52, 62); x.lineTo(148, 62); x.bezierCurveTo(186, 62, 196, 150, 172, 152); x.bezierCurveTo(152, 154, 144, 124, 128, 122); x.lineTo(72, 122); x.bezierCurveTo(56, 124, 48, 154, 28, 152); x.bezierCurveTo(4, 150, 14, 62, 52, 62); x.stroke(); x.fillRect(46, 88, 32, 8); x.fillRect(58, 76, 8, 32); [[142, 80], [156, 92], [128, 92], [142, 104]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 6, 0, TAU); x.fill(); }); },
  telefon: x => { x.beginPath(); x.roundRect(14, 46, 172, 108, 26); x.stroke(); x.beginPath(); x.moveTo(84, 74); x.lineTo(130, 100); x.lineTo(84, 126); x.closePath(); x.fill(); },
  kamera: x => { x.beginPath(); x.arc(100, 100, 88, 0, TAU); x.stroke(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, b = a + 1.95; x.beginPath(); x.moveTo(100 + Math.cos(a) * 88, 100 + Math.sin(a) * 88); x.lineTo(100 + Math.cos(b) * 40, 100 + Math.sin(b) * 40); x.stroke(); } },
  sabum: x => { [[8, 110, 30], [42, 70, 34], [80, 24, 40], [124, 56, 32], [160, 96, 32]].forEach(([a, b, w]) => { x.strokeRect(a, b, w, 178 - b); for (let y = b + 14; y < 168; y += 18) for (let q = a + 9; q < a + w - 5; q += 11) x.fillRect(q, y, 4, 7); }); },
  bir: x => { [[20, 140], [58, 112], [96, 84], [134, 54]].forEach(([a, b]) => { x.beginPath(); x.roundRect(a, b, 26, 180 - b, 7); x.stroke(); }); x.beginPath(); x.moveTo(16, 104); x.lineTo(74, 72); x.lineTo(104, 54); x.lineTo(176, 18); x.stroke(); x.beginPath(); x.moveTo(148, 14); x.lineTo(178, 16); x.lineTo(166, 44); x.stroke(); },
  umidjon: x => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 40 : 94; x[i ? "lineTo" : "moveTo"](100 + Math.cos(a) * r, 104 + Math.sin(a) * r); } x.closePath(); x.stroke(); },
  kurs: x => { x.beginPath(); x.moveTo(100, 38); x.lineTo(192, 80); x.lineTo(100, 122); x.lineTo(8, 80); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(46, 100); x.lineTo(46, 142); x.quadraticCurveTo(100, 176, 154, 142); x.lineTo(154, 100); x.stroke(); x.beginPath(); x.moveTo(176, 88); x.lineTo(176, 140); x.stroke(); x.beginPath(); x.arc(176, 148, 7, 0, TAU); x.fill(); },
  ai: x => { x.beginPath(); x.roundRect(52, 52, 96, 96, 18); x.stroke(); x.beginPath(); x.roundRect(78, 78, 44, 44, 10); x.stroke(); for (let i = 0; i < 5; i++) { const q = 64 + i * 18; [[q, 52, q, 20], [q, 148, q, 180], [52, q, 20, q], [148, q, 180, q]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.beginPath(); x.arc(c, d, 4, 0, TAU); x.fill(); }); } },
  ustozlar: x => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, r = i % 2 ? 52 : 96, b = 0.24; x.beginPath(); x.moveTo(100 + Math.cos(a - b) * 20, 100 + Math.sin(a - b) * 20); x.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); x.lineTo(100 + Math.cos(a + b) * 20, 100 + Math.sin(a + b) * 20); x.stroke(); } x.beginPath(); x.arc(100, 100, 64, 0, TAU); x.stroke(); },
  odamlar: x => { [[100, 70, 22, 44], [44, 88, 17, 34], [156, 88, 17, 34]].forEach(([a, b, r, w]) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.stroke(); x.beginPath(); x.arc(a, b + r + w + 6, w, Math.PI, TAU); x.stroke(); }); },
  texnika: x => { x.beginPath(); x.roundRect(20, 76, 160, 98, 12); x.stroke(); x.save(); x.translate(20, 72); x.rotate(-0.22); x.beginPath(); x.roundRect(0, -26, 160, 24, 6); x.stroke(); for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(14 + i * 32, -2); x.lineTo(28 + i * 32, -26); x.stroke(); } x.restore(); x.beginPath(); x.moveTo(20, 100); x.lineTo(180, 100); x.stroke(); },
  insta: x => { x.beginPath(); x.moveTo(100, 176); x.bezierCurveTo(-26, 96, 22, 12, 100, 62); x.bezierCurveTo(178, 12, 226, 96, 100, 176); x.stroke(); },
  aloqa: x => { x.beginPath(); x.arc(100, 100, 36, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(136, 66); x.lineTo(136, 116); x.bezierCurveTo(138, 146, 184, 140, 184, 96); x.bezierCurveTo(180, 44, 142, 14, 98, 16); x.bezierCurveTo(48, 18, 14, 56, 16, 104); x.bezierCurveTo(20, 156, 62, 190, 112, 184); x.lineTo(146, 172); x.stroke(); }
};

export function zarralar(B, N, uT, uRes) {
  const T = document.createElement("canvas"); T.width = T.height = 200; const x = T.getContext("2d", { willReadFrequently: true });
  let ur = 11; const r = () => (ur = (ur * 16807) % 2147483647) / 2147483647;
  const bel = B.map(b => {
    x.clearRect(0, 0, 200, 200); x.fillStyle = x.strokeStyle = "#fff"; x.lineWidth = 5; x.lineJoin = x.lineCap = "round"; (CHIZ[b.n] || CHIZ.bosh)(x);
    const d = x.getImageData(0, 0, 200, 200).data, q = []; for (let i = 0; i < 40000; i++) if (d[i * 4 + 3] > 120) q.push(i);
    const o = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const k = q[(r() * q.length) | 0]; o[i * 2] = ((k % 200) + r() - 100) / 100; o[i * 2 + 1] = (100 - ((k / 200) | 0) - r()) / 100; }
    return o;
  });
  const g = new BufferGeometry(), a = new BufferAttribute(new Float32Array(N * 3), 3), b = new BufferAttribute(new Float32Array(N * 3), 3), s = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { s[i * 3] = r(); s[i * 3 + 1] = r(); s[i * 3 + 2] = r(); }
  g.setAttribute("position", a); g.setAttribute("b", b); g.setAttribute("s", new BufferAttribute(s, 3));
  const u = { uT, uRes, uM: { value: 0 }, uK: { value: new Vector2(9, 9) }, uKc: { value: 0 }, uAsp: { value: 1 }, uA: { value: 1 }, uOld: { value: 0 }, uZ: { value: 1 } };
  const m = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: u,
    vertexShader: `attribute vec3 b,s;uniform float uT,uM,uKc,uAsp,uA,uOld,uZ;uniform vec2 uRes,uK;varying float a;varying vec3 c;
    void main(){float k=clamp(uM*1.5-s.x*.5,0.,1.);k=k*k*(3.-2.*k);float q=sin(3.14159*k);
      vec3 p=mix(position,b,k);float g=s.y*6.2832+k*5.+uT*.25,R=2.2+3.4*s.z;
      p.xy=mix(p.xy,mix(position.xy,b.xy,k)*.35+vec2(cos(g),sin(g))*R,q*.95);
      p+=vec3(sin(uT*.8+s.x*40.),cos(uT*.7+s.y*40.),sin(uT*.6+s.z*40.))*(.035+.10*step(.90,s.z));
      if(s.z>.955)p+=(s-.5)*vec3(5.,4.,2.); // bir nechtasi erkin uchib yuradi
      vec4 w=viewMatrix*vec4(p,1.);float z=max(-w.z,.05);vec4 P=projectionMatrix*w;
      vec2 n=P.xy/P.w,d=(n-uK)*vec2(uAsp,1.);float l=length(d),f=exp(-l*l*11.)*uKc;vec2 y=d/max(l,.01);P.xy+=(y*.17+vec2(-y.y,y.x)*.07)*f*P.w/vec2(uAsp,1.);
      gl_Position=P;float o=.55+.45*sin(uT*(1.+s.x*2.)+s.y*50.);
      a=o*uA*smoothstep(30.,18.,z)*smoothstep(.8,2.6,z)*(1.+f*1.2)*smoothstep(uOld-.6,uOld,z);c=mix(vec3(.74,.56,1.),vec3(1.,.90,1.),s.y*s.y+f*.6)*1.5;
      gl_PointSize=clamp(uRes.y*uZ*(.022+.030*s.x*s.x)/z*3.6,2.4,uRes.y*.022);}`,
    fragmentShader: "precision highp float;varying float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float k=exp(-d*d*3.6)*smoothstep(1.,.75,d);gl_FragColor=vec4(c*k*a,k*a);}" }));
  m.frustumCulled = false; m.renderOrder = -30;
  let ol = -1, kal = "";
  const joyla = (at, i, tik) => { const o = B[i], z = bel[i], c = o.zar || (o.zar = {}), v = at.array; for (let j = 0; j < N; j++) { v[j * 3] = o.x + (c.x || 0) + z[j * 2] * c.o; v[j * 3 + 1] = o.y + (c.y || 0) + z[j * 2 + 1] * c.o; v[j * 3 + 2] = o.z - c.z + Math.sin(z[j * 2] * 3 + i) * 0.35; } at.needsUpdate = true; };
  return { m, u, yur(q, tik) { // q: uzluksiz bekat raqami
    const i = Math.max(0, Math.min(B.length - 2, Math.floor(q))), k = i + (tik ? "t" : "k"); if (k !== kal) { kal = k; ol = i; joyla(a, i); joyla(b, i + 1); } u.uM.value = Math.max(0, Math.min(1, q - i)); }, qayta() { kal = ""; } };
}
