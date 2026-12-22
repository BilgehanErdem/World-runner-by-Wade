/* World Runner: the 3D Open World. Loaded by index.html when you press "Open World".
   x and z are the ground, y is up. Every model looks toward +z. */
window.makeOpenWorld = R => {
const T = THREE, { G, WORLDS, GANG, HEROES, save, beep, chord, banner, show, hud, stampFor, over, gotStar, newTeam, setMe, team, keep, pause } = R;
/* ---------- EASY THINGS TO CHANGE ---------- */
const RUN = 14, JUMP = 14, GIANT_SPEED = 9.5, ARMY_SPEED = 16.5, RECHARGE = 8, MOON_RECHARGE = 3, HEARTS = 3, SIZE = 240;

const PI = Math.PI, TAU = PI * 2, INK = '#2b1a4a', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
let seed = 42; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const turn = (a, b, k) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return a + d * k; };

/* ---------- 3D set-up ---------- */
const cv = $('world'), ren = new T.WebGLRenderer({ canvas: cv, antialias: true });
ren.outputEncoding = T.sRGBEncoding;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 900);
scene.fog = new T.Fog('#ffd9b8', 70, 330); scene.background = new T.Color('#8fd0f5');
const hemi = new T.HemisphereLight('#ffffff', '#b59a80', .72), sun = new T.DirectionalLight('#fff3d6', .62); sun.position.set(60, 100, 40); scene.add(hemi, sun);
const col = c => new T.Color(c).convertSRGBToLinear(), mats = {};
const mat = (c, flat, o) => mats[c + (o || '')] = mats[c + (o || '')] || new T.MeshLambertMaterial({ color: col(c), transparent: !!o, opacity: o || 1 });
const BOX = new T.BoxGeometry(1, 1, 1), SPH = new T.SphereGeometry(1, 20, 14), ROCK = new T.IcosahedronGeometry(1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 14), CONE = new T.ConeGeometry(1, 1, 14), PYR = new T.ConeGeometry(1, 1, 4).toNonIndexed(), HALF = new T.SphereGeometry(1, 20, 10, 0, TAU, 0, PI / 2);
PYR.rotateY(PI / 4); PYR.computeVertexNormals(); ROCK.computeVertexNormals();   // flat sides
const add = (p, geo, c, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, flat = 0) => { const m = new T.Mesh(geo, c.isMaterial ? c : mat(c, flat)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); p.add(m); return m; };
const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
const beam = (p, c, a, b, r) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = add(p, BOX, c, 0, 0, 0, r, A.distanceTo(B), r); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m; };

/* ---------- the land ---------- */
const angleOf = i => i * TAU / 6;                      // each place is one slice of the island
const zoneAt = (x, z) => Math.hypot(x, z) < 30 ? -1 : ((Math.round(Math.atan2(x, z) / (TAU / 6)) % 6) + 6) % 6;
const land = (x, z) => { const r = Math.hypot(x, z), hill = (Math.sin(x * .045) * Math.cos(z * .05) + Math.sin(x * .021 + 2) * Math.sin(z * .027)) * 1.7 * clamp((r - 26) / 40, 0, 1); return hill - Math.pow(clamp((r - SIZE + 18) / 26, 0, 1), 2) * 9; };
/* There are two worlds (islands). Each one keeps its own places, giants, trees, portals and gold stars. */
let W, root, places, solids, portals, giants = [], golds = [];
const glow = c => new T.MeshBasicMaterial({ color: col(c) }), tint = new T.MeshLambertMaterial();   // tint: for copies that each have their own colour
function ground(grassColor, seaColor) {
  const g = new T.PlaneGeometry(620, 620, 170, 170); g.rotateX(-PI / 2); const p = g.attributes.position, c = new Float32Array(p.count * 3), grounds = places.map(w => col(w.floor)), paths = places.map(w => col(w.path || '#e8d3a4')), grass = col(grassColor), path = col('#e8d3a4'), beach = col('#f6dfa0');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), q = zoneAt(x + Math.sin(z * .2) * 3, z + Math.sin(x * .2) * 3); p.setY(i, land(x, z));
    const a = angleOf(Math.max(0, q)), side = Math.abs(x * Math.cos(a) - z * Math.sin(a)), w = places[Math.max(0, q)], k = q < 0 ? (r < 11 ? path : grass) : (r > SIZE - 14 && w.beach !== 0) ? beach : side < 4 && r < 140 && w.path !== 0 ? paths[q] : grounds[q], n = .95 + rnd() * .08;
    c[i * 3] = k.r * n; c[i * 3 + 1] = k.g * n; c[i * 3 + 2] = k.b * n;
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals();
  root.add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })));
  add(root, new T.CircleGeometry(900, 40), seaColor, 0, -3.2, 0, 1, 1, 1, -PI / 2);
}
const spot = (i, r, side) => { const a = angleOf(i), x = Math.sin(a) * r + Math.cos(a) * side, z = Math.cos(a) * r - Math.sin(a) * side; return { x, z, y: land(x, z), a }; };
const landmark = (i, r, side, size, h, make, face = PI) => { const s = spot(i, r, side), g = group(root, s.x, s.y - .3, s.z); g.rotation.y = s.a + face; make(g); if (size) solids.push({ x: s.x, z: s.z, r: size, h: s.y + h }); return g; };
const taken = (x, z, gap) => solids.some(s => Math.hypot(s.x - x, s.z - z) < s.r + gap);
// Portals: two in every place. LINKS says which places are joined: [place, place, which side of the path]
const LINKS = [[0, 3, -40], [1, 4, -40], [2, 5, -40], [0, 2, 40], [1, 5, 40], [3, 4, 40]];
function makePortals() { for (const [a, b, side] of LINKS) { const p = [[a, b], [b, a]].map(([i, to]) => { const s = spot(i, 92, side), e = spot(i, 175, 0), h = Math.atan2(e.x - s.x, e.z - s.z), out = { x: s.x + Math.sin(h) * 11, z: s.z + Math.cos(h) * 11, a: h }; solids.push({ x: s.x, z: s.z, r: 6, h: -99 }, { x: out.x, z: out.z, r: 2.9, h: -99 }); return { ...s, i, to, out }; }); p[0].pair = p[1]; p[1].pair = p[0]; portals.push(...p); } }   // h: -99 keeps trees and giants off, but you can walk in
function scatter(i, n, size, h, parts, scale = [.8, 1.3]) {  // plant many copies of one thing quickly
  const pts = []; for (let k = 0; k < n * 12 && pts.length < n; k++) { const s = spot(i, 44 + rnd() * (SIZE - 74), (rnd() - .5) * 210); if (zoneAt(s.x, s.z) != i || Math.hypot(s.x, s.z) > SIZE - 22 || taken(s.x, s.z, 3.5)) continue; const a = angleOf(i); if (Math.abs(s.x * Math.cos(a) - s.z * Math.sin(a)) < 7) continue; const q = scale[0] + rnd() * (scale[1] - scale[0]); solids.push({ x: s.x, z: s.z, r: size * q, h: s.y + h * q }); pts.push([s, q, rnd() * TAU]); }
  const M = new T.Matrix4(), L = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();
  for (const [geo, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0] of parts) { const colors = Array.isArray(c), im = new T.InstancedMesh(geo, c.isMaterial ? c : colors ? tint : mat(c, 1), pts.length); im.frustumCulled = false;
    pts.forEach(([s, q, a], j) => { M.compose(V.set(s.x, s.y - .2, s.z), Q.setFromEuler(E.set(0, a, 0)), S.set(q, q, q)); L.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); im.setMatrixAt(j, M.multiply(L)); if (colors) im.setColorAt(j, col(c[j % c.length])); }); root.add(im); }
}
const tower = (g, k) => { const c = '#7a4a3a', d = '#5d3530', L = [[9, 0], [4.8, 14], [2.2, 26], [.5, 46]]; for (let i = 0; i < 3; i++) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const [w, y] = L[i], [v, u] = L[i + 1]; beam(g, c, [a * w * k, y * k, b * w * k], [a * v * k, u * k, b * v * k], (2.2 - i * .6) * k); const [p, q] = a == b ? [a, -b] : [-a, b]; beam(g, '#c98b63', [a * w * k, y * k, b * w * k], [p * v * k, u * k, q * v * k], .45 * k); } add(g, BOX, d, 0, 14 * k, 0, 13 * k, 1.4 * k, 13 * k); add(g, BOX, d, 0, 26 * k, 0, 7 * k, 1.2 * k, 7 * k); add(g, BOX, d, 0, 46 * k, 0, 2.6 * k, 1.4 * k, 2.6 * k); add(g, CYL, d, 0, 50 * k, 0, .25 * k, 8 * k, .25 * k); };
const torii = g => { for (const x of [-5, 5]) add(g, CYL, '#e23b30', x, 5, 0, .7, 11, .7); add(g, BOX, '#e23b30', 0, 8.4, 0, 12, .9, .9); add(g, BOX, '#e23b30', 0, 10.8, 0, 15, 1.1, 1.3); add(g, BOX, INK, 0, 11.7, 0, 16.4, .7, 1.8); };

/* ---------- World 1 ---------- */
function build1() {
// Desert
landmark(0, 178, 0, 25, 34, g => { add(g, PYR, '#f0b04a', 0, 17, 0, 27, 34, 27, 0, 0, 0, 1); add(g, PYR, '#ffd23f', 0, 31.6, 0, 4.4, 5.5, 4.4, 0, 0, 0, 1); add(g, BOX, INK, 0, 3, 17.4, 5, 7, 3); });
landmark(0, 150, 52, 13, 18, g => add(g, PYR, '#e2a040', 0, 9, 0, 14, 18, 14, 0, 0, 0, 1)); landmark(0, 160, -52, 11, 14, g => add(g, PYR, '#e8ac52', 0, 7, 0, 12, 14, 12, 0, 0, 0, 1));
scatter(0, 20, .8, 5, [[CYL, '#2f9e58', 0, 2.2, 0, .6, 4.4, .6], [CYL, '#2f9e58', 1.1, 2.4, 0, .35, 2, .35], [CYL, '#2f9e58', -1.1, 3, 0, .35, 2, .35], [BOX, '#2f9e58', 0, 2, 0, 2.4, .5, .5], [SPH, '#ff5fa2', 0, 4.5, 0, .45, .3, .45]]);
scatter(0, 16, .6, 6, [[CYL, '#8a5a34', 0, 3, 0, .35, 6.4, .35], ...[0, 1, 2, 3, 4, 5].map(i => [SPH, '#2f9e58', Math.sin(i * TAU / 6) * 1.7, 6, Math.cos(i * TAU / 6) * 1.7, .5, .2, 1.9, .3, i * TAU / 6, 0])]);
// Paris
landmark(1, 170, 0, 0, 0, g => tower(g, 1)); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const s = spot(1, 170 + a * 9, b * 9); solids.push({ x: s.x, z: s.z, r: 2, h: 14 }); }
{ const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { x.fillStyle = '#5b6fa8'; x.fillRect(6 + i * 20, 6 + j * 20, 12, 14); x.fillStyle = '#ffe9a0'; x.fillRect(8 + i * 20, 8 + j * 20, 8, 10); } const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const cols = ['#f7d9a8', '#f3b8a0', '#f9e6c4', '#e9c39b', '#f7cfc0'];
  const wall = new T.MeshLambertMaterial({ map: t }); wall.color = col('#ffe6cc'); scatter(1, 26, 6, 14, [[BOX, wall, 0, 5, 0, 8, 11, 8], [PYR, '#4c5b86', 0, 12.2, 0, 6.4, 4.4, 6.4], [BOX, '#b6573f', 2, 13, 1, .9, 3, .9]], [.8, 1.25]); }
scatter(1, 22, .6, 6, [[CYL, '#6b4326', 0, 1.5, 0, .4, 3.4, .4], [ROCK, '#4fa44c', 0, 4.6, 0, 2.1, 2.3, 2.1]]);
// Jungle
landmark(2, 185, 0, 19, 30, g => { add(g, ROCK, '#5f6f5a', 0, 9, 0, 24, 24, 17, 0, 0, 0, 1); add(g, BOX, '#8fe0f7', 0, 13, 15.6, 8, 30, 4, -.12); for (const x of [-2, 1.5]) add(g, BOX, '#e8fbff', x, 13, 17.8, .8, 28, .3, -.12); add(g, ROCK, '#3f9d4b', 0, 28, 0, 18, 6, 13, 0, 0, 0, 1); add(g, CYL, '#5fc8ec', 0, .5, 24, 11, .5, 8); for (let i = -2; i < 3; i++) add(g, ROCK, '#f2fdff', i * 2, 1, 18, 1.6); });
scatter(2, 62, .9, 13, [[CYL, '#6b4326', 0, 4.500, 0, .7, 10, .7], [ROCK, '#2fa053', 0, 11, 0, 4, 3.4, 4], [ROCK, '#1f8a49', 2.4, 9, 1, 2.6, 2.2, 2.6], [ROCK, '#46b04a', -2.2, 9.400, -1, 2.8, 2.2, 2.8]], [.7, 1.4]);
scatter(2, 34, 0, 0, [[ROCK, '#1c8245', 0, .6, 0, 1.6, 1.1, 1.6], [SPH, '#ff6fa3', .6, 1.5, .5, .35, .35, .35]]); scatter(2, 14, .7, 3, [[CYL, '#fff0d8', 0, 1, 0, .5, 2.200, .5], [HALF, '#e2356f', 0, 1.800, 0, 1.700, 1.300, 1.700], [SPH, '#fff', .8, 2.7, .5, .3, .2, .3]]);
// Japan
landmark(3, 190, 0, 30, 44, g => { add(g, CONE, '#5b6fb0', 0, 22, 0, 38, 46, 38, 0, 0, 0, 1); add(g, CONE, '#fff', 0, 36.6, 0, 14.7, 17.600, 14.7, 0, .2, 0, 1); });
landmark(3, 60, 0, 0, 0, torii); landmark(3, 100, 0, 0, 0, torii); for (const r of [60, 100]) for (const q of [-5, 5]) { const s = spot(3, r, q); solids.push({ x: s.x, z: s.z, r: .8, h: 11 }); }
for (const q of [-46, 44]) landmark(3, 128, q, 6.500, 24, g => { for (let i = 0; i < 4; i++) { const w = 9 - i * 1.5, y = i * 5.4; add(g, BOX, '#fff0d8', 0, y + 2, 0, w, 4.4, w); add(g, BOX, '#e23b30', 0, y + 1.7, w / 2, 1.6, 3.4, .3); add(g, PYR, '#33406e', 0, y + 5, 0, w * .95, 2.2, w * .95); } add(g, CYL, '#ffc93c', 0, 24, 0, .2, 5, .2); });
scatter(3, 44, .6, 7, [[CYL, '#5d3530', 0, 2, 0, .4, 4.4, .4], [ROCK, '#ff9fc4', 0, 5.4, 0, 2.9, 2.2, 2.9], [ROCK, '#ffd3e4', 1.4, 6.3, .8, 1.5, 1.2, 1.5]]);
// Arctic
landmark(4, 185, 0, 20, 36, g => { add(g, ROCK, '#dff6ff', 0, 9, 0, 20, 27, 16, .2, .4, 0, 1); add(g, ROCK, '#8fcbea', 13, 4, 5, 11, 15, 10, 0, 1, .3, 1); add(g, ROCK, '#c2e9fa', -13, 4, 4, 10, 13, 9, .3, 0, 0, 1); });
for (const [r, q] of [[95, 30], [120, -34], [80, -22]]) landmark(4, r, q, 5, 5, g => { add(g, HALF, '#fff', 0, 0, 0, 5, 4.6, 5); add(g, CYL, '#e6f6ff', 0, .8, 4.6, 1.7, 2.600, 1.700, PI / 2); add(g, CYL, '#4b7fb0', 0, .8, 5.95, 1.2, .1, 1.2, PI / 2); });
scatter(4, 44, .7, 9, [[CYL, '#5d3d3a', 0, 1, 0, .45, 2.4, .45], ...[0, 1, 2].flatMap(i => [[CONE, '#1f6b70', 0, 3.2 + i * 2, 0, 2.7 - i * .6, 3.2, 2.7 - i * .6], [CONE, '#fff', 0, 4.1 + i * 2, 0, 1.6 - i * .35, 1.500, 1.6 - i * .35]])]);
// Moon
const domeMat = new T.MeshLambertMaterial({ color: col('#7fe0ff'), transparent: true, opacity: .35 });
landmark(5, 172, 0, 7, 40, g => { add(g, CYL, '#f7f4ff', 0, 17, 0, 5.4, 24, 5.4); add(g, CONE, '#f0433a', 0, 34, 0, 5.4, 11, 5.4); add(g, CYL, '#4a5d7a', 0, 3.6, 0, 4, 4, 4); for (let i = 0; i < 4; i++) add(g, BOX, '#f0433a', Math.sin(i * PI / 2) * 6.500, 5, Math.cos(i * PI / 2) * 6.500, 1, 11, 5, 0, i * PI / 2, 0); add(g, SPH, INK, 0, 22, 4.500, 2.2, 2.2, 1.4); add(g, SPH, '#7fe0ff', 0, 22, 4.9, 1.6, 1.6, 1.2); });
landmark(5, 120, 44, 11, 11, g => { add(g, HALF, domeMat, 0, 0, 0, 11, 10, 11); add(g, CYL, '#8fcf5a', 0, .3, 0, 10.500, .6, 10.500); add(g, CONE, '#1f6b70', -3, 3.500, 0, 2.4, 6, 2.4); add(g, CYL, '#6b4326', 3, 2, 1, .4, 4, .4); add(g, ROCK, '#4fa44c', 3, 5, 1, 2); });
scatter(5, 26, 1.9, 2.6, [[ROCK, '#8d80bf', 0, .8, 0, 2.2, 1.9, 1.9], [ROCK, '#a99dd6', 1.7, .4, 1, 1, .9, 1]], [.6, 1.5]);
{ const crater = new T.TorusGeometry(1, .22, 6, 22); crater.rotateX(PI / 2); scatter(5, 16, 0, 0, [[crater, '#e6e1f5', 0, .1, 0, 5, 2.4, 5], [CYL, '#8a7fb3', 0, .22, 0, 4.4, .1, 4.4]], [.5, 1.3]); }
}
{ const n = 500, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = rnd() * TAU, u = .08 + rnd() * .9; a.set([Math.cos(t) * Math.sqrt(1 - u * u) * 600, u * 600, Math.sin(t) * Math.sqrt(1 - u * u) * 600], i * 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); var night = new T.Points(g, new T.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); scene.add(night); }
function signpost() {
// Middle: a signpost and the start circle
{ const g = group(root, 0, 0, -6); add(g, CYL, '#8a5a34', 0, 3, 0, .35, 6.5, .35); places.forEach((w, i) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = w.sky[0]; x.fillRect(0, 0, 256, 64); x.strokeStyle = INK; x.lineWidth = 9; x.lineJoin = 'round'; x.fillStyle = '#fff'; x.font = '400 40px "Lilita One",sans-serif'; x.textAlign = 'center'; x.strokeText(w.name.replace('The ', ''), 128, 46); x.fillText(w.name.replace('The ', ''), 128, 46); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = group(g, 0, 6 - i * .85, 0); s.rotation.y = angleOf(i) - PI / 2; const m = new T.MeshLambertMaterial({ map: t }); add(s, BOX, m, 1.7, 0, 0, 3.4, .75, .2); }); solids.push({ x: 0, z: -6, r: .6, h: 7 }); }
}

// The portals you can see: a ring, a swirl in the colour of the place it goes to, and a sign
function drawPortals() {
  const ring = new T.TorusGeometry(3.3, .42, 10, 36), disc = new T.CircleGeometry(3.2, 32);
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
  const swirl = places.map((w, i) => paint(256, 256, x => { x.fillStyle = w.dark == 1 ? '#3b2a78' : w.sky[0]; x.fillRect(0, 0, 256, 256); x.lineCap = 'round'; for (let k = 0; k < 5; k++) { x.strokeStyle = k % 2 ? w.ground[0] : '#fff'; x.beginPath(); for (let q = 0; q < 40; q++) { const a = k * TAU / 5 + q * .11, r = 6 + q * 3.2; x.lineWidth = 14; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.stroke(); } }));
  const signs = places.map(w => paint(256, 80, x => { x.font = '400 50px "Lilita One",sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = INK; x.fillStyle = '#ffd23f'; const n = w.name.replace('The ', ''); x.strokeText(n, 128, 57); x.fillText(n, 128, 57); }));
  for (const p of portals) {
    const g = group(root, p.x, p.y + 3.3, p.z); g.rotation.y = p.out.a; add(g, ring, '#8a5bff', 0, 0, 0); for (const x of [-2.4, 2.4]) add(g, BOX, '#5b3aa8', x, -3, 0, 1.8, 1.2, 1.8);
    p.disc = add(g, disc, new T.MeshBasicMaterial({ map: swirl[p.to], side: T.DoubleSide }), 0, 0, 0); const sign = new T.Sprite(new T.SpriteMaterial({ map: signs[p.to] })); sign.position.y = 5; sign.scale.set(6.4, 2, 1); g.add(sign);
  }
}

/* ---------- faces and feet ---------- */
const face = (p, y, z, k = 1, wide = 1) => { for (const s of [-1, 1]) { add(p, SPH, '#fff', s * .5 * k, y, z, .36 * k, .4 * k, .24 * k); add(p, SPH, INK, s * .46 * k, y - .04 * k, z + .19 * k, .17 * k, .2 * k, .1 * k); add(p, BOX, INK, s * .52 * k, y + .46 * k, z + .12 * k, .72 * k, .16 * k, .16 * k, 0, 0, s * .38); } const m = group(p, 0, y - .95 * k, z); add(m, SPH, INK, 0, 0, 0, .85 * k * wide, .38 * k, .26 * k); add(m, SPH, '#f0433a', 0, -.12 * k, .13 * k, .5 * k * wide, .18 * k, .18 * k); for (let i = -2; i < 3; i++) add(m, CONE, '#fff', i * .3 * k * wide, .14 * k, .22 * k, .13 * k, .3 * k, .1 * k, PI); return m; };
const legs = (p, c, foot, gap, len, r) => [-1, 1].map(s => { const g = group(p, s * gap, len, 0); add(g, CYL, c, 0, -len / 2, 0, r, len, r); add(g, SPH, foot, 0, -len + r * .7, r * .6, r * 1.5, r * .8, r * 2); return g; });
const shade = (r, to = scene) => { const m = new T.Mesh(new T.CircleGeometry(r, 20), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -PI / 2; to.add(m); return m; };

/* ---------- the runners ---------- */
function makeHero(k) {
  const h = HEROES[k], root = group(scene), g = group(root), scarf = k == 1 || k == 2 ? '#f0433a' : '#2f6fe0', o = { root, g, k };
  o.legs = legs(g, h.feet, h.feet, .24, .45, .13);
  if (k == 2) { add(g, BOX, h.body, 0, .85, 0, .95, .8, .7); add(g, BOX, h.belly, 0, .85, .36, .6, .4, .05); add(g, BOX, h.body, 0, 1.75, 0, 1.15, .85, .9); add(g, BOX, INK, 0, 1.78, .43, .9, .48, .1); add(g, CYL, h.feet, 0, 2.35, 0, .05, .4, .05); add(g, SPH, '#ffd23f', 0, 2.6, 0, .15); add(g, BOX, '#4a5d7a', 0, .9, -.45, .6, .6, .3); }
  else { add(g, SPH, h.body, 0, .85, 0, .5, .5, .45); add(g, SPH, h.belly, 0, .82, .14, .38, .4, .36); add(g, SPH, h.body, 0, 1.65, 0, .56, .52, .5); }
  for (const s of [-1, 1]) { add(g, SPH, k == 2 ? '#7fe0ff' : '#fff', s * .22, 1.75, .42, .15, .19, .1); add(g, SPH, INK, s * .21, 1.74, .51, .08, .11, .05); }
  const wing = k == 1; o.arms = [-1, 1].map(s => { const a = group(g, s * .5, 1.12, 0); add(a, SPH, wing || k == 3 || k == 4 ? h.body : h.feet, s * .08, -.25, 0, .13, .34, wing ? .24 : .14); return a; });
  const ring = new T.TorusGeometry(.4, .11, 8, 18); add(g, ring, scarf, 0, 1.25, 0, 1, 1, 1, PI / 2); add(g, BOX, scarf, .2, 1.15, -.55, .2, .1, .6, -.3);
  if (k == 0) { for (const s of [-1, 1]) { add(g, CONE, h.body, s * .32, 2.2, 0, .2, .5, .14); add(g, CONE, h.feet, s * .32, 2.18, .06, .11, .3, .1); } add(g, CONE, h.belly, 0, 1.55, .62, .24, .4, .2, PI / 2); add(g, SPH, INK, 0, 1.56, .84, .08); o.tail = group(g, 0, .7, -.4); add(o.tail, SPH, h.body, 0, .25, -.45, .24, .26, .6, .5); add(o.tail, SPH, '#fff', 0, .5, -.9, .17, .18, .26, .5); }
  if (k == 1) { add(g, CONE, h.feet, 0, 1.6, .64, .15, .4, .11, PI / 2); add(g, SPH, h.belly, 0, 1.58, .2, .4, .36, .34); o.tail = group(g, 0, .55, -.4); add(o.tail, CONE, h.body, 0, 0, -.12, .16, .35, .1, -PI / 2 - .3); }
  if (k == 3) { add(g, SPH, h.body, 0, 1.52, .48, .38, .28, .4); for (const s of [-1, 1]) add(g, SPH, h.feet, s * .12, 1.62, .84, .04); o.tail = group(g, 0, .6, -.3); add(o.tail, CONE, h.body, 0, 0, -.55, .32, 1.3, .3, -PI / 2); for (let i = 0; i < 4; i++) add(g, CONE, '#ffd23f', 0, 2.1 - i * .36, -.42 - (i == 3 ? .06 : 0), .13, .34, .1, -1.1); }
  if (k == 4) { add(g, SPH, '#f4f0b8', 0, .95, -.28, .62, .68, .36); add(g, SPH, '#2f7d3b', 0, .95, -.36, .56, .62, .42); for (const [x, y] of [[0, .95], [.28, 1.15], [-.28, 1.15], [.28, .72], [-.28, .72], [0, 1.36], [0, .54]]) add(g, SPH, '#7fce4b', x, y, -.7 + Math.hypot(x, y - .95) * .32, .14, .14, .09); }
  o.ball = group(root, 0, .85, 0); add(o.ball, SPH, '#2f7d3b', 0, 0, 0, .85); add(o.ball, CYL, '#f4f0b8', 0, 0, 0, .9, .16, .9, 0, 0, PI / 2); for (let i = 0; i < 8; i++) for (const s of [-.45, .45]) add(o.ball, SPH, '#7fce4b', s, Math.sin(i * PI / 4) * .7, Math.cos(i * PI / 4) * .7, .2); o.ball.visible = false;
  o.blade = group(root, 0, 2.5, 0); add(o.blade, CYL, h.body, 0, -.1, 0, .06, .5, .06); add(o.blade, SPH, h.body, .7, .15, 0, .8, .08, .2); add(o.blade, SPH, h.body, -.7, .15, 0, .8, .08, .2); add(o.blade, SPH, '#fff', 1.4, .15, 0, .22, .1, .2); o.blade.visible = false;
  o.beam = group(root, 0, 1.75, .5); for (const [c, r, a] of [['#ffffff', .1, 1], ['#ff3b30', .26, .5]]) add(o.beam, CYL, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a }), 0, 0, 30, r, 60, r, PI / 2); o.beam.visible = false;
  return o;
}

/* ---------- giants: about 9 tall ---------- */
const BIG = [
  g => { add(g, PYR, '#f0b04a', 0, 5.6, 0, 5.6, 8.6, 5.6, 0, 0, 0, 1); add(g, PYR, '#ffd23f', 0, 9.2, 0, 1.2, 1.700, 1.2, 0, 0, 0, 1); const f = group(g, 0, 1.4, 3.9); f.rotation.x = -.42; face(f, 3.7, .15, 1.7); return legs(g, '#a8642d', '#7a4422', 2, 1.8, .7); },
  g => { const t = group(g, 0, 1, 0); tower(t, .24); face(t, 5.1, 1.7, 1.35); add(t, SPH, '#e2356f', 0, 11.6, 0, 1.7, .45, 1.7); add(t, SPH, '#e2356f', 0, 12, 0, 1.1, .5, 1.1); return legs(g, '#5d3530', '#3f2422', 2.1, 1.300, .6); },
  g => { add(g, CYL, '#c9572f', 0, 2.8, 0, 2.6, 2.6, 2.6); add(g, CYL, '#e98a4c', 0, 4.1, 0, 3, .8, 3); add(g, CYL, '#1d7a41', 0, 5.2, 0, .6, 2.4, .6); for (const s of [-1, 1]) add(g, SPH, '#2fa053', s * 2.7, 5.1, 0, 2, .3, .9, 0, 0, s * .5); const h = group(g, 0, 8.4, 0); for (let i = 0; i < 10; i++) add(h, SPH, i % 2 ? '#e2356f' : '#ff6fa3', Math.sin(i * TAU / 10) * 2.9, Math.cos(i * TAU / 10) * 2.9, -.2, 1.05, 1.300, .4, 0, 0, -i * TAU / 10); add(h, SPH, '#7fce4b', 0, 0, 0, 2.7, 2.6, 1.9); face(h, .75, 1.65, 1.6); return legs(g, '#7a4c2a', '#5d3820', 1.3, 1.6, .5); },
  g => { add(g, SPH, '#e24583', 0, 6, 0, 3.7, 3.5, 3.5); const b = new T.TorusGeometry(3.3, .4, 8, 26); add(g, b, '#fff', 0, 7.6, 0, 1, 1, 1, PI / 2 - .1); add(g, SPH, '#f0433a', 0, 7.4, 3.2, .6, .6, .4); face(g, 6.2, 3.2, 1.6); const L = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, t = group(g, Math.sin(a) * 2.2, 3.8, Math.cos(a) * 2.2); t.rotation.y = a; add(t, CYL, i % 2 ? '#c22f6a' : '#e24583', 0, -1.4, .7, .62, 3.4, .62, -.45); add(t, SPH, i % 2 ? '#c22f6a' : '#e24583', 0, -3.1, 1.7, .65, .55, 1.200); L.push(t); } return L; },
  g => { add(g, SPH, '#f7fcff', 0, 4.700, 0, 3.2, 3.7, 2.7); add(g, SPH, '#f7fcff', 0, 7.700, .2, 2.4, 2.1, 2.1); add(g, SPH, '#8cc4ec', 0, 7.5, .9, 1.900, 1.7, 1.6); face(g, 7.9, 2.3, 1.2); for (const s of [-1, 1]) { add(g, CONE, '#ffe9b0', s * 1.7, 10, 0, .45, 1.9, .45, 0, 0, -s * .5); add(g, SPH, '#dcecf7', s * 3.3, 5, .8, 1, 2.500, 1, -.4, 0, s * .3); add(g, SPH, '#6fa8d6', s * 3.8, 3, 1.700, .9); } for (let i = 0; i < 9; i++) add(g, CONE, '#e3f1fa', Math.sin(i * TAU / 9) * 2.7, 2.7, Math.cos(i * TAU / 9) * 2.3, .8, 2, .8, PI); return legs(g, '#dcecf7', '#6fa8d6', 1.4, 2, .8); },
  g => { const L = [], P = (x, y, z, r, c, bands) => { const p = group(g, x, y, z); add(p, SPH, c, 0, 0, 0, r); for (const [b, q] of bands) add(p, CYL, b, 0, q * r, 0, Math.sqrt(1 - q * q) * r * 1.012, r * .2, Math.sqrt(1 - q * q) * r * 1.012); face(p, r * .2, r * .93, r * .42); p.userData.y = y; L.push(p); return p; };
    P(0, 4, 0, 3.4, '#e9a06a', [['#fbd9b0', .55], ['#c9713f', 0], ['#fbd9b0', -.5]]); const s = P(-4, 9, -1.5, 1.7, '#f2c069', [['#ffe0a0', .3], ['#d99a45', -.3]]); add(s, new T.TorusGeometry(2.7, .28, 4, 30), '#ffe8b8', 0, 0, 0, 1, 1, .4, PI / 2 - .35, .2); P(3.8, 8.6, -1, 1.4, '#e8553a', [['#b83a26', .1]]); P(5.4, 3.4, -2, 1.3, '#7fe0d8', [['#54bdb6', 0]]); P(-5.4, 3.6, -2, 1.5, '#3f7df0', [['#7fb0ff', .3], ['#2f62c9', -.3]]); P(0, 9.8, -2, .9, '#c9b8a8', []); g.userData.float = 1; return L; },
];
/* ---------- little monsters ---------- */
const PEST = [
  g => { add(g, SPH, '#f1e6c8', 0, 1.05, 0, .48, .6, .4); add(g, SPH, '#f1e6c8', 0, 1.85, 0, .46); add(g, BOX, INK, 0, 1.92, .36, .7, .24, .2); for (const s of [-1, 1]) { add(g, SPH, '#ffe14d', s * .17, 1.92, .47, .09); add(g, CYL, '#f1e6c8', s * .36, 1.3, .55, .13, .9, .13, PI / 2); } for (const y of [.85, 1.15]) add(g, CYL, '#bfa978', 0, y, 0, .5, .07, .42, 0, 0, .15); return ['#f1e6c8', '#bfa978']; },
  g => { add(g, SPH, '#e8963a', 0, 1.4, 0, .45, 1.1, .42); for (const y of [.8, 2.05]) add(g, BOX, '#fbd9a0', 0, y, .36, .5, .1, .1, 0, 0, .5); face(g, 1.62, .36, .4); return ['#7a4a3a', '#7a4a3a']; },
  g => { add(g, SPH, '#7a4a2a', 0, 1.15, 0, .72); for (const s of [-.2, 0, .2]) add(g, CONE, '#5d3820', s, 1.9, 0, .07, .5, .07, 0, 0, -s * 2); face(g, 1.3, .6, .48); return ['#3f2415', '#3f2415']; },
  g => { add(g, CONE, '#fff', 0, 1.35, 0, .95, 1.7, .6); add(g, SPH, '#fff', 0, .95, 0, .82, .5, .55); add(g, BOX, '#1f3b35', 0, .75, .42, .5, .5, .2); face(g, 1.45, .3, .36); return [INK, INK]; },
  g => { add(g, SPH, '#fff', 0, 1.15, 0, .72); for (const s of [-.35, 0, .35]) add(g, CONE, '#8fdcf7', s, 1.9, 0, .16, .7, .16, 0, 0, -s); face(g, 1.3, .6, .48); return ['#4b7fb0', '#4b7fb0']; },
  g => { add(g, ROCK, '#6b5147', 0, 1.15, 0, .72, .72, .72, 0, 0, 0, 1); for (let i = 0; i < 5; i++) add(g, CONE, i % 2 ? '#ffd23f' : '#ff7f2a', Math.sin(i * 1.26) * .35, 1.85, Math.cos(i * 1.26) * .35 - .1, .22, .9, .22); face(g, 1.3, .6, .48); return ['#ff9d2e', '#ff9d2e']; },
];
const starShape = r => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * .5 : r; s.lineTo(Math.sin(a) * q, Math.cos(a) * q); } const g = new T.ExtrudeGeometry(s, { depth: r * .3, bevelEnabled: true, bevelSize: r * .08, bevelThickness: r * .08, bevelSegments: 1 }); g.center(); return g; };
const goldMat = new T.MeshLambertMaterial({ color: col('#ffd23f'), emissive: col('#8a5a00') });

/* ---------- things that live in the world ---------- */
/* Each player has a body (H), a camera (V) and a model (hero). use(n) switches to player n. */
let players = [], me, H, V, hero, pests = [], stars = [], bits = [], t = 0, noteT = 0, noteI = 0, shake = 0, ended = 0, leave = 0, who = '';
const keys = {}, stick = { x: 0, y: 0 }, two = () => players.length > 1;
const use = n => { me = players[n]; H = me.H; V = me.V; hero = me.hero; setMe(n); }, alive = () => players.filter(p => !team()[p.n].out);
const eachP = f => { for (const p of alive()) { use(p.n); f(p); } use(0); }, closest = o => alive().sort((a, b) => near(a.H, o) - near(b.H, o))[0];
const starMesh = new T.InstancedMesh(starShape(.7), goldMat, 96); starMesh.frustumCulled = false; scene.add(starMesh);
const bitMesh = new T.InstancedMesh(BOX, new T.MeshBasicMaterial(), 140); bitMesh.frustumCulled = false; bitMesh.setColorAt(0, col('#fff')); scene.add(bitMesh);
const waveMesh = new T.Mesh(new T.TorusGeometry(1, .08, 6, 40), new T.MeshBasicMaterial({ color: '#fff', transparent: true })); waveMesh.rotation.x = PI / 2; waveMesh.visible = false; scene.add(waveMesh); let wave = 0, waveR = 6;

/* ---------- the two worlds ---------- */
const SETS = [
  { big: BIG, pest: PEST, grass: '#8fcf5a', sea: '#2f9be0', mid: ['#6cc4f5', '#cfeefb'], build: build1,
    // spiky: only powers beat the little monsters. one: a power knocks out one planet at a time. low: you float when you jump
    places: WORLDS.map((w, i) => ({ ...w, who: GANG[i].who, hi: i ? GANG[i].hi : 'Watch out for the pyramid!', floor: [w.ground[0], '#a9cf6b', '#4fa648', w.ground[0], w.ground[0], w.ground[0]][i], map: ['#f3c36b', '#a9cf6b', '#3f9d4b', '#ffb7d2', '#ffffff', '#8d80bf'][i], gold: [146, 170, 152, 146, 156, 155][i], dark: [0, 0, 0, 0, .55, 1][i], spiky: i == 4, one: i == 5, low: i == 5, ...(i == 4 && { beach: 0 }), ...(i == 5 && { beach: 0, path: 0 }) })) },
  makeWorld2({ T, add, group, landmark, scatter, spot, face, legs, glow, col, BOX, SPH, ROCK, CYL, CONE, PYR, HALF, INK, PI, TAU, solid: s => solids.push(s) }),
], made = [];
function enter(n) {                          // go to World 1 (n = 0) or World 2 (n = 1). It is built the first time you go
  made.forEach(w => { if (w) w.root.visible = false; });
  if (!made[n]) {
    W = made[n] = { ...SETS[n], n, root: group(scene), solids: [], portals: [] }; ({ root, places, solids, portals } = W); seed = 42;
    ground(W.grass, W.sea); makePortals(); W.build(); signpost(); drawPortals();
    W.giants = W.big.map((make, i) => { const g = group(root), body = group(g), L = make(body), s = spot(i, 112, i % 2 ? 24 : -24); g.scale.setScalar(.95); return { i, g, body, L, home: s, x: s.x, z: s.z, a: s.a + PI, dizzy: 0, spit: 3, left: 6, gone: false, shade: shade(4.6, root) }; });
    W.golds = places.map((w, i) => { const s = spot(i, w.gold, 0), g = group(root, s.x, s.y + 3, s.z), m = add(g, starShape(2), goldMat, 0, 0, 0); const b = add(g, CYL, new T.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: .32, fog: false, depthWrite: false }), 0, 60, 0, 1.6, 120, 1.6); return { i, x: s.x, y: s.y, z: s.z, g, m, got: false }; });
  }
  W = made[n]; ({ root, places, solids, portals, giants, golds } = W); root.visible = true; G.land = n;
}
let pestNo = 0;                              // a place can have a few kinds of little monster: they take turns
function addPest(i, x, z, from) { const g = group(scene), b = group(g), kinds = [].concat(W.pest[i]), [c, f] = kinds[pestNo++ % kinds.length](b), p = { i, g, b, L: legs(b, c, f, .24, .5, .12), x, z, y: land(x, z), hx: x, hz: z, a: rnd() * TAU, flat: 0, extra: !!from, shade: shade(.7) }; if (from) { p.fly = 0; p.from = from; } pests.push(p); return p; }
const drop = p => { scene.remove(p.g, p.shade); p.shade.geometry.dispose(); p.shade.material.dispose(); };
const puff = (x, y, z, n, cols, v = 6) => { for (let i = 0; i < (calm ? Math.min(n, 5) : n) && bits.length < 140; i++) bits.push({ x, y, z, vx: (Math.random() - .5) * v * 2, vy: Math.random() * v * 1.3, vz: (Math.random() - .5) * v * 2, l: .5 + Math.random() * .4, c: col(cols[i % cols.length]) }); };
const powered = k => G.pow > 0 && G.hero == k, tough = () => powered(1) || powered(3) || powered(4), tuff = p => p.army || places[p.i].spiky;   // slams do not work on armies or spikes

function reset(d = {}) {
  enter(d.world || 0); leave = 0;
  for (const p of players) { scene.remove(p.hero.root, p.shade, p.bubble); }
  newTeam(); players = team().map((q, n) => { const bubble = add(scene, SPH, new T.MeshLambertMaterial({ color: '#bff0ff', transparent: true, opacity: .4, depthWrite: false }), 0, 0, 0, 1.8); bubble.visible = false; return { n, hero: makeHero(q.hero), shade: shade(.75), bubble, wasOut: false, zone: -1, camK: 1, sky: new T.Color('#8fd0f5'), night: 0, H: { x: n * 3 - (team().length > 1 ? 1.5 : 0), y: 0, z: 4, vx: 0, vy: 0, vz: 0, a: 0, air: false, jumps: 0, slam: false, step: 0, push: 0 }, V: { yaw: 0, tilt: .32, dist: 9, drag: 0 } }; }); use(0);
  G.gold = 0; for (const q of team()) q.safe = 1.5; if (d.got) { Object.assign(G, { hearts: d.hearts, stars: d.stars, squished: d.squished }); G.gold = d.got.length; } if (d.team) team().forEach((q, i) => Object.assign(q, d.team[i]));
  pests.forEach(drop); pests = []; bits = []; ended = 0; seed = 99;
  const place = (i, r0, r1) => { for (let k = 0; k < 60; k++) { const s = spot(i, r0 + rnd() * (r1 - r0), (rnd() - .5) * 120); if (zoneAt(s.x, s.z) == i && !taken(s.x, s.z, 1.5)) return s; } return spot(i, 90, 0); };
  for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const s = place(i, 60, 200); addPest(i, s.x, s.z); }
  stars = []; for (let i = 0; i < 6; i++) for (let k = 0; k < 16; k++) { const s = k < 6 ? spot(i, 42 + k * 9, 0) : place(i, 45, 205); stars.push({ x: s.x, y: s.y + 1.2, z: s.z }); }
  golds.forEach(o => { o.got = !!d.got && d.got.includes(o.i); o.g.visible = !o.got; }); giants.forEach(m => { Object.assign(m, { x: m.home.x, z: m.home.z, dizzy: 0, spit: 3, left: 6, gone: false, back: 0 }); m.L.forEach(l => l.visible = true); });
}
/* ---------- moves ---------- */
const here = () => places[me.zone] || {}, grav = () => here().low ? 15 : 36;
function jump() { if (G.mode != 'play' || ended || G.out || powered(0)) return; if (H.jumps >= 2) return slam(); H.vy = JUMP * (H.jumps ? .95 : 1) * (here().low ? .85 : 1); H.jumps++; H.air = true; H.slam = false; beep(H.jumps > 1 ? 520 : 380, .16, 'square', .05, H.jumps > 1 ? 1000 : 760); puff(H.x, H.y + .2, H.z, 5, ['#fff'], 2); }
function slam() { if (G.mode != 'play' || !H.air || H.slam || powered(0) || G.out) return; H.slam = true; H.vy = -42; beep(900, .15, 'sawtooth', .04, 200); }
function squish(p) { p.flat = .8; p.fly = undefined; G.squished++; G.stars += 3; beep(240, .18, 'square', .08, 70); beep(700, .15, 'triangle', .08, 1300); puff(p.x, p.y + 1, p.z, 14, ['#fff', '#ffd23f', '#f1e6c8'], 6); }
const ring = r => { wave = .4; waveR = r; waveMesh.position.set(H.x, land(H.x, H.z) + .3, H.z); };
const daze = (m, s) => { if (m.dizzy <= 0) { chord(500, 400, 300); puff(m.x, m.g.position.y + 9, m.z, 16, ['#ffd23f', '#fff'], 6); } m.dizzy = Math.max(m.dizzy, s); };
const REACH = [14, 7, 6, 10, 8];             // how close a giant must be to each runner's power (fox, penguin, robot, dino, turtle)
const powerHits = (o, giant) => G.pow > 0 && (near(o, H) < REACH[G.hero] - (giant ? 0 : 2) || powered(2) && inBeam(o, giant ? 4.5 : 2.5));
function beatGiant(m) {                      // powers beat giants. They come back after a while. Planets go one at a time instead
  if (m.gone) return; if (places[m.i].one) return daze(m, 4);
  m.gone = true; m.back = 25; G.squished++; G.stars += 10; shake = .4; for (const y of [2, 5, 8]) puff(m.x, land(m.x, m.z) + y, m.z, 16, ['#ffd23f', '#fff', places[m.i].map, '#f0433a'], 10); beep(300, .5, 'sawtooth', .1, 45); chord(523, 784, 1047); banner(`Boom! You beat ${places[m.i].who.replace('The ', 'the ')}!`, 2000);
}
function popPlanet(m) {                      // on the Moon each power knocks out just ONE planet
  const l = m.L[--m.left]; l.visible = false; puff(m.x + l.position.x, m.g.position.y + l.position.y, m.z + l.position.z, 34, ['#ffd23f', '#fff', '#e9a06a'], 10); G.stars += 5; shake = .3; beep(300, .4, 'sawtooth', .1, 50); chord(660, 880);
  if (m.left) banner(m.left == 1 ? 'Boom! Only the biggest planet is left!' : `Boom! ${m.left} planets left!`, 1800); else { m.gone = true; G.stars += 20; for (const p of alive()) team()[p.n].hearts = HEARTS; banner('You beat all the planets! 20 extra stars!', 3200); }
}
function power() {
  if (G.mode != 'play' || ended || G.out || G.pow > 0 || G.charge < 1) return; const k = G.hero, gang = giants.find(m => places[m.i].one); G.pow = HEROES[k].secs + (k == 2 ? .6 : 1); G.charge = 0; H.slam = false; puff(H.x, H.y + 1, H.z, 16, ['#ffd23f', '#fff', HEROES[k].body], 7);
  for (const p of pests) if (!p.flat && near(p, H) < (p.army ? 32 : 22)) squish(p);   // any power beats everything close to you
  for (const m of giants) if (near(m, H) < (k == 4 ? 34 : 22)) beatGiant(m);
  if (here().one && !gang.gone && near(gang, H) < 60) popPlanet(gang);
  if (k == 4) { banner('ROAR!', 1000); ring(26); shake = .5; beep(170, .8, 'sawtooth', .12, 55); beep(120, .8, 'square', .07, 45); for (const p of pests) if (!p.flat && near(p, H) < 26) squish(p); }
  else if (k == 2) beep(1500, .9, 'sawtooth', .06, 300); else if (k == 3) { beep(90, .5, 'square', .09, 260); shake = .3; } else chord(523, 784, 1047);
}
function hurt(x, z, by) {
  if (G.safe > 0 || tough() || ended || leave) return; const d = Math.hypot(H.x - x, H.z - z) || 1; H.vx = (H.x - x) / d * 20; H.vz = (H.z - z) / d * 20; H.push = .35; H.vy = 8; H.air = true; H.slam = false; G.hearts--; G.safe = 2.2; shake = .3; beep(220, .3, 'sawtooth', .08, 70); puff(H.x, H.y + 1, H.z, 12, ['#ffd23f', '#fff'], 6);
  for (const p of pests) if (p.army && near(p, H) < 14) { p.gone = true; puff(p.x, p.y + 1, p.z, 6, ['#fff'], 4); }
  if (G.hearts > 0) return; const pal = alive().find(p => p != me); H.vx = H.vz = 0;
  if (pal) { G.out = true; G.pow = 0; me.wasOut = true; team()[pal.n].rescue = 0; banner(`Player ${me.n + 1} is in a bubble! Player ${pal.n + 1}, get 10 stars to save them!`, 3400); } else { ended = 1.5; who = by; }
}
const push = (o, r, big) => { for (const s of solids) { if (s.r <= 0 || (big && s.r < 3)) continue; if (o.y !== undefined && o.y > s.h - .3) continue; const dx = o.x - s.x, dz = o.z - s.z, q = Math.hypot(dx, dz), m = s.r + r; if (q < m && q > .001) { o.x = s.x + dx / q * m; o.z = s.z + dz / q * m; } } const q = Math.hypot(o.x, o.z), E = SIZE - 6; if (q > E) { o.x *= E / q; o.z *= E / q; } };

/* ---------- one tick ---------- */
const held = (...k) => k.some(q => keys[q]) ? 1 : 0;
const steer = () => !two() ? [held('d', 'arrowright') - held('a', 'arrowleft') + stick.x, held('w', 'arrowup') - held('s', 'arrowdown') + stick.y] : me.n ? [held('arrowright') - held('arrowleft'), held('arrowup') - held('arrowdown')] : [held('d') - held('a') + stick.x, held('w') - held('s') + stick.y];
function walk(dt) {
  G.safe -= dt; if (G.pow > 0) { G.pow -= dt; if (G.pow <= 0) G.safe = Math.max(G.safe, 1); } else G.charge = Math.min(1, G.charge + dt / (here().one ? MOON_RECHARGE : RECHARGE));
  let [ix, iz] = steer(); if (ended) ix = iz = 0;     // run where the camera looks
  const il = Math.hypot(ix, iz), go = Math.min(1, il), sp = RUN * (powered(1) ? 1.7 : powered(4) ? 1.4 : powered(0) ? 1.2 : 1); let wx = 0, wz = 0;
  if (il > .1) { const a = V.yaw + Math.atan2(-ix, iz); wx = Math.sin(a) * go * sp; wz = Math.cos(a) * go * sp; if (!locked(me)) H.a = turn(H.a, a, Math.min(1, dt * 12)); if (V.drag <= 0 && !locked(me)) V.yaw += clamp(-ix / il, -1, 1) * 1.5 * dt; H.step += dt * 13; }
  else if (powered(1) || powered(4)) { wx = Math.sin(H.a) * sp; wz = Math.cos(H.a) * sp; }
  if (locked(me)) H.a = turn(H.a, V.yaw, Math.min(1, dt * 18));   // mouse locked: always look where the camera looks
  V.drag -= dt; H.push = Math.max(0, H.push - dt); const k = Math.min(1, dt * (H.push > 0 ? 1 : 11)); H.vx += (wx - H.vx) * k; H.vz += (wz - H.vz) * k; H.x += H.vx * dt; H.z += H.vz * dt; push(H, powered(3) ? 1.6 : .55);
  const floor = land(H.x, H.z);
  if (powered(0)) { H.y += (floor + 7 - H.y) * Math.min(1, dt * 4); H.vy = 0; H.air = true; H.jumps = 1; }
  else if (H.air) { H.vy -= grav() * dt; H.y += H.vy * dt; if (H.y <= floor) { H.y = floor; H.vy = 0; H.air = false; H.jumps = 0; puff(H.x, H.y + .1, H.z, 4, ['#fff'], 2); if (H.slam) { H.slam = false; ring(7); shake = .2; beep(90, .2, 'square', .09, 45); puff(H.x, H.y + .2, H.z, 14, ['#ffd98a', '#fff'], 7); for (const p of pests) if (!p.flat && !tuff(p) && p.fly === undefined && near(p, H) < 7) squish(p); for (const m of giants) if (!m.gone && near(m, H) < 9) daze(m, 3); } } }
  else H.y = floor;
  me.warp = Math.max(0, (me.warp || 0) - dt);
  if (!me.warp && !ended) for (const p of portals) if (near(p, H) < 2.4 && H.y < p.y + 8) {   // step in here, pop out there
    const o = p.pair.out; puff(H.x, H.y + 1, H.z, 10, ['#8a5bff', '#fff'], 6); Object.assign(H, { x: o.x, z: o.z, y: land(o.x, o.z), a: o.a, vx: 0, vz: 0, vy: 0, push: 0, air: false, jumps: 0, slam: false }); V.yaw = o.a; me.camK = 1; me.warp = 1.5; G.safe = Math.max(G.safe, 1.5); beep(260, .45, 'sine', .1, 1200); beep(520, .4, 'triangle', .06, 1800); puff(H.x, H.y + 1, H.z, 14, ['#8a5bff', '#fff'], 6); break;
  }
  const z = zoneAt(H.x, H.z); if (z != me.zone) { me.zone = z; if (z >= 0) { if (!W.n) stampFor(z); if (!leave) banner('Welcome to ' + places[z].name.replace('The ', 'the ') + '! ' + places[z].hi, 2800); chord(523, 659, 784); } }
  for (const s of stars) { const d = Math.hypot(s.x - H.x, s.z - H.z); if (!s.got && d < (powered(3) ? 4 : 1.9) && Math.abs(s.y - H.y - 1) < (powered(0) ? 9 : 3.5)) { s.got = 1; const n = me.n; gotStar(); use(n); beep(880, .09, 'square', .035, 1320); puff(s.x, s.y, s.z, 5, ['#ffd23f'], 3); if (G.stars % 30 == 0 && G.hearts < HEARTS) { G.hearts++; banner('30 stars! Extra heart!', 1500); } } }
  for (const o of golds) if (!o.got && near(o, H) < 4.5 && H.y < o.y + 9) { o.got = true; o.g.visible = false; G.gold++; G.stars += 10; chord(523, 659, 784, 1047, 1319); puff(o.x, o.y + 3, o.z, 40, ['#ffd23f', '#fff', '#f0433a', '#7fe0ff'], 11); G.hearts = Math.min(HEARTS, G.hearts + 1); if (G.gold == 6) { leave = 5; if (!W.n) { save.world2 = true; keep(); banner('World 1 finished! Next stop: World 2!', 4800); } else banner(two() ? 'You finished World 2! World Champions!' : 'You finished World 2! World Champion!', 4800); setTimeout(() => chord(784, 988, 1175, 1568), 700); } else banner(`Gold star! ${6 - G.gold} more to find!`, 2400); }
}
function step(dt) {
  t += dt; shake -= dt; wave -= dt; if (ended) { ended -= dt; if (ended <= 0) { ended = 0; finish(); return; } }
  if (leave) {                               // a little party, then off to the next world
    const was = leave; leave = Math.max(0, leave - dt); if (Math.floor(was * 3) != Math.floor(leave * 3)) for (const p of alive()) puff(p.H.x, p.H.y + 5, p.H.z, 12, ['#ffd23f', '#f0433a', '#7fe0ff', '#5fd66a', '#ff9fc4'], 9);
    if (!leave) { if (W.n) return finish(true); return start({ world: 1, team: team().map(q => ({ stars: q.stars, squished: q.squished })) }); }
  }
  eachP(() => walk(dt));
  for (const p of players) { const q = team()[p.n], pal = alive()[0]; if (q.out && pal) { p.H.x = pal.H.x + 2.6; p.H.z = pal.H.z; p.H.y = pal.H.y + 4 + Math.sin(t * 2.5) * .4; p.V.yaw = pal.V.yaw; } else if (p.wasOut) { p.wasOut = false; Object.assign(p.H, { air: true, vx: 0, vy: 0, vz: 0, jumps: 1, slam: false }); } }
  for (const m of giants) {                  // giants hunt the closest player in their place
    if (m.gone) { m.back -= dt; if (!places[m.i].one && m.back <= 0 && players.every(p => near(m.home, p.H) > 50)) Object.assign(m, { gone: false, x: m.home.x, z: m.home.z, dizzy: 0, spit: 3 }); continue; } m.dizzy -= dt; m.spit -= dt; const c = closest(m); use(c.n); const d = near(m, H), hunt = me.zone == m.i && d < 75 && !ended && !leave && G.safe < 1.2, tx = hunt ? H.x : m.home.x, tz = hunt ? H.z : m.home.z, q = Math.hypot(tx - m.x, tz - m.z); m.go = m.dizzy <= 0 && q > 2;
    if (m.go) { m.a = turn(m.a, Math.atan2(tx - m.x, tz - m.z), Math.min(1, dt * 4)); const v = GIANT_SPEED * (hunt ? 1 : .6); m.x += Math.sin(m.a) * v * dt; m.z += Math.cos(m.a) * v * dt; push(m, 3, true); }
    if (hunt && m.dizzy <= 0 && m.spit <= 0 && d > 11 && !pests.some(p => p.army && p.i == m.i)) {   // an army jumps out and runs after you, faster than you
      m.spit = 11; const n = Math.max(G.gold > 2 || W.n ? 3 : 2, [].concat(W.pest[m.i]).length), a = Math.atan2(H.x - m.x, H.z - m.z); for (let i = 0; i < n; i++) { const w = (i - (n - 1) / 2) * 2.4, p = addPest(m.i, m.x + Math.sin(a) * 7 + Math.cos(a) * w, m.z + Math.cos(a) * 7 - Math.sin(a) * w, { x: m.x, y: land(m.x, m.z) + 6, z: m.z }); Object.assign(p, { army: true, life: 8, a }); }
      beep(130, .35, 'sawtooth', .07, 420); banner('An army is behind you! Use your power!', 1800);
    }
    eachP(() => { if (m.gone) return; const d = near(m, H); if (powerHits(m, true)) beatGiant(m); if (!m.gone && d < 4.8 && H.y < land(m.x, m.z) + 8) { if (tough()) beatGiant(m); else if (m.dizzy <= 0 && G.safe <= 0) { hurt(m.x, m.z, places[m.i].who); m.dizzy = 2; } } });
  }
  for (const p of pests) {                   // little monsters
    if (p.flat) { p.flat -= dt; if (p.flat <= 0) p.gone = true; continue; } if (p.gone) continue;
    if (p.fly !== undefined) { p.fly += dt / (p.army ? .7 : 1.3); if (p.fly >= 1) { p.fly = undefined; puff(p.x, land(p.x, p.z) + .2, p.z, 8, ['#fff'], 3); push(p, .7); } continue; }
    const c = closest(p); use(c.n); const d = near(p, H), hunt = !ended && (p.army || d < 26 && me.zone == p.i), home = Math.hypot(p.x - p.hx, p.z - p.hz);
    if (p.army) { p.life -= dt; if (p.life <= 0) { p.gone = true; puff(p.x, p.y + 1, p.z, 8, ['#fff'], 4); continue; } }
    if (hunt) p.a = turn(p.a, Math.atan2(H.x - p.x, H.z - p.z), Math.min(1, dt * (p.army ? 3 : 5))); else if (home > 14) p.a = turn(p.a, Math.atan2(p.hx - p.x, p.hz - p.z), Math.min(1, dt * 3)); else p.a += Math.sin(t * .7 + p.hx) * dt;
    const v = p.army ? ARMY_SPEED : hunt ? 6 : 2; p.x += Math.sin(p.a) * v * dt; p.z += Math.cos(p.a) * v * dt; p.y = land(p.x, p.z); push(p, .7);
    eachP(() => {
      if (p.flat || p.gone) return; const d = near(p, H);
      if (powerHits(p)) return squish(p);
      if (d >= (powered(3) ? 4 : tough() ? 2 : 1.35) || H.y >= p.y + (powered(3) ? 6 : 2.1)) return;
      if (tough()) squish(p); else if (H.air && H.vy < 0 && H.y > p.y + .7 && !places[p.i].spiky) { if (!p.army) squish(p); else beep(300, .15, 'square', .05, 600); H.vy = 12; H.jumps = 1; H.slam = false; } else { if (places[p.i].spiky && H.air && G.safe <= 0) banner(`Ouch! ${places[p.i].ouch || 'Spikes!'} Use your power!`, 1500); hurt(p.x, p.z, places[p.i].who); }
    });
  }
  for (const p of pests) if (p.gone) { drop(p); if (!p.extra) O.back.push({ i: p.i, x: p.hx, z: p.hz, l: 18 }); } pests = pests.filter(p => !p.gone);
  for (const b of O.back) { b.l -= dt; if (b.l <= 0 && players.every(p => near(b, p.H) > 45)) { b.gone = 1; addPest(b.i, b.x, b.z); } } O.back = O.back.filter(b => !b.gone);
  for (const b of bits) { b.vy -= 14 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.l -= dt; } bits = bits.filter(b => b.l > 0); use(0);
  noteT -= dt; if (noteT <= 0) { noteT = .27; const tune = places[Math.max(0, me.zone)].tune, n = tune[noteI++ % 8]; beep(262 * 2 ** (n / 12), .22, 'triangle', .028); if (noteI % 4 == 1) beep(131 * 2 ** (tune[0] / 12), .3, 'sine', .05); }
}
const inBeam = (o, w) => { const dx = o.x - H.x, dz = o.z - H.z, f = dx * Math.sin(H.a) + dz * Math.cos(H.a); return f > 0 && f < 60 && Math.abs(dx * Math.cos(H.a) - dz * Math.sin(H.a)) < w; };
function finish(won) {
  const many = (n, w) => `${n} ${w}${n == 1 ? '' : 's'}`;
  O.next = won ? 0 : W.n; const world = W.n ? ' in World 2' : '';
  if (two()) { const [A, B] = team(); return over(won ? 'You finished the whole game!' : A.stars == B.stars ? 'It is a tie!' : `Player ${A.stars > B.stars ? 1 : 2} wins!`, [A, B].map(q => `Player ${q.n + 1}: ${many(q.stars, 'star')}, ${q.squished} squished`).join('\n'), won ? A.stars == B.stars ? 'You both win! It is a tie!' : `World Champions! Player ${A.stars > B.stars ? 1 : 2} got the most stars!` : `You found ${G.gold} of 6 gold stars together${world}!`); }
  if (G.stars > (save.openBest || 0)) save.openBest = G.stars; over(won ? 'You finished the whole game!' : who + ' got you!', won ? `World Champion! You got ${many(G.stars, 'star')} and squished ${many(G.squished, 'monster')}!` : `You found ${G.gold} of 6 gold stars${world}, got ${many(G.stars, 'star')} and squished ${many(G.squished, 'monster')}!`, `Your most stars in Open World: ${save.openBest || 0}.`);
}

/* ---------- draw it ---------- */
const D = new T.Object3D(), skyA = new T.Color(), skyB = new T.Color(), look = new T.Vector3(), map = $('map').getContext('2d'); let mapT = 0;
function pose(dt) {                          // move one runner's arms, legs and power
  const p = G.pow > 0, k = hero.k, out = G.out, run = Math.min(1, Math.hypot(H.vx, H.vz) / RUN), s = Math.sin(H.step) * run; hero.root.position.set(H.x, H.y, H.z); hero.root.rotation.y = H.a;
  hero.legs[0].rotation.x = H.air ? .6 : s * .9; hero.legs[1].rotation.x = H.air ? -.5 : -s * .9; hero.arms[0].rotation.x = H.air ? -2.4 : -s; hero.arms[1].rotation.x = H.air ? -2.4 : s; hero.arms[0].rotation.z = -.35; hero.arms[1].rotation.z = .35; if (hero.tail) hero.tail.rotation.y = Math.sin(t * 7) * .35;
  const slide = p && k == 1; hero.g.position.set(0, slide ? .5 : Math.abs(s) * .12, slide ? -.9 : 0); hero.g.rotation.x = slide ? PI / 2 - .12 : run * .1; const big = p && k == 3 ? 3 : 1; me.big = big; hero.root.scale.setScalar(hero.root.scale.x + (big - hero.root.scale.x) * Math.min(1, dt * 8));
  hero.ball.visible = p && k == 4; hero.g.visible = !(p && k == 4) && !(G.safe > 0 && Math.floor(t * 12) % 2 && t > 1.5 && !p && !out); hero.ball.rotation.x += dt * 14; hero.blade.visible = p && k == 0; hero.blade.rotation.y += dt * 30; if (k == 0) hero.tail.visible = !p; hero.beam.visible = p && k == 2; hero.beam.scale.x = hero.beam.scale.y = 1 + Math.sin(t * 60) * .3;
  const floor = land(H.x, H.z); me.shade.position.set(H.x, floor + .12, H.z); me.shade.scale.setScalar((big > 1 ? 2.6 : 1) / (1 + (H.y - floor) * .08)); me.bubble.visible = out; me.bubble.position.set(H.x, H.y + 1.1, H.z);
}
function view(dt, x, w, h) {                 // the third person camera, behind one player
  const z = me.zone, sky = z < 0 ? W.mid : places[z].sky, e = Math.min(1, dt * 1.6), dark = here().dark || 0; me.sky.lerp(skyA.set(sky[dark == 1 ? 0 : 1]).lerp(skyB.set(sky[0]), .45).convertSRGBToLinear(), e); me.night += (dark - me.night) * e;
  scene.background.copy(me.sky); scene.fog.color.copy(me.sky); night.material.opacity = me.night; night.position.set(H.x, 0, H.z);
  const big = me.big > 1, far = V.dist * (big ? 1.8 : 1), cx = Math.sin(V.yaw), cz = Math.cos(V.yaw), flat = Math.cos(V.tilt), up = Math.sin(V.tilt), hy = H.y + (big ? 4.5 : 1.9); let free = 1;
  for (let q = .25; q <= 1; q += .125) { const x = H.x - cx * flat * far * q, z = H.z - cz * flat * far * q, y = hy + up * far * q; if (solids.some(s => s.r > 1.5 && y < s.h && Math.hypot(s.x - x, s.z - z) < s.r + .4)) { free = Math.max(.22, q - .13); break; } } me.camK += (free - me.camK) * Math.min(1, dt * (free < me.camK ? 14 : 3));
  const L = far * me.camK; cam.position.set(H.x - cx * flat * L, hy + up * L, H.z - cz * flat * L); cam.position.y = Math.max(cam.position.y, land(cam.position.x, cam.position.z) + .7); look.set(H.x + cx * 2.5, hy + .5, H.z + cz * 2.5); if (shake > 0 && !calm) cam.position.y += Math.sin(t * 80) * .25; cam.lookAt(look);
  cam.aspect = w / h; cam.fov = w < h ? 74 : 62; cam.updateProjectionMatrix(); ren.setViewport(x, 0, w, h); ren.setScissor(x, 0, w, h); ren.render(scene, cam);
}
function draw(dt) {
  const w = innerWidth || 800, h = innerHeight || 500, pr = Math.min(devicePixelRatio || 1, two() ? 1.25 : 1.5); if (cv.dataset.s != w + 'x' + h + 'x' + pr) { cv.dataset.s = w + 'x' + h + 'x' + pr; ren.setPixelRatio(pr); ren.setSize(w, h, false); ren.setScissorTest(true); }
  const dist = o => Math.min(...players.map(p => near(p.H, o)));
  for (const p of players) { use(p.n); pose(dt); }
  for (const m of giants) { const d = dist(m), y = land(m.x, m.z); m.g.visible = m.shade.visible = d < 260 && !m.gone; m.shade.position.set(m.x, y + .15, m.z); if (!m.g.visible) continue; const b = Math.sin(t * 8), q = m.go ? 1 : .15; m.g.position.set(m.x, y + Math.abs(b) * .5 * q, m.z); m.g.rotation.y = m.a; m.body.rotation.z = m.dizzy > 0 ? Math.sin(t * 5) * .22 : b * .04 * q; if (m.body.userData.float) m.L.forEach((l, i) => { l.position.y = l.userData.y + Math.sin(t * 4 + i * 1.3) * .5; l.rotation.z = m.dizzy > 0 ? Math.sin(t * 9 + i) * .6 : Math.sin(t * 3 + i) * .15; }); else m.L.forEach((l, i) => l.rotation.x = (i % 2 ? b : -b) * .55 * q); }
  for (const o of pests) { const d = dist(o); o.g.visible = o.shade.visible = d < 120; if (!o.g.visible) continue; const y = land(o.x, o.z), w = Math.sin(t * (o.army ? 18 : 9) + o.hx); if (o.fly !== undefined) { const f = o.from, q = o.fly; o.g.position.set(f.x + (o.x - f.x) * q, f.y + (y - f.y) * q + Math.sin(q * PI) * (o.army ? 4 : 9), f.z + (o.z - f.z) * q); o.b.rotation.x = q * TAU; } else { o.g.position.set(o.x, y + (o.army ? Math.abs(w) * .3 : 0), o.z); o.b.rotation.x = o.army ? .22 : 0; } o.shade.position.set(o.x, y + .13, o.z); o.g.rotation.y = o.a; o.g.scale.set(o.flat ? 1.7 : 1.1, o.flat ? .12 : 1.1, o.flat ? 1.7 : 1.1); o.L[0].rotation.x = w * .7; o.L[1].rotation.x = -w * .7; o.b.rotation.z = w * .07; }
  stars.forEach((o, i) => { D.position.set(o.x, o.y + Math.sin(t * 3 + i) * .2, o.z); D.rotation.set(0, t * 2 + i, 0); D.scale.setScalar(o.got ? 0 : 1); D.updateMatrix(); starMesh.setMatrixAt(i, D.matrix); }); starMesh.instanceMatrix.needsUpdate = true;
  for (const p of portals) p.disc.rotation.z = -t * 2.2;
  for (const o of golds) { o.m.rotation.y = t * 1.5; o.m.position.y = Math.sin(t * 2 + o.i) * .4; }
  for (let i = 0; i < 140; i++) { const b = bits[i]; D.rotation.set(t * 5, t * 4, 0); if (b) { D.position.set(b.x, b.y, b.z); D.scale.setScalar(b.l * .5); bitMesh.setColorAt(i, b.c); } else D.scale.setScalar(0); D.updateMatrix(); bitMesh.setMatrixAt(i, D.matrix); } bitMesh.instanceMatrix.needsUpdate = true; bitMesh.instanceColor.needsUpdate = true;
  waveMesh.visible = wave > 0; if (wave > 0) { const q = 1 - wave / .4; waveMesh.scale.setScalar(.5 + q * waveR); waveMesh.material.opacity = 1 - q; }
  const each = two() ? Math.floor(w / 2) - 2 : w; players.forEach((p, i) => { use(i); view(dt, i ? w - each : 0, each, h); }); use(0);
  mapT -= dt; if (mapT <= 0) { mapT = .1; drawMap(); }
}
function drawMap() {   // north is up; places are slices
  const c = map, R0 = 70; c.clearRect(0, 0, 150, 150); c.save(); c.translate(75, 75); c.beginPath(); c.arc(0, 0, R0, 0, TAU); c.fillStyle = W.sea; c.fill(); const q = 66 / SIZE, P = (x, z) => [-x * q, -z * q];
  for (let i = 0; i < 6; i++) { const a = -PI / 2 - angleOf(i); c.fillStyle = places[i].map; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 64, a - PI / 6, a + PI / 6); c.fill(); }
  c.fillStyle = W.grass; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
  for (const p of portals) { const [x, y] = P(p.x, p.z); c.strokeStyle = '#6a35f0'; c.fillStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 3.5, 0, TAU); c.fill(); c.stroke(); }
  for (const m of giants) if (!m.gone) { const [x, y] = P(m.x, m.z); c.fillStyle = '#f0433a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.stroke(); }
  for (const o of golds) if (!o.got) { const [x, y] = P(o.x, o.z); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? 4 : 8.500; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffd23f'; c.fill(); }
  for (const p of players) { const [x, y] = P(p.H.x, p.H.z); c.save(); c.translate(x, y); c.rotate(-p.H.a); c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 7); c.lineTo(0, 3); c.lineTo(-6, 7); c.closePath(); c.fillStyle = two() ? p.n ? '#2458c4' : '#c22a22' : INK; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); c.fill(); c.restore(); }
  c.restore();
}

/* ---------- controls ---------- */
const act = (n, f) => { if (!players[n]) return; use(n); f(); use(0); };
addEventListener('keydown', e => {           // 1 player: Space, C, X. 2 players: player 2 has Enter to jump and Right Shift for power
  if (!G.open || G.mode != 'play') return; const k = e.key.toLowerCase(); if (k == ' ' || k == 'enter' || k == '/' || k.startsWith('arrow')) e.preventDefault(); keys[k] = true; if (e.repeat) return;
  if (k == ' ') act(0, jump); if (k == 'c' || k == 'e') act(0, slam); if (k == 'f' || k == 'x') act(0, power); if (k == 'shift' && !(two() && e.code == 'ShiftRight')) setLock(!lock);
  if (two()) { if (k == 'enter') act(1, jump); if (k == '/' || e.code == 'ShiftRight') act(1, power); }
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
const letGo = () => { for (const k in keys) keys[k] = false; stick.x = stick.y = 0; $('knob').style.transform = ''; }; addEventListener('blur', letGo);
/* Shift locks the mouse: then moving it turns the camera, with no button held (in 2 players it is player 1's camera).
   lock: 0 = off, 1 = the browser holds the mouse, 2 = the browser said no, so we hide the arrow and turn at the edges */
let lock = 0, mouseX = -1, lockAt = 0; const locked = p => lock && p.n == 0;
function setLock(on) {
  if (!on == !lock) return; lock = on ? 2 : 0; mouseX = -1; lockAt = performance.now(); document.body.classList.toggle('locked', !!on); beep(on ? 700 : 450, .08, 'triangle', .05);
  if (on) try { cv.requestPointerLock()?.catch?.(() => {}); } catch {} else if (document.pointerLockElement) document.exitPointerLock();
}
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement == cv) { if (lock) lock = 1; else document.exitPointerLock(); } else if (lock == 1) { setLock(false); if (G.open && G.mode == 'play') pause(); } });   // Esc lets go of the mouse and pauses
addEventListener('mousemove', e => { if (!lock || G.mode != 'play' || !players[0] || performance.now() - lockAt < 200) return;   // the first moment can jump
  const V = players[0].V, big = v => clamp(v, -120, 120); V.yaw -= big(e.movementX) * .0035; V.tilt = clamp(V.tilt + big(e.movementY) * .0025, -.05, 1.1); mouseX = e.clientX; });
let dragId = null, lx, ly, dv;
cv.addEventListener('pointerdown', e => { dragId = e.pointerId; dv = players[two() && e.clientX > innerWidth / 2 ? 1 : 0].V; lx = e.clientX; ly = e.clientY; try { cv.setPointerCapture(dragId); } catch {} });
cv.addEventListener('pointermove', e => { if (e.pointerId !== dragId || lock) return; dv.yaw -= (e.clientX - lx) * .0065; dv.tilt = clamp(dv.tilt + (e.clientY - ly) * .004, -.05, 1.1); lx = e.clientX; ly = e.clientY; dv.drag = 1.5; });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => dragId = null);
cv.addEventListener('wheel', e => { const V = players[two() && e.clientX > innerWidth / 2 ? 1 : 0].V; V.dist = clamp(V.dist + e.deltaY * .01, 5, 20); }, { passive: true });
const st = $('stick'); let sid = null; const moveStick = e => { const b = st.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / (r * .75), y = (e.clientY - b.top - r) / (r * .75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; stick.x = x; stick.y = -y; $('knob').style.transform = `translate(${x * 34}px,${y * 34}px)`; };
st.addEventListener('pointerdown', e => { sid = e.pointerId; try { st.setPointerCapture(sid); } catch {} moveStick(e); }); st.addEventListener('pointermove', e => e.pointerId === sid && moveStick(e)); for (const n of ['pointerup', 'pointercancel']) st.addEventListener(n, () => { sid = null; stick.x = stick.y = 0; $('knob').style.transform = ''; });

let last = 0, acc = 0;
function frame(n) { if (!G.open) { O.on = false; return; } requestAnimationFrame(frame); const dt = Math.min(.1, (n - last) / 1000 || 0); last = n; if (lock && G.mode != 'play') setLock(false); if (lock == 2 && mouseX >= 0) { const w = innerWidth, k = mouseX < w * .06 ? 1 : mouseX > w * .94 ? -1 : 0; players[0].V.yaw += k * 2.4 * dt; } if (G.mode == 'play') { acc += dt; while (acc >= 1 / 60 && G.mode == 'play') { step(1 / 60); acc -= 1 / 60; } hud(); } draw(dt); }
function start(d) { letGo(); O.back = []; G.open = true; reset(d); show('play'); document.activeElement?.blur(); banner(W.n ? 'World 2! Find 6 new gold stars!' : 'Find the 6 gold stars! Run there or jump in a portal!', 3800); chord(523, 784); if (!O.on) { O.on = true; last = performance.now(); requestAnimationFrame(frame); } }
const O = { back: [], next: 0, keys, step, draw, spot, get giants() { return giants; }, get golds() { return golds; }, get portals() { return portals; }, get places() { return places; }, get world() { return W.n; }, get solids() { return solids; }, addPest, use, get H() { return H; }, get V() { return V; }, get pests() { return pests; }, get players() { return players; },
  jump: (n = 0) => act(n, jump), slam: (n = 0) => act(n, slam), power: (n = 0) => act(n, power),
  snapshot: () => ({ world: W.n, hearts: G.hearts, stars: G.stars, squished: G.squished, got: golds.filter(o => o.got).map(o => o.i) }),
  start,
  stop() { G.open = false; letGo(); setLock(false); }, get lock() { return lock; } };
return O;
};
