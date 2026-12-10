// The hero's WebGL scene: a 2.5D figure of Shiva built from one figurine
// render. Two layers (body and head) are displaced by hand-built depth maps,
// lit with a soft key light and a warm rim, and turned toward the cursor: the
// body a little, the head further, from a pivot at the neck. A spotlight beam
// sits behind and dust drifts through. Plain Three.js (no React renderer) so it
// can be imported lazily after hydration as one chunk.
import * as THREE from "three";

export interface HeroScene {
  /** 0 → 1 as the hero scrolls away. */
  setScroll(progress: number): void;
  /** Plays the entrance (the figure rises in and turns to face the visitor). */
  enter(): void;
  destroy(): void;
}

/* Texture layout: the figure is a 720×1440 cut-out; the head layer is its top 648 px. */
const FIG_W = 2;
const FIG_H = 4;
const HEAD_H = (648 / 1440) * FIG_H;
const HEAD_Y = (0.5 - 324 / 1440) * FIG_H; // head plane centre, in figure space
const NECK = new THREE.Vector3(0, (0.5 - 600 / 1440) * FIG_H, 0.3); // head pivot

const FIGURE_VERTEX = /* glsl */ `
uniform sampler2D uDepthMap;
uniform float uDepth;
uniform vec2 uSize;
uniform vec2 uTexel;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
float h(vec2 p){ return texture2D(uDepthMap, p).r * uDepth; }
void main(){
  vUv = uv;
  float z = h(uv);
  vec2 e = uTexel * 1.5;
  float dx = (h(uv + vec2(e.x, 0.0)) - h(uv - vec2(e.x, 0.0))) / (2.0 * e.x * uSize.x);
  float dy = (h(uv + vec2(0.0, e.y)) - h(uv - vec2(0.0, e.y))) / (2.0 * e.y * uSize.y);
  vNormal = normalize(normalMatrix * normalize(vec3(-dx, -dy, 1.0)));
  vec4 mv = modelViewMatrix * vec4(position.xy, position.z + z, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const FIGURE_FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform float uOpacity;
uniform vec3 uKey;
uniform vec3 uWarm;
uniform vec3 uCool;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main(){
  vec4 c = texture2D(uMap, vUv);
  if (c.a < 0.004) discard;
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vView);
  float ndl = max(dot(N, normalize(uKey)), 0.0);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 2.6);
  // the render is already lit: keep its shading, only let the light shift a touch
  vec3 col = c.rgb * (0.96 + 0.08 * ndl);
  col += fres * mix(uCool, uWarm, smoothstep(-0.4, 0.5, N.x)) * 0.1 * c.a;
  // the cut-out came off a grey backdrop: pull the fringe towards the rim colour
  col = mix(col, col * 0.55 + uWarm * 0.12, 1.0 - smoothstep(0.25, 0.9, c.a));
  gl_FragColor = vec4(col, c.a * uOpacity);
  #include <colorspace_fragment>
}
`;

const BEAM_VERTEX = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const BEAM_FRAGMENT = /* glsl */ `
uniform float uIntensity;
uniform vec3 uColor;
varying vec2 vUv;
void main(){
  // a soft cone from the top of the plane, widening downwards
  vec2 p = vUv - vec2(0.5, 1.0);
  float depth = clamp(-p.y, 0.0, 1.0);
  float width = 0.06 + depth * 0.34;
  float cone = smoothstep(width, width * 0.15, abs(p.x)) * smoothstep(0.0, 0.18, depth) * smoothstep(1.0, 0.35, depth);
  float pool = exp(-pow(length((vUv - vec2(0.5, 0.42)) * vec2(1.6, 2.4)), 2.0) * 2.5) * 0.55;
  float a = (cone * 0.55 + pool) * uIntensity;
  gl_FragColor = vec4(uColor * a, a);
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
  // fade out far away AND close to the lens, so nothing blooms over the figure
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

export function createHeroScene(container: HTMLElement, opts: { mobile: boolean; onReady?: () => void }): HeroScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !opts.mobile, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null; // No WebGL: the static figure stays.
  }
  const dpr = Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 7);

  const stage = new THREE.Group(); // placement + scroll
  const fig = new THREE.Group(); // entrance + idle float
  const rig = new THREE.Group(); // body turn
  const headPivot = new THREE.Group(); // head turn, at the neck
  headPivot.position.copy(NECK);
  rig.add(headPivot);
  fig.add(rig);
  stage.add(fig);
  scene.add(stage);
  fig.visible = false;

  // ── Figure layers ──
  const key = new THREE.Vector3(-0.4, 0.6, 0.8).normalize();
  const shared = {
    uOpacity: { value: 0 },
    uKey: { value: key },
    uWarm: { value: new THREE.Color("#ff8a5c") },
    uCool: { value: new THREE.Color("#c9b8b0") },
  };
  const layer = (w: number, h: number, segX: number, segY: number, depth: number) => {
    const uniforms = {
      ...shared,
      uMap: { value: null as THREE.Texture | null },
      uDepthMap: { value: null as THREE.Texture | null },
      uDepth: { value: depth },
      uSize: { value: new THREE.Vector2(w, h) },
      uTexel: { value: new THREE.Vector2(1 / 360, 1 / 720) },
    };
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h, segX, segY),
      new THREE.ShaderMaterial({
        vertexShader: FIGURE_VERTEX,
        fragmentShader: FIGURE_FRAGMENT,
        uniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
    );
    return { mesh, uniforms };
  };
  const body = layer(FIG_W, FIG_H, opts.mobile ? 72 : 120, opts.mobile ? 144 : 240, 0.16);
  const head = layer(FIG_W, HEAD_H, opts.mobile ? 72 : 120, opts.mobile ? 64 : 108, 0.24);
  body.mesh.renderOrder = 1;
  head.mesh.renderOrder = 2; // the head always draws over the collar
  head.mesh.position.set(0, HEAD_Y - NECK.y, -NECK.z);
  rig.add(body.mesh);
  headPivot.add(head.mesh);

  // ── Spotlight beam behind the figure ──
  const beamUniforms = { uIntensity: { value: 0 }, uColor: { value: new THREE.Color("#ffd2b8") } };
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 6.2),
    new THREE.ShaderMaterial({
      vertexShader: BEAM_VERTEX,
      fragmentShader: BEAM_FRAGMENT,
      uniforms: beamUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  beam.position.set(0, 0.55, -1.2);
  beam.renderOrder = 0;
  stage.add(beam);

  // ── Dust ──
  const count = opts.mobile ? 500 : 1200;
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
  dust.renderOrder = 3;
  scene.add(dust);

  // ── Textures ──
  let ready = false;
  let disposed = false;
  const loader = new THREE.TextureLoader();
  const textures: THREE.Texture[] = [];
  const load = (url: string, color: boolean) =>
    new Promise<THREE.Texture>((resolve, reject) =>
      loader.load(
        url,
        (t) => {
          if (color) t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          textures.push(t);
          resolve(t);
        },
        undefined,
        reject,
      ),
    );
  Promise.all([
    load("/hero/body.webp", true),
    load("/hero/body-depth.webp", false),
    load("/hero/head.webp", true),
    load("/hero/head-depth.webp", false),
  ])
    .then(([bodyMap, bodyDepth, headMap, headDepth]) => {
      if (disposed) return;
      body.uniforms.uMap.value = bodyMap;
      body.uniforms.uDepthMap.value = bodyDepth;
      head.uniforms.uMap.value = headMap;
      head.uniforms.uDepthMap.value = headDepth;
      head.uniforms.uTexel.value.set(1 / 360, 1 / 324);
      ready = true;
      fig.visible = true;
      if (wantEnter && introStart < 0) introStart = elapsed;
      opts.onReady?.();
    })
    .catch(() => {
      /* the static figure stays */
    });

  // ── State ──
  // pointer in canvas NDC; before any movement, look a little towards the name
  const pointer = { x: -0.45, y: 0.05 };
  const look = { bodyY: 0, bodyX: 0, headY: 0, headX: 0 };
  let scroll = 0;
  let intro = 0; // 0 → 1, eased in enter()
  let introStart = -1;
  let wantEnter = false;
  let base = { x: 0, y: 0, s: 1, dim: 1 };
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
    const vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const vw = vh * camera.aspect;
    // Wide: the figure stands right of the name. Narrower: up in the top right,
    // smaller and dimmer, because the copy runs across it.
    if (camera.aspect > 1.15) base = { x: Math.min(vw / 2 - 1.25, vw * 0.3), y: -0.36, s: 0.88, dim: 1 };
    else if (camera.aspect > 0.8) base = { x: vw / 2 - 0.85, y: 0.5, s: 0.66, dim: 0.62 };
    else base = { x: vw / 2 - 0.42, y: 0.72, s: 0.56, dim: 0.42 };
  };
  layout();

  const onPointer = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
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
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const neckWorld = new THREE.Vector3();

  function render() {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = tickClock();
    const t = elapsed;

    if (introStart >= 0) intro = easeOutExpo(Math.min(1, (t - introStart) / 2.2));

    // where is the neck on screen? the head turns towards the cursor from there
    headPivot.getWorldPosition(neckWorld);
    neckWorld.project(camera);
    const dx = clamp((pointer.x - neckWorld.x) * 1.1, -1.4, 1.4);
    const dy = clamp((pointer.y - neckWorld.y) * 1.1, -1.2, 1.2);
    const k = 1 - Math.exp(-dt * 4.5);
    // small turns: one photo only holds together near the angle it was taken from
    look.bodyY += (dx * 0.1 - look.bodyY) * k;
    look.bodyX += (-dy * 0.03 - look.bodyX) * k;
    look.headY += (dx * 0.17 - look.headY) * k;
    look.headX += (-dy * 0.1 - look.headX) * k;

    const entering = 1 - intro;
    rig.rotation.y = look.bodyY - entering * 0.2;
    rig.rotation.x = look.bodyX;
    headPivot.rotation.y = look.headY - entering * 0.1;
    headPivot.rotation.x = look.headX + Math.sin(t * 0.7) * 0.01;
    headPivot.rotation.z = -look.headY * 0.12;

    // lean and parallax instead of big turns: the head slides a little towards the cursor
    headPivot.position.set(NECK.x + look.headY * 0.22, NECK.y - Math.abs(look.headY) * 0.04 + look.headX * -0.12, NECK.z);
    fig.rotation.z = -look.bodyY * 0.18;
    fig.position.x = look.bodyY * 0.6;
    fig.position.y = -entering * 0.9 + Math.sin(t * 1.1) * 0.025;
    fig.scale.setScalar(base.s * (1 + Math.sin(t * 1.1 + 1.2) * 0.003));

    // the key light leans towards the cursor
    key.set(-0.35 + pointer.x * 0.45, 0.55 + pointer.y * 0.25, 0.8).normalize();
    const fade = intro * (1 - scroll * 0.95) * base.dim;
    shared.uOpacity.value = ready ? fade : 0;
    beamUniforms.uIntensity.value = (ready ? fade : 0) * (0.2 + Math.sin(t * 0.9) * 0.015);
    beam.position.x = pointer.x * 0.12;

    stage.position.set(base.x, base.y + scroll * 1.6, 0);
    dustUniforms.uTime.value = t;
    dust.rotation.y = t * 0.02 + pointer.x * 0.06;
    dust.rotation.x = pointer.y * -0.04;
    dust.position.y = scroll * 1.2;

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
      wantEnter = true;
      if (ready && introStart < 0) introStart = elapsed;
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      textures.forEach((tex) => tex.dispose());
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
