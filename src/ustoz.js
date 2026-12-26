// Ustozlarim: yorugʻlik yoʻli toʻrt insonni bogʻlaydi, skroll bilan nur biridan ikkinchisiga yetib boradi
import { Group, Mesh, PlaneGeometry, TubeGeometry, CatmullRomCurve3, Vector3, ShaderMaterial, AdditiveBlending } from "three";

export function ustozlar(els, { suratMat, shisha, ringGeo, uT, sm, mix }) {
  const S = 3.05, D = 2.36, g = new Group(), y = i => Math.sin(i * 1.9 + 0.6) * 0.20, n = els.length;
  const halqa = ringGeo(D / 2 + 0.07, 0.095), ing = ringGeo(D / 2 + 0.34, 0.022), tek = new PlaneGeometry(6.4, 6.4);
  const L = els.map((a, i) => {
    const x = new Group(), m = new Mesh(new PlaneGeometry(D, D), suratMat(a.dataset.rasm, D, D, D / 2, 0)), r = shisha(halqa, { pow: 0.2 }), r2 = shisha(ing, { pow: 0.12 });
    const nur = new Mesh(tek, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uT, uA: { value: 0 }, uS: { value: i * 2.1 } }, vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "precision highp float;varying vec2 v;uniform float uT,uA,uS;void main(){float l=length(v),a=atan(v.y,v.x),r=pow(.5+.5*sin(a*7.+uT*.35+uS)*sin(a*4.-uT*.22+uS*2.),2.2);float k=smoothstep(1.,.30,l)*(.30+1.0*r)*smoothstep(.30,.40,l);k+=exp(-pow((l-.385)*16.,2.))*.55;gl_FragColor=vec4(mix(vec3(.55,.30,1.),vec3(1.,.80,1.),r*.8+.1)*k*uA,1.);}" }));
    nur.position.z = -0.25; r.position.z = 0.02; m.position.z = 0.03; x.add(nur, m, r, r2); g.add(x); return { a, g: x, m, r, r2, nur, i };
  });
  const p = []; for (let i = -3; i <= n + 2; i++) { p.push(new Vector3(i * S, y(i), -2.0)); p.push(new Vector3((i + 0.5) * S, (y(i) + y(i + 1)) / 2 - 0.42 * (i % 2 ? 1 : -1), -2.25)); }
  const yol = new Mesh(new TubeGeometry(new CatmullRomCurve3(p), 260, 0.05, 10), new ShaderMaterial({ transparent: true, uniforms: { uT, uX: { value: 0 }, uA: { value: 1 } }, vertexShader: "varying float x;varying vec3 n;void main(){x=position.x;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "precision highp float;varying float x;varying vec3 n;uniform float uT,uX,uA;void main(){float y=smoothstep(.12,-.12,x-uX),b=exp(-pow((x-uX)*1.1,2.)),q=pow(.5+.5*sin(x*2.2-uT*3.),8.);vec3 c=mix(vec3(.24,.11,.58),vec3(.72,.50,1.)+vec3(.28,.4,.0)*q,y)+vec3(1.,.9,1.)*b*.6;c*=.75+.35*n.y;gl_FragColor=vec4(c,uA*mix(.55,1.,y));}" }));
  const guruh = new Group(); guruh.add(g, yol);
  const uch = new Mesh(new PlaneGeometry(0.9, 0.9), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uT }, vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "precision highp float;varying vec2 v;uniform float uT;void main(){float l=length(v),e=smoothstep(1.,.5,l),k=exp(-l*l*70.)*1.6+exp(-l*5.5)*.7,c=exp(-abs(v.x*v.y)*420.)*exp(-l*4.5)*(.7+.3*sin(uT*5.));gl_FragColor=vec4((vec3(1.,.93,1.)*exp(-l*l*70.)*1.6+vec3(.86,.62,1.)*(k*.5+c))*e,1.);}" })); guruh.add(uch);
  const ora = new Vector3();
  return { guruh, L, S, D, yur(act, q, vaqt, mx, tik) {
    const kel = sm(-0.95, -0.08, q), ket = sm(0.05, 0.7, q); yol.position.x = -act * S; yol.position.y = -y(act) * 0.6; yol.material.uniforms.uX.value = act * S * kel - (1 - kel) * S * 2; yol.material.uniforms.uA.value = kel * (1 - ket);
    const c = yol.geometry.parameters.path; c.getPoint((act + 3) * 2 / (p.length - 1), ora); uch.position.copy(ora).add(yol.position); uch.position.y += D / 2 + 0.36 + Math.sin(vaqt * 2) * 0.05; uch.position.z = 0.1; uch.visible = kel > 0.9 && ket < 0.1; uch.scale.setScalar(1 + 0.18 * Math.sin(vaqt * 4));
    L.forEach(x => {
      const f = x.i - act, a = Math.abs(f), k = sm(-0.95 + x.i * 0.07, -0.45 + x.i * 0.07, q), s = mix(0.60, 1, 1 - sm(0.05, 0.95, a)) * (tik ? 1 - sm(1.5, 2.2, a) : 1);
      x.g.visible = s > 0.01; x.g.scale.setScalar(Math.max(0.01, s)); x.g.position.set(f * S, y(x.i) - y(act) * 0.6 + (k - 1) * 6 + ket * (x.i % 2 ? 7 : -7), -Math.min(a, 2) * 0.9);
      x.m.rotation.y = x.r.rotation.y = f * 0.30 + mx * 0.18 + (1 - k) * 5 + ket * 3; x.r2.rotation.set(Math.sin(vaqt * 0.7 + x.i) * 0.38, Math.cos(vaqt * 0.7 + x.i) * 0.38, 0); x.r2.visible = a < 0.6;
      x.m.material.uniforms.uD.value = mix(1, 0.50, sm(0.2, 1, a)); x.nur.material.uniforms.uA.value = (1 - sm(0.05, 0.8, a)) * kel * (1 - ket) * (0.85 + 0.15 * Math.sin(vaqt * 1.4));
    });
  } };
}
