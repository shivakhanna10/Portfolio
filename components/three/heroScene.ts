// The hero's WebGL scene: a noise-displaced orb with fresnel rim light, two
// orbit rings and a field of drifting dust. Plain Three.js (no React renderer)
// so it can be imported lazily after hydration as one chunk.
import * as THREE from "three";

export interface HeroScene {
  /** 0 → 1 as the hero scrolls away. */
  setScroll(progress: number): void;
  /** Plays the entrance (orb swells in, noise settles). */
  enter(): void;
  destroy(): void;
}

const NOISE = /* glsl */ `
// Simplex 3D noise, Ian McEwan / Ashima Arts (MIT).
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const ORB_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;
${NOISE}
float disp(vec3 p){
  float t=uTime*0.22;
  float n=snoise(p*uFreq+vec3(t,t*0.7,-t*0.5));
  float n2=snoise(p*uFreq*2.1-vec3(t*0.8))*0.16;
  return (n+n2)*uAmp;
}
vec3 orthogonal(vec3 v){
  return normalize(abs(v.x)>abs(v.z)?vec3(-v.y,v.x,0.0):vec3(0.0,-v.z,v.y));
}
void main(){
  vec3 n=normalize(position);
  float d=disp(position);
  vec3 displaced=position+n*d;
  // Recompute the normal from two displaced neighbours so lighting follows the waves.
  float e=0.012;
  vec3 t=orthogonal(n);
  vec3 b=normalize(cross(n,t));
  vec3 p1=position+t*e;
  vec3 p2=position+b*e;
  vec3 d1=p1+normalize(p1)*disp(p1);
  vec3 d2=p2+normalize(p2)*disp(p2);
  vec3 dn=normalize(cross(d1-displaced,d2-displaced));
  vNormal=normalize(normalMatrix*dn);
  vec4 mv=modelViewMatrix*vec4(displaced,1.0);
  vView=-mv.xyz;
  vDisp=d;
  gl_Position=projectionMatrix*mv;
}
`;

const ORB_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uDeep;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;
void main(){
  vec3 N=normalize(vNormal);
  vec3 V=normalize(vView);
  float ndv=clamp(dot(N,V),0.0,1.0);
  float fres=pow(1.0-ndv,2.2);
  vec3 L=normalize(vec3(-0.5,0.7,0.6));
  float diff=clamp(dot(N,L),0.0,1.0);
  vec3 H=normalize(L+V);
  float spec=pow(clamp(dot(N,H),0.0,1.0),220.0);
  vec3 R=reflect(-V,N);
  // a soft studio light strip reflected across the top: reads as gloss, not plastic
  float strip=smoothstep(0.45,0.7,R.y)*smoothstep(0.95,0.2,abs(R.x+0.25));
  float band=0.5+0.5*sin(vDisp*26.0+uTime*0.6);
  vec3 body=mix(uDeep,uA*0.42,smoothstep(-0.12,0.2,vDisp)*0.85+diff*0.25);
  body=mix(body,uB*0.35,band*0.12*smoothstep(0.02,0.2,vDisp));
  vec3 col=body*(0.35+diff*0.65);
  col+=fres*mix(uA,uB,fres)*1.55;
  col+=strip*vec3(1.0,0.82,0.7)*0.07;
  col+=spec*vec3(1.0,0.92,0.85)*0.55;
  float rimL=pow(1.0-ndv,3.0)*clamp(-N.x*0.7+0.3,0.0,1.0);
  col+=rimL*vec3(0.55,0.6,0.78)*0.3;
  gl_FragColor=vec4(col,1.0);
  #include <colorspace_fragment>
}
`;

const DUST_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uPixel;
attribute float aSeed;
varying float vAlpha;
void main(){
  vec3 p=position;
  float t=uTime*0.15+aSeed*6.2831;
  p+=vec3(sin(t)*0.08,cos(t*1.3)*0.08,sin(t*0.7)*0.08);
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  float dist=-mv.z;
  gl_PointSize=min(uPixel*(0.6+aSeed*1.6)*(6.0/dist),uPixel*2.2);
  // fade out far away AND close to the lens, so nothing blooms over the orb
  vAlpha=(0.25+0.75*(0.5+0.5*sin(uTime*1.4+aSeed*40.0)))*smoothstep(13.0,6.0,dist)*smoothstep(3.0,5.0,dist);
  gl_Position=projectionMatrix*mv;
}
`;

const DUST_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main(){
  float d=length(gl_PointCoord-0.5);
  float a=smoothstep(0.5,0.0,d);
  gl_FragColor=vec4(uColor,a*vAlpha*0.85);
  #include <colorspace_fragment>
}
`;

export function createHeroScene(container: HTMLElement, opts: { mobile: boolean }): HeroScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !opts.mobile, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null; // No WebGL: the CSS orb stays.
  }
  const dpr = Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 7);

  const rig = new THREE.Group(); // follows the mouse
  const stage = new THREE.Group(); // placement + scroll
  stage.add(rig);
  scene.add(stage);

  // ── Orb ──
  const orbUniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.4 },
    uFreq: { value: 0.72 },
    uA: { value: new THREE.Color("#ff6b3d") },
    uB: { value: new THREE.Color("#ffb547") },
    uDeep: { value: new THREE.Color("#060203") },
  };
  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.3, opts.mobile ? 40 : 64),
    new THREE.ShaderMaterial({ vertexShader: ORB_VERTEX, fragmentShader: ORB_FRAGMENT, uniforms: orbUniforms }),
  );
  orb.scale.setScalar(0.001);
  rig.add(orb);

  // ── Orbit rings, each carrying a small glowing satellite ──
  const ringMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.16, depthWrite: false });
  const satMat = new THREE.MeshBasicMaterial({ color: "#ffb547" });
  const rings = [
    { radius: 2.05, tilt: new THREE.Euler(1.2, 0.2, 0.3), speed: 0.35 },
    { radius: 2.45, tilt: new THREE.Euler(1.75, -0.5, -0.2), speed: -0.22 },
  ].map(({ radius, tilt, speed }) => {
    const g = new THREE.Group();
    g.rotation.copy(tilt);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.0035, 6, 220), ringMat));
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), satMat);
    g.add(sat);
    rig.add(g);
    return { g, sat, radius, speed };
  });

  // ── Dust ──
  const count = opts.mobile ? 500 : 1400;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = 2.2 + Math.random() * 4.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.6;
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.9;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 0.7 - 2;
    seeds[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  const dustUniforms = { uTime: { value: 0 }, uPixel: { value: 2.2 * dpr }, uColor: { value: new THREE.Color("#ffc9a8") } };
  const dust = new THREE.Points(
    dustGeo,
    new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      uniforms: dustUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(dust);

  // ── State ──
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = 0;
  let intro = 0; // 0 → 1, eased in enter()
  let introStart = -1;
  let base = { x: 0, y: 0, s: 1 };
  let visible = true;
  let frame = 0;
  // Manual clock (THREE.Clock is deprecated since r183).
  let last = performance.now();
  let elapsed = 0;
  const tickClock = () => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    return dt;
  };

  const layout = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Wide screens: the orb sits right of the name. Narrow: centred above it.
    if (camera.aspect > 1.15) base = { x: Math.min(2.1, camera.aspect * 1.15), y: -0.12, s: 1.15 };
    else if (camera.aspect > 0.8) base = { x: 1.25, y: 0.75, s: 0.8 };
    else base = { x: 0.6, y: 1.2, s: 0.58 };
  };
  layout();

  const onPointer = (e: PointerEvent) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const ro = new ResizeObserver(layout);
  ro.observe(container);

  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(render);
  });
  io.observe(container);

  const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

  function render() {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = tickClock();
    const t = elapsed;

    if (introStart >= 0) intro = easeOutExpo(Math.min(1, (t - introStart) / 2.2));

    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    orbUniforms.uTime.value = t;
    dustUniforms.uTime.value = t;
    // Noise starts wild and settles; scrolling stirs it up again; the pointer adds a little.
    orbUniforms.uAmp.value = 0.15 + (1 - intro) * 0.22 + scroll * 0.3 + Math.hypot(mouse.x, mouse.y) * 0.04;

    rig.rotation.y += dt * 0.12;
    rig.rotation.x = mouse.y * 0.25;
    rig.rotation.z = -mouse.x * 0.12;
    orb.scale.setScalar(Math.max(0.001, intro) * base.s * (1 - scroll * 0.35));

    for (const r of rings) {
      const a = t * r.speed;
      r.sat.position.set(Math.cos(a) * r.radius, Math.sin(a) * r.radius, 0);
      r.g.scale.setScalar(Math.max(0.001, intro) * base.s * (1 + scroll * 0.4));
    }
    ringMat.opacity = 0.16 * intro * (1 - scroll);

    stage.position.set(base.x + mouse.x * 0.12, base.y - mouse.y * 0.08 + scroll * 1.6, 0);
    dust.rotation.y = t * 0.02 + mouse.x * 0.08;
    dust.rotation.x = mouse.y * 0.05;
    dust.position.y = scroll * 1.2;
    camera.position.z = 7 + scroll * 1.5;

    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  }

  const onVisibility = () => {
    if (!document.hidden && visible && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(render);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);
  frame = requestAnimationFrame(render);

  return {
    setScroll(p) {
      scroll = Math.min(1, Math.max(0, p));
    },
    enter() {
      if (introStart < 0) introStart = elapsed;
    },
    destroy() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
