// Yoʻldagi sahnalarning kod bilan chiziladigan qismlari: montaj ekrani, bino oynalari, robot, qor, vizir, chiroqlar.
import { Mesh, Group, Points, InstancedMesh, ShaderMaterial, BufferGeometry, BufferAttribute, PlaneGeometry, BoxGeometry, SphereGeometry, CanvasTexture, Vector2, Vector3, Matrix4, CatmullRomCurve3, TubeGeometry, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, DoubleSide, Shape, Path, ExtrudeGeometry } from "three";

const chiz = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); f(x, w, h); const t = new CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; return t; };
const tasod = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- Doʻkondagi monitor: oʻyin videosi montaj qilinyapti. Skroll qilsang, taym-layn yuradi ----------
export function ekran() {
  const t = chiz(1024, 1024, x => {
    const Q = (X, Y, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); };
    Q(0, 0, 1024, 576, 0, "#15101f"); Q(0, 0, 1024, 30, 0, "#1e1730"); ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => Q(14 + i * 20, 9, 12, 12, 6, c)); Q(440, 11, 144, 8, 4, "#4b3f6b");
    Q(14, 42, 262, 288, 10, "#1d162d"); const f = ["#7c4dff", "#e0569b", "#2f8cff", "#ff9a3d", "#35b58c", "#a78bfa"]; for (let i = 0; i < 6; i++) { const X = 26 + i % 2 * 124, Y = 56 + (i >> 1) * 88; const g = x.createLinearGradient(X, Y, X + 112, Y + 66); g.addColorStop(0, f[i]); g.addColorStop(1, "#22163d"); Q(X, Y, 112, 66, 6, g); Q(X, Y + 71, 64, 6, 3, "#5a4d7c"); }
    x.clearRect(290, 42, 720, 288); // oʻyin oynasi shu yerdan koʻrinadi
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 3; x.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(650 + a * 9, 186 + b * 9); x.lineTo(650 + a * 24, 186 + b * 24); } x.stroke(); Q(648, 184, 4, 4, 2, "#ff4d6d");
    Q(540, 302, 220, 9, 4, "rgba(255,255,255,.25)"); Q(540, 302, 164, 9, 4, "#fff"); Q(930, 54, 66, 66, 33, "rgba(20,14,34,.55)"); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 2; x.beginPath(); x.arc(963, 87, 22, 0, 7); x.stroke(); Q(960, 84, 6, 6, 3, "#ffd166"); Q(306, 58, 96, 10, 5, "rgba(255,255,255,.7)"); Q(306, 74, 60, 8, 4, "rgba(255,255,255,.4)");
    Q(0, 340, 1024, 30, 0, "#1a1428"); [0, 1, 2].forEach(i => Q(480 + i * 26, 348, 14, 14, i === 1 ? 7 : 3, i === 1 ? "#a78bfa" : "#5a4d7c"));
    x.clearRect(0, 370, 1024, 206); // taym-layn lentasi
    Q(511, 366, 3, 210, 1, "#ff4d6d"); x.fillStyle = "#ff4d6d"; x.beginPath(); x.moveTo(501, 366); x.lineTo(524, 366); x.lineTo(512.5, 382); x.fill();
    // lenta (580..786), chetlari ulanadi
    Q(0, 580, 1024, 206, 0, "#130e1d"); for (let i = 0; i < 64; i++) Q(i * 16, 582, 2, i % 4 ? 6 : 12, 0, "#463a64"); const r = tasod(5);
    [["#7c4dff", "#9b78ff", 602, 52], ["#e0569b", "#f283ba", 660, 34], ["#2f8cff", "#69aeff", 700, 34]].forEach(([c, o, Y, h], k) => { let X = 0; while (X < 1024) { let w = 60 + r() * 150; if (1024 - X - w < 60) w = 1024 - X; if (r() > .16 * k) { Q(X + 2, Y, w - 4, h, 6, c); Q(X + 2, Y, w - 4, 5, 3, o); if (!k) for (let i = X + 12; i < X + w - 26; i += 34) Q(i, Y + 13, 24, 30, 3, "rgba(20,10,45,.35)"); } X += w; } });
    Q(0, 742, 1024, 38, 6, "#1f5c4c"); for (let i = 0; i < 256; i++) { const a = 5 + 26 * Math.abs(Math.sin(i * Math.PI * 7 / 256) * Math.sin(i * Math.PI * 34 / 256 + 1)); Q(i * 4, 761 - a / 2, 2, a, 1, "#5be0b4"); }
    // oʻyin manzarasi (790..1024), oʻngi va chapi ulanadi
    const g = x.createLinearGradient(0, 790, 0, 1024); g.addColorStop(0, "#3b2a86"); g.addColorStop(.42, "#e07a8c"); g.addColorStop(.6, "#ffc27a"); g.addColorStop(1, "#ffd9a0"); Q(0, 790, 1024, 234, 0, g); Q(660, 850, 62, 62, 31, "#fff2cf");
    x.save(); x.beginPath(); x.rect(0, 790, 1024, 234); x.clip(); const tog = (Y, a, f, n, s) => { x.fillStyle = f; x.beginPath(); x.moveTo(0, 1024); for (let i = 0; i <= 1024; i += 8) { const t = i / 1024 * Math.PI * 2; x.lineTo(i, Y - a * (.5 + .5 * Math.sin(t * n + s)) - a * .4 * Math.sin(t * (n * 2 + 1) + s)); } x.lineTo(1024, 1024); x.fill(); };
    tog(942, 44, "#8a4f98", 3, 0); tog(964, 30, "#5a3380", 4, 2); tog(988, 14, "#36215c", 5, 1); const b = tasod(9); for (let i = 0; i < 9; i++) { const X = 50 + i * 108 + b() * 30, h = 22 + b() * 38; Q(X, 996 - h, 30 + b() * 26, h + 30, 2, "#24143f"); Q(X + 7, 1002 - h, 6, 8, 1, "#ffcf7a"); }
    x.fillStyle = "#170c2b"; x.fillRect(0, 1000, 1024, 24); for (const X of [262, 780]) { x.beginPath(); x.arc(X, 966, 7, 0, 7); x.fill(); x.fillRect(X - 7, 973, 14, 20); x.fillRect(X - 6, 990, 5, 16); x.fillRect(X + 2, 990, 5, 16); x.fillRect(X + 4, 976, 20, 4); } x.restore();
  }); t.wrapS = RepeatWrapping;
  return new Mesh(new PlaneGeometry(63.5, 35.7), new ShaderMaterial({
    uniforms: { t: { value: t }, uS: { value: 0 } }, vertexShader: "varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D t;uniform float uS;void main(){
      vec2 p=v*vec2(1024.,576.);vec4 u=texture2D(t,p/1024.);vec2 dx=dFdx(p)/1024.,dy=dFdy(p)/1024.;vec3 c;
      if(p.y>350.)c=textureGrad(t,vec2(p.x/1024.+uS,(580.+clamp(p.y-370.,0.,205.))/1024.),dx,dy).rgb;
      else{vec2 g=(p-vec2(290.,42.))/vec2(720.,288.);c=textureGrad(t,vec2(g.x*.55+uS*.35,(792.+clamp(g.y,0.,1.)*228.)/1024.),dx,dy).rgb;}
      c=c*(1.-u.a)+u.rgb*u.a;gl_FragColor=vec4(c*1.06+vec3(.02,.01,.04)*(1.-v.y),1.);}`
  }));
}

// ---------- SABUM binosining oynalari ----------
// Har oyna alohida oʻrnatiladi (uOs), osmonni aks ettiradi, ayrimlarida chiroq yoniq
export function oynalar(uT) {
  const P = [], N = [], U = [], K = [], I = [], z = 12;
  const q = (a, b, c, n, w, h, y0, k) => { const i = P.length / 3; for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(a[0] + b[0] * s + c[0] * t, a[1] + b[1] * s + c[1] * t, a[2] + b[2] * s + c[2] * t); N.push(...n); U.push(s * w, y0 + t * h); K.push(k); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const old = (x0, x1, y0, y1, Z, k) => q([x0, y0, Z], [x1 - x0, 0, 0], [0, y1 - y0, 0], [0, 0, 1], x1 - x0, y1 - y0, y0, k);
  old(-33.6, 5.2, 17.4, 54, z - .5, 0); old(8.2, 29, 17.4, 63, z - .5, 1); old(29.6, 34, 17.4, 61.6, z - 1.3, 2); old(-6.6, 5.2, 55, 61.8, z - 5.2, 0);
  q([34, 17.4, z - 1.3], [0, 0, -22.7], [0, 44.2, 0], [1, 0, 0], 22.7, 44.2, 17.4, 0); q([-33.8, 17.4, -z], [0, 0, 23.5], [0, 36.6, 0], [-1, 0, 0], 23.5, 36.6, 17.4, 0);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(N), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(U), 2)); g.setAttribute("k", new BufferAttribute(new Float32Array(K), 1)); g.setIndex(I);
  const m = new Mesh(g, new ShaderMaterial({
    side: DoubleSide, uniforms: { uT, uOs: { value: 1 } },
    vertexShader: "attribute float k;varying vec2 v;varying float K;varying vec3 vN,vV,q;void main(){v=uv;K=k;q=position;vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}",
    fragmentShader: `precision highp float;varying vec2 v;varying float K;varying vec3 vN,vV,q;uniform float uT,uOs;
    float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float ch(float x,float w,float a){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w-a,w+a,d);} // panjara chizigʻi
    void main(){
      vec2 p=vec2(v.x,v.y-17.4),id;float l,f;
      if(K<.5||K>1.5){float W=K>1.5?4.4:2.587;float y=p.y/5.3,fy=fract(y),a=fwidth(y);vec2 c=vec2(p.x/W,y);
        l=max(ch(c.x,.028,fwidth(c.x)),max(ch(y,.013,a),ch(y-.36,.013,a)));id=vec2(floor(c.x),floor(y)*2.+step(.36,fy));f=floor(y);}
      else{float H=3.26,B=4.16;float y=p.y/H;vec2 s=vec2(p.x/B-y*.5,p.x/B+y*.5);l=max(ch(y,.030,fwidth(y)),max(ch(s.x,.030,fwidth(s.x)),ch(s.y,.030,fwidth(s.y))));id=floor(s)+vec2(floor(y)*3.,0.)+50.;f=floor(y*.62);}
      float r=h(id+7.),t=clamp(p.y/46.+(r-.5)*.12,0.,1.),os=smoothstep(0.,.10,uOs*1.12-t*.98);
      if(os<.02&&l<.5)discard;
      vec3 V=normalize(vV),n=normalize(vN);if(dot(n,V)<0.)n=-n;vec2 j=(vec2(h(id),h(id+3.1))-.5)*.05;n=normalize(n+vec3(j,0.));
      vec3 R=reflect(-V,n);float y=p.y/46.*.72+R.y*.55+R.x*.16+.04; // osmon aksi: pastda shom, tepada violet
      vec3 c=mix(vec3(1.,.70,.42),vec3(.86,.45,.72),smoothstep(-.02,.26,y));c=mix(c,vec3(.44,.34,.95),smoothstep(.18,.52,y));c=mix(c,vec3(.16,.12,.50),smoothstep(.5,1.05,y));
      float b=ns(q.xy*vec2(.055,.16)+R.xy*2.+3.)*.6+ns(q.xy*vec2(.13,.34)+R.xy*4.)*.4;c+=vec3(.55,.42,.62)*smoothstep(.55,.85,b)*.55;
      float nv=max(dot(n,V),0.);c*=.92+.35*pow(1.-nv,1.5);
      float on=step(.86,h(id*1.7+K*9.+11.));c=mix(c,vec3(1.18,.86,.50)*(.88+.12*sin(uT*.5+f)),on*.62); // yoniq xonalar
      vec2 d=vec2(fract(v.x/1.3)-.5,fract(p.y/5.3)-.82);c+=vec3(1.,.9,.75)*smoothstep(.20,.05,length(d*vec2(1.3,5.3)))*(.25+on*.6);
      c+=vec3(1.,.95,1.)*(1.-smoothstep(.0,.5,abs(os-.5)))*.8; // oyna qoʻyilgan payt yaltirashi
      c=mix(vec3(.17,.085,.13),c,(1.-l)*os);gl_FragColor=vec4(c,1.);}`
  })); return m;
}
// Tomdagi yozuv: oxirida yonadi
export const belgiMat = () => new ShaderMaterial({ uniforms: { uY: { value: 0 } }, vertexShader: "varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xyz,1.);}", fragmentShader: "precision highp float;varying vec3 n;uniform float uY;void main(){float f=smoothstep(.2,.9,n.z);gl_FragColor=vec4(mix(vec3(.20,.17,.30),vec3(.55,.42,.95),f*.3)*(1.-uY)+mix(vec3(.50,.36,.95),vec3(1.),f)*uY,1.);}" });

// ---------- Robot ----------
export function robotMat({ uTex, uRes, uT, uKam }, ENV, rang) {
  return new ShaderMaterial({
    uniforms: { uTex, uRes, uT, uKam, uR: { value: new Vector3(...rang) }, uKoz: { value: new Vector2() }, uMig: { value: 1 }, uKul: { value: 0 } },
    vertexShader: "varying vec3 o,vN,vV;void main(){o=normalize(position);vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}",
    fragmentShader: `precision highp float;varying vec3 o,vN,vV;uniform sampler2D uTex;uniform vec2 uRes,uKoz;uniform vec3 uR;uniform float uMig,uKul,uT,uKam;${ENV}
    float qt(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
    void main(){
      vec3 v=normalize(vV),n=normalize(vN),r=reflect(-v,n),O=normalize(o);float nv=max(dot(n,v),0.),fr=pow(1.-nv,3.);
      // tana: orqasi koʻrinadigan rangli shisha
      vec2 uv=gl_FragCoord.xy/uRes-n.xy*.16*(.3+.7*(1.-nv))*vec2(uRes.y/uRes.x,1.);vec3 ort=textureLod(uTex,uv,max(2.2-uKam,0.)).rgb;
      vec3 c=mix(uR*.34,uR*1.12+.10,smoothstep(-.9,.95,n.y));c=mix(c,ort*(uR*1.1+.35),.34);
      c+=uR*pow(max(dot(n,normalize(vec3(.45,-.75,.35))),0.),2.6)*.75; // ichida yigʻilgan nur
      float ch=smoothstep(.022,.010,abs(length(O.yz)-.30))*step(.6,abs(O.x));c*=1.-.45*ch;c=mix(c,uR*1.4+.25,smoothstep(.17,.14,length(O.yz))*step(.6,abs(O.x))*.6);
      // visor
      vec2 p=vec2(atan(O.x,O.z),asin(clamp(O.y,-1.,1.))-.02);float d=O.z>0.?qt(p,vec2(.74,.40),.34):1.,a=fwidth(d);
      c*=1.-.5*smoothstep(.07,.0,d);float vz=smoothstep(a,-a,d);vec3 k=vec3(.030,.016,.075)+uR*.10*smoothstep(-.4,.4,p.y);
      vec2 e=p-uKoz;e.x=abs(e.x)-.235;float ky=mix(.135,.02,1.-uMig),yo=max(length(max(abs(e)-vec2(.0,ky-.066),0.))-.066,-9.);
      vec2 s=e-vec2(0.,-.06);float kul=max(abs(length(s)-.115)-.034,-s.y-.0);yo=mix(yo,kul,uKul);float ga=fwidth(yo);
      k+=vec3(.95,.93,1.)*smoothstep(ga,-ga,yo)+(uR*.8+.25)*exp(-max(yo,0.)*13.)*.55;
      c=mix(c,k,vz);c+=(uR+.35)*smoothstep(a*2.2+.012,.0,abs(d))*.28;
      // akslar
      c=mix(c,env(r),clamp(.05+fr*.75,0.,1.)*(1.-vz*.45));vec3 L=normalize(vec3(-.52,.74,.43));float dr=dot(r,L);c+=vec3(1.)*(smoothstep(.90,.965,dr)*.75+smoothstep(.55,1.,dr)*.12)*(1.-vz*.5);
      gl_FragColor=vec4(c,1.);}`
  });
}
// Robot atrofidagi ovoz toʻlqini
export function tovush(uT) {
  const n = 64, g = new BoxGeometry(1, 1, 1).translate(0, .5, 0), m = new InstancedMesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT },
    vertexShader: "uniform float uT;varying float a;void main(){float i=float(gl_InstanceID)/64.,t=i*6.2831853;float h=.05+.20*pow(.5+.5*sin(uT*2.1+sin(t*3.+uT*.7)*2.+t*2.),2.)*(.55+.45*sin(uT*.8+t*5.));vec3 p=position*vec3(.028,h,.028);a=position.y;float r=1.20;vec2 d=vec2(sin(t),cos(t));vec3 q=vec3(d*(r+p.y)+vec2(d.y,-d.x)*p.x,p.z-.25);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}",
    fragmentShader: "precision highp float;varying float a;void main(){gl_FragColor=vec4(mix(vec3(.62,.46,1.),vec3(.95,.72,1.),a),.9-.45*a);}" }), n);
  const M = new Matrix4(); for (let i = 0; i < n; i++) m.setMatrixAt(i, M); m.frustumCulled = false; return m;
}
// Agent nomi: kichik yorliq
export function yorliqTex(nom) {
  const t = chiz(384, 112, (x, w, h) => { x.font = "600 50px Onest,system-ui,sans-serif"; const e = Math.min(w - 8, x.measureText(nom).width + 64); x.fillStyle = "rgba(34,13,92,.88)"; x.strokeStyle = "rgba(200,178,255,.75)"; x.lineWidth = 4; x.beginPath(); x.roundRect((w - e) / 2, 12, e, h - 24, (h - 24) / 2); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(nom, w / 2, h / 2 + 3); });
  const m = new Mesh(new PlaneGeometry(1.03, 0.30), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: t } }, vertexShader: "varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "precision highp float;varying vec2 v;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);if(c.a<.01)discard;gl_FragColor=c;}" }));
  m.renderOrder = 8; return m;
}

// ---------- Qor ----------
export function nuqtaQor(n, uT, uRes, qish) {
  const a = new Float32Array(n * 3), s = new Float32Array(n * 2), r = tasod(7); for (let i = 0; i < n; i++) { a[i * 3] = r(); a[i * 3 + 1] = r(); a[i * 3 + 2] = r(); s[i * 2] = .5 + r() * r() * 1.5; s[i * 2 + 1] = r(); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(a, 3)); g.setAttribute("s", new BufferAttribute(s, 2));
  const m = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uRes, uSh: { value: new Vector2() }, uOld: { value: 0 }, uQ: { value: qish ? 1 : 0 } },
    vertexShader: `attribute vec2 s;uniform float uT,uQ,uOld;uniform vec2 uRes,uSh;varying float a,b;void main(){
      vec3 B=vec3(19.,13.,24.),p=position*B;p.y-=uT*mix(.03,.45+.55*s.y,uQ);p.x+=sin(uT*(.35+s.y*.5)+s.y*40.)*.34;p.z+=cos(uT*.3+s.y*60.)*.25;p.xy+=uSh*(.4+s.y);
      p=mod(p-cameraPosition+B*vec3(.5,.5,1.),B)-B*vec3(.5,.5,1.)+cameraPosition;
      vec4 m=viewMatrix*vec4(p,1.);float z=max(-m.z,.05),d=s.x*uRes.y*mix(.010,.042,uQ)/z,k=uRes.y*.030;
      a=smoothstep(23.,14.,z)*smoothstep(.7,2.4,z)*mix(.45,.95,uQ);b=clamp((3.6-z)/3.,0.,1.);a*=mix(1.,.35,b);gl_PointSize=max(min(d,k),1.5);a*=min(1.,d/1.5)*smoothstep(uOld-.8,uOld,z);gl_Position=projectionMatrix*m;}`,
    fragmentShader: "precision highp float;varying float a,b;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,mix(.18,.0,b),d);gl_FragColor=vec4(vec3(.95,.92,1.),k*a);}" }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}

// ---------- Kamera viziri: toʻrt burchak, markaz va REC ----------
export function vizir() {
  const P = [], K = [], q = (x, y, w, h, k = 0) => { P.push(x, y, 0, x + w, y, 0, x + w, y + h, 0, x, y, 0, x + w, y + h, 0, x, y + h, 0); for (let i = 0; i < 6; i++) K.push(k); };
  const X = 1.18, Y = .78, L = .28, t = .022; for (const a of [-1, 1]) for (const b of [-1, 1]) { q(a > 0 ? X - L : -X, b * Y - t / 2, L, t); q(a * X - t / 2, b > 0 ? Y - L : -Y, t, L); }
  q(-.07, -.006, .14, .012); q(-.006, -.07, .012, .14); { const n = 22, r = .052, cx = -X + .16, cy = Y - .17; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; P.push(cx, cy, 0, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0, cx + Math.cos(b) * r, cy + Math.sin(b) * r, 0); K.push(1, 1, 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("k", new BufferAttribute(new Float32Array(K), 1));
  const m = new Mesh(g, new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, uniforms: { uA: { value: 0 }, uT: { value: 0 } }, vertexShader: "attribute float k;varying float K;void main(){K=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "precision highp float;varying float K;uniform float uA,uT;void main(){gl_FragColor=vec4(K>.5?vec3(1.,.20,.28):vec3(1.),uA*(K>.5?.35+.65*step(0.,sin(uT*4.2)):.92));}" }));
  m.renderOrder = 7; return m;
}

// ---------- Harflarga osilgan chiroqlar ----------
export function chiroqlar(uT) {
  const g = new Group(), pts = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const t = i / 12; pts.push(new Vector3(k < 3 ? -3.35 + (k + t) * 1.72 : 1.81 + t * 1.45, (k === 0 ? 1.62 - t * .72 : k < 3 ? .90 : .90 - t * 1.05) - Math.sin(t * Math.PI) * .40, .40)); } pts.push(new Vector3(3.26, -.15, .40));
  const c = new CatmullRomCurve3(pts), sim = new Mesh(new TubeGeometry(c, 120, .012, 6), new ShaderMaterial({ vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "precision highp float;void main(){gl_FragColor=vec4(.10,.05,.25,1.);}" }));
  const n = 24, l = new InstancedMesh(new SphereGeometry(.062, 14, 10).scale(1, 1.35, 1), new ShaderMaterial({ uniforms: { uT }, vertexShader: "varying vec3 n;varying float i;void main(){n=normalMatrix*normal;i=float(gl_InstanceID);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",
    fragmentShader: "precision highp float;varying vec3 n;varying float i;uniform float uT;void main(){float k=mod(i,4.);vec3 c=k<.5?vec3(1.,.42,.62):k<1.5?vec3(1.,.80,.42):k<2.5?vec3(.66,.48,1.):vec3(.55,.85,1.);float y=.55+.45*sin(uT*1.7+i*2.4);float f=max(normalize(n).z,0.);gl_FragColor=vec4(mix(c*.55,mix(c,vec3(1.),.65),f*y+.15),1.);}" }), n);
  const N = new InstancedMesh(new PlaneGeometry(.62, .62), new ShaderMaterial({ transparent: true, depthWrite: false, blending: 2, uniforms: { uT }, vertexShader: "varying vec2 v;varying float i;void main(){v=uv-.5;i=float(gl_InstanceID);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",
    fragmentShader: "precision highp float;varying vec2 v;varying float i;uniform float uT;void main(){float k=mod(i,4.);vec3 c=k<.5?vec3(1.,.35,.60):k<1.5?vec3(1.,.70,.35):k<2.5?vec3(.60,.40,1.):vec3(.45,.75,1.);float y=.55+.45*sin(uT*1.7+i*2.4);gl_FragColor=vec4(c*pow(max(1.-length(v)*2.,0.),2.2)*y*.75,1.);}" }), n);
  const M = new Matrix4(); for (let i = 0; i < n; i++) { const p = c.getPointAt((i + .5) / n); M.setPosition(p.x, p.y - .075, p.z); l.setMatrixAt(i, M); M.setPosition(p.x, p.y - .075, p.z + .07); N.setMatrixAt(i, M); }
  for (const m of [sim, l, N]) { m.frustumCulled = false; g.add(m); } N.renderOrder = 9; return g;
}

// ---------- BIR Group: rasmiy logotip toʻliq, hajmli oq harflar ----------
export function birLogo(BIR, uT) {
  const g = new Group(), mt = new ShaderMaterial({ uniforms: { uT }, vertexShader: "varying vec3 n,p;void main(){n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;varying vec3 n,p;uniform float uT;void main(){vec3 m=normalize(n);float o=smoothstep(.55,.95,abs(m.z)),y=dot(m,normalize(vec3(-.45,.75,.5)));
      vec3 c=mix(mix(vec3(.26,.10,.66),vec3(.80,.62,1.),smoothstep(-.6,.9,y)),mix(vec3(.90,.84,1.),vec3(1.),smoothstep(-1.,1.,p.y)),o);
      float s=p.x+p.y*.45-mod(uT*1.5,11.)+4.;c+=vec3(.55,.35,.95)*exp(-s*s*5.)*.30*o;gl_FragColor=vec4(c,1.);}` });
  BIR.forEach(([k, t]) => { const s = new Shape(k.map(([x, y]) => new Vector2(x, y))); s.holes = t.map(h => new Path(h.map(([x, y]) => new Vector2(x, y))));
    const katta = Math.max(...k.map(q => q[1])) > 0.2, e = new ExtrudeGeometry(s, { depth: katta ? 0.20 : 0.10, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelOffset: -0.006, bevelSegments: 2, curveSegments: 1 }); e.translate(0, 0, katta ? -0.10 : -0.05); g.add(new Mesh(e, mt)); });
  g.scale.setScalar(0.80); return g;
}
