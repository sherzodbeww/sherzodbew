// Texnika modellari: siqilgan faylni oʻqish va material
import { BufferGeometry, BufferAttribute, Uint16BufferAttribute, Int16BufferAttribute, Mesh, ShaderMaterial, Group } from "three";
import META from "./texnika/meta.json";

export async function yukla(url) {
  const r = await fetch(url); if (!r.ok) throw new Error("3D fayl: " + r.status);
  const D = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), out = {};
  for (const nom in META) {
    const m = META[nom], n = m.n; let o = m.o;
    const u8 = (A, st, of) => { let v = 0; for (let i = 0; i < n; i++) { v = (v + D[o++]) & 255; A[i * st + of] = v; } };
    const u16 = (A, st, of, N) => { let v = 0; for (let i = 0; i < N; i++) { const q = D[o + i] | D[o + N + i] << 8; v = (v + (q & 1 ? -((q + 1) >> 1) : q >> 1)) & 65535; A[i * st + of] = v; } o += 2 * N; };
    const p = new Int16Array(n * 4), nr = new Int8Array(n * 4), c = new Uint8Array(n * 4), t = new Uint8Array(n * 4), uv = new Uint16Array(n * 2), ix = new Uint16Array(m.i);
    for (let j = 0; j < 3; j++) u16(p, 4, j, n); for (let j = 0; j < 3; j++) u8(nr, 4, j); for (let j = 0; j < 4; j++) u8(c, 4, j); for (let j = 0; j < 4; j++) u8(t, 4, j);
    for (let j = 0; j < 2; j++) u16(uv, 2, j, n); u16(ix, 1, 0, m.i);
    const g = new BufferGeometry();
    g.setAttribute("position", new Int16BufferAttribute(p, 4)); g.setAttribute("normal", new BufferAttribute(nr, 4, true)); g.setAttribute("rang", new BufferAttribute(c, 4, true)); g.setAttribute("mat", new BufferAttribute(t, 4)); g.setAttribute("uv", new BufferAttribute(uv, 2, true)); g.setIndex(new Uint16BufferAttribute(ix, 1));
    out[nom] = { g, k: m.k, c: m.c };
    await new Promise(r => setTimeout(r)); // asosiy oqimni band qilmaslik uchun
  }
  return out;
}

export const texnikaMat = (atlas) => new ShaderMaterial({
  uniforms: { uAt: atlas },
  vertexShader: `attribute vec4 rang,mat;varying vec4 vC;centroid varying vec3 vN,vV;varying vec3 vP;varying vec2 vU;varying vec3 vM;varying float vK;
  void main(){vC=rang;vM=mat.xyz/255.;vK=mat.w;vU=uv;vec4 m=modelViewMatrix*vec4(position.xyz,1.);vP=position.xyz*length(modelMatrix[0].xyz);vN=normalMatrix*normal.xyz;vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `precision highp float;uniform sampler2D uAt;varying vec4 vC;centroid varying vec3 vN,vV;varying vec3 vP,vM;varying vec2 vU;varying float vK;
  float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  // studiya: tepada katta oq chiroq, oʻngda violet lenta, pastda koʻk aks
  float quti(vec3 r,vec3 e,vec2 s,float b){vec3 a=normalize(cross(e,vec3(0.,1.,.01))),t=cross(a,e);float z=dot(r,e);vec2 w=vec2(dot(r,a),dot(r,t))/max(z,.05);vec2 q=smoothstep(s+b,s-b*.6,abs(w));return z>0.?q.x*q.y:0.;}
  vec3 st(vec3 r,float g){float b=.06+g*.9;vec3 c=mix(vec3(.07,.03,.17),vec3(.34,.27,.56),smoothstep(-.6-g*.4,.9+g*.3,r.y));
    c+=vec3(3.1,3.0,3.15)*quti(r,normalize(vec3(-.45,.78,.44)),vec2(.62,.34),b)/(1.+g*1.3);
    c+=vec3(1.7,1.15,2.6)*quti(r,normalize(vec3(.95,.10,.12)),vec2(.22,1.1),b)/(1.+g*1.4);
    c+=vec3(.9,.72,2.0)*quti(r,normalize(vec3(-.93,-.12,.28)),vec2(.16,.9),b)/(1.+g*1.6);return c;}
  void main(){
    vec3 v=normalize(vV),n=normalize(vN);float kr=min(length(fwidth(n)),2.);if(dot(n,v)<0.)n=-n; // kr: qirra pikseldan ingichka boʻlsa nur yumshaydi
    vec4 t=texture2D(uAt,vU);
    if(vK>1.5){vec3 c=vU.y<.999?t.rgb*t.a:vC.rgb;float q=pow(1.-max(dot(n,v),0.),4.);c+=st(reflect(-v,n),.05)*(.035+q*.5);gl_FragColor=vec4(c,1.);return;}
    vec3 a=vC.rgb;float ao=vC.a,g=min(vM.x+kr*.45,1.),me=vM.y,d=vM.z;
    if(d>.01){vec3 p=vP*95.;float w=max(length(fwidth(p)),1e-4),k=d*smoothstep(1.3,.35,w);if(k>.004){float x=ns(p),e=.45;vec3 gr=vec3(ns(p+vec3(e,0,0)),ns(p+vec3(0,e,0)),ns(p+vec3(0,0,e)))-x;n=normalize(n-(gr-n*dot(gr,n))*k*.7);a*=1.+(x-.5)*k*.35;}}
    a=mix(a,t.rgb,t.a);me*=1.-t.a;
    float nv=max(dot(n,v),0.),f=pow(1.-nv,5.),oq=ao*ao;
    float l1=max(dot(n,normalize(vec3(-.45,.78,.44)))*.72+.28,0.),l2=max(dot(n,normalize(vec3(.95,.1,.12)))*.8+.2,0.),l3=max(dot(n,normalize(vec3(-.2,.05,1.))),0.);
    vec3 li=vec3(.52,.46,.70)*(.6+.4*n.y)*ao+(vec3(1.62,1.56,1.58)*l1*l1+vec3(.55,.34,1.0)*l2*l2+vec3(.66,.63,.70)*l3)*mix(ao,1.,.25);
    vec3 r=reflect(-v,n),F=mix(vec3(.05),a*1.25+.03,me);F+=(max(vec3(1.-g),F)-F)*f;float ks=1./(1.+kr*1.6);
    vec3 c=a*li*(1.-me*.55)+st(r,g)*F*mix(oq,1.,.18)*(1.25-g*.35)*ks;
    c+=vec3(.40,.22,.85)*pow(1.-nv,2.6)*.80*ao*ks+vec3(.16,.11,.30)*pow(1.-nv,1.4)*(1.-me)*ao*ks;
    if(vK>.5){ // obyektiv linzasi: koʻp qatlamli qoplama
      vec2 q=n.xy-v.xy*.35;float R=length(q);
      c=vec3(.012,.010,.030)+vec3(.10,.03,.26)*smoothstep(.9,.0,R);
      c+=vec3(.95,.22,.34)*smoothstep(.30,.0,length(q-vec2(-.20,.22)))*.75+vec3(.95,.55,.20)*smoothstep(.16,.0,length(q-vec2(-.05,.05)))*.55+vec3(.20,.85,.55)*smoothstep(.14,.0,length(q-vec2(.13,-.13)))*.5+vec3(.35,.35,1.)*smoothstep(.26,.0,length(q-vec2(.26,-.26)))*.6;
      c+=smoothstep(.018,.0,abs(R-.36))*.10+st(r,.02)*(.10+f*.8);}
    gl_FragColor=vec4(c,1.);
  }`
});

// Bir modelni chiqarish: olcham = 1 mm necha birlik
export function jism(M, nom, mat, olcham, markaz = true) {
  const { g, k, c } = M[nom], m = new Mesh(g, mat), o = new Group(); m.scale.setScalar(k * olcham); if (!markaz) m.position.set(c[0] * olcham, c[1] * olcham, c[2] * olcham); o.add(m); o.userData.c = c; m.frustumCulled = false; return o;
}
