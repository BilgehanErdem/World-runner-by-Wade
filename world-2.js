/* World 2: the second island. You go here when you find all 6 gold stars in World 1.
   open-world.js calls makeWorld2 with its building tools. Places are in order around the island.
   add(where, shape, colour, x, y, z, width, height, depth, turnX, turnY, turnZ) */
window.makeWorld2 = K => {
const { T, add, group, landmark, scatter, spot, face, legs, glow, col, solid, BOX, SPH, ROCK, CYL, CONE, PYR, HALF, INK, PI, TAU } = K;
const LAVA = glow('#ff6a1f'), HOT = glow('#ffc93c'), PUMPKIN = '#ff8a2b', two = [-1, 1], LIGHT = glow('#ffe27a');
const see = (c, o) => new T.MeshLambertMaterial({ color: col(c), transparent: true, opacity: o });
const torus = (r, tube, arc = TAU) => new T.TorusGeometry(r, tube, 8, 26, arc);
const cut = new T.CylinderGeometry(.34, 1, 1, 14);   // a cone with the top cut off

const places = [
  { name: 'Volcano Land', who: 'The volcano', hi: 'Lava blobs are too hot to slam! Use your power!', sky: ['#e8542f', '#ffb066'], ground: ['#6e4a48'], floor: '#7d5550', path: '#c99a78', beach: 0, map: '#a34a3a', gold: 142, spiky: true, ouch: 'Too hot!', tune: [0, 1, 5, 7, 8, 7, 5, 1] },
  { name: 'Candy Land', who: 'The monster cupcake', hi: 'The giant cupcake wants to eat YOU!', sky: ['#ff9fd6', '#ffe6f4'], ground: ['#ffc4e4'], floor: '#ffc9e6', path: '#fff3d6', map: '#ff8fcb', gold: 146, tune: [0, 4, 7, 12, 11, 7, 9, 7] },
  { name: 'Under the Sea', who: 'King Clompo', hi: 'You can float! King Clompo spits out his silly friends!', sky: ['#1285c9', '#6fdcea'], ground: ['#e9d79a'], floor: '#ecd99c', path: '#fff0c0', map: '#37b6d9', gold: 150, low: true, tune: [0, 7, 9, 7, 4, 7, 2, 4] },
  { name: 'Dino Valley', who: 'The T. rex', hi: 'Run! The T. rex is hungry!', sky: ['#59c08a', '#fff0ae'], ground: ['#9cc451'], floor: '#9cc451', path: '#e2c486', map: '#8fd14f', gold: 146, tune: [0, 3, 0, 5, 7, 5, 3, 0] },
  { name: 'Spooky Town', who: 'The giant pumpkin', hi: 'Boo! The pumpkin woke up!', sky: ['#24124d', '#7a3fb0'], ground: ['#5a5380'], floor: '#5d5685', path: '#a79bc9', beach: 0, map: '#5b4b9e', gold: 146, dark: .85, tune: [0, 3, 6, 9, 8, 6, 3, 1] },
  { name: 'Robot City', who: 'The mega robot', hi: 'Beep boop! The mega robot sees you!', sky: ['#3f7fd6', '#c9ecff'], ground: ['#a9b8cc'], floor: '#a9b8cc', path: '#5f6d86', beach: 0, map: '#c4d2e3', gold: 148, tune: [0, 0, 7, 7, 10, 10, 7, 5] },
];

function build() {
  // Volcano Land
  landmark(0, 180, 0, 27, 40, g => {
    add(g, cut, '#5b3a3c', 0, 19, 0, 34, 40, 34); add(g, CYL, LAVA, 0, 38.8, 0, 10.8, 1, 10.8); add(g, SPH, HOT, 0, 39, 0, 6, 2.5, 6);
    for (const [a, w] of [[0, 4], [.7, 2.4], [-.8, 2.8]]) { const s = group(g); s.rotation.y = a; add(s, BOX, LAVA, 0, 19.5, 22.9, w, 46, 1.2, -.51); }
    for (let i = 0; i < 6; i++) add(g, ROCK, i % 2 ? '#8b6f6c' : '#a78c86', Math.sin(i) * 5, 46 + i * 4.5, Math.cos(i * 2) * 4, 4 + i * .8);
  });
  scatter(0, 30, 1.6, 4, [[ROCK, '#4c3236', 0, 1, 0, 2, 2.6, 1.9], [ROCK, '#65474a', 1.5, .6, .8, 1.1, 1.3, 1.1]], [.7, 1.6]);
  scatter(0, 16, 0, 0, [[CYL, '#4c3236', 0, .22, 0, 4.6, .1, 4.2], [CYL, LAVA, 0, .3, 0, 3.9, .1, 3.5], [SPH, HOT, 1, .3, .6, .8, .4, .8]], [.6, 1.3]);
  scatter(0, 14, .5, 6, [[CYL, '#3b282c', 0, 2.5, 0, .4, 5.4, .4], [CYL, '#3b282c', .9, 4, 0, .2, 2.6, .2, 0, 0, -.8], [CYL, '#3b282c', -.8, 3.4, 0, .2, 2.2, .2, 0, 0, .8]]);
  // Candy Land
  landmark(1, 178, 0, 20, 36, g => {         // a birthday cake castle
    [[19, 11, '#fff3d6', '#ff6fb1'], [13.5, 10, '#ffb3d9', '#ffffff'], [8, 9, '#fff3d6', '#8fe3d0']].reduce((y, [r, h, c, ice]) => { add(g, CYL, c, 0, y + h / 2, 0, r, h, r); add(g, CYL, ice, 0, y + h, 0, r + .5, 1.8, r + .5); for (let i = 0; i < 16; i++) add(g, SPH, ice, Math.sin(i * TAU / 16) * r, y + h - 1.2, Math.cos(i * TAU / 16) * r, 1.5, 2.2, 1.1); return y + h; }, 0);
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5, x = Math.sin(a) * 5, z = Math.cos(a) * 5; add(g, CYL, i % 2 ? '#7fd4ff' : '#ff6fb1', x, 33.5, z, .6, 6, .6); add(g, SPH, HOT, x, 37.4, z, .7, 1.2, .7); } add(g, BOX, '#8a4a34', 0, 4, 18.6, 7, 8, 2);
  });
  scatter(1, 26, .5, 8, [[CYL, '#ffffff', 0, 2.6, 0, .22, 5.6, .22], [CYL, ['#ff5fa2', '#7fd4ff', '#ffd23f', '#9be86a'], 0, 6.4, 0, 1.9, .6, 1.9, PI / 2], [torus(1.05, .2), '#ffffff', 0, 6.4, 0, 1, 1, 2]]);
  scatter(1, 20, .5, 6, [[CYL, '#ffffff', 0, 2.3, 0, .42, 4.8, .42], ...[.8, 2, 3.2, 4.4].map(y => [CYL, '#f0433a', 0, y, 0, .46, .5, .46, 0, 0, .3]), [torus(1, .42, PI), '#f0433a', 1, 4.6, 0]]);
  scatter(1, 26, 1.3, 2.2, [[HALF, ['#ff5fa2', '#7be0c0', '#ffd23f', '#b98cff', '#ff8a5b'], 0, 0, 0, 1.7, 2.1, 1.7], [CYL, '#ffffff', 0, .2, 0, 1.75, .3, 1.75]], [.7, 1.4]);
  // Under the Sea
  landmark(2, 176, 0, 13, 22, g => {         // a yellow submarine
    add(g, SPH, '#ffd23f', 0, 9, 0, 19, 8, 8); add(g, CYL, '#ffb52e', 0, 17, 0, 4.4, 6, 4.4); add(g, CYL, '#f0433a', 0, 20, 0, 4.8, 1, 4.8); add(g, CYL, '#8a97ad', 1.5, 23.5, 0, .5, 7, .5); add(g, BOX, '#8a97ad', 1.5, 27, 1, 1, 1, 2.6);
    for (const x of [-9, -3, 3, 9]) { const z = 7.7 * Math.sqrt(1 - x * x / 361); add(g, CYL, '#f0433a', x, 9.5, z, 2.1, .8, 2.1, PI / 2); add(g, CYL, '#bff0ff', x, 9.5, z + .3, 1.5, .8, 1.5, PI / 2); }
    for (let i = 0; i < 4; i++) add(g, BOX, '#f0433a', -19.5, 9, 0, .7, 11, 1.8, i * PI / 4); add(g, BOX, '#ffb52e', -15, 9, 0, 5, 12, .8);
  });
  for (const [r, q] of [[128, 50], [118, -52]]) landmark(2, r, q, 4, 9, g => { add(g, HALF, '#ff9fb8', 0, 0, 0, 5, 3, 4); add(g, HALF, '#ffc2d2', 0, 2.4, -2.4, 5, 5, 1.6, -.4); add(g, SPH, '#ffffff', 0, 3.4, .6, 1.4); });
  const bubble = see('#d8fbff', .5);
  scatter(2, 30, .8, 6, [[CYL, ['#ff6f91', '#ff9a4d', '#c77dff', '#ffd23f'], 0, 1.6, 0, .5, 3.6, .5], ...[[.9, 3, -.7], [-.9, 2.5, .8]].flatMap(([x, y, a]) => [[CYL, ['#ff6f91', '#ff9a4d', '#c77dff', '#ffd23f'], x, y, 0, .35, 2.4, .35, 0, 0, a], [SPH, ['#ff6f91', '#ff9a4d', '#c77dff', '#ffd23f'], x * 1.8, y + .9, 0, .55]]), [SPH, ['#ff6f91', '#ff9a4d', '#c77dff', '#ffd23f'], 0, 3.6, 0, .75]], [.8, 1.7]);
  scatter(2, 34, 0, 0, [[CONE, '#2fae6b', 0, 3, 0, .5, 7, .3, 0, 0, .1], [CONE, '#48c98a', .8, 2.2, .3, .4, 5, .3, 0, 0, -.16], [CONE, '#23905a', -.7, 1.8, -.2, .4, 4.2, .3, 0, 0, .2]]);
  scatter(2, 22, 0, 0, [[SPH, bubble, 0, 5, 0, 1], [SPH, bubble, 1.4, 8, .5, .6], [SPH, bubble, -.6, 11, -.4, .8]]);
  // Dino Valley
  landmark(3, 178, 0, 0, 0, g => {           // giant dinosaur bones you can run through
    const b = '#fff6dc'; add(g, CYL, b, 0, 19, -8, 1.3, 44, 1.3, PI / 2); for (let i = 0; i < 6; i++) { const r = 12 - Math.abs(i - 2) * 1.6; add(g, torus(1, .075, PI), b, 0, 19 - r, 8 - i * 6, r, r, r); for (const s of two) add(g, CYL, b, s * r, (19 - r) / 2, 8 - i * 6, r * .075, 19 - r, r * .075); }
    add(g, ROCK, b, 0, 20, 19, 6, 5, 7); add(g, BOX, b, 0, 14.6, 22, 7, 2, 8, .15); for (const s of two) { add(g, SPH, INK, s * 3.4, 21.5, 23, 1.7, 1.9, 1.4); for (let i = 0; i < 4; i++) add(g, CONE, '#ffffff', s * 3, 17, 19 + i * 2, .6, 2, .6, PI); }
  });
  for (let i = 0; i < 6; i++) for (const s of two) { const q = spot(3, 170 + i * 6, s * (12 - Math.abs(i - 2) * 1.6)); solid({ x: q.x, z: q.z, r: 1, h: 14 }); }
  scatter(3, 30, .8, 10, [[CYL, '#7a5230', 0, 3.6, 0, .6, 7.6, .6, 0, 0, .06], ...[0, 1, 2, 3, 4, 5].map(i => [SPH, i % 2 ? '#2f9e58' : '#46b04a', Math.sin(i * TAU / 6) * 2.2, 7.2, Math.cos(i * TAU / 6) * 2.2, .7, .25, 2.5, .35, i * TAU / 6, 0])], [.8, 1.4]);
  scatter(3, 34, 0, 0, [0, 1, 2, 3, 4].map(i => [CONE, i % 2 ? '#3a9b4b' : '#57b84f', Math.sin(i * TAU / 5) * .8, 1, Math.cos(i * TAU / 5) * .8, .45, 2.8, .2, .7, i * TAU / 5, 0]));
  scatter(3, 14, 1.8, 2, [[torus(1.7, .5), '#9a6b3c', 0, .4, 0, 1, 1, 1, PI / 2], [SPH, '#fff3d6', -.6, 1, 0, .7, 1, .7], [SPH, '#c9f0d8', .7, .9, .3, .65, .9, .65], [SPH, '#ffd9c2', 0, .9, -.8, .65, .9, .65]]);
  // Spooky Town
  landmark(4, 178, 0, 16, 32, g => {         // the haunted house
    add(g, BOX, '#4b3a78', 0, 9, 0, 24, 18, 17); add(g, PYR, '#2a1f4d', 0, 23, 0, 20, 11, 15); add(g, BOX, '#5a4790', -11, 14, 5, 7, 28, 7); add(g, PYR, '#2a1f4d', -11, 33, 5, 6.4, 11, 6.4); add(g, BOX, INK, 1, 4.5, 8.6, 5, 9, .6); add(g, BOX, '#3a2d63', 1, .8, 10.5, 8, 1.6, 4);
    for (const [x, y, z] of [[-4.5, 12, 8.6], [2, 13, 8.6], [8.5, 12, 8.6], [8.5, 5, 8.6], [-11, 21, 8.6], [-11, 10, 8.6]]) { add(g, BOX, LIGHT, x, y, z, 2.8, 3.8, .5); add(g, BOX, INK, x, y, z + .3, .3, 3.8, .3); add(g, BOX, INK, x, y, z + .3, 2.8, .3, .3); }
  });
  add(landmark(4, 212, 40, 0, 0, () => {}), SPH, glow('#fff3c4'), 0, 62, 0, 11);
  scatter(4, 30, .9, 3, [[BOX, '#9a97b8', 0, 1.1, 0, 1.7, 2.4, .5], [CYL, '#9a97b8', 0, 2.3, 0, .85, .5, .85, PI / 2], [BOX, '#5d5a80', 0, 1.8, .3, .9, .22, .1], [BOX, '#5d5a80', 0, 1.9, .3, .22, .9, .1]]);
  scatter(4, 28, .6, 8, [[CYL, '#2c2142', 0, 3, 0, .5, 6.4, .5], [CYL, '#2c2142', 1.2, 5.6, 0, .24, 3.6, .24, 0, 0, -.8], [CYL, '#2c2142', -1.2, 5, .2, .24, 3.4, .24, 0, 0, .9], [CYL, '#2c2142', .2, 6.6, -.7, .2, 2.8, .2, -.6]], [.8, 1.5]);
  scatter(4, 24, .8, 1.6, [[SPH, PUMPKIN, 0, .7, 0, 1, .8, 1], [CYL, '#3f7d3a', 0, 1.6, 0, .14, .5, .14], [BOX, LIGHT, .35, .85, .85, .25, .25, .25], [BOX, LIGHT, -.35, .85, .85, .25, .25, .25], [BOX, LIGHT, 0, .5, .9, .7, .18, .25]], [.8, 1.6]);
  // Robot City
  landmark(5, 178, 0, 9, 60, g => { add(g, CYL, '#8fa2bd', 0, 22, 0, 4.6, 44, 4.6); add(g, SPH, '#e8f3ff', 0, 47, 0, 13, 4.5, 13); add(g, CYL, '#ff5a52', 0, 47, 0, 13.4, 1.2, 13.4); add(g, HALF, see('#7fe0ff', .6), 0, 49, 0, 8, 7, 8); add(g, CYL, '#5f6d86', 0, 60, 0, .5, 12, .5); add(g, SPH, glow('#ff5a52'), 0, 66, 0, 1.6); for (const y of [10, 20, 30]) add(g, torus(6, .6), LIGHT, 0, y, 0, 1, 1, 1, PI / 2); add(g, CYL, '#5f6d86', 0, 1.5, 0, 9, 3.6, 9); });
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i * 3 + j * 5) % 4 ? '#3d5a8c' : '#ffe27a'; x.fillRect(3 + i * 16, 3 + j * 16, 10, 10); } const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; const wall = new T.MeshLambertMaterial({ map: tx }); wall.color = col('#cfe0f5');
  scatter(5, 22, 5, 22, [[BOX, wall, 0, 10, 0, 7.5, 21, 7.5], [BOX, '#5f6d86', 0, 20.8, 0, 8.2, .9, 8.2], [CYL, '#5f6d86', 1.8, 23, 1.5, .2, 4.4, .2], [SPH, glow('#ff5a52'), 1.8, 25.3, 1.5, .5]], [.6, 1.3]);
  scatter(5, 26, .4, 7, [[CYL, '#5f6d86', 0, 3, 0, .22, 6.4, .22], [BOX, '#5f6d86', .8, 6.1, 0, 2, .25, .3], [SPH, LIGHT, 1.6, 5.8, 0, .55]]);
  scatter(5, 22, 1.3, 2, [[torus(1.1, .5), ['#ff8a3d', '#ffd23f', '#5fd0ff'], 0, .5, 0, 1, 1, 1.4, PI / 2], ...[0, 1, 2, 3].map(i => [BOX, ['#ff8a3d', '#ffd23f', '#5fd0ff'], 0, .5, 0, 3.9, .8, .6, 0, i * PI / 4, 0])]);
}

/* ---------- giants: about 9 tall, they look towards +z ---------- */
const big = [
  b => { const g = group(b, 0, 1, 0); add(g, cut, '#6b4448', 0, 5, 0, 4.8, 8.6, 4.8); add(g, CYL, LAVA, 0, 9.2, 0, 1.75, .5, 1.75); for (const [a, l] of [[.9, 5], [-.8, 6], [2.6, 7], [3.7, 5]]) { const s = group(g); s.rotation.y = a; add(s, BOX, LAVA, 0, 9.2 - l / 2, 1.75 + l * .19, .9, l, .4, -.36); } for (let i = 0; i < 5; i++) add(g, SPH, i % 2 ? LAVA : HOT, Math.sin(i * 2.5) * 1.1, 9.8 + i * .55, Math.cos(i * 2.5) * 1, .8 - i * .08); const f = group(g, 0, 5, 3.15); f.rotation.x = -.36; face(f, .8, .1, 1.6); return legs(b, '#4c3236', '#33211f', 2, 1.9, .75); },
  g => { add(g, new T.CylinderGeometry(3.6, 2.5, 4.4, 18), '#ff6fb1', 0, 3.4, 0); for (let i = 0; i < 12; i++) add(g, BOX, '#ffb3d9', Math.sin(i * TAU / 12) * 3.1, 3.4, Math.cos(i * TAU / 12) * 3.1, .5, 4.3, .3, -.24, 0, 0).rotation.set(0, i * TAU / 12, 0); [[4.1, 6, 1.7], [3.2, 7.8, 1.5], [2.1, 9.3, 1.3]].forEach(([r, y, h]) => add(g, SPH, '#fff3e0', 0, y, 0, r, h, r)); for (let i = 0; i < 16; i++) add(g, BOX, ['#7fd4ff', '#ffd23f', '#9be86a', '#b98cff'][i % 4], Math.sin(i * 2.4) * (3.7 - i % 3 * .6), 6.8 + i % 3 * 1.3, Math.cos(i * 2.4) * (3.7 - i % 3 * .6), .22, .22, .8, i, i); add(g, SPH, '#f0433a', 0, 11, 0, 1.1); add(g, CYL, '#3f7d3a', .3, 12.3, 0, .1, 1.3, .1, 0, 0, -.4); face(g, 6, 3.95, 1.7); return legs(g, '#c9853f', '#8a4a34', 1.3, 1.5, .5); },
  g => {                                     // King Clompo: a big grumpy clam with a crown. His shell is wide open
    const shell = (p, c, d) => { add(p, HALF, c, 0, 0, 0, 4.4, 3, 3.9); for (let i = -3; i < 4; i++) { const r = group(p); r.rotation.y = i * .42; add(r, SPH, d, 0, 1.3, 2.3, .4, .5, 1.75, .75); } };
    const low = group(g, 0, 4.6, 0); low.rotation.x = PI; low.rotation.y = PI; shell(low, '#7b4fd0', '#a27bf0');
    const top = group(g, 0, 5, -3); top.rotation.x = -1.05; const lid = group(top, 0, 0, 3.6); add(lid, SPH, '#7b4fd0', 0, .35, 0, 4.7, 1.1, 4.2); add(lid, SPH, '#ffb3d0', 0, -.1, .1, 4.1, 1, 3.6);
    for (let i = -4; i < 5; i++) add(lid, SPH, i % 2 ? '#a27bf0' : '#7b4fd0', Math.sin(i * .36) * 4.4, .3, Math.cos(i * .36) * 3.9, .95, .8, .95);
    add(g, SPH, '#ff9fc4', 0, 4.7, -.2, 4, 1, 3.5); add(g, SPH, '#ffc2d8', 0, 5.8, -.4, 2.7, 2.5, 2); face(g, 6.8, 1.5, 1.5, 1.2);
    for (let i = -3; i < 4; i++) add(g, SPH, '#ffffff', i * 1.05, 5, 3.4 - i * i * .17, .42);
    const crown = group(g, 0, 8.4, -.3); add(crown, CYL, '#ffc93c', 0, 0, 0, 1.5, .9, 1.5); for (let i = 0; i < 6; i++) add(crown, CONE, '#ffc93c', Math.sin(i * TAU / 6) * 1.2, .9, Math.cos(i * TAU / 6) * 1.2, .4, 1.2, .4);
    return legs(g, '#ff9fc4', '#3bb8a8', 1.6, 2.2, .7);
  },
  g => { add(g, SPH, '#c96a35', 0, 5, -.6, 2.6, 3, 3); add(g, SPH, '#f3c98a', 0, 4.7, .5, 2, 2.5, 2.3); add(g, SPH, '#c96a35', 0, 7.4, .8, 1.7, 2.4, 1.7, .4); add(g, SPH, '#c96a35', 0, 9.2, 1.9, 2.3, 1.9, 2.8); face(g, 9.7, 4.1, 1.25, 1.35); for (const s of two) { add(g, SPH, '#a9532a', s * 2.1, 5.8, 1.8, .35, .4, 1.1, .5); add(g, CONE, '#fff3d6', s * 2.1, 5.3, 2.8, .2, .6, .2, 2); } add(g, CONE, '#c96a35', 0, 4, -5, 1.6, 7, 1.5, -PI / 2 - .12); for (let i = 0; i < 6; i++) add(g, CONE, '#7d3a1e', 0, 10.6 - i * 1.2, -.2 - i * .75, .4, 1.3, .7, -.9); return legs(g, '#c96a35', '#7d3a1e', 1.6, 2.6, 1); },
  g => { for (let i = 0; i < 8; i++) add(g, SPH, i % 2 ? '#f07a1c' : PUMPKIN, Math.sin(i * TAU / 8) * 1.8, 5.4, Math.cos(i * TAU / 8) * 1.8, 2.4, 3.8, 2.4); add(g, CYL, '#3f7d3a', .2, 9.7, 0, .5, 1.8, .5, 0, 0, -.25); add(g, SPH, '#57b84f', 1.5, 9.1, .3, 1.5, .2, .8, 0, 0, -.3); for (const s of two) { add(g, PYR, LIGHT, s * 1.5, 6.6, 3.85, 1, 1.5, .4); add(g, BOX, INK, s * 1.5, 7.8, 3.8, 1.9, .35, .5, 0, 0, s * .4); } add(g, PYR, LIGHT, 0, 5.5, 4.2, .45, .7, .3); add(g, SPH, LIGHT, 0, 4, 3.9, 2.3, .85, .5); for (let i = -2; i < 3; i++) add(g, BOX, PUMPKIN, i * .85, 4 + (i % 2 ? .45 : -.45), 4.25, .5, .6, .4); return legs(g, '#3f7d3a', '#2a5a2c', 1.7, 1.9, .5); },
  g => { add(g, BOX, '#8fa2bd', 0, 4.4, 0, 5.4, 4.2, 3.6); add(g, BOX, '#e8f3ff', 0, 4.5, 1.8, 3.4, 2.4, .3); for (let i = 0; i < 3; i++) add(g, SPH, [glow('#ff5a52'), LIGHT, glow('#5fe08a')][i], i - 1, 5, 2, .32); add(g, BOX, '#ff8a3d', 0, 3.8, 2, 2.4, .4, .2); add(g, BOX, '#a9bcd6', 0, 8.6, 0, 4.6, 3.6, 3.4); face(g, 9.2, 1.75, 1.3); for (const s of two) { add(g, CYL, '#5f6d86', s * 2.7, 8.6, 0, .8, .9, .8, 0, 0, PI / 2); add(g, CYL, '#5f6d86', s * 3.5, 4.6, .6, .6, 3.6, .6, -.5); add(g, SPH, '#ff8a3d', s * 3.5, 3, 1.7, 1); add(g, SPH, '#ff8a3d', s * 3.2, 6.1, 0, 1); } add(g, CYL, '#5f6d86', 0, 11.2, 0, .18, 1.8, .18); add(g, SPH, glow('#ff5a52'), 0, 12.3, 0, .5); return legs(g, '#5f6d86', '#ff8a3d', 1.5, 2.3, .75); },
];
/* ---------- little monsters ---------- */
const pest = [
  g => { add(g, SPH, LAVA, 0, 1.1, 0, .75, .7, .7); add(g, SPH, HOT, .1, 1.75, -.05, .42, .5, .42); add(g, CONE, HOT, .1, 2.35, -.05, .24, .7, .24); face(g, 1.3, .58, .48); return ['#5b3a3c', '#5b3a3c']; },
  g => { const c = '#ff4f6e'; add(g, SPH, c, 0, 1.05, 0, .58, .62, .45); add(g, SPH, c, 0, 1.85, 0, .52, .48, .44); for (const s of two) { add(g, SPH, c, s * .38, 2.25, 0, .2); add(g, SPH, c, s * .58, 1.25, .2, .2, .2, .34); } face(g, 1.95, .36, .38); return [c, c]; },
  [                                          // the five friends King Clompo spits out
    g => { const c = '#a6f06a'; add(g, HALF, c, 0, 1.35, 0, .85, .95, .8); add(g, CYL, '#7fd048', 0, 1.33, 0, .88, .14, .83); for (let i = 0; i < 6; i++) add(g, CYL, i % 2 ? '#d9ffb8' : c, Math.sin(i * TAU / 6) * .55, .9, Math.cos(i * TAU / 6) * .5, .08, .9, .08, 0, 0, i % 2 ? .2 : -.2); for (const [x, y, z] of [[-.4, 2.05, .3], [.3, 2.2, .1], [.05, 2.0, -.5]]) add(g, SPH, '#ff7fd0', x, y, z, .16); face(g, 1.8, .66, .4); return [c, '#7fd048']; },        // Wobbles the jellyfish
    g => { const c = '#ff9a3d', d = '#2fc4b2'; add(g, SPH, c, 0, 1.1, 0, .45, .75, .42); add(g, SPH, '#ffe0a8', 0, 1.05, .16, .32, .6, .32); add(g, SPH, c, 0, 2, .1, .44, .42, .46); add(g, CYL, c, 0, 1.75, .62, .14, .55, .14, PI / 2); for (let i = 0; i < 5; i++) add(g, CONE, d, 0, 2.5 - i * .38, -.28 - (i ? .1 : 0), .13, .4, .13, -.7); for (const s of two) add(g, SPH, d, s * .48, 1.2, -.1, .3, .36, .07, 0, s * .5); face(g, 2.12, .42, .36); return [c, d]; },        // Zigzag the seahorse
    g => { const c = '#4f8df5'; add(g, SPH, c, 0, .95, .25, .6, .5, .5); for (const [y, r, z] of [[1.2, .8, -.35], [1.75, .58, -.5], [2.2, .36, -.6], [2.52, .18, -.65]]) add(g, SPH, y == 1.75 || y > 2.5 ? '#ff8fb0' : '#fff0d0', 0, y, z, r, r * .8, r); for (const s of two) { add(g, SPH, c, s * .8, 1.05, .6, .3, .36, .24); add(g, CONE, '#fff', s * .8, 1.3, .6, .1, .3, .2, PI); } face(g, 1.25, .66, .42); return [c, '#2f62c9']; },        // Tuck the hermit crab
    g => { const c = '#9fb4d8'; add(g, SPH, c, 0, 1.25, 0, .8, .7, .75); add(g, SPH, '#f3f7ff', 0, 1.05, .14, .68, .52, .66); add(g, CONE, '#ffd23f', 0, 2.25, .3, .13, 1.2, .13, .3); for (const s of two) { add(g, SPH, '#7d93bd', s * .85, 1.1, .1, .34, .12, .24, 0, 0, -s * .5); add(g, SPH, '#7d93bd', s * .3, 1.5, -.95, .34, .1, .22, 0, s * .6); } face(g, 1.45, .66, .44); return ['#7d93bd', '#7d93bd']; },        // Poke the baby narwhal
    g => { const c = '#6a3f8f'; add(g, SPH, c, 0, 1.2, 0, .82, .78, .7); add(g, CONE, '#c95fb0', 0, 1.2, -.85, .5, .6, .14, PI / 2); add(g, CONE, '#c95fb0', 0, 2, -.25, .16, .6, .4, -.5); add(g, CYL, '#c95fb0', 0, 2.2, .3, .05, .8, .05, .5); add(g, SPH, LIGHT, 0, 2.55, .6, .24); face(g, 1.4, .62, .5, 1.2); return ['#c95fb0', '#6a3f8f']; },        // Glimmer the lantern fish
  ],
  g => { add(g, SPH, '#fff3d6', 0, 1, 0, .66, .72, .6); for (let i = 0; i < 6; i++) add(g, CONE, '#fff3d6', Math.sin(i * TAU / 6) * .5, 1.5, Math.cos(i * TAU / 6) * .45, .2, .4, .2); add(g, SPH, '#5fbf5a', 0, 1.8, .05, .48, .45, .5); add(g, SPH, '#ffb0a0', .4, .9, .45, .14); face(g, 1.95, .46, .36); return ['#5fbf5a', '#3a8a40']; },
  g => { const c = '#f4f0ff'; add(g, SPH, c, 0, 1.6, 0, .7, .75, .6); add(g, CYL, c, 0, 1.1, 0, .7, 1, .6); for (let i = 0; i < 6; i++) add(g, SPH, c, Math.sin(i * TAU / 6) * .5, .6, Math.cos(i * TAU / 6) * .42, .24, .3, .24); for (const s of two) add(g, SPH, c, s * .78, 1.4, .3, .18, .2, .4); face(g, 1.75, .5, .45); return [c, c]; },
  g => { add(g, BOX, '#5fd0ff', 0, 1.05, 0, 1.05, .9, .8); add(g, BOX, '#e8f3ff', 0, 1.85, 0, .95, .7, .75); add(g, CYL, '#5f6d86', 0, 2.4, 0, .05, .5, .05); add(g, SPH, glow('#ff5a52'), 0, 2.7, 0, .15); for (const s of two) add(g, SPH, '#ff8a3d', s * .68, 1.1, .25, .2); face(g, 1.95, .4, .38); return ['#5f6d86', '#ff8a3d']; },
];
return { places, big, pest, build, grass: '#8fe0bf', sea: '#a066f0', mid: ['#b99bff', '#ffe3f1'] };
};
