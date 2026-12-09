// KUMAŌ — THE LITTLE EMPEROR — The Guardian of neV.MANGA
// Scène WebGL réelle (Three.js) : modèle 3D construit en géométrie, fourrure par couches (shells) dans un shader dédié,
// animation de respiration, regard qui suit le visiteur, clignement, salut, rotation à la main, portail.
// NB : modèle procédural de production « v0 ». Le modèle sculpté/riggé final (Blender → GLB) pourra le remplacer sans changer la scène.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, SphereGeometry, CapsuleGeometry, TorusGeometry, CylinderGeometry, ConeGeometry,
  PlaneGeometry, InstancedBufferGeometry, InstancedBufferAttribute, ShaderMaterial, MeshStandardMaterial, MeshBasicMaterial, Color,
  AdditiveBlending, DoubleSide, CanvasTexture, Sprite, SpriteMaterial, Points, BufferGeometry, Float32BufferAttribute, PointsMaterial,
  DirectionalLight, HemisphereLight, PointLight, SRGBColorSpace, PMREMGenerator,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const VERT = /* glsl */ `
attribute float aLayer;
uniform float uLen, uTime, uGravity;
varying float vLayer; varying vec3 vN; varying vec3 vObj; varying vec3 vView;
void main(){
  vLayer = aLayer;
  vec3 p = position + normal * uLen * aLayer;
  p.y -= uGravity * aLayer * aLayer;
  p.x += sin(uTime*1.3 + position.y*3.0) * 0.012 * aLayer * aLayer;
  p.z += cos(uTime*1.1 + position.x*3.0) * 0.012 * aLayer * aLayer;
  vObj = position;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform vec3 uColA, uColB, uRim, uFill; uniform float uDensity, uFlare;
varying float vLayer; varying vec3 vN; varying vec3 vObj; varying vec3 vView;
float hash(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
void main(){
  float h = hash(floor(vObj * uDensity));
  if (vLayer > 0.02 && vLayer > h*0.95) discard;
  vec3 n = normalize(vN), v = normalize(vView);
  vec3 key = normalize(vec3(.55,.65,.7)), fill = normalize(vec3(-.8,.1,.4)), back = normalize(vec3(-.7,.3,-.8));
  float ndl = max(dot(n,key),0.0);
  float rim = pow(1.0 - max(dot(n,v),0.0), 2.6);
  vec3 base = mix(uColA, uColB, vLayer);
  float ao = mix(.28, 1.0, vLayer);
  vec3 col = base * (.2 + ndl*.95) * ao;
  col += uFill * max(dot(n,fill),0.0) * .06 * ao;
  col += uRim * rim * (.36 + vLayer*.8 + uFlare) * max(dot(n,back)*.6+.55, .25);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function radialTex(stops, size = 128) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d"), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, size, size);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
function emblemTex() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.clearRect(0, 0, 256, 256);
  g.shadowColor = "rgba(255,40,70,.95)"; g.shadowBlur = 26;
  g.strokeStyle = "#ff2f46"; g.lineWidth = 17; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(66, 70); g.lineTo(128, 196); g.lineTo(190, 70); g.stroke();
  g.shadowBlur = 8; g.fillStyle = "#f4ecee"; g.font = "italic 700 58px 'Shippori Mincho',Georgia,serif"; g.textAlign = "center";
  g.fillText("ne", 128, 66);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function start(container, opts = {}) {
  const mobile = !!opts.mobile, reduced = !!opts.reduced;
  const canvas = document.createElement("canvas");
  canvas.className = "k-canvas"; canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "KUMAŌ, l’ours noir gardien de neV.MANGA : modèle 3D interactif. Glisser pour le faire pivoter, Entrée pour le saluer.");
  container.appendChild(canvas);

  const renderer = new WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const cam = new PerspectiveCamera(32, 1, 0.1, 60);
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;

  const key = new DirectionalLight(0xffe8e4, 1.1); key.position.set(3, 4, 5); scene.add(key);
  const red = new PointLight(0xff2040, 38, 14); red.position.set(-3.2, 1.2, -2.4); scene.add(red);
  scene.add(new HemisphereLight(0x8a6bff, 0x14040a, 0.35));

  const LAYERS = mobile ? 10 : 22;
  const timeU = { value: 0 }, flareU = { value: 0 };
  const furGeo = (base) => {
    const g = new InstancedBufferGeometry();
    g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.normal = base.attributes.normal; g.attributes.uv = base.attributes.uv;
    const a = new Float32Array(LAYERS); for (let i = 0; i < LAYERS; i++) a[i] = i / (LAYERS - 1);
    g.setAttribute("aLayer", new InstancedBufferAttribute(a, 1)); g.instanceCount = LAYERS; return g;
  };
  const furMat = (len, a, b, density) => new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG,
    uniforms: { uLen: { value: len }, uTime: timeU, uGravity: { value: len * 0.45 }, uColA: { value: new Color(a) }, uColB: { value: new Color(b) }, uDensity: { value: density }, uRim: { value: new Color(0xff2a3c) }, uFill: { value: new Color(0x7a4cff) }, uFlare: flareU },
  });
  const fur = (geo, { len = 0.09, a = "#020102", b = "#1d1218", d = 62, pos, rot, scale } = {}) => {
    const m = new Mesh(furGeo(geo), furMat(len, a, b, d)); m.frustumCulled = false;
    if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scale) m.scale.set(...scale); return m;
  };
  const S = (r, w = 40, h = 28) => new SphereGeometry(r, w, h);

  const root = new Group(); scene.add(root);
  // — corps —
  const body = fur(S(1), { scale: [1, 1.12, 0.92], len: 0.1 }); root.add(body);
  const belly = fur(S(0.62), { pos: [0, -0.1, 0.62], scale: [1, 1.05, 0.5], len: 0.08, a: "#07030a", b: "#3a2430" }); root.add(belly);
  // emblème neV
  const emblem = new Mesh(new PlaneGeometry(0.62, 0.62), new MeshBasicMaterial({ map: emblemTex(), transparent: true, depthWrite: false }));
  emblem.position.set(0, 0.2, 1.09); root.add(emblem);
  // cape royale (cramoisi) + liseré cuivre
  const capeStart = Math.PI - 1.95, capeLen = 3.9;
  const cape = new Mesh(new CylinderGeometry(0.86, 1.28, 2.0, 56, 1, true, capeStart, capeLen), new MeshStandardMaterial({ color: 0x5c0a1a, roughness: 0.82, metalness: 0.05, side: DoubleSide }));
  cape.position.set(0, -0.02, -0.05); cape.scale.z = 0.82; root.add(cape);
  const trim = new Mesh(new CylinderGeometry(0.87, 0.87, 0.09, 56, 1, true, capeStart, capeLen), new MeshStandardMaterial({ color: 0xb87333, roughness: 0.32, metalness: 0.9, side: DoubleSide }));
  trim.position.set(0, 0.98, -0.05); trim.scale.z = 0.82; root.add(trim);
  // jambes (assis) et pieds
  for (const s of [-1, 1]) {
    root.add(fur(S(0.5), { pos: [s * 0.62, -0.78, 0.38], scale: [1, 0.9, 1.15], len: 0.08 }));
    const foot = fur(S(0.42), { pos: [s * 0.66, -1.2, 0.86], scale: [1, 0.68, 1.35], len: 0.07 }); root.add(foot);
    root.add(fur(S(0.22), { pos: [s * 0.66, -1.12, 1.4], scale: [1.05, 0.5, 0.35], a: "#12060c", b: "#5a2c3a", len: 0.03 })); // coussinet
  }
  // bras
  const armGeo = new CapsuleGeometry(0.27, 0.62, 10, 20);
  const mkArm = (s) => {
    const pivot = new Group(); pivot.position.set(s * 0.98, 0.62, 0.12);
    const arm = fur(armGeo, { pos: [0, -0.42, 0], len: 0.08 }); const paw = fur(S(0.3), { pos: [0, -0.86, 0.02], a: "#050207", b: "#261820", len: 0.07 });
    pivot.add(arm, paw); pivot.rotation.z = s * 0.45; root.add(pivot); return pivot;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  // — tête —
  const head = new Group(); head.position.set(0, 1.42, 0.05); root.add(head);
  head.add(fur(S(0.82, 48, 32), { scale: [1, 0.92, 0.95], len: 0.1 }));
  head.add(fur(S(0.34), { pos: [0, -0.2, 0.66], scale: [1, 0.8, 0.85], a: "#060308", b: "#2a1a22", len: 0.04, d: 80 }));
  const nose = new Mesh(S(0.1, 24, 16), new MeshStandardMaterial({ color: 0x050204, roughness: 0.22, metalness: 0.2 })); nose.position.set(0, -0.05, 0.99); nose.scale.set(1.35, 0.82, 0.9); head.add(nose);
  const ears = [];
  for (const s of [-1, 1]) {
    const e = new Group(); e.position.set(s * 0.62, 0.62, 0.02); e.rotation.z = -s * 0.25; head.add(e);
    e.add(fur(S(0.3), { scale: [1, 1, 0.55], len: 0.06 }));
    e.add(fur(S(0.17), { pos: [0, 0, 0.1], scale: [1, 1, 0.5], a: "#14040a", b: "#6a1424", len: 0.03 }));
    ears.push(e);
  }
  // yeux rouges lumineux
  const glowTex = radialTex([[0, "rgba(255,70,80,1)"], [0.35, "rgba(255,30,60,.55)"], [1, "rgba(255,20,50,0)"]]);
  const eyeMat = new MeshBasicMaterial({ color: 0xff2a3c }), pupMat = new MeshBasicMaterial({ color: 0x120203 });
  const eyes = [], glows = [];
  for (const s of [-1, 1]) {
    const g = new Group(); g.position.set(s * 0.31, 0.13, 0.8);
    const eye = new Mesh(S(0.115, 24, 16), eyeMat); eye.scale.set(1, 1.08, 0.7);
    const pup = new Mesh(S(0.05, 16, 12), pupMat); pup.scale.set(0.6, 1.5, 0.5); pup.position.set(0, 0, 0.065);
    const spr = new Sprite(new SpriteMaterial({ map: glowTex, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9 })); spr.scale.setScalar(0.62); spr.position.z = 0.06;
    g.add(eye, pup, spr); head.add(g); eyes.push({ g, eye, pup }); glows.push(spr);
    const brow = new Mesh(new CapsuleGeometry(0.035, 0.2, 4, 8), new MeshStandardMaterial({ color: 0x050204, roughness: 0.9 }));
    brow.rotation.z = Math.PI / 2 + s * -0.28; brow.position.set(s * 0.3, 0.3, 0.77); head.add(brow);
  }
  // couronne cuivre/or discrète
  const crown = new Group(); crown.position.set(0.04, 0.84, 0.04); crown.rotation.z = -0.1; crown.scale.setScalar(0.92); head.add(crown);
  const gold = new MeshStandardMaterial({ color: 0xc08a3e, roughness: 0.3, metalness: 0.95 });
  crown.add(new Mesh(new CylinderGeometry(0.33, 0.29, 0.15, 28, 1, true), Object.assign(gold.clone(), { side: DoubleSide })));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const c = new Mesh(new ConeGeometry(0.06, 0.2, 10), gold); c.position.set(Math.sin(a) * 0.31, 0.17, Math.cos(a) * 0.31); crown.add(c); }
  const gem = new Mesh(S(0.05, 14, 10), new MeshBasicMaterial({ color: 0xff2a3c })); gem.position.set(0, 0.02, 0.33); crown.add(gem);

  // — décor : portail, halo, sol, braises —
  const ring = new Group(); ring.position.set(0, 0.45, -1.8); scene.add(ring);
  const r1 = new Mesh(new TorusGeometry(2.55, 0.035, 12, 160), new MeshBasicMaterial({ color: 0xff2a3c, transparent: true, opacity: 0.9 }));
  const r2 = new Mesh(new TorusGeometry(2.2, 0.018, 8, 140), new MeshBasicMaterial({ color: 0xa77bff, transparent: true, opacity: 0.7 }));
  const r3 = new Mesh(new TorusGeometry(2.85, 0.012, 8, 120, Math.PI * 1.3), new MeshBasicMaterial({ color: 0xff2a3c, transparent: true, opacity: 0.55 }));
  ring.add(r1, r2, r3);
  const halo = new Sprite(new SpriteMaterial({ map: radialTex([[0, "rgba(255,40,70,.55)"], [0.5, "rgba(150,20,50,.2)"], [1, "rgba(120,10,40,0)"]], 256), blending: AdditiveBlending, transparent: true, depthWrite: false }));
  halo.scale.setScalar(5.6); halo.position.set(0, 0.45, -2.2); scene.add(halo);
  const shadow = new Mesh(new PlaneGeometry(4.6, 2.2), new MeshBasicMaterial({ map: radialTex([[0, "rgba(0,0,0,.85)"], [1, "rgba(0,0,0,0)"]]), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -1.58, 0.3); scene.add(shadow);
  const N = mobile ? 40 : 90, pp = new Float32Array(N * 3), pv = new Float32Array(N);
  for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 6; pp[i * 3 + 1] = Math.random() * 5 - 1.6; pp[i * 3 + 2] = (Math.random() - 0.5) * 3 - 0.3; pv[i] = 0.12 + Math.random() * 0.35; }
  const pg = new BufferGeometry(); pg.setAttribute("position", new Float32BufferAttribute(pp, 3));
  const embers = new Points(pg, new PointsMaterial({ map: radialTex([[0, "rgba(255,160,110,1)"], [0.4, "rgba(255,50,60,.6)"], [1, "rgba(255,30,60,0)"]], 64), size: 0.16, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  scene.add(embers);

  // — interaction —
  const st = { lx: 0, ly: 0, tx: 0, ty: 0, rot: 0, rotT: 0, drag: false, px: 0, moved: 0, wave: 0, flare: 0, blink: 0, nextBlink: 2.5, t: 0, run: true, frames: 90, last: 0, portal: 0 };
  const poke = (n = 90) => { st.frames = n; };
  const greet = () => { st.wave = 2.3; st.flare = 1; poke(200); opts.onGreet && opts.onGreet(); };
  const portal = () => { st.portal = 1; st.flare = 1.6; poke(240); };
  const host = opts.pointerHost || container;
  host.addEventListener("pointermove", (e) => {
    const b = canvas.getBoundingClientRect(); st.tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width - 0.5) * 2)); st.ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height - 0.5) * 2)); poke();
    if (st.drag) { st.rotT += (e.clientX - st.px) * 0.011; st.rotT = Math.max(-1.25, Math.min(1.25, st.rotT)); st.moved += Math.abs(e.clientX - st.px); st.px = e.clientX; }
  });
  canvas.addEventListener("pointerdown", (e) => { st.drag = true; st.px = e.clientX; st.moved = 0; canvas.setPointerCapture(e.pointerId); poke(); });
  const up = () => { if (!st.drag) return; st.drag = false; if (st.moved < 6) greet(); st.rotT = 0; poke(120); };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); greet(); }
    if (e.key === "ArrowLeft") { st.rotT = Math.max(-1.25, st.rotT - 0.3); poke(120); }
    if (e.key === "ArrowRight") { st.rotT = Math.min(1.25, st.rotT + 0.3); poke(120); }
    if (e.key === "Escape") { st.rotT = 0; poke(120); }
  });
  host.addEventListener("pointerleave", () => { st.tx = 0; st.ty = 0; poke(); });

  const resize = () => {
    const w = container.clientWidth || 600, h = container.clientHeight || 600, dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h;
    const d = 10.2 / Math.min(1, (w / h) / 0.95); cam.position.set(0, 0.9, d); cam.lookAt(0, 0.38, 0); cam.updateProjectionMatrix(); poke();
  };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  const sm = (x) => x * x * (3 - 2 * x);
  const update = (dt) => {
    const idle = reduced ? 0 : 1; st.t += dt * idle; const t = st.t; timeU.value = t;
    const br = Math.sin(t * 1.6);
    body.scale.set(1, 1.12 + br * 0.012, 0.92 + br * 0.01); head.position.y = 1.42 + br * 0.014;
    st.lx += (st.tx - st.lx) * Math.min(1, dt * 4.5); st.ly += (st.ty - st.ly) * Math.min(1, dt * 4.5);
    head.rotation.y = st.lx * 0.5 + Math.sin(t * 0.5) * 0.04 * idle; head.rotation.x = st.ly * 0.28 + Math.sin(t * 0.9) * 0.012;
    head.rotation.z = Math.sin(t * 0.7) * 0.02 * idle + (st.wave > 0 ? Math.sin(st.wave * 3) * 0.05 : 0);
    for (const e of eyes) { e.g.rotation.y = st.lx * 0.12; e.g.rotation.x = st.ly * 0.1; }
    ears.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * 0.25 + Math.sin(t * 2.1 + i * 2) * 0.03 * idle; });
    // clignement
    st.nextBlink -= dt * idle; if (st.nextBlink <= 0) { st.blink = 0.16; st.nextBlink = 2.4 + Math.random() * 3.2; }
    if (st.blink > 0) st.blink -= dt;
    const lid = st.blink > 0 ? 0.08 + Math.abs(st.blink - 0.08) * 11 : 1;
    eyes.forEach((e) => { e.eye.scale.y = 1.08 * Math.min(1, lid); e.pup.scale.y = 1.5 * Math.min(1, lid); });
    // salut
    if (st.wave > 0) st.wave -= dt;
    const env = Math.max(0, Math.min(1, (2.3 - st.wave) / 0.3, st.wave / 0.4));
    armR.rotation.z = 0.45 + (2.45 - 0.45) * sm(env) + Math.sin(t * 10) * 0.2 * env;
    armR.rotation.x = -0.12 * env; armL.rotation.z = -0.45 + Math.sin(t * 1.6 + 1) * 0.015;
    // orbite à la main
    st.rot += (st.rotT - st.rot) * Math.min(1, dt * 6); root.rotation.y = st.rot;
    // lumière / portail
    st.flare = Math.max(0, st.flare - dt * 0.9); flareU.value = st.flare * 0.8;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    glows.forEach((g) => { g.material.opacity = 0.7 + pulse * 0.2 + st.flare * 0.3; g.scale.setScalar(0.58 + st.flare * 0.25 + pulse * 0.04); });
    ring.rotation.z += dt * 0.12 * idle; r2.rotation.z -= dt * 0.25 * idle; r3.rotation.z += dt * 0.35 * idle;
    if (st.portal > 0) { st.portal = Math.max(0, st.portal - dt * 0.7); const k = 1 - st.portal; ring.scale.setScalar(1 + k * 1.4); r1.material.opacity = 0.9 * st.portal + 0.1; halo.material.opacity = 1 + k; }
    else { ring.scale.setScalar(1 + st.flare * 0.08); r1.material.opacity = 0.9; halo.material.opacity = 0.9 + st.flare * 0.4; }
    red.intensity = 38 + st.flare * 50 + pulse * 6;
    // braises
    const pa = pg.attributes.position;
    for (let i = 0; i < N; i++) { let y = pa.getY(i) + pv[i] * dt * idle; if (y > 3.6) y = -1.6; pa.setY(i, y); pa.setX(i, pa.getX(i) + Math.sin(t + i) * 0.0015 * idle); }
    pa.needsUpdate = true;
  };

  let raf = 0; const minDt = mobile ? 1000 / 30 : 0; let first = true;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (!st.run) return;
    if (minDt && now - st.last < minDt) return;
    const dt = Math.min((now - (st.last || now)) / 1000, 0.1); st.last = now;
    if (reduced) { if (st.frames <= 0) return; st.frames--; update(dt || 0.016); }
    else update(dt || 0.016);
    renderer.render(scene, cam);
    if (first) { first = false; container.classList.add("is-live"); opts.onReady && opts.onReady(); }
  };
  raf = requestAnimationFrame(tick);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); st.run = false; container.classList.remove("is-live"); opts.onLost && opts.onLost(); });

  return {
    greet, portal, canvas,
    pause() { st.run = false; }, resume() { if (!st.run) { st.run = true; st.last = 0; poke(); } },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); canvas.remove(); container.classList.remove("is-live"); },
  };
}
