// Butun sayt bitta uzluksiz kamera uchishi: skroll = kamera yoʻli.
// Yigʻish: npm i three@0.188 esbuild; esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=sayt.js
// 1-qatlam fon va buyumlar, 2-qatlam shisha buyumlar, 3-qatlam HTML panellar ostidagi shisha.
// Shisha kichik nusxa kadrni (rA, rB) sindirib koʻrsatadi, asosiy kadr esa bir oʻtishda chiziladi.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, ShaderMaterial,
  PlaneGeometry, SphereGeometry, TubeGeometry, CatmullRomCurve3, CurvePath, LineCurve3, QuadraticBezierCurve3,
  Vector2, Vector3, Vector4, LinearFilter, LinearMipmapLinearFilter, ColorManagement,
  LinearSRGBColorSpace, DoubleSide, MirroredRepeatWrapping, NormalBlending, HalfFloatType, Texture, WebGLRenderTarget
} from "three";
import { HARF, shakl } from "./shakl.js";
import { yukla, texnikaMat, jism } from "./texnika.js";
import { deka } from "./karta.js";
import { tolqinlar, halqa, eshikU, eshikKadr, ESHIK, TAU } from "./otish.js";
import { BIR } from "./bir.js";
import { zarralar } from "./zarra.js";
import { ustozlar } from "./ustoz.js";
import { qiziq, harflab } from "./qiziq.js";
import { qollanma } from "./qollanma.js";
import { toxtash, joylari } from "./toxta.js";
import { ekran, oynalar, birLogo, robotMat, nuqtaQor, vizir, tovush, belgiMat, yorliqTex, chiroqlar } from "./sahna.js";
import META from "./texnika/meta.json";
import META2 from "./texnika/meta2.json";

ColorManagement.enabled = false;
const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const sm5 = t => t * t * t * (t * (t * 6 - 15) + 10);

function oddiy() { root.classList.remove("d3", "tayyor"); }

try { boshla(); } catch (e) { console.warn("3D ochilmadi, oddiy koʻrinish:", e && e.message); oddiy(); }

function boshla() {
  if (!root.classList.contains("d3")) return;
  const canvas = $("#sahna"), stage = $("#stage"), run = $("#run");
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance", stencil: false });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setClearColor(0x1a0a4a, 1);
  const scene = new Scene();
  const cam = new PerspectiveCamera(36, 1, 0.1, 90);

  // ---------- umumiy uniformlar ----------
  const uTex = { value: null }, uTexB = { value: null }, uKam = { value: 0 }, uKamB = { value: 0 }, uRes = { value: new Vector2(1, 1) }, uT = { value: 0 }, uDpr = { value: 1 };
  const ENV = `
  vec3 env(vec3 d){
    vec3 c=mix(vec3(.16,.05,.42),vec3(.62,.44,1.),smoothstep(-.3,1.,d.y));
    c+=vec3(1.25,1.2,1.35)*smoothstep(.80,.96,dot(d,normalize(vec3(-.55,.72,.42))));
    c+=vec3(.95,.55,1.2)*smoothstep(.90,.99,dot(d,normalize(vec3(.85,-.05,.5))));
    c+=vec3(.35,.45,1.1)*smoothstep(.86,.98,dot(d,normalize(vec3(.1,-.9,.4))));
    return c;
  }`;
  const GLASS_V = `varying vec3 vN,vV;varying float vY;
  void main(){vec3 p=position,n=normal;
    vec4 m=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vV=-m.xyz;vY=p.y;gl_Position=projectionMatrix*m;}`;
  const GLASS_F = `precision highp float;uniform sampler2D uTex;uniform vec2 uRes;uniform float uPow,uLod,uA,uKam;uniform vec3 uTint;varying vec3 vN,vV;varying float vY;${ENV}
  void main(){
    vec3 v=normalize(vV),n=normalize(vN);if(dot(n,v)<0.)n=-n;
    float nv=max(dot(n,v),0.),fr=pow(1.-nv,2.6);
    vec2 uv=gl_FragCoord.xy/uRes,o=-n.xy*uPow*(.25+.75*(1.-nv))*vec2(uRes.y/uRes.x,1.);
    vec3 c;float L=max(uLod-uKam,0.);
    c.r=textureLod(uTex,uv+o,L).r;c.g=textureLod(uTex,uv+o*1.09,L).g;c.b=textureLod(uTex,uv+o*1.2,L).b;
    c=c*uTint*1.12+vec3(.055,.04,.09);
    float ich=smoothstep(.92,.45,nv)*(1.-smoothstep(.45,.12,nv)); // qirra ichidagi toʻq halqa
    c*=1.-.42*ich;
    vec2 k=normalize(vec2(.55,-.8));float qarshi=pow(max(dot(n.xy,k),0.),3.)*(1.-fr*.5); // yorugʻlik shishadan oʻtib qarshi tomonda yigʻiladi
    c+=vec3(.62,.42,1.)*qarshi*.62;
    vec3 r=reflect(-v,n);c=mix(c,env(r),clamp(.04+fr*.85,0.,1.));
    // studiya chirogʻi aksi: ikki boʻlakli deraza
    vec3 e=normalize(vec3(-.52,.74,.43)),a=normalize(cross(e,vec3(0.,1.,0.))),b=cross(a,e);
    vec2 w=vec2(dot(r,a),dot(r,b))/max(dot(r,e),.001);
    float der=dot(r,e)>0.?smoothstep(.34,.29,abs(w.x))*smoothstep(.20,.16,abs(w.y))*smoothstep(.012,.03,abs(w.x+.04)):0.;
    c=mix(c,vec3(1.),der*.82);
    gl_FragColor=vec4(c,uA);
  }`;
  const glass = ({ pow = 0.16, lod = 0.6, tint = [0.96, 0.90, 1.04] } = {}) => new ShaderMaterial({
    uniforms: { uTex, uRes, uT, uKam, uPow: { value: pow }, uLod: { value: lod }, uA: { value: 1 }, uTint: { value: new Vector3(...tint) } },
    vertexShader: GLASS_V, fragmentShader: GLASS_F
  });
  const G = 1; // shisha qatlami
  const shisha = (geo, opt) => { const m = new Mesh(geo, glass(opt)); m.layers.set(G); return m; };

  // ---------- fon ----------
  // Fon kichik tuvalda hisoblanadi (u baribir yumshoq), ekranga donador qilib yoyiladi
  const fonT = new WebGLRenderTarget(480, 300, { type: HalfFloatType, depthBuffer: false });
  const bg = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uT, uS: { value: 0 }, uAsp: { value: 1 }, uP: { value: new Vector2() }, uK: { value: 0 }, uW: { value: new Vector4() } },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",
    fragmentShader: `precision highp float;varying vec2 v;uniform float uT,uS,uAsp,uK;uniform vec2 uP;uniform vec4 uW;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
    float lenta(vec2 p,float s,float w){float y=p.y+sin(p.x*1.1+uT*.10+uS*1.3+s)*.34+sin(p.x*2.3-uT*.13+s*2.+uS)*.13;return exp(-pow(y/w,2.));}
    void main(){
      vec2 p=(v-.5)*vec2(min(uAsp,1.9),1.)*1.5+uP;
      float k=uK;
      vec3 deep=mix(vec3(.085,.028,.25),vec3(.13,.03,.30),k),mid=mix(vec3(.31,.115,.80),vec3(.42,.12,.80),k),hi=vec3(.66,.47,1.);
      float g=smoothstep(1.15,-.15,length(p-vec2(sin(uS*.9)*.35,.12)));
      vec3 c=mix(deep,mid,g*.92);
      float a=lenta(p*mat2(.9,-.43,.43,.9),0.,.20),b=lenta(p*mat2(.8,.6,-.6,.8),2.4,.09),d=lenta(p*mat2(.98,.17,-.17,.98)-vec2(0.,.45),4.1,.05);
      c+=hi*a*.26+vec3(.78,.50,1.)*b*.24+vec3(.9,.8,1.)*d*.20;
      // bekatga xos naqsh: yorugʻ doiralar, nurlar, halqalar, toʻlqinlar
      if(uW.x>.01)for(int i=0;i<10;i++){float f=float(i),r=.06+.15*h(vec2(f,5.));vec2 q=p-vec2(h(vec2(f,1.))-.5,h(vec2(f,7.))-.5)*vec2(2.7,1.9)-vec2(sin(uT*(.10+.1*h(vec2(f,3.)))+f),cos(uT*.09+f*2.))*.24;float l=length(q);
        c+=mix(vec3(.42,.22,1.),vec3(1.,.42,.95),h(vec2(f,9.)))*(smoothstep(r,r*.80,l)*.13+smoothstep(.030,.0,abs(l-r*.90))*.16)*uW.x;}
      if(uW.y>.01){vec2 q=p-vec2(sin(uT*.08)*.2,.98);float a2=atan(q.x,-q.y);c+=vec3(.70,.46,1.)*pow(.5+.5*sin(a2*10.+uT*.22)*sin(a2*6.3-uT*.16),2.)*exp(-length(q)*.75)*.62*uW.y;}
      if(uW.z>.01){float l=length(p-vec2(.1,.02));c+=vec3(.62,.36,1.)*pow(.5+.5*sin(l*16.-uT*1.1),7.)*exp(-l*1.0)*.42*uW.z;}
      if(uW.w>.01)for(int i=0;i<4;i++){float f=float(i),y=p.y+.72-f*.17-sin(p.x*(1.7+f*.5)+uT*(.24+f*.07)+f*1.7)*.11;c+=mix(vec3(.30,.12,.85),vec3(.95,.45,1.),f/3.)*(smoothstep(.0,-.22,y)*smoothstep(-.5,-.1,y)*.16+exp(-pow(y*34.,2.))*.42)*uW.w;}
      c*=1.-.38*smoothstep(.45,1.25,length((v-.5)*vec2(1.25,1.5)));
      gl_FragColor=vec4(c,1.);
    }`
  }));
  bg.frustumCulled = false;
  const fon = new Mesh(bg.geometry, new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { m: { value: fonT.texture } }, vertexShader: bg.material.vertexShader,
    fragmentShader: "precision highp float;varying vec2 v;uniform sampler2D m;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}void main(){gl_FragColor=vec4(texture2D(m,v).rgb+(h(gl_FragCoord.xy)-.5)/160.,1.);}" }));
  fon.frustumCulled = false; fon.renderOrder = -100; scene.add(fon);

  // ---------- rasm tekisligi ----------
  const RV = `varying vec2 v;uniform float uBend;void main(){v=uv;vec3 p=position;p.z-=p.x*p.x*uBend;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  // Rasm alohida oqimda ochiladi, videokartaga navbat bilan bittadan uzatiladi: skroll qotmaydi
  const navbat = [];
  const oqi1 = async src => { const b = await (await fetch(src)).blob(); return createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" }).catch(() => createImageBitmap(b)); };
  const tex = (src, keldi, xato) => {
    const t = new Texture(); t.anisotropy = maxAniso; t.flipY = false;
    const ol = n => oqi1(src).then(x => { t.image = x; t.needsUpdate = true; navbat.push(() => { renderer.initTexture(t); keldi && keldi(); }); if (xato) navbat.pop()(); }).catch(() => n < 3 ? setTimeout(() => ol(n + 1), n * 700) : xato && xato());
    ol(1); return t;
  };
  const paydo = []; // rasm kelganda ohista koʻrinadi
  const ochib = (u) => () => paydo.push(u);
  const suratMat = (src, w, h, r = 0.16, bend = 0.05) => { const uK = { value: 0 }; return new ShaderMaterial({
    side: DoubleSide, transparent: true,
    uniforms: { ...eshikU(uRes), uK, map: { value: tex(src, ochib(uK)) }, uW: { value: new Vector2(w, h) }, uR: { value: r }, uBend: { value: bend }, uD: { value: 1 } },
    vertexShader: RV,
    fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D map;uniform vec2 uW;uniform float uR,uD,uK;${ESHIK}
    void main(){vec2 p=(v-.5)*uW,q=abs(p)-uW*.5+uR;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uR;
      float a=1.-smoothstep(-fwidth(d),fwidth(d)*.5,d);if(a<.01)discard;
      vec3 c=texture2D(map,vec2(v.x,1.-v.y)).rgb;float l=dot(c,vec3(.3,.59,.11));
      c=mix(vec3(l),c,.90);c=mix(c*vec3(.95,.90,1.08)+vec3(.045,.018,.11)*(1.-l),c,.35);
      if(!gl_FrontFacing)c=mix(vec3(.20,.08,.50),c*vec3(.45,.32,.85),.45);
      c=eshik(mix(vec3(.30,.13,.70),c,uD*uK));
      gl_FragColor=vec4(c,a);}`
  }); };
  const cardGeo = (w, h) => new PlaneGeometry(w, h, 16, 1);
  function rimGeo(w, h, r, t, bend = 0.05) {
    const x = w / 2, y = h / 2, P = (a, b) => new Vector3(a, b, 0), c = new CurvePath();
    c.add(new LineCurve3(P(-x + r, y), P(x - r, y))); c.add(new QuadraticBezierCurve3(P(x - r, y), P(x, y), P(x, y - r)));
    c.add(new LineCurve3(P(x, y - r), P(x, -y + r))); c.add(new QuadraticBezierCurve3(P(x, -y + r), P(x, -y), P(x - r, -y)));
    c.add(new LineCurve3(P(x - r, -y), P(-x + r, -y))); c.add(new QuadraticBezierCurve3(P(-x + r, -y), P(-x, -y), P(-x, -y + r)));
    c.add(new LineCurve3(P(-x, -y + r), P(-x, y - r))); c.add(new QuadraticBezierCurve3(P(-x, y - r), P(-x, y), P(-x + r, y)));
    const pts = c.getSpacedPoints(120); pts.pop();
    pts.forEach(p => { p.z = -p.x * p.x * bend; });
    return new TubeGeometry(new CatmullRomCurve3(pts, true, "centripetal"), 160, t, 12, true);
  }

  // Qor dekabr-fevralda, bayram bezagi 1-dekabrdan 20-yanvargacha: keyin sayt oʻzi oddiy holatiga qaytadi
  const BUGUN = new Date(), OY = BUGUN.getMonth(), QISH = OY === 11 || OY < 2, BAYRAM = OY === 11 || (OY === 0 && BUGUN.getDate() <= 20);

  // ---------- bekatlar ----------
  // tomon: +1 buyum oʻngda matn chapda, -1 aksi, 0 markazda. en: buyum eni (kamera masofasi shundan).
  const B = [
    { n: "bosh", tomon: 0, en: 4.3, z: 0, x: 0, y: 0, turish: 0.25 },
    { n: "haqida", tomon: -1, en: 3.0, bo: 4.9, z: -17, x: -3.2, y: 0.2, qosh: 1 },
    { n: "dokon", tomon: 1, en: 3.5, bo: 4.75, z: -34, x: 3.4, y: -0.3 },
    { n: "telefon", tomon: -1, en: 3.0, bo: 4.1, z: -50, x: -3.2, y: 0.9 },
    { n: "kamera", tomon: 1, en: 3.0, bo: 4.75, z: -66, x: 3.0, y: -0.4 },
    { n: "sabum", tomon: -1, en: 4.0, bo: 4.4, z: -83, x: -3.6, y: 0.5 },
    { n: "bir", tomon: 1, en: 4.0, keng: 4.8, z: -99, x: 3.2, y: -0.4 },
    { n: "umidjon", tomon: -1, en: 3.4, z: -115, x: -3.2, y: 0.6 },
    { n: "kurs", tomon: 1, en: 3.4, bo: 4.2, z: -131, x: 3.2, y: -0.5 },
    { n: "ai", tomon: -1, en: 4.1, bo: 4.1, z: -147, x: -3.0, y: 0.3 },
    { n: "ustozlar", tomon: 0, en: 3.3, bo: 4.7, z: -165, x: 0, y: 0, turish: 2.3 },
    { n: "odamlar", tomon: 0, en: 3.5, bo: 4.15, z: -190, x: 0, y: 0, turish: 8.3, r: 3.3 },
    { n: "texnika", tomon: 0, en: 3.7, z: -214, x: 0, y: 0, turish: 2.4, r: 2.9 },
    { n: "insta", tomon: 1, en: 2.6, bo: 4.25, z: -232, x: 3.2, y: 0.2 },
    { n: "aloqa", tomon: 0, en: 5.4, z: -250, x: 0, y: 0, turish: 0.35 }
  ];
  // Fon: [rang ohangi, doiralar, nurlar, halqalar, toʻlqinlar]
  const FON = { bosh: [0.5, 0, 0.75, 0, 0.35], haqida: [0.7, 0, 0.5, 0, 0.5], dokon: [0.15, 0.9, 0, 0, 0], telefon: [0.9, 0, 0, 0, 1], kamera: [0.35, 1.1, 0, 0, 0], sabum: [0.1, 0, 0.9, 0, 0], bir: [0.75, 0, 0, 1, 0], umidjon: [1, 0.5, 0.7, 0, 0], kurs: [0.3, 0, 0, 0, 1], ai: [0.05, 0, 0, 1.1, 0], ustozlar: [0.85, 0, 1.25, 0, 0.3], odamlar: [0.45, 0.7, 0, 0, 0.4], texnika: [0.2, 0, 0, 0.9, 0], insta: [1, 0.9, 0, 0, 0.6], aloqa: [0.5, 0, 0.8, 0, 0.6] };
  const SON = B.length; let par = 0;
  B.forEach((b, i) => {
    b.i = i; b.par = par; if (!b.qosh) par++; // keyin qoʻshilgan bekat qolganlarining kompozitsiyasini oʻzgartirmaydi
    b.turish = b.turish ?? 0.32; b.el = $(`[data-bekat="${b.n}"]`);
    b.g = new Group(); b.g.position.set(b.x, b.y, b.z); scene.add(b.g);
    b.in = new Group(); b.g.add(b.in);
    // Rasm-videoli bekat uzunroq: avval buyum, keyin kartalar birma-bir
    const k = [...b.el.querySelectorAll("[data-karta]")]; b.mar = b.turish * (b.r || b.n === "ustozlar" ? 0.01 : 0.5); b.aw = b.qur = 9;
    if (k.length) { b.k = k; b.u0 = b.n === "kurs" ? 0 : b.turish; b.turish = b.u0 + 0.75 + (k.length - 1) * 0.62; if (!b.u0) b.mar = 0.3; }
  });
  const bek = n => B.find(b => b.n === n), OD = bek("odamlar"), TE = bek("texnika"), US = bek("ustozlar");

  // 0. Bosh: shisha "bew." harflari va Sherzodning rasmi
  const HGEO = {}; for (const k in HARF) HGEO[k] = shakl(HARF[k], 0.05);
  const harflar = (parent) => {
    const g = new Group(); let x = 0; const list = [];
    for (const k of ["b", "e", "w", "."]) {
      const m = shisha(HGEO[k], { pow: 0.2, lod: 0.5 }); x += HARF[k].w / 2; m.userData.x = x; x += HARF[k].w / 2 + (k === "w" ? 0.02 : 0.08); list.push(m); g.add(m);
    }
    list.forEach(m => { m.userData.x -= x / 2; m.position.x = m.userData.x; });
    parent.add(g); return { g, list, en: x };
  };
  const bosh = bek("bosh"), h0 = harflar(bosh.in);
  h0.g.position.set(0, 0.55, -1.9);
  // Rasm tekis va doim kameraga qaraydi: yuz hech qachon choʻzilmaydi
  const odamMat = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { map: { value: null }, uA: { value: 1 } },
    vertexShader: "varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D map;uniform float uA;void main(){
      vec4 t=texture2D(map,v);float y=1.-v.y,a=t.a*smoothstep(.02,.32,y)*uA;if(a<.004)discard;
      vec3 c=t.rgb;c=mix(c,c*vec3(.52,.34,.98)+vec3(.05,.01,.16),(1.-smoothstep(.0,.46,y))*.75);
      float ich=textureLod(map,v,4.5).a,q=smoothstep(.97,.50,ich); // orqadagi violet nur chetdan oʻraydi
      c=1.-(1.-c)*(1.-vec3(.46,.22,.95)*q*.62);
      gl_FragColor=vec4(c,a);}`
  });
  const EN = 4.15, odam = new Mesh(new PlaneGeometry(EN, EN * 860 / 1080), odamMat);
  odam.position.set(0, -0.12, 0); odam.renderOrder = 5; bosh.in.add(odam);

  // 1. Doʻkon: javon, peshtaxta va montaj ochiq turgan kompyuter
  const dokon = new Group(), DK = 4.0 / 202, monitor = ekran(); bek("dokon").in.add(dokon); dokon.position.y = -2.0;
  monitor.scale.setScalar(DK); monitor.position.set(28 * DK, 71 * DK, 33.45 * DK); monitor.rotation.x = -0.05; dokon.add(monitor);
  // 2. Telefon
  const tel = new Group(), telO = new Group(), telK = new Group(); tel.add(telO, telK); bek("telefon").in.add(tel);
  telO.position.set(0.58, -0.08, 0.42); telK.position.set(-0.62, 0.1, -0.42);
  // 3. Kamera Ronin ustida, atrofida vizir ramkasi
  const fx = new Group(), RK = 3.75 / 385, viz = vizir(); fx.position.y = -1.72; bek("kamera").in.add(fx, viz);
  const ringGeo = (r, t) => { const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; p.push(new Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); } return new TubeGeometry(new CatmullRomCurve3(p, true), 140, t, 14, true); };

  // 4. SABUM binosi: haqiqiy rasmi boʻyicha. Avval karkas koʻtariladi, keyin oynalar oʻrnatiladi, oxirida yozuv yonadi
  const bino = new Group(), BK = 3.7 / 72, oyna = oynalar(uT), belM = belgiMat(), belgi = new Group(); bek("sabum").in.add(bino); bino.position.y = -1.95; bino.scale.setScalar(BK); bino.add(oyna, belgi);

  // 4b. BIR Group: shisha belgi
  const birB = new Group(), birH = [[1.98, 0.075, 0], [2.36, 0.045, 0]].map(([r, t, z]) => { const m = shisha(ringGeo(r, t), { pow: 0.2 }); m.position.z = z; birB.add(m); return m; }); birB.add(birLogo(BIR, uT)); bek("bir").in.add(birB);

  // 5. Umidjon Nazarov: reels ramkalari
  const reel = [];
  { const w = 2.3, h = 2.875, rg = rimGeo(w + 0.1, h + 0.1, 0.24, 0.085), gg = bek("umidjon").in;
    const p = new Mesh(cardGeo(w, h), suratMat("img/odam/umidjon-nazarov.webp", w, h, 0.18)); p.position.z = 0.35; gg.add(p);
    for (let i = 0; i < 3; i++) { const r = shisha(rg, { pow: 0.16 }); r.userData.i = i; gg.add(r); reel.push(r); } reel.p = p; }
  // 6. Kurs: play
  // 7. AI yordamchi: robot va uning agentlari
  const RANG = [[0.36, 0.20, 0.95], [0.86, 0.26, 0.62], [0.16, 0.52, 0.95], [0.98, 0.55, 0.20], [0.20, 0.68, 0.52]], shar = new SphereGeometry(1, 72, 54);
  const robot = new Group(), rTana = new Group(), rm = robotMat({ uTex, uRes, uT, uKam }, ENV, RANG[0]), rJism = new Mesh(shar, rm), ovoz = tovush(uT); rJism.layers.set(G); rTana.add(rJism); robot.add(rTana, ovoz); bek("ai").in.add(robot);
  const agent = ["Montaj", "Content", "Progrev", "Research"].map((nom, i) => { const g = new Group(), mt = robotMat({ uTex, uRes, uT, uKam }, ENV, RANG[i + 1]), m = new Mesh(shar, mt); m.scale.setScalar(0.3); m.layers.set(G); g.add(m); bek("ai").in.add(g); return { g, m, mt, nom, i }; });
  let sakra = 9; bek("ai").sakra = () => { sakra = 0; };

  // 9b. Instagram: sahifasi haqiqiy iPhone ekranida
  // Haqiqiy iPhone modeli, ekranida berilgan surat; model kelguncha ekranning oʻzi turadi
  let telModel = null; const telKut = [];
  function telefon(src, boy) {
    const g = new Group(), k = boy / 147.5, m = suratMat(src, 66.4 * k, 142.4 * k, 10.4 * k, 0), e = new Mesh(new PlaneGeometry(66.4 * k, 142.4 * k), m); e.position.z = 4.7 * k; g.add(e); g.uK = m.uniforms.uK; g.eshik = { m: e, w: 66.4 * k, h: 142.4 * k };
    telModel ? telModel(g, k) : telKut.push([g, k]); return g;
  }
  const insta = new Group(); bek("insta").in.add(insta);
  insta.add(telefon($("[data-ekran]").getAttribute("src"), 4.0));

  // 0b. Yoʻriqnoma: iPhone ekranida sayt qanday ishlashi koʻrsatiladi
  const qol = qollanma({ telefon, boy: 3.9, qatorlar: $$("#haqida li") }); bek("haqida").in.add(qol.g); bek("haqida").esh = () => qol.tel.eshik;

  // Kartalar: bekatga yaqinlashganda quriladi, video faqat koʻrinib turganda oʻynaydi
  const dekalar = B.filter(b => b.k).map(b => deka(b, { suratMat, telefon, rimGeo, cardGeo, shisha, navbat, isit: x => isit(x), sm, mix, clamp }));

  // 8. Odamlar spirali
  const KW = 2.0, KH = 2.5, QADAM = Math.PI * 2 / 8.6, PAST = 0.5;
  const spiral = new Group(), odamlar = $$("#odamlar .odam").map((a, i) => {
    const g = new Group(), m = new Mesh(cardGeo(KW, KH), suratMat(a.dataset.rasm, KW, KH, 0.17, 0.07));
    g.add(m); spiral.add(g); return { a, g, m, i };
  });
  { const rg = rimGeo(KW + 0.07, KH + 0.07, 0.2, 0.062, 0.07); odamlar.forEach(o => { const r = shisha(rg, { pow: 0.14 }); r.position.z = 0.01; o.g.add(r); }); }
  bek("odamlar").in.add(spiral);

  const profil = $(".profil"), pk = $$(".pk"); let pkN = 0; // rasm ostidagi Instagram profili

  // 8b. Ustozlarim
  const ust = ustozlar($$("#ustozlar .odam"), { suratMat, shisha, ringGeo, uT, sm, mix }); US.in.add(ust.guruh);

  // 9. Texnika aylanasi
  const TQ = Math.PI * 2 / 5, aylana = new Group(), BUR = [-0.42, -0.35, -0.3, -0.45, 0.42]; // har birining eng chiroyli burchagi
  const texnika = $$(".buyum").map((a, i) => { const g = new Group(), m = new Group(); g.add(m); aylana.add(g); return { a, g, m, i }; });
  // 3D modellar sahifa ochilgandan keyin yuklanadi
  const uAt = { value: null }, tMat = texnikaMat(uAt), qopqoq = new Group(), txlar = [];
  const qosh = (ota, bola) => navbat.push(() => { isit(bola); ota.add(bola); });
  const shMat = glass({ pow: 0.10, lod: 0.3 });
  const sahnaOl = async (urin = 1) => {
    try {
      const M = await yukla("3d/sahna.gz", META2), sh = (nom, mat, k, l) => { const j = jism(M, nom, mat, k, false); j.children[0].layers.set(l ?? 0); return j; };
      if (QISH) h0.list.concat(h1.list).forEach((m, j) => qosh(m, sh(["qb", "qe", "qw", "qn"][j % 4], tMat, 1)));
      qosh(dokon, sh("dokon", tMat, DK)); qosh(dokon, sh("shisha", shMat, DK, G)); if (QISH) qosh(dokon, sh("dokonq", tMat, DK));
      qosh(bino, sh("bino", tMat, 1)); if (QISH) qosh(bino, sh("binoq", tMat, 1)); { const j = sh("belgi", belM, 1); j.position.set(14.4, 67.3, 11.4); qosh(belgi, j); }
      if (BAYRAM) { const q = sh("qalpoq", tMat, 0.62); q.position.set(0.10, 0.74, 0); q.rotation.set(-0.12, 0.3, -0.16); qosh(rTana, q);
        archalar.forEach(a => qosh(a, sh("archa", tMat, 1))); }
    } catch (e) { if (urin < 3) setTimeout(() => sahnaOl(urin + 1), 1500 * urin); else console.warn("Sahna kelmadi:", e && e.message); }
  };
  const texnikaOl = async (urin = 1) => {
    try {
      const [M, at] = await Promise.all([yukla("3d/texnika.gz", META), oqi1("3d/atlas.webp")]);
      const t = new Texture(at); t.flipY = false; t.anisotropy = maxAniso; t.needsUpdate = true; uAt.value = t; navbat.push(() => renderer.initTexture(t));
      const a = jism(M, "iphone", tMat, 3.35 / 147.5), b = jism(M, "iphone", tMat, 3.35 / 147.5); b.rotation.y = Math.PI; qosh(telO, a); qosh(telK, b);
      telModel = (g, k) => qosh(g, jism(M, "iphone", tMat, k, false)); telKut.splice(0).forEach(x => telModel(...x));
      { const r = jism(M, "ronin", tMat, RK, false), c = jism(M, "fx30", tMat, RK, false); c.position.y = 304 * RK; r.add(c); qosh(fx, r); }
      const k = [2.75 / 138, 2.95 / 421, 2.55 / 125, 2.75 / 147.5, 2.75 / 313], N = ["fx30", "rs4", "lark", "iphone", "macbook"];
      texnika.forEach((x, i) => { const j = jism(M, N[i], tMat, k[i], i !== 4); if (i === 0) j.position.y = -0.25; if (i === 1) j.position.y = -0.2;
        if (i === 2) { j.position.y = -0.42; for (const s of [-1, 1]) { const q = jism(M, "larktx", tMat, k[2]); q.userData.s = s; txlar.push(q); j.add(q); } }
        if (i === 4) { const q = jism(M, "qopqoq", tMat, k[4], false); q.position.set(0, 5.6 * k[4], -109 * k[4]); qopqoq.add(q); qopqoq.q = q; j.add(q); j.position.y = -0.95; }
        qosh(x.m, j); });
    } catch (e) { if (urin < 3) setTimeout(() => texnikaOl(urin + 1), 1500 * urin); else console.warn("3D modellar kelmadi:", e && e.message); }
  };
  const supa = shisha(ringGeo(2.9, 0.12), { pow: 0.2 }); supa.rotation.x = Math.PI / 2; supa.position.y = -1.75;
  bek("texnika").in.add(aylana, supa);

  // 10. Aloqa
  const h1 = harflar(bek("aloqa").in); h1.g.position.set(0, 0.7, 0);
  const archalar = [0, 1].map(() => { const g = new Group(); bek("aloqa").in.add(g); return g; }), gir = BAYRAM ? chiroqlar(uT) : null; if (gir) h1.g.add(gir);

  // Qor kamera atrofida aylanib turadi (bitta chizish); qishdan keyin mayda chang boʻlib qoladi
  const qor = nuqtaQor(QISH ? 1500 : 420, uT, uRes, QISH); scene.add(qor);

  // Eshiklar: bekatning oxirgi kartasi, ekrani yoki halqasi keyingi sahnaga olib oʻtadi
  const ot = tolqinlar({ value: null });
  for (const n of ["bosh", "texnika"]) { const b = bek(n), h = b.hal = halqa(n === "bosh" ? 1.75 : 1.6, { shisha, ringGeo, uRes }); h.g.position.set(0, n === "bosh" ? 0.25 : 0, n === "bosh" ? -0.9 : 0); b.g.add(h.g); b.esh = () => h; }
  bek("umidjon").esh = () => ({ m: reel.p, w: 2.3, h: 2.875 });
  US.esh = () => ({ m: ust.L[ust.L.length - 1].m, w: ust.D, h: ust.D, r: 1 });
  OD.esh = () => ({ m: odamlar[odamlar.length - 1].m, w: KW, h: KH });
  const zar = zarralar(B, Math.min(innerWidth, innerHeight) < 600 ? 1700 : 3200, uT, uRes); scene.add(zar.m);

  // ---------- HTML ostidagi suyuq shisha ----------
  const uiGeo = new PlaneGeometry(2, 2);
  const panel = $$("[data-shisha]").map((el, i) => {
    const m = new Mesh(uiGeo, new ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending, side: DoubleSide,
      uniforms: { uTex: uTexB, uRes, uDpr, uKamB, uC: { value: new Vector2() }, uH: { value: new Vector2(1, 1) }, uR: { value: 20 }, uA: { value: 0 }, uTo: { value: el.dataset.shisha === "och" ? 0.0 : 0.46 }, uHov: { value: 0 } },
      vertexShader: "uniform vec2 uC,uH,uRes;uniform float uDpr;void main(){vec2 p=uC+position.xy*(uH+2.);vec2 n=p*uDpr/uRes*2.-1.;gl_Position=vec4(n.x,-n.y,0.,1.);}",
      fragmentShader: `precision highp float;uniform sampler2D uTex;uniform vec2 uRes,uC,uH;uniform float uDpr,uR,uA,uTo,uHov,uKamB;
      vec3 S(vec2 p,float l){vec2 u=p*uDpr/uRes;u.y=1.-u.y;return textureLod(uTex,u,max(l-uKamB,0.)).rgb;}
      void main(){
        vec2 P=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr,p=P-uC,q=abs(p)-uH+uR;
        float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uR;float al=smoothstep(.7,-.7,d);if(al<.004)discard;
        vec2 s=sign(p),n=(q.x>0.&&q.y>0.)?normalize(q+1e-4)*s:(q.x>q.y?vec2(s.x,0.):vec2(0.,s.y));
        float bz=min(26.,min(uH.x,uH.y)*.8),e=clamp(1.+d/bz,0.,1.),k=e*e*e;
        vec2 o=-n*k*bz*1.9;float l=log2(max(uDpr,1.))+mix(2.6,.4,e);
        vec3 c=vec3(0.);float w=mix(7.,1.,e);
        for(int i=0;i<5;i++){float a=float(i)*2.399;vec2 j=vec2(cos(a),sin(a))*w*sqrt(float(i)*.5);
          c+=vec3(S(P+o+j,l).r,S(P+o*1.08+j,l).g,S(P+o*1.17+j,l).b);}
        c/=5.;
        float to=uTo*(1.-.6*k);c=mix(c,vec3(.115,.04,.32),to);c=mix(c,vec3(1.),uTo<.01?.16+.10*uHov:.035+.05*uHov);
        float L=dot(n,normalize(vec2(-.55,-.83)));
        float r=smoothstep(-2.4,-.6,d);c+=r*(.16+.75*pow(max(L,0.),1.6)+.42*pow(max(-L,0.),2.6));
        c+=k*.10*max(L,0.);
        gl_FragColor=vec4(c,al*uA);
      }`
    }));
    m.frustumCulled = false; m.layers.set(2); m.renderOrder = 1000 + i; scene.add(m);
    const host = el.closest("[data-bekat]"), o = { el, m, u: m.material.uniforms, b: host ? B.find(b => b.el === host) : null, hov: 0, t: 0 };
    el.addEventListener("pointerenter", () => { o.t = 1; }); el.addEventListener("pointerleave", () => { o.t = 0; });
    return o;
  });

  // Menyu ichidagi taym-layn: har bekat bitta klip, oʻqish chizigʻi skroll bilan yuradi
  const lenta = $$(".lenta")[0], lb = lenta.children; let lentaW = 0;
  const lentaChiz = () => { const f = B.map(b => { const a = (b.s / jami * 100).toFixed(2), z = (Math.min(1, (b.s + b.turish + 0.8) / jami) * 100).toFixed(2); return `#fff ${a}% ${z}%,#0000 ${z}% calc(${z}% + 2px)`; }).join(","), m = `linear-gradient(90deg,${f})`; for (const e of [lb[0], lb[1]]) { e.style.maskImage = m; e.style.webkitMaskImage = m; } };

  // ---------- oʻlcham ----------
  let W = 1, H = 1, tik = false, sifat = 1, rA = null, rB = null, rC = null, jami = 1, segs = [];
  function masofa(b) {
    const asp = W / H, tan = Math.tan(cam.fov * Math.PI / 360), joy = tik ? 0.84 : (b.tomon ? 0.40 : 0.5);
    const byW = (tik && b.keng || b.en) / (2 * tan * asp * joy), byH = (b.bo || b.en * (tik ? 0.98 : 1.12)) / (2 * tan * (tik ? 0.62 : 0.86));
    return clamp(Math.max(byW, byH), 5.2, 13.5);
  }
  function tuval() { // tuval oʻlchamlari; sifat shu yerda moslashadi
    const cap = Math.sqrt((tik ? 2.4e6 : 3.6e6) / (W * H)), dpr = Math.max(Math.min(window.devicePixelRatio || 1, 2, Math.max(1, cap)) * sifat, Math.min(1, window.devicePixelRatio || 1) * 0.8);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); uDpr.value = dpr;
    const kA = Math.min(1, Math.sqrt(0.95e6 / (canvas.width * canvas.height))), kB = kA * 0.5;
    const yas = (r, k) => { const w = Math.max(2, Math.round(canvas.width * k)), h = Math.max(2, Math.round(canvas.height * k)); if (!r) return new WebGLRenderTarget(w, h, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }); r.setSize(w, h); return r; };
    rA = yas(rA, kA); rB = yas(rB, kB); uTex.value = rA.texture; uTexB.value = rB.texture; uKam.value = -Math.log2(kA); uKamB.value = -Math.log2(kB);
    if (!rC) rC = new WebGLRenderTarget(canvas.width, canvas.height, { samples: tik ? 0 : 4, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: MirroredRepeatWrapping, wrapT: MirroredRepeatWrapping }); else rC.setSize(canvas.width, canvas.height);
    ot.u.t.value = rC.texture; ot.u.asp.value = W / H; zar.u.uAsp.value = W / H;
    fonT.setSize(W > H ? 480 : 280, W > H ? 300 : 480);
  }
  function oqi() {
    W = stage.clientWidth; H = stage.clientHeight; tik = W / H < 0.92;
    cam.aspect = W / H; cam.fov = tik ? 44 : 36;
    tuval();
    bg.material.uniforms.uAsp.value = W / H;
    B.forEach(b => {
      b.d = masofa(b);
      const yon = b.tomon ? b.tomon * -0.9 : 0;
      b.P = new Vector3(b.x + yon, b.y + (b.par % 2 ? 0.35 : -0.15), b.z + (b.r || 0) + b.d);
      b.L = new Vector3(b.x, b.y, b.z);
      b.sx = tik ? 0 : b.tomon * -0.205; b.sy = tik ? (b.tomon ? 0.135 : 0) : 0;
    });
    if (tik) bosh.d = 8.6; bosh.P.z = bosh.z + bosh.d; bosh.sy = tik ? -0.045 : -0.015;
    if (tik) bek("kamera").sy = 0.105;
    { const r = US.el.querySelector(".panel").getBoundingClientRect(), t = (ust.D / 2 + 0.26) * H / (2 * US.d * Math.tan(cam.fov * Math.PI / 360)); US.sy = Math.min(tik ? -0.045 : -0.085, 0.5 - (r.bottom + t + 6) / H); } /* surat matnga tegmaydi */ { const t = OD.el.querySelector(".panel").getBoundingClientRect().bottom + 14, y = OD.el.querySelector(".profil").getBoundingClientRect().top - 16, tn = Math.tan(cam.fov * Math.PI / 360); OD.sy = 0.5 - (t + y) / 2 / H; const d = KH * 1.17 * H / (2 * tn * (y - t)); OD.d = clamp(Math.max(d, tik ? KW * 1.12 / (2 * tn * W / H * 0.72) : 0), 4.4, 13.5); OD.P.z = OD.z + OD.r + OD.d; } bek("aloqa").sy = tik ? 0.08 : 0.06; bek("texnika").sy = tik ? 0.02 : 0.045;
    if (tik || H < 720) for (const [n, bo] of [["haqida", 4.05], ["bir", 4.95], ["insta", 4.2]]) { // kichik ekranda ham menyu va matnga tegmaydi
      const b = bek(n), t = $("nav").getBoundingClientRect().bottom + 10, y = tik ? b.el.querySelector(".panel").getBoundingClientRect().top - 12 : H - 12, tn = Math.tan(cam.fov * Math.PI / 360), d = bo * H / (2 * tn * (y - t));
      if (d > b.d || (0.5 - b.sy) * H - bo * H / (4 * tn * b.d) < t) { b.d = Math.max(b.d, d); b.sy = 0.5 - (t + y) / 2 / H; b.P.set(b.x + (b.tomon ? b.tomon * -0.9 : 0), b.y, b.z + b.d); } }
    B.forEach(b => { // belgi matn tomonida, telefonda buyum ortida turadi
      const z = b.n === "ustozlar" ? 5.5 : 4.5 + (b.r || 0), D = b.d + (b.r || 0) + z, v = 2 * D * Math.tan(cam.fov * Math.PI / 360), w = v * W / H;
      b.zar = tik ? { x: 0, y: b.tomon ? 0.02 * v : 0.03 * v, o: Math.min(w * 0.47, v * 0.34), z } : { x: b.tomon ? -b.tomon * 0.43 * w : 0, y: 0, o: v * (b.tomon ? 0.40 : 0.44), z }; }); zar.qayta();
    const hs = tik ? 0.52 : 0.98; h0.g.scale.setScalar(hs); h0.g.position.y = tik ? 1.98 : 0.7;
    h1.g.scale.setScalar(tik ? 0.64 : 0.8);
    archalar.forEach((a, j) => { a.scale.setScalar(tik ? 0.066 - j * 0.020 : 0.092 - j * 0.026); a.position.set((j ? -1 : 1) * (tik ? 1.05 + j * 0.15 : 3.55 + j * 0.2), tik ? -5 : -1.9 + j * 0.1, tik ? -0.2 : -0.9); });
    segs = []; let s = 0;
    B.forEach((b, i) => { b.s = s; segs.push({ s, len: b.turish, i, t: 0 }); s += b.turish; if (i < SON - 1) { segs.push({ s, len: tik ? 0.9 : 1, i, t: 1 }); s += tik ? 0.9 : 1; } });
    jami = s; lentaChiz(); lentaW = lenta.clientWidth; run.style.height = (jami + 1) * H + "px";
    { const l = B.map(b => b === bosh ? [0] : b === B[SON - 1] ? [jami] : joylari(b, b === OD ? odamlar.length : b === US ? ust.L.length : b === TE ? texnika.length : 1)); B.forEach((b, i) => { b.bosh = l[i][0]; }); toxtat(l, H); }
    stage.classList.add("olchov");
    panel.forEach(p => { const r = p.el.getBoundingClientRect(); p.r = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 }; p.u.uR.value = Math.min(parseFloat(getComputedStyle(p.el).borderTopLeftRadius) || 0, r.height / 2, r.width / 2); });
    if (tik) { // telefonda archalar tugma bilan pastki yozuv orasidagi joyga aniq sigʻadi
      const o = bek("aloqa"), tep = panel.find(x => x.b === o).el.getBoundingClientRect().bottom + 16, past = o.el.querySelector("footer").getBoundingClientRect().top - 14;
      cam.position.copy(o.P); cam.up.set(0, 1, 0); cam.lookAt(o.L); cam.setViewOffset(W, H, o.sx * W, o.sy * H, W, H); cam.updateMatrixWorld();
      const Y = y => (0.5 - tmp.set(o.x, o.y + y, o.z).project(cam).y / 2) * H, y0 = Y(0), k = Y(-1) - y0, k1 = clamp((past - tep) / k / 35, 0.02, 0.07);
      archalar.forEach((a, j) => { a.scale.setScalar(k1 * (j ? 0.7 : 1)); a.position.y = -(past - y0) / k + k1 * 1.2; });
    }
    stage.classList.remove("olchov");
  }

  let kel = 0, zk = 0, zx = 9, zy = 9; const sil = m => m.userData.sil || (m.userData.sil = { y: 0, vy: 0, r: 0, vr: 0 }), rip = ot.u.rp.value; let ripN = 0;
  const orqaga = t => { const c = 1.35, x = clamp(t) - 1; return 1 + (c + 1) * x * x * x + c * x * x; }; // sal oʻtib ketib qaytadi
  // Skroll -> (bekat, ichki yoʻl)
  function joy(p) {
    let g = segs[0]; for (const x of segs) { if (p >= x.s) g = x; else break; }
    const t = clamp((p - g.s) / g.len);
    return g.t ? { b: g.i + mix(t, sm5(t), 0.92), ich: 1, i: g.i } : { b: g.i, ich: t, i: g.i };
  }
  const pick = i => B[clamp(i, 0, SON - 1)];

  // ---------- harakat ----------
  let p = null, vaqt = 0, mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5; } zx = e.clientX / W * 2 - 1; zy = 1 - e.clientY / H * 2; zk = 1; }, { passive: true });
  addEventListener("touchmove", e => { const t = e.touches[0]; zx = t.clientX / W * 2 - 1; zy = 1 - t.clientY / H * 2; zk = 1; }, { passive: true });
  const look = new Vector3(), tmp = new Vector3(), mar = new Vector3();
  // Bekatdagi tinch kamera; orqa: hali yetib kelmagan boʻlsa ancha orqada turadi
  function kamTinch(o, orqa = 0, yon = 1) { // yon: buyum avval eshik oʻrtasida, keyin oʻz tomoniga suriladi
    cam.position.set(o.P.x + mx * 0.9, o.P.y - my * 0.6, o.P.z + orqa); look.copy(o.L); cam.up.set(0, 1, 0); cam.lookAt(look); cam.setViewOffset(W, H, o.sx * W * yon, o.sy * H * yon, W, H); cam.updateMatrixWorld();
  }
  // Eshikka uchadigan kamera: masofa bir xil nisbatda qisqaradi, shuning uchun yaqinlashish bir tekis seziladi
  function kamEshik(o, k, x) {
    k.m.updateWorldMatrix(true, false); const E = k.m.matrixWorld.elements, s = Math.hypot(E[0], E[1], E[2]); mar.setFromMatrixPosition(k.m.matrixWorld);
    const tn = Math.tan(cam.fov * Math.PI / 360), as = W / H, hw = k.w / 2 * (k.s || s), hh = k.h / 2 * (k.s || s);
    const dE = (k.r ? hw / (tn * Math.hypot(1, as)) : Math.min(hh / tn, hw / (tn * as))) * 0.84, D0 = o.P.z - mar.z, D = D0 * Math.pow(dE / D0, mix(x, x * x, 0.55)), f = (D - dE) / (D0 - dE);
    cam.position.set(mix(mar.x, o.P.x + mx * 0.9, f), mix(mar.y, o.P.y - my * 0.6, f), mar.z + D); look.copy(mar).lerp(o.L, f); cam.up.set(0, 1, 0); cam.lookAt(look); cam.setViewOffset(W, H, o.sx * W * f, o.sy * H * f, W, H); cam.updateMatrixWorld();
    tmp.copy(mar).project(cam); const cx = tmp.x * 0.5 + 0.5, cy = tmp.y * 0.5 + 0.5, z = Math.max(0.05, D); eshikKadr.r.value.set(cx, cy, k.w / 2 * s / (2 * z * tn * as), k.h / 2 * s / (2 * z * tn));
  }
  const elUst = [...new Set(B.map(b => b.el))];
  function yorliq(list, act, q, kw, kh, near, near0) {
    for (const o of list) {
      const f = Math.abs(o.i - act), op = q > 0.45 ? 0 : (1 - sm(near - 0.45, near, f)) * (1 - sm(0.12, 0.4, q));
      if (op < 0.01) { if (o.on !== 0) { o.a.style.pointerEvents = "none"; o.a.style.opacity = 0; o.on = 0; } continue; }
      o.g.updateWorldMatrix(true, false); tmp.setFromMatrixPosition(o.g.matrixWorld);
const wz = cam.position.z - tmp.z, sc = H / (2 * Math.tan(cam.fov * Math.PI / 360) * wz);
      tmp.project(cam); const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H, s = o.a.style; s.opacity = op.toFixed(3);
      if (o.ov !== H + W) { o.ov = H + W; const z = H / (2 * Math.tan(cam.fov * Math.PI / 360) * near0); o.w = kw * z; o.h = kh * z; s.width = o.w.toFixed(1) + "px"; s.height = o.h.toFixed(1) + "px"; }
      s.transform = `translate3d(${(x - o.w / 2).toFixed(2)}px,${(y + kh * sc / 2 - o.h).toFixed(2)}px,0)`; s.pointerEvents = f < 1.2 ? "auto" : "none"; o.on = 1;
    }
  }

  // Harf turtilganda sakraydi, aylanadi va joyiga qaytadi
  function silk(m, dt) { const z = sil(m); if (Math.abs(z.vy) + Math.abs(z.vr) + Math.abs(z.y) + Math.abs(z.r) < 1e-3) return; const d = Math.min(dt, 0.033); z.vy += (-90 * z.y - 7 * z.vy) * d; z.y += z.vy * d; z.vr += (-34 * z.r - 4.2 * z.vr) * d; z.r += z.vr * d; m.position.y += z.y; m.position.z = z.y * 0.6; m.rotation.y += z.r; m.rotation.z = z.r * 0.12; }
  function kadr(dt) {
    const { b, ich, i } = joy(p); vaqt += dt; uT.value = vaqt;
    mx += (tx - mx) * Math.min(1, dt * 4); my += (ty - my) * Math.min(1, dt * 4);
    const fr = b - Math.floor(b + 1e-6), A = pick(Math.floor(b + 1e-6)), Z = pick(A.i + 1), k = sm5(clamp(fr)), ut = fr > 1e-4 && fr < TAU && A !== Z, ux = clamp(fr / TAU);

    const u = bg.material.uniforms; u.uS.value = b * 0.55 + (i === OD.i ? ich * 1.1 : 0); u.uP.value.set(mx * 0.12, -my * 0.08); { const a = FON[A.n], z = FON[Z.n], f = j => mix(a[j], z[j], k); u.uK.value = f(0); u.uW.value.set(f(1), f(2), f(3), f(4)); }

    kel += dt;
    for (const r of rip) r.z += dt;
    zar.yur(b, tik); zk *= Math.exp(-dt * 0.9); zar.u.uK.value.x += (zx - zar.u.uK.value.x) * Math.min(1, dt * 10); zar.u.uK.value.y += (zy - zar.u.uK.value.y) * Math.min(1, dt * 10); zar.u.uKc.value = zk;

    for (const d of dekalar) { const z = b - d.b.i; d.b.ot = z > 0 && z < TAU ? sm(0, 0.5, z / TAU) : 0; } for (const d of dekalar) d(d.b.i + yaq(b - d.b.i), i > d.b.i ? d.b.turish : i === d.b.i ? ich * d.b.turish : 0, mx, vaqt);
    for (const o of B) {
      o.q = b - o.i; const kor = o.kor3 = o.q > -0.9999 && o.q < TAU; if (o.hal) { const h = orqaga(clamp(o.q / TAU / 0.42)); o.hal.g.visible = o.q > 1e-4; o.hal.g.scale.setScalar(Math.max(0.001, h)); }
      o.g.visible = kor; if (!kor) continue;
      const q = o.hal && o.q > 0 ? ux * 0.8 : yaq(o.q);
      const kir = sm(-0.9, -0.12, q); // kirib kelish
      o.in.rotation.y = 0; o.in.scale.setScalar(o.r || o.i === 0 ? 1 : mix(0.02, 1, 1 - Math.pow(1 - sm(-0.9, -0.3, q), 2)));
      o.aw += dt; o.qur += dt; const ay = o.aw < 1.35 ? orqaga(o.aw / 1.35) * Math.PI * 2 : 0; const n = o.n, w = Math.sin(vaqt * 0.6 + o.i), og = o.tomon * -1;
      if (n === "bosh") {
        const t = sm(0.02, 0.62, q);
        h0.list.forEach((m, j) => { const s = m.userData.x < 0 ? -1 : 1; m.position.x = m.userData.x + s * t * (2.6 + j * 0.3); m.position.y = Math.sin(vaqt * 0.7 + j * 1.1) * 0.06 + t * (j % 2 ? 1.2 : -0.7); m.rotation.set(Math.sin(vaqt * 0.5 + j) * 0.07 - my * 0.25, Math.sin(vaqt * 0.42 + j * 0.8) * 0.13 + mx * 0.5 + t * s * 1.3, 0); const kk = 1 - orqaga((kel - 0.12 - j * 0.13) / 1.0); m.position.y += kk * 3.6; m.rotation.x += kk * 2.2; silk(m, dt); });
        odam.position.set(-t * t * 9 - t * 1.2, -0.12 - t * 0.5, t * 0.6); odam.quaternion.copy(cam.quaternion);
        odamMat.uniforms.uA.value = 1 - sm(0.30, 0.46, q);
      } else if (n === "haqida") { const tk = 1 - (o.q > 0 ? sm(0, 0.5, ux) : 0); qol.g.rotation.set((w * 0.02 - my * 0.08) * tk, (og * -0.24 + q * 1.4 + w * 0.05 + mx * 0.16) * tk, 0); qol.g.position.y = w * 0.03 * tk; qol.yur(dt, Math.abs(o.q) < 0.7); }
      else if (n === "dokon") { dokon.rotation.set(0.10 + w * 0.01, og * -0.36 + q * 1.5 + w * 0.05 + mx * 0.12, 0); monitor.material.uniforms.uS.value = vaqt * 0.05 + p * 0.55; }
      else if (n === "telefon") { tel.rotation.set(w * 0.03, 0.10 + q * 1.5 + w * 0.06, 0.05 - q * 0.2); telO.rotation.y = -0.30 + q * 1.2; telK.rotation.y = -0.38 - q * 1.0; tel.position.y = w * 0.05; }
      else if (n === "kamera") {
        fx.rotation.set(0.06, -0.42 + q * 2.3 + w * 0.06 + mx * 0.2, 0);
        const v = sm(-0.42, -0.02, q) * (1 - sm(0.10, 0.45, q)), s = mix(1.5, 1, sm(-0.42, -0.08, q)) + 0.02 * w; viz.position.set(-0.10, 1.12, 1.1); viz.scale.setScalar(s); viz.quaternion.copy(cam.quaternion); viz.material.uniforms.uA.value = v; viz.material.uniforms.uT.value = vaqt; viz.visible = v > 0.01;
      } else if (n === "sabum") {
        const qa = o.qur < 1.9 ? Math.min(q, mix(-0.95, 0.06, o.qur / 1.9)) : q;
        o.in.rotation.set(0.10, 0.42 + q * 0.95 + w * 0.02 + mx * 0.15, 0); o.in.scale.setScalar(1);
        const g = sm(-0.92, -0.38, qa); bino.scale.set(BK, BK * Math.max(0.01, 1 - Math.pow(1 - g, 3)), BK); oyna.material.uniforms.uOs.value = sm(-0.55, 0.02, qa); belgi.position.y = (1 - sm(-0.4, -0.08, qa)) * 26; belM.uniforms.uY.value = sm(-0.12, 0.05, qa);
      } else if (n === "bir") {
        birB.rotation.set(w * 0.03, 0.20 * og + q * 1.7 + w * 0.07 + mx * 0.3, 0); birH.forEach((m, j) => m.rotation.set(Math.sin(vaqt * 0.4 + j * 2) * (0.10 + j * 0.22), Math.cos(vaqt * 0.33 + j * 2) * (0.10 + j * 0.24), 0));
      } else if (n === "umidjon") {
        o.in.rotation.set(w * 0.03, og * 0.3 + q * 0.9 + w * 0.05, 0);
        reel.forEach((m, j) => { const s = mix(3.2, 0.95, kir); m.position.set(j * 0.34, j * 0.2, 0.36 - j * s); });
      } else if (n === "insta") { insta.rotation.set(w * 0.012, og * 0.10 + q * 2.6 + w * 0.025 + mx * 0.16, 0); insta.position.y = w * 0.03 - 0.12; }
      else if (n === "ai") {
        sakra += dt; const sk = sakra < 1.1 ? Math.abs(Math.sin(sakra / 1.1 * Math.PI * 2)) * (1 - sakra / 1.1) * 0.55 : 0, kx = tik || Math.abs(tx) + Math.abs(ty) < 0.02 ? Math.sin(vaqt * 0.7) * 0.5 : mx * 1.6 + 0.35, ky = tik ? Math.sin(vaqt * 0.43) * 0.25 : -my * 0.9;
        const yum = v => { const t = (vaqt * 0.27 + v) % 1; return t < 0.035 ? Math.abs(t / 0.0175 - 1) : 1; };
        robot.position.y = -0.12 + w * 0.05 + sk; rTana.rotation.set(-ky * 0.5, kx * 0.55 + (1 - kir) * 2.4, w * 0.04 + (sakra < 1.1 ? Math.sin(sakra * 11) * 0.12 : 0)); rm.uniforms.uKoz.value.set(kx * 0.16, ky * 0.14); rm.uniforms.uMig.value = yum(0); rm.uniforms.uKul.value += ((sakra < 2.2 ? 1 : 0) - rm.uniforms.uKul.value) * Math.min(1, dt * 9);
        agent.forEach(x => { const a = vaqt * 0.55 + x.i * 1.7, e = sm(-0.7 + x.i * 0.1, -0.15 + x.i * 0.05, q), sx = x.i % 2 ? 1 : -1, sy = x.i < 2 ? 1 : -1; x.g.position.set((sx * 1.52 + Math.cos(a) * 0.12) * e, (sy > 0 ? 1.12 : -0.92) * e + Math.sin(a) * 0.13 * e, (0.35 + Math.sin(a * 0.7) * 0.3) * e); x.m.rotation.set(sy * 0.12, -sx * 0.45 + Math.sin(vaqt * 0.8 + x.i) * 0.2, Math.sin(vaqt + x.i * 2) * 0.1); x.mt.uniforms.uMig.value = yum(0.2 + x.i * 0.19); if (x.y) x.y.quaternion.copy(cam.quaternion); });
      }
      else if (n === "ustozlar") {
        const ha = i === o.i ? ich : (b > o.i ? 1 : 0), u0 = ha * (ust.L.length - 1), c = Math.floor(u0), t = u0 - c; o.act = clamp(c + mix(t, sm(0.2, 0.8, t), 0.88) + (q < 0 ? q * 0.5 : 0), -1.5, ust.L.length - 1); ust.yur(o.act, q, vaqt, mx, tik);
      } else if (n === "odamlar" || n === "texnika") {
        const od = n === "odamlar", L = od ? odamlar : texnika, ha = i === o.i ? ich : (b > o.i ? 1 : 0), u0 = ha * (L.length - 1);
        const c = Math.floor(u0), t = u0 - c, act = clamp(c + mix(t, sm(0.18, 0.82, t), 0.85) + (q < 0 ? q * 0.7 : 0), -2, L.length - 1);
        const R = o.r * (od && tik ? 0.94 : 1), st = od ? QADAM : TQ; o.act = act;
        const ko = q < 0 ? -7 * (1 - sm(-0.95, -0.35, q)) : 7.5 * sm(0.04, 0.6, q);
        L.forEach(x => { const a = (x.i - act) * st; x.g.position.set(Math.sin(a) * R, (od ? (act - x.i) * PAST : 0) + ko, Math.cos(a) * R); x.g.rotation.y = a * (od ? 1 : 0.55) + mx * 0.15;
          const f = Math.abs(x.i - act); if (od) { x.m.material.uniforms.uD.value = mix(1, 0.5, sm(0.5, 2.6, f)); const s = (1 + 0.10 * (1 - sm(0, 0.9, f))) * (tik ? 1 - sm(4.0, 5.4, f) : 1); x.g.visible = s > 0.01; x.g.scale.setScalar(s); }
          else { const s = mix(0.52, 1, 1 - sm(0.1, 1.2, Math.min(f, 5 - f))); x.g.scale.setScalar(s); x.m.rotation.set(0.14, BUR[x.i] + (x.i - act) * 1.5 + Math.sin(vaqt * 0.5 + x.i) * 0.10 + (f < 0.6 ? ay : 0), 0);
            if (x.i === 4 && qopqoq.q) qopqoq.q.rotation.x = Math.PI / 2 - mix(0.03, 1.92, 1 - sm(0.12, 0.85, f)); }  });
        if (!od) { supa.position.y = -1.75 + ko; txlar.forEach(q => { const s = q.userData.s, k = 2.55 / 125; q.position.set((s < 0 ? -20 : 36) * k, (56 + Math.sin(vaqt * 0.9 + s) * 3) * k, 8 * k); q.rotation.set(-0.1 + Math.sin(vaqt * 0.6 + s) * 0.12, s * -0.35 + Math.sin(vaqt * 0.5 + s * 2) * 0.22, s * 0.12); }); }
      } else if (n === "aloqa") { archalar.forEach((a, j) => { a.rotation.y = vaqt * 0.10 * (j ? -1 : 1) + mx * 0.4; }); h1.list.forEach((m, j) => { const s = 1 - kir; m.position.x = m.userData.x * (1 + s * 1.4); m.position.y = Math.sin(vaqt * 0.7 + j * 1.1) * 0.07 + s * (j % 2 ? 2 : -2); m.rotation.set(-my * 0.3 + Math.sin(vaqt * 0.5 + j) * 0.08, Math.sin(vaqt * 0.42 + j * 0.8) * 0.16 + mx * 0.6 - s * 1.6, 0); silk(m, dt); }); }
      if (ay && n !== "texnika") o.in.rotation.y += ay;
    }

    for (let j = paydo.length; j--;) { paydo[j].value = Math.min(1, paydo[j].value + dt * 2.5); if (paydo[j].value === 1) paydo.splice(j, 1); }

    // HTML qatlam
    for (const o of B) {
      const op = o.q > 0 ? 1 - sm(0.01, 0.16, o.q) : 1 - sm(0.04, 0.27, -o.q); o.op = op; { const y = Math.abs(o.q) < 0.24; if (o.yoz !== y) { o.yoz = y; o.el.classList.toggle("yoz", y); } } o.ty = -o.q * H * 0.16;
      const s = o.el.style; if (op < 0.01) { if (o.kor !== 0) { s.opacity = 0; s.pointerEvents = "none"; o.el.classList.remove("faol"); o.kor = 0; } continue; }
      if (o.kor !== 1) { o.kor = 1; o.el.classList.add("faol"); s.pointerEvents = ""; }
      s.opacity = op.toFixed(3); s.transform = `translate3d(0,${o.ty.toFixed(2)}px,0)`;
    }
    // Oʻtishda ikki sahna chiziladi: avval keyingisi eshik ichi uchun, keyin hozirgisi
    const za1 = o => (tik ? 0.55 : 1) * (o.n === "bir" ? (tik ? 0.25 : 0.7) : 1), e = ut && A.esh && A.esh(); if (oxE) { oxE.value = 0; oxE = null; }
    if (e) {
      korsat(Z); zar.u.uM.value = 1; zar.u.uA.value = za1(Z) * sm(0.15, 0.7, fr); kamTinch(Z, orqaM(fr), yonM(fr)); chizIchki();
      korsat(A); zar.u.uM.value = 0; zar.u.uA.value = za1(A) * (1 - sm(0, 0.35, ux)); if (!A.hal) { oxE = e.m.material.uniforms.uE; oxE.value = sm(0, 0.22, ux); } kamEshik(A, e, ux);
    } else { const o = fr > 1e-4 ? Z : A, y = o !== A; korsat(o); zar.u.uM.value = y ? 1 : 0; zar.u.uA.value = za1(o) * (y ? sm(0.15, 0.7, fr) : 1); kamTinch(o, y ? orqaM(fr) : 0, y ? yonM(fr) : 1); }
    const od = OD, te = TE, yq = x => x > 0 ? x * 3 : -x;
    yorliq(odamlar, od.act ?? 0, yq(od.q), KW * 1.14, KH * 1.2, tik ? 0.95 : 1.6, od.d);
    { const j = clamp(Math.round(od.act ?? 0), 0, pk.length - 1); if (j !== pkN) { pk[pkN].classList.remove("bor"); pk[pkN = j].classList.add("bor"); profil.href = "https://www.instagram.com/" + pk[j].dataset.h + "/"; } }
    yorliq(ust.L, US.act ?? 0, yq(US.q), ust.D * 1.05, ust.D * 1.12, 0.62, US.d);
    yorliq(texnika, te.act ?? 0, yq(te.q), 2.6, tik ? 4.5 : 4, 0.75, te.d);
    for (const o of panel) {
      const op = o.b ? o.b.op : 1; o.m.visible = op > 0.01; if (!o.m.visible) continue;
      o.hov += (o.t - o.hov) * Math.min(1, dt * 12); const z = 1 + o.hov * (o.el.tagName === "A" ? 0.025 : 0);
      o.u.uC.value.set(o.r.x, o.r.y + (o.b ? o.b.ty : 0)); o.u.uH.value.set(o.r.w * z, o.r.h * z); o.u.uA.value = op; o.u.uHov.value = o.hov;
    }

    const lk = p / jami; lb[1].style.clipPath = `inset(0 ${((1 - lk) * 100).toFixed(2)}% 0 0)`; lb[2].style.transform = `translateX(${(lk * lentaW).toFixed(1)}px)`;
    qor.material.uniforms.uOld.value = (bosh.d + 0.6) * (1 - sm(0.12, 0.6, p)); // yuz ustiga qor tushmaydi
    qor.material.uniforms.uSh.value.set(-mx * 0.5, my * 0.3); zar.u.uOld.value = qor.material.uniforms.uOld.value;
    chiz(!!e); if (olish) { const f = olish; olish = null; f(canvas); }
  }
  let olish = null, oxE = null;
  const yaq = z => z > 0 ? (z < TAU ? 0 : 9) : z > -1 ? -Math.pow(1 - clamp((z + 0.91) / 0.91), 1.9) * 0.95 : z, orqaM = f => 5.5 * (1 - f) * (1 - f), yonM = f => sm(0.25, 1, f), korsat = k => { for (const o of B) o.g.visible = o === k; };
  function chizIchki() { // keyingi sahna alohida kadrga
    renderer.setRenderTarget(fonT); renderer.render(bg, cam);
    renderer.setRenderTarget(rA); uRes.value.set(rA.width, rA.height); renderer.clear(); cam.layers.set(0); renderer.render(scene, cam);
    eshikKadr.t.value = null; renderer.setRenderTarget(rC); uRes.value.set(rC.width, rC.height); renderer.clear(); cam.layers.enable(G); renderer.render(scene, cam);
  }
  function chiz(ut) {
    eshikKadr.t.value = ut ? rC.texture : null; // rC ga chizilayotganda u hech qayerga ulanmaydi, aks holda telefonda rasmlar yoʻqoladi
    if (!ut) { renderer.setRenderTarget(fonT); renderer.render(bg, cam); }
    const w = canvas.width, h = canvas.height;
    renderer.setRenderTarget(rA); uRes.value.set(rA.width, rA.height); renderer.clear(); cam.layers.set(0); renderer.render(scene, cam);
    renderer.setRenderTarget(rB); uRes.value.set(rB.width, rB.height); renderer.clear(); cam.layers.enable(G); renderer.render(scene, cam);
    if (!ut && rip.some(r => r.z < 1.4)) { // toʻlqin: avval kadr alohida chiziladi, keyin effekt bilan ekranga
      renderer.setRenderTarget(rC); renderer.clear(); uRes.value.set(rC.width, rC.height); renderer.render(scene, cam);
      renderer.setRenderTarget(null); renderer.clear(); uRes.value.set(w, h); cam.layers.set(0); renderer.render(ot.sahna, cam); cam.layers.set(2); renderer.render(scene, cam);
    } else { renderer.setRenderTarget(null); uRes.value.set(w, h); renderer.clear(); cam.layers.enable(2); renderer.render(scene, cam); }
    cam.layers.enableAll();
  }
  // Birinchi marta koʻringanda qotmasligi uchun buyum oldindan bir marta mayda tuvalga chiziladi
  const mayda = new WebGLRenderTarget(4, 4);
  function isit(o) { const f = []; o.traverse(m => { if (m.isMesh || m.isPoints) { f.push([m, m.frustumCulled]); m.frustumCulled = false; } }); const v = o.visible; o.visible = true; cam.layers.enableAll(); renderer.setRenderTarget(mayda); renderer.render(o, cam); renderer.setRenderTarget(null); o.visible = v; f.forEach(([m, c]) => { m.frustumCulled = c; }); }

  // ---------- ishga tushirish ----------
  let last = 0, tinch = 0, toxta = false, tez = 0, hz = 1 / 60; const dts = [];
  function sikl(now) {
    if (toxta) return; requestAnimationFrame(sikl);
    const nishon = clamp(scrollY / H, 0, jami); if (p === null) p = nishon;
    const yurdi = Math.abs(nishon - p) > 0.0004 || Math.abs(tx - mx) + Math.abs(ty - my) > 0.004;
    const xom = (now - last) / 1000 || 0.016; if (!yurdi && tinch > 1.2 && xom < 0.0145) return; // tinch turganda 60 kadr yetadi
    const dt = Math.min(xom, 0.05); last = now; tinch = yurdi ? 0 : tinch + dt;
    // Prujina: tezlik ham uzluksiz, shuning uchun gʻildirak bilan surganda ham turtki sezilmaydi
    const T0 = 0.13, o = 2 / T0, x = o * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = p - nishon, k = (tez + o * d) * dt; tez = (tez - o * k) * e; p = clamp(nishon + (d + k) * e, 0, jami);
    if (yurdi && xom < 0.1) { dts.push(xom); if (dts.length === 60) { const s = [...dts].sort((a, b) => a - b), or = dts.reduce((a, b) => a + b) / 60; hz = Math.min(hz, Math.max(s[12], 1 / 125)); if (or > hz * 1.22 + 0.001 && sifat > 0.62) { sifat *= 0.86; tuval(); } dts.length = 0; } }
    kadr(dt);
    if (navbat.length) navbat.shift()();
  }
  const toxtat = toxtash({ root, run, H: () => H, scroll: y => scrollTo({ top: y, behavior: "instant" }) });
  let rw = 0, rh = 0, tm = 0;
  addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(() => { if (stage.clientWidth === rw && Math.abs(stage.clientHeight - rh) < 2) return; const nis = scrollY / H; rw = stage.clientWidth; rh = stage.clientHeight; oqi(); scrollTo(0, nis * H); }, 120); });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); toxta = true; oddiy(); });

  const bor = (n, sil = true) => { const b = bek(n); if (b) scrollTo({ top: b.bosh * H, behavior: sil ? "smooth" : "auto" }); };
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => { const n = a.getAttribute("href").slice(1); if (bek(n) && root.classList.contains("d3")) { e.preventDefault(); bor(n); history.replaceState(null, "", "#" + n); } }));
  // Klaviatura: Tab bosilganda kamera oʻsha joyga boradi
  stage.addEventListener("focusin", e => {
    if (!e.target.matches(":focus-visible")) return; const host = e.target.closest("[data-bekat]"); if (!host) return; stage.scrollTop = 0; host.scrollTop = 0;
    const b = B.find(x => x.el === host), l = b === US ? ust.L : b === OD ? odamlar : [], k = l.findIndex(o => o.a === e.target);
    scrollTo(0, (k >= 0 ? b.s + b.turish * k / (l.length - 1) : b.bosh) * H);
  });

  // ---------- bosib oʻynash ----------
  const borP = (s, tez0) => scrollTo({ top: s * H, behavior: tez0 ? "auto" : "smooth" });
  const joyi = o => { tmp.setFromMatrixPosition(o.matrixWorld).project(cam); return { x: tmp.x * 0.5 + 0.5, y: 0.5 - tmp.y * 0.5 }; };
  harflab(stage);
  qiziq({ stage, canvas, B, olcham: () => ({ W, H }), bor, borP, surat: f => { olish = f; },
    holat: () => { const j = joy(p || 0), o = B[Math.round(j.b)]; return { b: j.b, o, u: j.i === o.i ? j.ich * o.turish : 0, jami }; }, top: o => joyi(o.g),
    tolqin: (x, y) => { { const n = B[Math.round(joy(p || 0).b)].n; rip[ripN++ % 3].set(x, 1 - y, 0, /bosh|umidjon|kurs|ustozlar|odamlar/.test(n) ? 0 : 1); } /* yuz bor joyda toʻlqin faqat nur, rasmni egmaydi */ zx = x * 2 - 1; zy = 1 - y * 2; zk = 1.6; },
    harf: (n, x, y, kuch) => { let k = -1, e = 9; const l = n === "bosh" ? h0 : h1; l.list.forEach((m, j) => { const t = joyi(m), d = Math.hypot((x - t.x) * W, (y - t.y) * H); if (d < e || k < 0) { e = d; k = j; } }); if (e > Math.max(46, l.en * 0.13 * Math.min(W, H * 1.2) / 4)) return -1;
      if (kuch) l.list.forEach((m, j) => { const z = sil(m), f = kuch * Math.exp(-Math.abs(j - k) * 0.9); if (kuch < 1 && Math.abs(z.vy) > 1.2) return; z.vy += 7.5 * f; z.vr += (j % 2 ? 13 : -13) * f; }); return k; } });

  const ochil = () => { rw = stage.clientWidth; rh = stage.clientHeight; oqi(); if (location.hash) bor(location.hash.slice(1), false);
    cam.layers.enableAll(); renderer.compile(bg, cam); renderer.compile(ot.sahna, cam); B.forEach(b => { b.g.visible = true; });
    renderer.compileAsync(scene, cam).then(() => { B.forEach(b => { navbat.push(() => isit(b.in)); if (b.hal) navbat.push(() => isit(b.hal.g)); }); requestAnimationFrame(t => { last = t; sikl(t); kel = 0; root.classList.add("tayyor"); sahnaOl(); texnikaOl(); dekalar.forEach((d, i) => setTimeout(() => d.tayyorla(), 350 + i * 260)); }); agent.forEach(x => { const y = yorliqTex(x.nom); y.position.y = -0.47; x.g.add(y); x.y = y; }); }).catch(oddiy); };
  let kut = 1; const bitdi = () => { if (--kut === 0) (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(ochil).catch(oddiy); };
  odamMat.uniforms.map.value = tex("img/sherzod-2026.webp", bitdi, oddiy);
  window.__sayt = { B, joyi: n => joyi(bek(n).g), get jami() { return jami; }, get H() { return H; }, get sifat() { return sifat; }, joyla: s => { p = s; tez = 0; scrollTo(0, s * H); }, kadr: (s, dt = 0.016) => { p = s; kadr(dt); }, get navbat() { return navbat.length; }, renderer };
}
