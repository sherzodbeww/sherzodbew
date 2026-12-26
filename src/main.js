// Butun sayt bitta uzluksiz kamera uchishi: skroll = kamera yoʻli.
// Yigʻish: npm i three@0.188 esbuild; esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=sayt.js
// 1-qatlam fon va buyumlar, 2-qatlam shisha buyumlar, 3-qatlam HTML panellar ostidagi shisha.
// Shisha kichik nusxa kadrni (rA, rB) sindirib koʻrsatadi, asosiy kadr esa bir oʻtishda chiziladi.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Points, ShaderMaterial, BufferGeometry, BufferAttribute,
  PlaneGeometry, BoxGeometry, SphereGeometry, TubeGeometry, CatmullRomCurve3, CurvePath, LineCurve3, QuadraticBezierCurve3,
  Vector2, Vector3, Matrix4, LinearFilter, LinearMipmapLinearFilter, ColorManagement,
  LinearSRGBColorSpace, DoubleSide, AdditiveBlending, NormalBlending, HalfFloatType, Texture, WebGLRenderTarget
} from "three";
import { HARF, SUMKA, PLAY, shakl } from "./shakl.js";
import { yukla, texnikaMat, jism } from "./texnika.js";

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
  #ifdef TOLQIN
  uniform float uT;
  float f(vec3 p){return sin(p.x*2.6+uT*.9)*.5+sin(p.y*3.1-uT*.7+p.x)*.35+sin(p.z*2.8+uT*.6+p.y*1.4)*.4;}
  #endif
  void main(){vec3 p=position,n=normal;
  #ifdef TOLQIN
    float e=.02,a=.13;float h=f(p);
    vec3 g=vec3(f(p+vec3(e,0,0))-h,f(p+vec3(0,e,0))-h,f(p+vec3(0,0,e))-h)/e;
    g-=n*dot(g,n);n=normalize(n-g*a);p+=normal*h*a;
  #endif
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
  const glass = ({ pow = 0.16, lod = 0.6, tint = [0.96, 0.90, 1.04], tolqin = false } = {}) => new ShaderMaterial({
    uniforms: { uTex, uRes, uT, uKam, uPow: { value: pow }, uLod: { value: lod }, uA: { value: 1 }, uTint: { value: new Vector3(...tint) } },
    vertexShader: GLASS_V, fragmentShader: GLASS_F, defines: tolqin ? { TOLQIN: 1 } : {}
  });
  const G = 1; // shisha qatlami
  const shisha = (geo, opt) => { const m = new Mesh(geo, glass(opt)); m.layers.set(G); return m; };

  // ---------- fon ----------
  // Fon kichik tuvalda hisoblanadi (u baribir yumshoq), ekranga donador qilib yoyiladi
  const fonT = new WebGLRenderTarget(480, 300, { type: HalfFloatType, depthBuffer: false });
  const bg = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uT, uS: { value: 0 }, uAsp: { value: 1 }, uP: { value: new Vector2() }, uK: { value: 0 } },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",
    fragmentShader: `precision highp float;varying vec2 v;uniform float uT,uS,uAsp,uK;uniform vec2 uP;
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
    uniforms: { uK, map: { value: tex(src, ochib(uK)) }, uW: { value: new Vector2(w, h) }, uR: { value: r }, uBend: { value: bend }, uD: { value: 1 } },
    vertexShader: RV,
    fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D map;uniform vec2 uW;uniform float uR,uD,uK;
    void main(){vec2 p=(v-.5)*uW,q=abs(p)-uW*.5+uR;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uR;
      float a=1.-smoothstep(-fwidth(d),fwidth(d)*.5,d);if(a<.01)discard;
      vec3 c=texture2D(map,vec2(v.x,1.-v.y)).rgb;float l=dot(c,vec3(.3,.59,.11));
      c=mix(vec3(l),c,.90);c=mix(c*vec3(.95,.90,1.08)+vec3(.045,.018,.11)*(1.-l),c,.35);
      if(!gl_FrontFacing)c=mix(vec3(.20,.08,.50),c*vec3(.45,.32,.85),.45);
      c=mix(vec3(.30,.13,.70),c,uD*uK);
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

  // ---------- bekatlar ----------
  // tomon: +1 buyum oʻngda matn chapda, -1 aksi, 0 markazda. en: buyum eni (kamera masofasi shundan).
  const B = [
    { n: "bosh", tomon: 0, en: 4.3, z: 0, x: 0, y: 0, turish: 0.25 },
    { n: "dokon", tomon: 1, en: 3.0, z: -17, x: 3.4, y: -0.6 },
    { n: "telefon", tomon: -1, en: 3.0, bo: 4.1, z: -33, x: -3.2, y: 0.9 },
    { n: "kamera", tomon: 1, en: 3.9, z: -49, x: 3.0, y: -0.4 },
    { n: "sabum", tomon: -1, en: 4.4, keng: 5.3, z: -66, x: -3.6, y: 0.6 },
    { n: "umidjon", tomon: 1, en: 3.4, z: -82, x: 3.2, y: -0.7 },
    { n: "kurs", tomon: -1, en: 3.2, z: -98, x: -3.2, y: 0.5 },
    { n: "ai", tomon: 1, en: 3.1, z: -114, x: 2.8, y: 0 },
    { n: "odamlar", tomon: 0, en: 3.5, z: -139, x: 0, y: 0, turish: 5.2, r: 3.3 },
    { n: "texnika", tomon: 0, en: 3.7, z: -163, x: 0, y: 0, turish: 2.4, r: 2.9 },
    { n: "aloqa", tomon: 0, en: 5.4, z: -184, x: 0, y: 0, turish: 0.35 }
  ];
  const SON = B.length;
  B.forEach((b, i) => {
    b.i = i; b.turish = b.turish ?? 0.32; b.el = $(`[data-bekat="${b.n}"]`);
    b.g = new Group(); b.g.position.set(b.x, b.y, b.z); scene.add(b.g);
    b.in = new Group(); b.g.add(b.in);
  });
  const bek = n => B.find(b => b.n === n);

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

  // 1. Doʻkon
  const sumka = shisha(shakl(SUMKA, 0.055), { pow: 0.2, tint: [0.95, 0.86, 1.06] }); bek("dokon").in.add(sumka);
  // 2. Telefon
  const tel = new Group(), telO = new Group(), telK = new Group(); tel.add(telO, telK); bek("telefon").in.add(tel);
  telO.position.set(0.58, -0.08, 0.42); telK.position.set(-0.62, 0.1, -0.42);
  // 3. Kamera: obyektiv halqalari bilan
  const fx = new Group(); bek("kamera").in.add(fx);
  const ringGeo = (r, t) => { const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; p.push(new Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); } return new TubeGeometry(new CatmullRomCurve3(p, true), 140, t, 14, true); };
  const halqa = [[1.55, 0.17, 0.9], [2.15, 0.10, -0.7], [2.7, 0.06, -1.6]].map(([r, t, z]) => { const m = shisha(ringGeo(r, t), { pow: 0.22 }); m.userData.z = z; bek("kamera").in.add(m); return m; });

  // 4. SABUM: oʻsib chiqadigan uylar
  const uylar = [[-1.45, 0.2, 0.95, 2.3], [-0.35, -0.45, 0.95, 3.5], [0.85, 0.05, 1.05, 2.8], [1.75, -0.7, 0.8, 1.9], [0.25, 0.95, 0.85, 1.35], [-1.9, -1.0, 0.8, 3.0], [1.35, -1.6, 0.9, 3.7]];
  const uyMesh = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new ShaderMaterial({
    uniforms: { uT },
    vertexShader: "varying vec3 q,s,n,vV,vN;varying float id;void main(){s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));q=position*s;n=normal;id=float(gl_InstanceID);vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vV=-m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}",
    fragmentShader: `precision highp float;varying vec3 q,s,n,vV,vN;varying float id;uniform float uT;${ENV}
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){
      vec3 an=abs(n);vec2 p=an.x>.5?q.zy:q.xy;float W=an.x>.5?s.z:s.x;vec3 N=normalize(vN);
      vec3 b=mix(vec3(.17,.07,.44),vec3(.36,.19,.78),clamp(q.y/3.6,0.,1.))*(an.x>.5?.72:1.);
      vec3 c=b;
      if(an.y>.5)c=vec3(.55,.40,.95);
      else{
        vec2 g=vec2(W/floor(W/.23),.27);vec2 u=vec2(p.x+W*.5,p.y),cl=floor(u/g),f=fract(u/g);vec2 aa=fwidth(u/g);
        float w=smoothstep(.2-aa.x,.2+aa.x,f.x)*smoothstep(.8+aa.x,.8-aa.x,f.x)*smoothstep(.2-aa.y,.2+aa.y,f.y)*smoothstep(.78+aa.y,.78-aa.y,f.y);
        w*=step(u.y,s.y-.12);
        float r=h(vec3(cl,id+an.x*7.));float on=step(.45,r)*(.7+.3*sin(uT*.6+r*40.));
        c=mix(b,mix(vec3(.10,.03,.30),vec3(1.,.90,.98),on),w);
      }
      float fr=pow(1.-max(dot(N,normalize(vV)),0.),3.);
      c=mix(c,env(reflect(-normalize(vV),N)),.08+fr*.4);
      c=mix(vec3(.24,.08,.62),c,smoothstep(-.1,.5,q.y));
      gl_FragColor=vec4(c,1.);}`
  }), uylar.length);
  uyMesh.frustumCulled = false; uyMesh.position.y = -1.7; bek("sabum").in.add(uyMesh);
  const plita = shisha(shakl({ sdf: (x, y, z) => { const a = Math.max(Math.abs(x) - 2.35, 0), b = Math.max(Math.abs(z) - 1.75, 0), c = Math.max(Math.abs(y) - 0.02, 0); return Math.hypot(a, b, c) - 0.16; }, box: [-2.6, 2.6, -0.26, 0.26], z: 2.0 }, 0.08), { pow: 0.12, lod: 1.5 });
  plita.position.y = -1.86; bek("sabum").in.add(plita);

  // 5. Umidjon Nazarov: reels ramkalari
  const reel = [];
  { const w = 2.3, h = 2.875, rg = rimGeo(w + 0.1, h + 0.1, 0.24, 0.085), gg = bek("umidjon").in;
    const p = new Mesh(cardGeo(w, h), suratMat("img/odam/umidjon-nazarov.webp", w, h, 0.18)); p.position.z = 0.35; gg.add(p);
    for (let i = 0; i < 3; i++) { const r = shisha(rg, { pow: 0.16 }); r.userData.i = i; gg.add(r); reel.push(r); } reel.p = p; }
  // 6. Kurs: play
  const play = shisha(shakl(PLAY, 0.05), { pow: 0.24, tint: [0.98, 0.88, 1.06] }), playH = shisha(ringGeo(1.75, 0.09), { pow: 0.2 });
  bek("kurs").in.add(play, playH);
  // 7. AI: tirik tomchi
  const tom = shisha(new SphereGeometry(1.12, 128, 96), { pow: 0.3, tint: [0.94, 0.88, 1.06], tolqin: true });
  const yoldosh = [0, 1, 2, 3].map(i => { const m = shisha(new SphereGeometry(0.13 + i * 0.045, 40, 30), { pow: 0.22 }); bek("ai").in.add(m); return m; });
  bek("ai").in.add(tom);

  // 8. Odamlar spirali
  const KW = 2.0, KH = 2.5, QADAM = Math.PI * 2 / 8.6, PAST = 0.5;
  const spiral = new Group(), odamlar = $$(".odam").map((a, i) => {
    const g = new Group(), m = new Mesh(cardGeo(KW, KH), suratMat(a.dataset.rasm, KW, KH, 0.17, 0.07));
    g.add(m); spiral.add(g); return { a, g, m, i };
  });
  { const rg = rimGeo(KW + 0.07, KH + 0.07, 0.2, 0.062, 0.07); odamlar.forEach(o => { const r = shisha(rg, { pow: 0.14 }); r.position.z = 0.01; o.g.add(r); }); }
  bek("odamlar").in.add(spiral);

  // 9. Texnika aylanasi
  const TQ = Math.PI * 2 / 5, aylana = new Group(), BUR = [-0.42, -0.35, -0.3, -0.45, 0.42]; // har birining eng chiroyli burchagi
  const texnika = $$(".buyum").map((a, i) => { const g = new Group(), m = new Group(); g.add(m); aylana.add(g); return { a, g, m, i }; });
  // 3D modellar sahifa ochilgandan keyin yuklanadi
  const uAt = { value: null }, tMat = texnikaMat(uAt), qopqoq = new Group(), txlar = [];
  const texnikaOl = async (urin = 1) => {
    try {
      const [M, at] = await Promise.all([yukla("3d/texnika.gz"), oqi1("3d/atlas.webp")]);
      const t = new Texture(at); t.flipY = false; t.anisotropy = maxAniso; t.needsUpdate = true; uAt.value = t; navbat.push(() => renderer.initTexture(t));
      const qosh = (ota, bola) => navbat.push(() => { isit(bola); ota.add(bola); });
      const a = jism(M, "iphone", tMat, 3.35 / 147.5), b = jism(M, "iphone", tMat, 3.35 / 147.5); b.rotation.y = Math.PI; qosh(telO, a); qosh(telK, b);
      qosh(fx, jism(M, "fx30", tMat, 3.35 / 138));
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

  // Chang zarralari
  { const n = 620, a = new Float32Array(n * 3), s = new Float32Array(n); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { a[i * 3] = (rnd() - 0.5) * 18; a[i * 3 + 1] = (rnd() - 0.5) * 11; a[i * 3 + 2] = 5 - rnd() * 205; s[i] = 0.4 + rnd() * rnd() * 2.4; }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(a, 3)); g.setAttribute("s", new BufferAttribute(s, 1));
    const m = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uT, uRes },
      vertexShader: "attribute float s;uniform float uT;uniform vec2 uRes;varying float a;void main(){vec3 p=position;p.x+=sin(uT*.2+p.z)*.3;p.y+=cos(uT*.17+p.x*2.)*.3;vec4 m=modelViewMatrix*vec4(p,1.);float z=-m.z;a=smoothstep(26.,6.,z)*smoothstep(.8,3.,z);gl_PointSize=min(s*uRes.y*.022/max(z,.5),uRes.y*.03);gl_Position=projectionMatrix*m;}",
      fragmentShader: "precision highp float;varying float a;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.0,d);gl_FragColor=vec4(vec3(.82,.70,1.)*k*a*.55,k*a*.55);}" }));
    m.frustumCulled = false; scene.add(m); }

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

  // ---------- oʻlcham ----------
  let W = 1, H = 1, tik = false, sifat = 1, rA = null, rB = null, jami = 1, segs = [];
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
      b.P = new Vector3(b.x + yon, b.y + (b.i % 2 ? 0.35 : -0.15), b.z + (b.r || 0) + b.d);
      b.L = new Vector3(b.x, b.y, b.z);
      b.sx = tik ? 0 : b.tomon * -0.205; b.sy = tik ? (b.tomon ? 0.135 : 0) : 0;
    });
    if (tik) bosh.d = 8.6; bosh.P.z = bosh.z + bosh.d; bosh.sy = tik ? -0.045 : -0.015;
    bek("odamlar").sy = tik ? -0.01 : -0.035; bek("aloqa").sy = tik ? 0.08 : 0.06; bek("texnika").sy = tik ? 0.02 : 0.045;
    const hs = tik ? 0.52 : 0.98; h0.g.scale.setScalar(hs); h0.g.position.y = tik ? 1.98 : 0.7;
    h1.g.scale.setScalar(tik ? 0.64 : 0.8);
    segs = []; let s = 0;
    B.forEach((b, i) => { b.s = s; segs.push({ s, len: b.turish, i, t: 0 }); s += b.turish; if (i < SON - 1) { segs.push({ s, len: tik ? 0.9 : 1, i, t: 1 }); s += tik ? 0.9 : 1; } });
    jami = s; run.style.height = (jami + 1) * H + "px";
    stage.classList.add("olchov");
    panel.forEach(p => { const r = p.el.getBoundingClientRect(); p.r = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 }; p.u.uR.value = Math.min(parseFloat(getComputedStyle(p.el).borderTopLeftRadius) || 0, r.height / 2, r.width / 2); });
    stage.classList.remove("olchov");
  }

  // Skroll -> (bekat, ichki yoʻl)
  function joy(p) {
    let g = segs[0]; for (const x of segs) { if (p >= x.s) g = x; else break; }
    const t = clamp((p - g.s) / g.len);
    return g.t ? { b: g.i + mix(t, sm5(t), 0.92), ich: 1, i: g.i } : { b: g.i, ich: t, i: g.i };
  }
  const cat = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  const pick = i => B[clamp(i, 0, SON - 1)];
  const v3 = (key, b, out) => { const i = Math.min(Math.floor(b), SON - 2), t = b - i, q = [pick(i - 1)[key], pick(i)[key], pick(i + 1)[key], pick(i + 2)[key]]; for (const c of "xyz") out[c] = cat(q[0][c], q[1][c], q[2][c], q[3][c], t); return out; };

  // ---------- harakat ----------
  let p = null, vaqt = 0, mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5; } }, { passive: true });
  const pos = new Vector3(), look = new Vector3(), tmp = new Vector3(), M = new Matrix4();
  const elUst = [...new Set(B.map(b => b.el))];
  function yorliq(list, act, q, kw, kh, near, near0) {
    for (const o of list) {
      const f = Math.abs(o.i - act), op = q > 0.45 ? 0 : (1 - sm(near - 0.45, near, f)) * (1 - sm(0.12, 0.4, q));
      if (op < 0.01) { if (o.on !== 0) { o.a.style.visibility = "hidden"; o.a.style.opacity = 0; o.on = 0; } continue; }
      o.g.updateWorldMatrix(true, false); tmp.setFromMatrixPosition(o.g.matrixWorld);
const wz = cam.position.z - tmp.z, sc = H / (2 * Math.tan(cam.fov * Math.PI / 360) * wz);
      tmp.project(cam); const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H, s = o.a.style; s.visibility = "visible"; s.opacity = op.toFixed(3);
      if (o.ov !== H + W) { o.ov = H + W; const z = H / (2 * Math.tan(cam.fov * Math.PI / 360) * near0); o.w = kw * z; o.h = kh * z; s.width = o.w.toFixed(1) + "px"; s.height = o.h.toFixed(1) + "px"; }
      s.transform = `translate3d(${(x - o.w / 2).toFixed(2)}px,${(y + kh * sc / 2 - o.h).toFixed(2)}px,0)`; s.pointerEvents = f < 1.2 ? "auto" : "none"; o.on = 1;
    }
  }

  function kadr(dt) {
    const { b, ich, i } = joy(p); vaqt += dt; uT.value = vaqt;
    mx += (tx - mx) * Math.min(1, dt * 4); my += (ty - my) * Math.min(1, dt * 4);
    v3("P", b, pos); v3("L", b, look);
    // kamera uchayotganda oldinga qaraydi, toʻxtaganda buyumga
    const fr = b - Math.floor(b), uch = Math.sin(fr * Math.PI);
    look.x = mix(look.x, pos.x * 0.5 + look.x * 0.5, uch * 0.35); look.y = mix(look.y, pos.y, uch * 0.6);
    look.z = Math.min(look.z, pos.z - 5);
    cam.position.set(pos.x + mx * 0.9, pos.y - my * 0.6, pos.z);
    cam.up.set(Math.sin(fr * Math.PI * 2) * 0.022, 1, 0); cam.lookAt(look);
    const A = pick(Math.floor(b)), Z = pick(Math.floor(b) + 1), k = sm5(clamp(fr));
    cam.setViewOffset(W, H, mix(A.sx, Z.sx, k) * W, mix(A.sy, Z.sy, k) * H, W, H);

    const u = bg.material.uniforms; u.uS.value = b * 0.55 + (i === 8 ? ich * 1.1 : 0); u.uP.value.set(mx * 0.12, -my * 0.08); u.uK.value = 0.5 + 0.5 * Math.sin(b * 1.1);

    for (const o of B) {
      const q = b - o.i; o.q = q; o.g.visible = q > (o.r ? (tik ? -0.7 : -0.93) : -0.9) && q < 0.92;
      if (!o.g.visible) continue;
      const kir = sm(-0.9, -0.12, q); // kirib kelish
      o.in.rotation.y = 0; o.in.scale.setScalar(o.r || o.i === 0 ? 1 : mix(0.02, 1, 1 - Math.pow(1 - sm(-0.9, -0.3, q), 2)));
      const n = o.n, w = Math.sin(vaqt * 0.6 + o.i), og = o.tomon * -1;
      if (n === "bosh") {
        const t = sm(0.05, 0.8, q);
        h0.list.forEach((m, j) => { const s = m.userData.x < 0 ? -1 : 1; m.position.x = m.userData.x + s * t * (2.6 + j * 0.3); m.position.y = Math.sin(vaqt * 0.7 + j * 1.1) * 0.06 + t * (j % 2 ? 1.2 : -0.7); m.rotation.set(Math.sin(vaqt * 0.5 + j) * 0.07 - my * 0.25, Math.sin(vaqt * 0.42 + j * 0.8) * 0.13 + mx * 0.5 + t * s * 1.3, 0); });
        odam.position.set(-t * 3.4, -0.12 - t * 0.5, t * 0.6); odam.quaternion.copy(cam.quaternion);
        odamMat.uniforms.uA.value = 1 - sm(0.42, 0.72, q);
      } else if (n === "dokon") { sumka.rotation.set(0.1 + w * 0.04, og * -0.45 + q * 1.9 + w * 0.10, w * 0.05); sumka.position.y = w * 0.05; }
      else if (n === "telefon") { tel.rotation.set(w * 0.03, 0.10 + q * 1.5 + w * 0.06, 0.05 - q * 0.2); telO.rotation.y = -0.30 + q * 1.2; telK.rotation.y = -0.38 - q * 1.0; tel.position.y = w * 0.05; }
      else if (n === "kamera") {
        fx.rotation.set(0.12 + w * 0.02, -0.34 + q * 2.0 + w * 0.05, 0);
        halqa.forEach((m, j) => { const s = 1 - kir; m.position.set(-0.25 * j * q, 0, m.userData.z + s * (3 + j * 2.4)); m.rotation.set(Math.sin(vaqt * 0.4 + j) * 0.12 + s * 0.8, -0.3 + q * (0.9 + j * 0.3) + Math.cos(vaqt * 0.35 + j) * 0.14, 0); });
      } else if (n === "sabum") {
        o.in.rotation.set(0.16, 0.5 + q * 0.9 + vaqt * 0.02 % 6.28 * 0 + w * 0.03, 0);
        uylar.forEach(([x, z, e, h], j) => { const g = sm(-0.95 + j * 0.07, -0.25 + j * 0.07, q), hh = Math.max(0.02, h * (1 - Math.pow(1 - g, 3))); M.makeScale(e, hh, e); M.setPosition(x, 0, z); uyMesh.setMatrixAt(j, M); }); uyMesh.instanceMatrix.needsUpdate = true;
      } else if (n === "umidjon") {
        o.in.rotation.set(w * 0.03, -0.3 + q * 0.9 + w * 0.05, 0);
        reel.forEach((m, j) => { const s = mix(3.2, 0.95, kir); m.position.set(j * 0.34, j * 0.2, 0.36 - j * s); });
      } else if (n === "kurs") { play.rotation.set(w * 0.06, 0.4 + q * 2.2 + w * 0.12, 0); playH.rotation.set(0.25 + w * 0.12, 0.45 + q * -1.6, 0); }
      else if (n === "ai") { tom.rotation.y = vaqt * 0.12 + q; yoldosh.forEach((m, j) => { const a = vaqt * (0.35 + j * 0.06) + j * 1.7 + q * 2, r = 1.62 + j * 0.12; m.position.set(Math.cos(a) * r, Math.sin(a * 1.0 + j) * 0.8, Math.sin(a) * r); }); }
      else if (n === "odamlar" || n === "texnika") {
        const od = n === "odamlar", L = od ? odamlar : texnika, ha = i === o.i ? ich : (b > o.i ? 1 : 0), u0 = ha * (L.length - 1);
        const c = Math.floor(u0), t = u0 - c, act = clamp(c + mix(t, sm(0.18, 0.82, t), 0.85) + (q < 0 ? q * 1.6 : 0), -2, L.length - 1);
        const R = o.r * (od && tik ? 0.94 : 1), st = od ? QADAM : TQ; o.act = act;
        const ko = q < 0 ? -9 * (1 - sm(-0.95, -0.05, q)) : 7.5 * sm(0.04, 0.6, q);
        L.forEach(x => { const a = (x.i - act) * st; x.g.position.set(Math.sin(a) * R, (od ? (act - x.i) * PAST : 0) + ko, Math.cos(a) * R); x.g.rotation.y = a * (od ? 1 : 0.55) + mx * 0.15;
          const f = Math.abs(x.i - act); if (od) { x.m.material.uniforms.uD.value = mix(1, 0.5, sm(0.5, 2.6, f)); const s = 1 + 0.10 * (1 - sm(0, 0.9, f)); x.g.scale.setScalar(s); }
          else { const s = mix(0.52, 1, 1 - sm(0.1, 1.2, Math.min(f, 5 - f))); x.g.scale.setScalar(s); x.m.rotation.set(0.14, BUR[x.i] + (x.i - act) * 1.5 + Math.sin(vaqt * 0.5 + x.i) * 0.10, 0);
            if (x.i === 4 && qopqoq.q) qopqoq.q.rotation.x = Math.PI / 2 - mix(0.03, 1.92, 1 - sm(0.12, 0.85, f)); }  });
        if (!od) { supa.position.y = -1.75 + ko; txlar.forEach(q => { const s = q.userData.s, k = 2.55 / 125; q.position.set((s < 0 ? -20 : 36) * k, (56 + Math.sin(vaqt * 0.9 + s) * 3) * k, 8 * k); q.rotation.set(-0.1 + Math.sin(vaqt * 0.6 + s) * 0.12, s * -0.35 + Math.sin(vaqt * 0.5 + s * 2) * 0.22, s * 0.12); }); }
      } else if (n === "aloqa") h1.list.forEach((m, j) => { const s = 1 - kir; m.position.x = m.userData.x * (1 + s * 1.4); m.position.y = Math.sin(vaqt * 0.7 + j * 1.1) * 0.07 + s * (j % 2 ? 2 : -2); m.rotation.set(-my * 0.3 + Math.sin(vaqt * 0.5 + j) * 0.08, Math.sin(vaqt * 0.42 + j * 0.8) * 0.16 + mx * 0.6 - s * 1.6, 0); });
    }

    for (let j = paydo.length; j--;) { paydo[j].value = Math.min(1, paydo[j].value + dt * 2.5); if (paydo[j].value === 1) paydo.splice(j, 1); }

    // HTML qatlam
    for (const o of B) {
      const op = 1 - sm(0.10, 0.40, Math.abs(o.q)); o.op = op; o.ty = -o.q * H * 0.22;
      const s = o.el.style; if (op < 0.01) { if (o.kor !== 0) { s.opacity = 0; s.pointerEvents = "none"; o.el.classList.remove("faol"); o.kor = 0; } continue; }
      if (o.kor !== 1) { o.kor = 1; o.el.classList.add("faol"); s.pointerEvents = ""; }
      s.opacity = op.toFixed(3); s.transform = `translate3d(0,${o.ty.toFixed(2)}px,0)`;
    }
    cam.updateMatrixWorld();
    const od = B[8], te = B[9];
    yorliq(odamlar, od.act ?? 0, Math.abs(od.q), KW * 1.14, KH * 1.2, tik ? 0.95 : 1.6, od.d);
    yorliq(texnika, te.act ?? 0, Math.abs(te.q), 2.6, tik ? 4.5 : 4, 0.75, te.d);
    for (const o of panel) {
      const op = o.b ? o.b.op : 1; o.m.visible = op > 0.01; if (!o.m.visible) continue;
      o.hov += (o.t - o.hov) * Math.min(1, dt * 12); const z = 1 + o.hov * (o.el.tagName === "A" ? 0.025 : 0);
      o.u.uC.value.set(o.r.x, o.r.y + (o.b ? o.b.ty : 0)); o.u.uH.value.set(o.r.w * z, o.r.h * z); o.u.uA.value = op; o.u.uHov.value = o.hov;
    }

    chiz();
  }
  function chiz() {
    renderer.setRenderTarget(fonT); renderer.render(bg, cam);
    const w = canvas.width, h = canvas.height;
    renderer.setRenderTarget(rA); uRes.value.set(rA.width, rA.height); renderer.clear(); cam.layers.set(0); renderer.render(scene, cam);
    renderer.setRenderTarget(rB); uRes.value.set(rB.width, rB.height); renderer.clear(); cam.layers.enable(G); renderer.render(scene, cam);
    renderer.setRenderTarget(null); uRes.value.set(w, h); renderer.clear(); cam.layers.enable(2); renderer.render(scene, cam); cam.layers.enableAll();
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
  let rw = 0, rh = 0, tm = 0;
  addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(() => { if (stage.clientWidth === rw && Math.abs(stage.clientHeight - rh) < 2) return; const nis = scrollY / H; rw = stage.clientWidth; rh = stage.clientHeight; oqi(); scrollTo(0, nis * H); }, 120); });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); toxta = true; oddiy(); });

  const bor = (n, sil = true) => { const b = bek(n); if (b) scrollTo({ top: (b.s + b.turish * (b.r ? 0.01 : 0.5)) * H, behavior: sil ? "smooth" : "auto" }); };
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => { const n = a.getAttribute("href").slice(1); if (bek(n) && root.classList.contains("d3")) { e.preventDefault(); bor(n); history.replaceState(null, "", "#" + n); } }));
  // Klaviatura: Tab bosilganda kamera oʻsha joyga boradi
  stage.addEventListener("focusin", e => {
    if (!e.target.matches(":focus-visible")) return; const host = e.target.closest("[data-bekat]"); if (!host) return; stage.scrollTop = 0; host.scrollTop = 0;
    const b = B.find(x => x.el === host), k = odamlar.findIndex(o => o.a === e.target);
    scrollTo(0, (b.s + b.turish * (k >= 0 ? k / (odamlar.length - 1) : 0.5)) * H);
  });

  const ochil = () => { rw = stage.clientWidth; rh = stage.clientHeight; oqi(); if (location.hash) bor(location.hash.slice(1), false);
    cam.layers.enableAll(); renderer.compile(bg, cam); B.forEach(b => { b.g.visible = true; });
    renderer.compileAsync(scene, cam).then(() => { B.forEach(b => navbat.push(() => isit(b.in))); requestAnimationFrame(t => { last = t; sikl(t); root.classList.add("tayyor"); texnikaOl(); }); }).catch(oddiy); };
  let kut = 1; const bitdi = () => { if (--kut === 0) (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(ochil).catch(oddiy); };
  odamMat.uniforms.map.value = tex("img/sherzod-2026.webp", bitdi, oddiy);
  window.__sayt = { B, get jami() { return jami; }, get H() { return H; }, get sifat() { return sifat; }, joyla: s => { p = s; tez = 0; scrollTo(0, s * H); }, kadr: (s, dt = 0.016) => { p = s; kadr(dt); }, get navbat() { return navbat.length; }, renderer };
}
