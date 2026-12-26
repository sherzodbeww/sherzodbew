// Eshik: har bekatdagi shisha ramka ichida keyingi sahna ochiladi, kamera oʻsha ramkadan uchib oʻtadi.
// Bosilganda tarqaladigan toʻlqin ham shu yerda: u tayyor kadr ustidan chiziladi.
import { Mesh, PlaneGeometry, CircleGeometry, Group, ShaderMaterial, Vector4, Scene } from "three";

export const TAU = 0.72; // oʻtishning shu qismida kamera ramkadan oʻtib boʻladi

const uEt = { value: null }, uEr = { value: new Vector4(0.5, 0.5, 0.5, 0.5) };
export const eshikU = (uRes, bor = 0) => ({ uEt, uEr, uRes, uE: { value: bor } });
// uEr: ramkaning ekrandagi markazi va yarim oʻlchami. Keyingi sahna avval ramkaga sigʻadi, oxirida ekranga teng boʻladi
export const ESHIK = `uniform sampler2D uEt;uniform vec4 uEr;uniform float uE;uniform vec2 uRes;
vec3 eshik(vec3 c){if(uE<.001)return c;float k=clamp(max(uEr.z,uEr.w)*2.,.02,1.);vec2 m=mix(uEr.xy,vec2(.5),k*k);return mix(c,texture2D(uEt,.5+(gl_FragCoord.xy/uRes-m)/k).rgb,uE);}`;
export const eshikKadr = { t: uEt, r: uEr };

// Oʻz ramkasi yoʻq bekat uchun shisha halqa
export function halqa(R, { shisha, ringGeo, uRes }) {
  const g = new Group(), m = new Mesh(new CircleGeometry(R, 96), new ShaderMaterial({ uniforms: eshikU(uRes, 1), vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `precision highp float;${ESHIK}void main(){gl_FragColor=vec4(eshik(vec3(0.)),1.);}` }));
  const r = shisha(ringGeo(R + 0.05, 0.12), { pow: 0.2 }); r.position.z = 0.03; g.add(m, r); g.visible = false;
  return { g, m, w: R * 2, h: R * 2, r: 1, s: 1 };
}

export function tolqinlar(t) {
  const u = { t, asp: { value: 1 }, rp: { value: [0, 1, 2].map(() => new Vector4(0, 0, 9, 0)) } };
  const m = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u,
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D t;uniform float asp;uniform vec4 rp[3];
    void main(){vec2 A=vec2(asp,1.),u=v;vec3 q=vec3(0.);
      for(int i=0;i<3;i++){vec4 r=rp[i];if(r.z<1.4){vec2 d=(u-r.xy)*A;float l=length(d),w=l-r.z*1.15,g=exp(-w*w*260.)*(1.-r.z/1.4);u-=d/max(l,.001)/A*g*sin(w*46.)*.045*r.w;q+=vec3(.62,.45,1.)*g*.32*smoothstep(.5,-1.,sin(w*46.));}}
      gl_FragColor=vec4(textureLod(t,u,0.).rgb+q,1.);}` }));
  m.frustumCulled = false; const s = new Scene(); s.add(m); s.matrixAutoUpdate = false;
  return { sahna: s, u };
}
