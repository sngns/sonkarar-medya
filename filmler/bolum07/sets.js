// Bölüm 3 setleri: sabah şehir (durak), Atlas Holding girişi, İK ofisi. Her biri { scene, update(t, shot, cam, post, renderer) }
import * as THREE from 'three';
import { PX, ramp, hex, h2, fbm, texOf, cobbles, woodPlanks, plaster, billboard, glow, blob, mulberry } from './px.js';
import { mat, mesh, box } from './kit.js';
import { sky, particles } from './fx.js';
import { makeChar } from './chars.js';
import { T } from './story.js';
import { clamp, seg, ss, eio, lerp, track } from '/core/lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const solid = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: o.r ?? .85, metalness: o.m ?? 0, emissive: o.em ?? '#000000', emissiveIntensity: o.ei ?? 1 });
function frameOf(ch, name) { ch.frame(name); }
const walk = (t, f = 8) => ['w0', 'w1', 'w2', 'w3'][Math.floor(t * f) % 4];
const idle = (t, s = 0) => (Math.floor(t * 1.4 + s) % 2 ? 'idle1' : 'idle0');
const blinkOr = (t, base, s = 0) => (((t + s) % 3.7) < .12 ? 'blink' : base);

// —— Piksel yüzeyler ——
function asphalt(w = 96, h = 96, s = 1) { const P = new PX(w, h), C = ramp(['#1e2024', '#2a2c32', '#36383f', '#44464e'], .45); P.fill((x, y) => C(.45 + (fbm(x * .15, y * .15, s) - .5) * .7 + (h2(x, y, s) - .5) * .25, x, y)); return P.done(); }
function stoneWall(w = 96, h = 96, o = {}) { const C = ramp(o.cols ?? ['#7c7a76', '#9a9790', '#b4b0a8', '#cbc7bd'], .45), P = new PX(w, h); P.fill((x, y) => { const row = Math.floor(y / 12), off = row % 2 ? 12 : 0, j = (x + off) % 24 === 0 || y % 12 === 0; return j ? C(.12, x, y) : C(.55 + (fbm(x * .2, y * .2, o.seed ?? 3) - .5) * .5, x, y); }); return P.done(); }
function plainWall(cols, seed = 2) { const C = ramp(cols, .45), P = new PX(96, 96); P.fill((x, y) => C(.55 + (fbm(x * .12, y * .12, seed) - .5) * .35 + (h2(x, y, seed) - .5) * .12 - (y < 3 ? .3 : 0), x, y)); return P.done(); }
function sidewalk() { const C = ramp(['#6a665e', '#86827a', '#a19c92', '#b8b3a8'], .45), P = new PX(96, 96); P.fill((x, y) => (x % 24 === 0 || y % 24 === 0) ? C(.15, x, y) : C(.6 + (h2(x >> 2, y >> 2, 4) - .5) * .3 + (fbm(x * .3, y * .3, 9) - .5) * .3, x, y)); return P.done(); }
function carpet() { const C = ramp(['#2a3038', '#363e48', '#444e5a', '#525e6c'], .45), P = new PX(96, 96); P.fill((x, y) => C(.5 + ((x + y) % 4 === 0 ? -.12 : 0) + (fbm(x * .2, y * .2, 7) - .5) * .3, x, y)); return P.done(); }
function glassFacade(seed = 1) { const F = ramp(['#2a2e34', '#3e444c', '#575e68'], .45), G = ramp(['#1c3048', '#2e4c6c', '#4a7096', '#7aa0c4', '#bcd4ea'], .45), P = new PX(96, 96); P.fill((x, y) => { if (x % 24 < 2 || y % 32 < 2) return F(.6 - (x % 24 === 1 || y % 32 === 1 ? .3 : 0), x, y); const v = .45 + ((x % 24) + (32 - y % 32)) * .012 + (h2(x >> 3, y >> 4, seed) - .5) * .2; return G(v, x, y); }); return P.done(); }
function canopyTex(seed) { const P = new PX(44, 64), L = ramp(['#14301a', '#1e4a24', '#2e6a30', '#4a8a3a', '#78aa4a'], .22), B = ramp(['#2a1a10', '#40281a', '#5a3a24'], .22);
  for (let y = 40; y < 64; y++) for (let x = 20; x < 25; x++) P.set(x, y, B(.7 - (x - 20) * .15, x, y));
  P.fill((x, y) => { const dx = (x - 22) / 20, dy = (y - 22) / 21, r = dx * dx + dy * dy, n = fbm(x * .25, y * .25, seed); if (r + (n - .5) * .5 > 1) return null; return L(.75 - dy * .3 - dx * .25 + (n - .5) * .6, x, y); }); P.outline(.3); return texOf(P.done()); }
function signTex(text, w = 200, h = 26, col = '#e8d6a0') { // piksel tabela: düşük çözünürlükte yaz, eşikle
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#1a1c22'; g.fillRect(0, 0, w, h);
  g.font = '700 18px Cinzel'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(text, w / 2, h / 2 + 1);
  const d = g.getImageData(0, 0, w, h), C = hex(col); for (let i = 0; i < d.data.length; i += 4) { const on = d.data[i] > 120; d.data[i] = on ? C[0] : 26; d.data[i + 1] = on ? C[1] : 28; d.data[i + 2] = on ? C[2] : 34; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; }
function tree(x, z, s = 1, seed = 1) { const b = billboard(canopyTex(seed), 44 / 24 * 1.5 * s, 64 / 24 * 1.5 * s); b.position.set(x, 0, z); return b; }
function aptBlock({ x, z, w, d, h, cols, seed = 1, ry = 0 }) {
  const g = new THREE.Group(), wm = mat(plainWall(cols, seed));
  const b = mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), wm); g.add(b);
  const glass = solid('#5a7898', { r: .25, m: .3, em: '#20324a', ei: .4 }), frame = solid('#2a2a2e');
  for (let fy = 1.2; fy < h - .8; fy += 2.6) for (let fx = -w / 2 + 1; fx <= w / 2 - 1; fx += 1.8) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.2), (h2(fx * 7, fy * 3, seed) > .8) ? solid('#c8a060', { em: '#ffcf80', ei: .7 }) : glass); win.position.set(fx, fy, d / 2 + .01); g.add(win);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.05, .08, .14), frame); sill.position.set(fx, fy - .64, d / 2 + .06); g.add(sill);
  }
  const roof = mesh(new THREE.BoxGeometry(w + .3, .3, d + .3).translate(0, h + .15, 0), mat(plainWall(['#4a4a4e', '#5c5c62', '#6e6e74'], seed + 9))); g.add(roof);
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
function dayLights(scene, o = {}) {
  const sun = new THREE.DirectionalLight(o.sun ?? '#ffe2b8', o.si ?? 2.4); sun.position.set(...(o.sp ?? [-18, 22, 14])); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  const hemi = new THREE.HemisphereLight(o.hs ?? '#a8c4ec', o.hg ?? '#4a3e34', o.hi ?? 1.1);
  scene.add(sun, sun.target, hemi); return { sun, hemi };
}
function frontFill(scene, col = '#ffe8cc', i = 1.4, r = 8) { const L = new THREE.PointLight(col, i, r, 1.5); scene.add(L); return L; }

// ————————————————————————————————— ŞEHİR (sabah durak) —————————————————————————————————
export function buildCity() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#b8c8d8', .016);
  const SK = sky({ top: '#3a6aa8', mid: '#7aa2d0', hor: '#e6d6bc', moonDir: V3(-.6, .35, -1), moonCol: '#fff4dc', moonI: 1.6 }); scene.add(SK.mesh);
  const L = dayLights(scene, { sp: [-20, 18, 10] });
  const road = mesh(new THREE.BoxGeometry(80, .1, 7).translate(0, -.05, 0), mat(asphalt())); scene.add(road);
  const lineM = solid('#e8e2d0'); for (let x = -40; x < 40; x += 3) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, .02, .14), lineM); l.position.set(x, .01, 0); scene.add(l); }
  const swM = mat(sidewalk());
  const swN = mesh(new THREE.BoxGeometry(80, .22, 5).translate(0, .11, -6), swM); scene.add(swN);
  const swS = mesh(new THREE.BoxGeometry(80, .22, 4).translate(0, .11, 5.5), swM); scene.add(swS);
  const curbM = solid('#9a968c'); for (const z of [-3.5, 3.5]) { const c = new THREE.Mesh(new THREE.BoxGeometry(80, .24, .2), curbM); c.position.set(0, .12, z); c.receiveShadow = true; scene.add(c); }
  // binalar
  const B = [[-14, -12, 8, 6, 13, ['#a88a6a', '#c2a482', '#d8bc98', '#e8d0ae'], 1], [-5, -12, 7, 6, 16, ['#8a96a2', '#a2aeb8', '#bcc6ce', '#d2dae0'], 2], [4, -12, 8, 6, 11, ['#b8a088', '#cfb89e', '#e2ceb4', '#f0e0c8'], 3], [13, -12, 7, 6, 15, ['#9a7c6c', '#b49484', '#caac9a', '#dcc2b0'], 4], [22, -12, 8, 6, 12, ['#8e9a8a', '#a6b2a2', '#bec8ba', '#d2dccc'], 5], [-23, -12, 8, 6, 10, ['#a69a8a', '#beb2a2', '#d2c8b8', '#e4dccc'], 6]];
  for (const [x, z, w, d, h, c, s] of B) scene.add(aptBlock({ x, z, w, d, h, cols: c, seed: s }));
  [[-17, -4.6, 1, 1], [-8.5, -4.8, .9, 2], [8, -4.7, 1.05, 3], [16, -4.6, .95, 4], [-6, 5.6, .7, 5], [9, 5.5, .75, 6]].forEach(a => scene.add(tree(...a)));
  // durak
  const stop = new THREE.Group(), pole = solid('#2e3238', { m: .5, r: .4 });
  for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.5, .1), pole); p.position.set(x, 1.25, -4.6); p.castShadow = true; stop.add(p); }
  const roofS = new THREE.Mesh(new THREE.BoxGeometry(3.6, .12, 1.5), solid('#3a4a5a', { m: .3 })); roofS.position.set(0, 2.55, -4.3); roofS.castShadow = true; stop.add(roofS);
  const backP = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, .05), new THREE.MeshStandardMaterial({ color: '#9ab8d0', transparent: true, opacity: .35, roughness: .1 })); backP.position.set(0, 1.4, -5); stop.add(backP);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, .1, .45), solid('#6a4a2e')); bench.position.set(0, .5, -4.7); bench.castShadow = true; stop.add(bench);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(.7, .5), new THREE.MeshStandardMaterial({ map: signTex('DURAK', 70, 50, '#f0e6c8') })); sign.position.set(1.95, 2.3, -4.6); stop.add(sign);
  const sp = new THREE.Mesh(new THREE.BoxGeometry(.08, 2.8, .08), pole); sp.position.set(1.95, 1.4, -4.65); stop.add(sp);
  scene.add(stop);
  const wallet = new THREE.Mesh(new THREE.BoxGeometry(.22, .05, .14), solid('#6a3a1c', { r: .6 })); wallet.position.set(-.3, .58, -4.6); wallet.rotation.y = .4; wallet.castShadow = true; scene.add(wallet);
  // otobüs
  const bus = new THREE.Group();
  { const body = new THREE.Mesh(new THREE.BoxGeometry(10, 2.6, 2.5), solid('#2a6aa8', { r: .5, m: .2 })); body.position.y = 1.75; body.castShadow = true; bus.add(body);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.02, .3, 2.52), solid('#e8e4d8')); stripe.position.y = .75; bus.add(stripe);
    const glass = solid('#1a2a3a', { r: .1, m: .5 }); const gw = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1, 2.54), glass); gw.position.set(0, 2.25, 0); bus.add(gw);
    const top = new THREE.Mesh(new THREE.BoxGeometry(9.6, .25, 2.3), solid('#d8dce0')); top.position.y = 3.15; bus.add(top);
    for (const x of [-3.4, 3.2]) for (const z of [-1.2, 1.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .3, 12).rotateX(Math.PI / 2), solid('#141414')); w.position.set(x, .48, z); bus.add(w); }
    const rs = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .35), new THREE.MeshStandardMaterial({ map: signTex('34', 40, 12, '#ffb040'), emissive: '#ffffff', emissiveMap: signTex('34', 40, 12, '#ffb040'), emissiveIntensity: .8 })); rs.position.set(5.01, 2.9, 0); rs.rotation.y = Math.PI / 2; bus.add(rs); }
  scene.add(bus);
  // karakterler
  const hero = makeChar('hero'), amca = makeChar('amca'), murat = makeChar('murat'); scene.add(hero.root, amca.root, murat.root);
  const aptDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, .08), solid('#4a2e1c', { r: .6 })); aptDoor.position.set(4.5, 1.37, -8.98); scene.add(aptDoor);
  const aptLamp = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .1), solid('#ffe0a0', { em: '#ffd080', ei: 1.5 })); aptLamp.position.set(4.5, 2.8, -8.92); scene.add(aptLamp);
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(.26, .22, .8, 10), solid('#3a4a3a', { m: .3 })); bin.position.set(2.7, .62, -4.5); bin.castShadow = true; scene.add(bin);
  const doorDark = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.3), solid('#140e0a', { em: '#2a1a0c', ei: .4 })); doorDark.position.set(4.5, 1.37, -8.99); scene.add(doorDark);
  const doorStep = new THREE.Mesh(new THREE.BoxGeometry(1.6, .12, .6), solid('#8a8478')); doorStep.position.set(4.5, .28, -8.7); scene.add(doorStep);
  amca.root.position.set(-.2, .22, -2.7); hero.root.position.set(-1.05, .22, -2.75);
  const fill = frontFill(scene, '#fff0d8', 1.2, 7);
  // sabah tozu
  const dust = particles(120, (i, t, o) => { const R = mulberry(i + 1); const a = R() * 30 - 15, b = R() * 6 - 5; o.x = a + Math.sin(t * .2 + i) * .6; o.y = .5 + R() * 4 + Math.sin(t * .3 + i * 2) * .3; o.z = b; o.a = .35 * (.5 + .5 * Math.sin(t * .7 + i)); o.s = .05; o.r = 1; o.g = .95; o.b = .8; }, { soft: true });
  scene.add(dust);
  const cam = track([[6, [12, 19, 27]], [11, [7, 15.5, 22.5]], [14, [5, 14, 20.5]], [17, [5, 16.5, 23.5]]]);
  const look = track([[6, [1, 1, -3]], [11, [-.5, .8, -3]], [17, [-.5, 1.3, -3.5]]]);
  return { scene, hero, update(t, shot, camera, post) {
    const id = shot.id, sep = id === 'sepia';
    let cp, lk;
    if (id === 'recap') { const k = seg(t, 0, 5.5); cp = [lerp(4.6, 3.6, k), lerp(6.4, 5.4, k), lerp(10.2, 8.6, k)]; lk = [-.2, 1.2, -4.0]; }
    else if (sep) { const k = seg(t, 5.5, 12); cp = [lerp(5.2, 4.6, k), lerp(5.6, 5.0, k), lerp(7.6, 6.8, k)]; lk = [1.9, 1.1, -4.3]; }
    else { cp = track([[12, [3.4, 6.2, 4.6]], [17, [7.4, 6.0, 3.4]], [20, [7.0, 5.2, 1.8]], [32, [6.3, 4.6, 0.4]], [40, [6.0, 4.4, -0.2]]])(t); lk = track([[12, [-.4, 1.1, -7.4]], [17, [3.0, 1.1, -7.8]], [20, [3.9, 1.2, -8.1]], [40, [3.9, 1.15, -8.1]]])(t); }
    camera.fov = 34; camera.position.set(...cp); camera.lookAt(...lk); camera.updateProjectionMatrix();
    bus.visible = false; amca.root.visible = false;
    wallet.visible = false;
    let hx = -.4, hz = -4.0, hf = 'fwd', flip = false;
    if (sep) { hx = 2.0; hz = -4.2; hf = t < 8.5 ? 'fwd' : (t < 10.5 ? 'point' : 'head'); }
    if (id === 'street') {
      const u = seg(t, 12.0, 17.2); hx = lerp(-3.2, 3.5, u); hz = -7.7;
      hf = u < 1 ? walk(t, 7) : (t < T.knock ? 'idle0' : t < T.knock + 1.2 ? (Math.floor(t * 6) % 2 ? 'fwd' : 'idle0') : (t > 38.6 ? 'fwd' : (t > 26.4 && t < 29 ? 'point' : blinkOr(t, idle(t)))));
    }
    hero.root.position.set(hx, .22, hz); hero.frame(hf); hero.face(camera, flip);
    // kapı açılır (içeri kayar), Murat Demir eşikte
    const open = id === 'street' ? ss(seg(t, T.doorOpen, T.doorOpen + .8)) : 0;
    aptDoor.position.set(4.5 + open * 1.05, 1.37, -8.98 - open * .02);
    murat.root.visible = id === 'street' && t > T.doorOpen + .3;
    murat.root.position.set(4.6, .32, lerp(-9.1, -8.55, seg(t, T.doorOpen + .3, T.doorOpen + 1.3)));
    let mf = 'idle0';
    if (t > 23.6 && t < 26.4) mf = Math.floor(t * 2) % 2 ? 'paperA' : 'paperB';
    else if (t > 29.4 && t < 32.4) mf = 'point';
    else if (t > 32.4 && t < 37.2) mf = Math.floor(t * .8) % 2 ? 'head' : 'idle0';
    else if (t > 37.9) mf = 'fwd';
    murat.frame(mf.startsWith('paper') ? 'paper' : mf); murat.face(camera, true);
    fill.position.copy(hero.root.position).add(V3(1.2, 1.4, 2));
    dust.userData.update?.(t);
    const foc = (id === 'street' && t > 23.6 && t < 39) ? V3(4.0, .9, -8.1) : hero.root.position.clone().add(V3(0, .8, 0));
    post.dof.focus = camera.position.distanceTo(foc); post.dof.aper = 300; post.dof.maxCoc = 14;
    const V = post.vig.uniforms; V.warm.value = .14; V.amt.value = .5; post.bloom.threshold = .92; post.bloom.strength = .35;
    if (sep) { V.sat.value = .05; V.warm.value = .55; V.amt.value = .85; }
  } };
}

// ————————————————————————————————— ATLAS HOLDİNG GİRİŞİ —————————————————————————————————
export function buildGate() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c4ccd6', .02);
  const SK = sky({ top: '#3c6ca8', mid: '#86aad4', hor: '#e8dcc4', moonDir: V3(-.5, .4, -1), moonCol: '#fff4dc', moonI: 1.4 }); scene.add(SK.mesh);
  const L = dayLights(scene, { sp: [-16, 20, 12], si: 2.2 });
  const plaza = mesh(new THREE.BoxGeometry(50, .2, 30).translate(0, -.1, 4), mat(sidewalk())); scene.add(plaza);
  const facade = new THREE.Group(), stoneM = mat(stoneWall(96, 96, { seed: 5 })), glassM = mat(glassFacade(2), { rough: .25 });
  facade.add(mesh(new THREE.BoxGeometry(18, 22, 1).translate(0, 11, -4.5), glassM));
  facade.add(mesh(new THREE.BoxGeometry(6, 5.2, 1.4).translate(0, 2.6, -3.9), stoneM));   // giriş bloğu
  for (const x of [-9.4, 9.4]) facade.add(mesh(new THREE.BoxGeometry(1, 22.4, 1.4).translate(x, 11.2, -4.4), stoneM));
  const signM = new THREE.MeshStandardMaterial({ map: signTex('ATLAS HOLDİNG', 220, 26), emissive: '#ffffff', emissiveMap: signTex('ATLAS HOLDİNG', 220, 26), emissiveIntensity: .5 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, .66), signM); sign.position.set(0, 4.5, -3.18); facade.add(sign);
  // kapı (iki kanat, kayar)
  const doorM = new THREE.MeshStandardMaterial({ color: '#6a8aa8', roughness: .55, metalness: .1, transparent: true, opacity: .75 });
  const dl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, .06), doorM), dr = dl.clone(); dl.position.set(-.55, 1.3, -3.17); dr.position.set(.55, 1.3, -3.17); facade.add(dl, dr);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), solid('#1a1e24', { em: '#3a3020', ei: .5 })); dark.position.set(0, 1.3, -3.21); facade.add(dark);
  const steps = mesh(new THREE.BoxGeometry(5, .16, 1.2).translate(0, .08, -2.6), stoneM); facade.add(steps);
  scene.add(facade);
  for (const x of [-3.6, 3.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.7, .9, .7), solid('#6a6a70')); p.position.set(x, .45, -2.4); p.castShadow = true; scene.add(p); const tr = tree(x, -2.4, .5, x > 0 ? 3 : 4); tr.position.y = .9; scene.add(tr); }
  const hero = makeChar('hero'), guard = makeChar('guard'); scene.add(hero.root, guard.root);
  const fill = frontFill(scene, '#fff0d8', 1.3, 7);
  return { scene, hero, update(t, shot, camera, post) {
    const lt = t - 5.5;
    camera.fov = 34; camera.position.set(...track([[0, [3.6, 5.6, 10.4]], [6.5, [2.8, 4.8, 8.8]]])(lt)); camera.lookAt(-.7, 1.5, -2.2); camera.updateProjectionMatrix();
    hero.root.visible = true; hero.root.position.set(-1.5, .02, -1.7); hero.frame(lt > 3.2 ? 'head' : 'idle0'); hero.face(camera);
    guard.root.position.set(-.2, .02, -2.0); guard.frame(lt < 3.0 ? (Math.floor(t * .9) % 2 ? 'paper' : 'idle0') : 'cross'); guard.face(camera, true);
    dl.position.x = -.55; dr.position.x = .55;
    fill.position.copy(hero.root.position).add(V3(.6, 1.4, 2));
    post.dof.focus = camera.position.distanceTo(hero.root.position.clone().add(V3(.6, .8, 0))); post.dof.aper = 300; post.dof.maxCoc = 14;
    const V = post.vig.uniforms; V.sat.value = .05; V.warm.value = .55; V.amt.value = .85; post.bloom.threshold = .92; post.bloom.strength = .35;
  } };
}

// ————————————————————————————————— İK OFİSİ —————————————————————————————————
export function buildOffice() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#2a2620', .02);
  const floor = mesh(new THREE.BoxGeometry(8, .2, 7).translate(0, -.1, -.5), mat(woodPlanks(96, 96, { pw: 6, len: 64, seed: 11, cols: ['#3a2416', '#54341e', '#6e4628', '#8a5c34', '#a2703e'] })));
  scene.add(floor);
  const rug = mesh(new THREE.BoxGeometry(3.6, .02, 2.4).translate(.4, .01, -1.2), mat(carpet()), { cast: false }); scene.add(rug);
  const wallM = mat(plainWall(['#8a8070', '#a49884', '#bcb09a', '#d0c4ac'], 4));
  const back = mesh(new THREE.BoxGeometry(8, 4, .2).translate(0, 2, -3.9), wallM); scene.add(back);
  // sol duvar: kapı açıklığı (z -2.4 .. -1.2)
  const lw1 = mesh(new THREE.BoxGeometry(.2, 4, 1.4).translate(-3.9, 2, -3.2), wallM), lw2 = mesh(new THREE.BoxGeometry(.2, 4, 3.6).translate(-3.9, 2, 1.0), wallM), lw3 = mesh(new THREE.BoxGeometry(.2, 1.4, 1.2).translate(-3.9, 3.3, -1.9), wallM);
  scene.add(lw1, lw2, lw3);
  const skirt = solid('#3a2a1e'); for (const [w, d, x, z] of [[8, .06, 0, -3.78], [.06, 7, -3.78, -.5]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .14, d), skirt); s.position.set(x, .07, z); scene.add(s); }
  // pencere (arka duvar) + güneş
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), solid('#bcd8f0', { em: '#d8ecff', ei: 1.4 })); winGlass.position.set(1.4, 2.2, -3.79); scene.add(winGlass);
  const wf = solid('#e8e0d0'); for (const [w, h, x, y] of [[2.6, .1, 1.4, 3.15], [2.6, .14, 1.4, 1.25], [.1, 1.9, .15, 2.2], [.1, 1.9, 2.65, 2.2], [.06, 1.8, 1.4, 2.2], [2.4, .06, 1.4, 2.2]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), wf); f.position.set(x, y, -3.74); scene.add(f); }
  const sun = new THREE.DirectionalLight('#ffe0b0', 2.0); sun.position.set(3, 6, -9); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0008; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#e8dcc8', '#3a2a1e', .9); scene.add(hemi);
  const lamp = new THREE.PointLight('#ffc888', 6, 9, 1.6); lamp.position.set(.4, 3.4, -1); scene.add(lamp);
  // masa, sandalyeler, eşyalar
  const wood = mat(woodPlanks(48, 48, { pw: 48, len: 96, seed: 3, nails: false, cols: ['#2a1a10', '#40281a', '#5a3a24', '#704a2e'] }));
  const desk = new THREE.Group(); desk.add(mesh(new THREE.BoxGeometry(2.2, .1, 1.1).translate(0, .82, 0), wood));
  for (const [x, z] of [[-1, -.45], [1, -.45], [-1, .45], [1, .45]]) desk.add(mesh(new THREE.BoxGeometry(.08, .78, .08).translate(x, .39, z), wood));
  desk.add(mesh(new THREE.BoxGeometry(.08, .7, 1).translate(.6, .45, 0), wood));
  const mon = new THREE.Mesh(new THREE.BoxGeometry(.06, .45, .7), solid('#18181c')); mon.position.set(.85, 1.15, -.1); desk.add(mon);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.62, .38), solid('#2a4a6a', { em: '#4a7aa8', ei: .8 })); scr.position.set(.81, 1.16, -.1); scr.rotation.y = -Math.PI / 2; desk.add(scr);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .4), solid('#f2eee4')); paper.position.set(-.2, .88, .1); paper.rotation.y = .3; desk.add(paper);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .11, 10), solid('#c84a3a')); cup.position.set(-.7, .93, -.3); desk.add(cup);
  const envelope = new THREE.Mesh(new THREE.BoxGeometry(.28, .015, .18), solid('#e6d6b0')); envelope.position.set(-.55, .885, .05); envelope.visible = false; desk.add(envelope);
  desk.position.set(.4, 0, -1.6); desk.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(desk);
  const chairM = solid('#2a2a30'); for (const x of [-.95, 1.75]) { const c = new THREE.Group(); c.add(new THREE.Mesh(new THREE.BoxGeometry(.5, .08, .5), chairM).translateY(.48)); c.add(new THREE.Mesh(new THREE.BoxGeometry(.06, .7, .5), chairM).translateY(.85).translateX(x < 0 ? -.24 : .24)); c.add(new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .44, 6), chairM).translateY(.22)); c.position.set(x, 0, -1.6); c.traverse(o => o.isMesh && (o.castShadow = true)); scene.add(c); }
  // raf + bitki + çerçeve
  const shelf = mesh(new THREE.BoxGeometry(1.6, 1.9, .4).translate(-2.4, .95, -3.6), wood); scene.add(shelf);
  const bookC = ['#7a2a22', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a2a5a']; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .28 + h2(i, 2) * .08, .26), solid(bookC[i % 5])); b.position.set(-3.1 + (i % 7) * .2, i < 7 ? 1.12 : 1.62, -3.5); scene.add(b); }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .17, .4, 10), solid('#a86a4a')); pot.position.set(3.2, .2, -3.3); scene.add(pot);
  const plant = tree(3.2, -3.3, .45, 9); plant.position.y = .3; scene.add(plant);
  const frameP = new THREE.Mesh(new THREE.PlaneGeometry(1, .7), new THREE.MeshStandardMaterial({ map: signTex('ATLAS 1987', 90, 60, '#d8c28e') })); frameP.position.set(-.9, 2.5, -3.79); scene.add(frameP);
  // kapı kanadı (menteşe z=-2.4 tarafında) + koridor ışığı
  const doorG = new THREE.Group(), doorP = mesh(new THREE.BoxGeometry(.06, 2.6, 1.2).translate(0, 1.3, .6), wood); doorG.add(doorP); doorG.position.set(-3.86, 0, -2.4); scene.add(doorG);
  const hall = new THREE.SpotLight('#ffe8b0', 0, 16, .55, .35, 1.2); hall.position.set(-6.5, 2.4, -1.8); hall.target.position.set(1, 0, -1.4); hall.castShadow = true; hall.shadow.mapSize.set(1024, 1024); hall.shadow.bias = -.002; scene.add(hall, hall.target);
  const hallGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6), solid('#fff0c8', { em: '#fff0c8', ei: 0 })); hallGlow.position.set(-4.2, 1.3, -1.8); hallGlow.rotation.y = Math.PI / 2; scene.add(hallGlow);
  // karakterler: kahraman masanın solunda sağa bakar, Ali Bey sağda sola bakar
  const hero = makeChar('hero'), ali = makeChar('ali'), amca = makeChar('amca'), murat = makeChar('murat'), sinan = makeChar('sinan'); scene.add(hero.root, ali.root, amca.root, murat.root, sinan.root);
  const keycard = new THREE.Mesh(new THREE.BoxGeometry(.1, .01, .14), solid('#f2f2f6', { em: '#3a5ad0', ei: .2 })); keycard.position.set(-.85, .885, .2); keycard.visible = false; desk.add(keycard);
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .04, 20).rotateX(Math.PI / 2), solid('#f0ece0')); clock.position.set(-.9, 3.2, -3.77); scene.add(clock);
  const hand1 = new THREE.Mesh(new THREE.BoxGeometry(.02, .15, .01), solid('#141414')), hand2 = new THREE.Mesh(new THREE.BoxGeometry(.025, .1, .01), solid('#141414')); for (const h of [hand1, hand2]) { h.geometry.translate(0, h === hand1 ? .07 : .045, 0); h.position.set(-.9, 3.2, -3.74); scene.add(h); }
  const fill = frontFill(scene, '#ffe4c0', 1.4, 7);
  const dust = particles(60, (i, t, o) => { const R = mulberry(i + 3); o.x = R() * 3 + .2 + Math.sin(t * .3 + i) * .2; o.y = 1 + R() * 2.2 + Math.sin(t * .2 + i * 3) * .15; o.z = -3.4 + R() * 2.5; o.a = .45 * (.5 + .5 * Math.sin(t * .9 + i)); o.s = .03; o.r = 1; o.g = .92; o.b = .75; }, { soft: true }); scene.add(dust);
  return { scene, hero, update(t, shot, camera, post) {
    const id = shot.id, eve = id === 'evening' || id === 'choice', sep = id === 'sepia';
    let cp, lk;
    if (id === 'recap') { const k = seg(t, 0, 5); cp = [lerp(2.4, 2.6, k), lerp(4.4, 4.5, k), lerp(7.0, 7.2, k)]; lk = [.8, 1.0, -1.5]; }
    else if (id === 'resolve') { cp = track([[5, [2.6, 4.5, 7.2]], [12, [3.2, 5.2, 8.6]], [19, [2.6, 4.4, 7.0]], [24, [3.4, 5.4, 8.9]], [32, [2.8, 4.8, 7.8]]])(t); lk = track([[5, [.8, 1.0, -1.5]], [12, [.4, 1.05, -1.4]], [19, [1.1, 1.0, -1.5]], [24, [-.2, 1.05, -1.5]], [32, [.6, 1.0, -1.5]]])(t); }
    else if (sep) { cp = [2.8, 4.8, 7.8]; lk = [.8, 1.0, -1.5]; }
    else if (id === 'evening') { cp = track([[41.5, [2.6, 5.4, 9.0]], [52, [2.0, 4.8, 8.0]], [60, [1.4, 4.0, 6.6]], [72, [.8, 3.2, 5.0]]])(t); lk = track([[41.5, [-.9, 1.05, -1.4]], [60, [-1.1, 1.0, -1.5]], [72, [-.9, 1.0, -1.6]]])(t); }
    else { cp = track([[72, [.8, 3.2, 5.0]], [85, [1.8, 4.8, 7.8]]])(t); lk = [-.9, 1.0, -1.6]; }
    camera.fov = 36; camera.position.set(...cp); camera.lookAt(...lk); camera.updateProjectionMatrix();
    murat.root.visible = false;
    // ışık: öğleden sonra (turuncu) / akşam (koyu pencere, lamba)
    if (eve) { sun.intensity = .15; sun.color.set('#5a6aa0'); lamp.intensity = 14; lamp.color.set('#ffb860'); winGlass.material.emissive.set('#1a2a4a'); winGlass.material.color.set('#24324c'); hemi.intensity = .35; }
    else { sun.intensity = 1.6; sun.color.set('#ffb070'); lamp.intensity = 9; lamp.color.set('#ffc888'); winGlass.material.emissive.set('#d8ecff'); winGlass.material.color.set('#bcd8f0'); hemi.intensity = .9; }
    const mins = eve ? 52 + seg(t, 41.5, 85) * 3 : 15 + seg(t, 0, 38) * 10;
    hand1.rotation.z = -mins / 60 * Math.PI * 2; hand2.rotation.z = -(eve ? 17.9 : 15.2) / 12 * Math.PI * 2;
    keycard.visible = eve && t > T.cardDown;
    if (!eve) {
      sinan.root.visible = false; amca.root.visible = true; amca.root.position.set(1.75, .02, -1.65);
      let mf = 'sitPaper';
      if (id === 'resolve') mf = t < 14.4 ? (t > 5.6 && t < 8 ? 'sitLook' : 'sitPaper') : (t < 19 ? (Math.floor(t * .9) % 2 ? 'sitPaper' : 'sitPaper1') : (t > 23 && t < 25 ? 'sitLook' : (t > 27.8 ? 'sitLook' : 'sitBlink')));
      if (sep) mf = Math.floor(t * .9) % 2 ? 'sitPaper' : 'sitPaper1';
      amca.frame(mf); amca.face(camera, true);
      ali.root.visible = true; let ax = 2.15, az = -.85, af = 'idle0';
      if (id === 'resolve') { af = t > 8.4 && t < 10.2 ? 'point' : blinkOr(t, 'idle0', 1.1); if (t > T.aliOut) { const v = seg(t, T.aliOut, T.aliOut + 3.4); ax = lerp(2.15, -4.4, v); az = lerp(-.85, -1.9, v); af = v < 1 ? walk(t) : 'idle0'; ali.root.visible = v < .98; } }
      if (sep) af = Math.floor(t * 2) % 2 ? 'up' : 'up1';
      ali.root.position.set(ax, .02, az); ali.frame(af); ali.face(camera, !(id === 'resolve' && t > T.aliOut));
      let hx = -.9, hz = -1.2, hf = blinkOr(t, 'idle0');
      if (id === 'recap') hf = t > 3 ? 'fwd' : 'idle0';
      if (id === 'resolve') {
        if (t < 10.6) hf = t < 8 ? 'fwd' : 'idle0';
        else if (t < T.handOver + 1.6) { const u = seg(t, 10.8, T.handOver); hx = lerp(-.9, .7, u); hz = lerp(-1.2, -.75, u); hf = u < 1 ? walk(t) : 'paper'; }
        else { const u = seg(t, 14.6, 16.2); hx = lerp(.7, -.6, u); hz = lerp(-.75, -1.1, u); hf = u > 0 && u < 1 ? walk(t) : blinkOr(t, 'idle0'); }
      }
      if (sep) hf = 'head';
      hero.root.position.set(hx, .02, hz); hero.frame(hf); hero.face(camera, id === 'resolve' && t > 14.6 && t < 16.2);
      const open = id === 'resolve' ? ss(seg(t, T.aliOut + 2.2, T.aliOut + 2.8)) * (1 - ss(seg(t, T.aliOut + 3.6, T.aliOut + 4.2))) : 0;
      doorG.rotation.y = -open * 1.35; hall.intensity = open * 45; hallGlow.material.emissiveIntensity = open * 2.0;
    } else {
      amca.root.visible = false; ali.root.visible = false;
      hero.root.position.set(-.95, .02, -1.55);
      hero.frame(t > 62.5 ? (Math.floor(t * 1.1) % 2 ? 'sitHead' : 'sitSweat') : (t > 53.4 && t < 55.4 ? 'sitLook' : (((t % 3.7) < .12) ? 'sitBlink' : 'sit0'))); hero.face(camera);
      sinan.root.visible = id === 'evening' && t < T.sinanOut + 3.2;
      let sx = -2.1, sz = -.75, sf = blinkOr(t, 'idle0', .6);
      if (t > 45.4 && t < 53) sf = t > 50.2 ? 'head' : 'fwd';
      if (t > 55.6 && t < T.cardDown + .4) { sx = lerp(-2.1, -1.5, seg(t, 56.4, 57.4)); sf = t > 57 ? 'fwd' : 'point'; }
      if (t >= T.cardDown + .4) { const v = seg(t, T.sinanOut, T.sinanOut + 3.0); sx = lerp(-1.5, -4.4, v); sz = lerp(-.75, -1.9, v); sf = walk(t); }
      sinan.root.position.set(sx, .02, sz); sinan.frame(sf); sinan.face(camera, t >= T.cardDown + .4 ? false : false);
      const open = ss(seg(t, T.sinanOut + 1.8, T.sinanOut + 2.4)) * (1 - ss(seg(t, T.sinanOut + 3.4, T.sinanOut + 4.0)));
      doorG.rotation.y = -open * 1.35; hall.intensity = open * 30; hallGlow.material.emissiveIntensity = open * 1.4;
    }
    fill.position.set(-.2, 1.6, .6); dust.userData.update?.(t);
    let foc = hero.root.position.clone().add(V3(0, .8, 0));
    if (!eve && ((t > 19 && t < 25) || (t > 27.6 && t < 32) || id === 'recap')) foc = V3(1.75, .9, -1.65);
    post.dof.focus = camera.position.distanceTo(foc); post.dof.aper = 220; post.dof.maxCoc = 14;
    const V = post.vig.uniforms; V.amt.value = eve ? (t > 60 ? .82 : .7) : .6; V.warm.value = eve ? .12 : .26; post.bloom.threshold = .9; post.bloom.strength = eve ? .55 : .4;
    if (sep) { V.sat.value = .05; V.warm.value = .55; V.amt.value = .85; }
  } };
}
