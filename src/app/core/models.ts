import {
  AmbientLight, BufferGeometry, CanvasTexture, CatmullRomCurve3, ConeGeometry, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry,
  Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Path, PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';

/** Une scène 3D par section (`data-form`) ; `p` est l'avancée du défilement dans la section, de 0 à 1. */
export interface Model { group: Group; update(t: number, p: number): void }

const AMBER = '#ff9f1c', HONEY = '#ffbf69', FROST = '#cbf3f0', SEA = '#2ec4b6', DEEP = '#0a3f42', INK = '#0c2b30', WHITE = '#ffffff';
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const paint = (color: string) => new MeshStandardMaterial({ color, roughness: 0.5 });
const amber = paint(AMBER), honey = paint(HONEY), frost = paint(FROST), sea = paint(SEA), deepSea = paint('#14676a'), frostDark = paint('#8fe3da'), ink = paint(INK), white = paint(WHITE);

const add = <T extends Mesh | Group>(parent: Group, child: T, x = 0, y = 0, z = 0): T => { child.position.set(x, y, z); parent.add(child); return child; };

/** Position à l'écran : `r` vers la droite, `u` vers le haut, `near` vers la caméra isométrique. */
const onScreen = (r: number, u: number, near = 0) => new Vector3(r * 0.707 - u * 0.408 + near, u * 0.816 + near, -r * 0.707 - u * 0.408 + near);

/** Orientation d'un objet qui regarde la caméra. */
const FACING = (() => { const o = new Object3D(); o.lookAt(1, 1, 1); return o.quaternion; })();
/** Échelle jamais nulle, pour garder des matrices inversibles. */
const grow = (o: Object3D, k: number) => o.scale.setScalar(Math.max(0.001, k));

const ball = (r: number, material: MeshStandardMaterial) => new Mesh(new SphereGeometry(r, 48, 32), material);
const tube = (points: Vector3[], r: number, material: MeshStandardMaterial, segments = 96) => new Mesh(new TubeGeometry(new CatmullRomCurve3(points), segments, r, 12), material);

/** Disque horizontal aux arêtes adoucies : un profil tourné autour de l'axe. */
function disc(r: number, h: number, material: MeshStandardMaterial): Mesh {
  const b = Math.min(0.3, h / 2);
  const rim = Array.from({ length: 9 }, (_, n) => { const a = (n / 8) * (Math.PI / 2); return new Vector2(r - b + Math.sin(a) * b, h / 2 - b + Math.cos(a) * b); });
  const profile = [new Vector2(0, h / 2), ...rim, ...rim.map((v) => new Vector2(v.x, -v.y)).reverse(), new Vector2(0, -h / 2)].reverse();
  return new Mesh(new LatheGeometry(profile, 96), material);
}

/** Buste stylisé : un client, un marchand ou un conseiller. */
function person(body: MeshStandardMaterial, head: MeshStandardMaterial): Group {
  const group = new Group();
  add(group, new Mesh(new SphereGeometry(1.1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.7, 1), body));
  add(group, ball(0.78, head), 0, 2.35, 0);
  return group;
}

/** Bloc centré aux angles arrondis (rayon `r`) et aux arêtes adoucies. */
function block(w: number, h: number, d: number, r: number, material: MeshStandardMaterial): Mesh {
  const b = Math.min(0.14, d / 3, r * 0.6), x = w / 2 - b, y = h / 2 - b, c = r - b;
  const shape = new Shape().moveTo(-x + c, -y).lineTo(x - c, -y).quadraticCurveTo(x, -y, x, -y + c).lineTo(x, y - c).quadraticCurveTo(x, y, x - c, y)
    .lineTo(-x + c, y).quadraticCurveTo(-x, y, -x, y - c).lineTo(-x, -y + c).quadraticCurveTo(-x, -y, -x + c, -y);
  const geometry = new ExtrudeGeometry(shape, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 12 });
  return new Mesh(geometry.translate(0, 0, b - d / 2), material);
}

/** Face imprimée, dessinée en haute définition ; l'unité du dessin est celle de la scène, origine au centre. */
function print(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Mesh {
  const DENSITY = 110, canvas = document.createElement('canvas');
  canvas.width = w * DENSITY; canvas.height = h * DENSITY;
  const c = canvas.getContext('2d')!, map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
  const render = () => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(DENSITY, 0, 0, DENSITY, canvas.width / 2, canvas.height / 2);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.lineCap = c.lineJoin = 'round';
    draw(c);
    map.needsUpdate = true;
  };
  render();
  void document.fonts.load('800 40px "Archivo Variable"').then(render, () => undefined);
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true }));
}
const fill = (c: CanvasRenderingContext2D, color: string | CanvasGradient, x: number, y: number, w: number, h: number, r: number) => {
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
};
const text = (c: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color: string) => {
  c.fillStyle = color; c.font = `800 ${size}px "Archivo Variable", system-ui, sans-serif`; c.fillText(value, x, y);
};
const waves = (c: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
  c.strokeStyle = color; c.lineWidth = size * 0.22;
  for (let n = 1; n < 4; n++) { c.beginPath(); c.arc(x, y, size * n * 0.45, -0.75, 0.75); c.stroke(); }
};

/** Pièce de face, avec son listel et le signe donné. */
function coin(draw: (c: CanvasRenderingContext2D) => void): Group {
  const group = new Group();
  add(group, new Mesh(new CylinderGeometry(1.9, 1.9, 0.5, 64).rotateX(Math.PI / 2), amber));
  add(group, new Mesh(new TorusGeometry(1.75, 0.17, 16, 64), honey), 0, 0, 0.25);
  add(group, print(3, 3, draw), 0, 0, 0.27);
  return group;
}

const tick = () => coin((c) => { c.strokeStyle = INK; c.lineWidth = 0.42; c.beginPath(); c.moveTo(-0.75, 0.05); c.lineTo(-0.2, 0.6); c.lineTo(0.8, -0.55); c.stroke(); });
const money = (sign: string) => coin((c) => text(c, sign, 0, 0.1, 2.5, INK));

function atm(): { group: Group; note: Group } {
  const group = new Group();
  add(group, block(8, 14, 4, 0.7, sea));
  add(group, block(8.6, 2.8, 4.6, 0.6, ink), 0, 6.2, 0);
  add(group, print(8, 2.4, (c) => text(c, document.documentElement.lang === 'fr' ? 'GAB' : 'ATM', 0, 0.08, 1.8, WHITE)), 0, 6.2, 2.32);
  add(group, block(5, 4, 0.4, 0.4, ink), -1, 2.1, 2);
  add(group, print(4.4, 3.4, (c) => {
    const g = c.createLinearGradient(-2, -1.7, 2, 1.7); g.addColorStop(0, WHITE); g.addColorStop(1, FROST);
    fill(c, g, -2.2, -1.7, 4.4, 3.4, 0.25);
    fill(c, DEEP, -1.7, -1.2, 2, 0.35, 0.17);
    for (let n = 0; n < 4; n++) fill(c, n === 3 ? AMBER : SEA, n % 2 ? 0.15 : -1.7, n < 2 ? -0.45 : 0.45, 1.55, 0.65, 0.15);
  }), -1, 2.1, 2.22);
  add(group, block(1.5, 0.45, 0.35, 0.15, amber), 2.75, 3.6, 2);
  for (let n = 0; n < 12; n++) add(group, block(0.42, 0.42, 0.3, 0.1, white), 2.2 + (n % 3) * 0.55, 2.5 - Math.floor(n / 3) * 0.55, 2.05);
  add(group, block(6, 1.1, 0.4, 0.3, ink), 0, -2, 2);
  const note = add(group, new Group(), 0, -2, 0);
  add(note, block(4.6, 2.6, 0.12, 0.1, frost)).rotation.x = -Math.PI / 2;
  add(note, print(4.3, 2.3, (c) => {
    c.strokeStyle = DEEP; c.lineWidth = 0.08; c.beginPath(); c.roundRect(-2, -1, 4, 2, 0.15); c.stroke();
    c.fillStyle = SEA; c.beginPath(); c.arc(0, 0, 0.75, 0, 7); c.fill();
    text(c, '€', 0, 0.05, 1.1, WHITE);
  }), 0, 0.07, 0).rotation.x = -Math.PI / 2;
  return { group, note };
}

function terminal(): { group: Group; receipt: Group } {
  const group = new Group();
  add(group, block(5.2, 10.4, 1.7, 0.8, ink));
  add(group, print(4.2, 3, (c) => {
    fill(c, FROST, -2.1, -1.5, 4.2, 3, 0.3);
    text(c, '42,00 €', 0, -0.45, 0.95, INK);
    waves(c, -0.35, 0.75, 0.55, DEEP);
  }), 0, 2.7, 0.87);
  for (let n = 0; n < 12; n++) add(group, block(1.05, 0.72, 0.4, 0.2, white), (n % 3 - 1) * 1.35, 0.3 - Math.floor(n / 3) * 1.02, 0.85);
  [honey, amber, sea].forEach((color, n) => add(group, block(1.05, 0.72, 0.4, 0.2, color), (n - 1) * 1.35, -3.95, 0.85));
  const receipt = add(group, new Group());
  add(receipt, block(3.4, 4.6, 0.08, 0.06, white));
  add(receipt, print(3, 4.2, (c) => {
    for (let n = 0; n < 5; n++) { fill(c, n ? '#9db4b6' : INK, -1.3, -1.8 + n * 0.62, n ? 1.3 : 2.6, 0.2, 0.1); if (n) fill(c, INK, 0.6, -1.8 + n * 0.62, 0.7, 0.2, 0.1); }
  }), 0, 0, 0.05);
  return { group, receipt };
}

function bankCard(): Group {
  const group = new Group();
  add(group, block(6.8, 4.3, 0.16, 0.4, amber));
  add(group, print(6.7, 4.2, (c) => {
    const g = c.createLinearGradient(-3.3, -2, 3.3, 2); g.addColorStop(0, HONEY); g.addColorStop(1, AMBER);
    fill(c, g, -3.35, -2.1, 6.7, 4.2, 0.38);
    fill(c, WHITE, -2.8, -0.95, 1.1, 0.85, 0.18);
    c.strokeStyle = AMBER; c.lineWidth = 0.06; c.strokeRect(-2.45, -0.95, 0.4, 0.85);
    waves(c, -1.35, -0.52, 0.55, INK);
    text(c, '••••  ••••  ••••  4821', 0, 0.7, 0.52, INK);
    fill(c, INK, -2.8, 1.3, 2.2, 0.22, 0.11);
    fill(c, WHITE, 1.7, 1.15, 1.1, 0.42, 0.21);
  }), 0, 0, 0.09);
  return group;
}

/** Ouverture : les paiements circulent autour du monde. */
function globe(): Model {
  const group = new Group(), R = 6.2, world = add(group, new Group());
  add(world, ball(R, sea));
  for (let n = 0; n < 4; n++) add(world, new Mesh(new TorusGeometry(R, 0.05, 8, 128).rotateY((n * Math.PI) / 4), frost));
  for (const y of [-3.6, 0, 3.6]) add(world, new Mesh(new TorusGeometry(Math.sqrt(R * R - y * y), 0.05, 8, 128).rotateX(Math.PI / 2), frost), 0, y, 0);
  const spot = (lat: number, lon: number) => new Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
  // Chaque arc relie deux villes ; une bille, la transaction, le parcourt.
  const routes = [[0.7, 0, 0.1, 1.5], [0.1, 1.5, 0.8, 2.9], [0.8, 2.9, -0.2, 4.2], [-0.2, 4.2, 0.7, 6.28], [0.5, 0.7, -0.5, 2.2], [0.4, 3.6, -0.4, 5.4]].map(([a, b, c, d]) => {
    const from = spot(a, b), to = spot(c, d);
    const curve = new CatmullRomCurve3(Array.from({ length: 13 }, (_, n) => from.clone().lerp(to, n / 12).normalize().multiplyScalar(R + 0.05 + Math.sin((n / 12) * Math.PI) * 1.7)));
    add(world, new Mesh(new TubeGeometry(curve, 64, 0.09, 10), amber));
    for (const end of [from, to]) add(world, ball(0.3, honey)).position.copy(end).multiplyScalar(R);
    return { curve, bead: add(world, ball(0.34, white)) };
  });
  const coins = ['$', '€', '£', '¥'].map(money), card = bankCard();
  group.add(...coins, card);
  card.scale.setScalar(0.75);
  return {
    group,
    update(t) {
      world.rotation.y = t * 0.12;
      routes.forEach(({ curve, bead }, n) => bead.position.copy(curve.getPointAt((t * 0.22 + n * 0.17) % 1)));
      // Les devises et la carte tournent sur une orbite inclinée.
      [...coins, card].forEach((o, n) => {
        const a = t * 0.25 + (n / 5) * Math.PI * 2;
        o.position.set(Math.cos(a) * 9.4, Math.sin(a + 0.6) * 2.4, Math.sin(a) * 9.4);
        o.quaternion.copy(FACING);
      });
    },
  };
}

/** Clients et marchands arrivent en désordre, passent le portique et ressortent vérifiés. */
function onboarding(): Model {
  const group = new Group(), FLOOR = -4, COUNT = 8, LENGTH = 25;
  add(group, disc(5.4, 0.7, deepSea), 0, FLOOR - 0.35, 0);
  for (const z of [-3.6, 3.6]) add(group, new Mesh(new CylinderGeometry(0.55, 0.55, 5, 48), sea), 0, FLOOR + 2.5, z);
  add(group, new Mesh(new TorusGeometry(3.6, 0.55, 24, 96, Math.PI).rotateY(Math.PI / 2), sea), 0, FLOOR + 5, 0);
  const scan = new MeshStandardMaterial({ color: AMBER, emissive: AMBER });
  const beam = add(group, new Mesh(new CylinderGeometry(0.09, 0.09, 6.4, 16).rotateX(Math.PI / 2), scan));
  const shield = new Shape().moveTo(0, 1.9).quadraticCurveTo(0.9, 1.3, 1.6, 1.3).quadraticCurveTo(1.7, -0.9, 0, -1.9).quadraticCurveTo(-1.7, -0.9, -1.6, 1.3).quadraticCurveTo(-0.9, 1.3, 0, 1.9);
  const badge = add(group, new Group(), 0, FLOOR + 10.6, 0);
  add(badge, new Mesh(new ExtrudeGeometry(shield, { depth: 0.35, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 5, curveSegments: 24 }), amber));
  add(badge, print(2.4, 2.4, (c) => { c.strokeStyle = WHITE; c.lineWidth = 0.4; c.beginPath(); c.moveTo(-0.7, -0.05); c.lineTo(-0.15, 0.5); c.lineTo(0.75, -0.6); c.stroke(); }), 0, 0, 0.52);
  const people = Array.from({ length: COUNT }, () => {
    const before = person(honey, frost), after = person(sea, frost), ok = add(after, tick(), 0, 4.1, 0);
    ok.scale.setScalar(0.45);
    ok.quaternion.copy(FACING);
    group.add(before, after);
    return { before, after };
  });
  return {
    group,
    update(t) {
      beam.position.set(0, FLOOR + 2.8 + Math.sin(t * 2) * 2.3, 0);
      badge.rotation.y = 0.95 + Math.sin(t * 0.8) * 0.25;
      people.forEach(({ before, after }, n) => {
        const x = ((n * (LENGTH / COUNT) + t * 1.3) % LENGTH) - LENGTH / 2, mess = smooth((-x - 1.5) / 5);
        const size = smooth((LENGTH / 2 - Math.abs(x)) / 2), checked = smooth((x + 0.4) / 0.8);
        for (const o of [before, after]) {
          o.position.set(x, FLOOR + mess * (1 + Math.sin(t + n * 2) * 0.6), Math.sin(n * 2.4) * 3.6 * mess);
          o.rotation.set(Math.sin(t + n) * 0.3 * mess, 0, Math.cos(t * 0.8 + n * 3) * 0.3 * mess);
        }
        grow(before, size * (1 - checked));
        grow(after, size * checked);
      });
    },
  };
}

/** Deux registres : chaque demi-pièce retrouve sa moitié, les écarts restent ouverts et signalés. */
function matching(): Model {
  const group = new Group();
  const half = (from: number, material: MeshStandardMaterial) => new Mesh(new ExtrudeGeometry(new Shape().absarc(0, 0, 1.4, from, from + Math.PI, false), { depth: 0.3, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 40 }), material);
  const pairs = Array.from({ length: 12 }, (_, n) => {
    const odd = n === 4 || n === 9, col = (n % 3) - 1, row = 1.5 - Math.floor(n / 3);
    const left = add(group, half(Math.PI / 2, honey)), right = add(group, half(-Math.PI / 2, sea));
    const mark = add(group, odd ? coin((c) => text(c, '!', 0, 0.08, 2.6, INK)) : print(2, 2, (c) => {
      c.strokeStyle = INK; c.lineWidth = 0.3; c.beginPath(); c.moveTo(-0.55, 0.05); c.lineTo(-0.12, 0.45); c.lineTo(0.6, -0.42); c.stroke();
    }));
    for (const o of [left, right, mark]) o.quaternion.copy(FACING);
    return { odd, r: col * 4.3, u: row * 4.2, n, left, right, mark };
  });
  return {
    group,
    update(t, p) {
      group.rotation.y = 0.3 + Math.sin(t * 0.5) * 0.12;
      for (const { odd, r, u, n, left, right, mark } of pairs) {
        const k = smooth((p - 0.12 - n * 0.03) / 0.28), done = smooth((p - 0.4 - n * 0.03) / 0.08);
        const apart = lerp(5, odd ? 0.75 + Math.sin(t * 2 + n) * 0.12 : 0.06, k), drift = (1 - k) * Math.sin(t + n) * 0.35;
        left.position.copy(onScreen(r - apart, u + drift));
        right.position.copy(onScreen(r + apart, u - drift));
        mark.position.copy(onScreen(r, u, odd ? 1.5 : 0.6));
        grow(mark, done * (odd ? 0.5 + Math.sin(t * 3) * 0.03 : 1));
      }
    },
  };
}

/** Labyrinthe rond : le litige part du centre et trouve la sortie. */
function maze(): Model {
  const group = new Group(), rings = [2.4, 4.4, 6.4, 8.4], gates = [3.6, 0.6, 4.2, 0.785];
  add(group, disc(9.4, 0.8, deepSea), 0, -1, 0);
  rings.forEach((r, n) => {
    const gap = 2.3 / r, wall = new TorusGeometry(r, 0.3, 16, 160, Math.PI * 2 - gap).rotateZ(gates[n] + gap / 2).rotateX(Math.PI / 2).scale(1, 2, 1);
    add(group, new Mesh(wall, n % 2 ? frost : sea));
    for (const a of [gates[n] - gap / 2, gates[n] + gap / 2]) add(group, ball(0.3, n % 2 ? frost : sea), Math.cos(a) * r, 0, Math.sin(a) * r).scale.y = 2;
  });
  const at = (r: number, a: number) => new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r), points = [at(0, 0)];
  gates.forEach((gate, n) => {
    points.push(at(rings[n] - 0.5, gate), at(rings[n] + 0.5, gate));
    const next = gates[n + 1];
    if (next === undefined) return;
    const steps = Math.ceil(Math.abs(next - gate) / 0.3);
    for (let i = 1; i < steps; i++) points.push(at(rings[n] + 1, lerp(gate, next, i / steps)));
  });
  points.push(at(11, gates[3]));
  const SEGMENTS = 400, RADIAL = 12, curve = new CatmullRomCurve3(points, false, 'centripetal');
  const trail = add(group, new Mesh(new TubeGeometry(curve, SEGMENTS, 0.2, RADIAL), amber));
  const claim = add(group, ball(0.62, amber)), won = add(group, tick());
  won.quaternion.copy(FACING);
  return {
    group,
    update(t, p) {
      const k = clamp((p - 0.12) / 0.62);
      trail.geometry.setDrawRange(0, Math.floor(k * SEGMENTS) * RADIAL * 6);
      claim.position.copy(curve.getPointAt(k));
      won.position.copy(at(11, gates[3])).setY(2.4 + Math.sin(t * 1.6) * 0.25);
      grow(won, smooth((p - 0.72) / 0.08));
    },
  };
}

/** Quatre paliers posés l'un après l'autre, un par étape, puis le programme décolle. */
function launch(): Model {
  const group = new Group(), H = 2, floors = [sea, honey, frostDark, amber].map((color, n) => add(group, disc(7.6 - n * 1.5, H, color)));
  const rocket = add(group, new Group());
  const hull = Array.from({ length: 25 }, (_, n) => new Vector2(1.25 * Math.sin(Math.PI * (0.18 + 0.82 * (n / 24))) ** 0.75, n * 0.22));
  add(rocket, new Mesh(new LatheGeometry(hull, 64), white));
  add(rocket, new Mesh(new TorusGeometry(0.52, 0.14, 16, 48), amber), 0.85, 2.7, 0.85).quaternion.copy(FACING);
  add(rocket, ball(0.5, sea), 0.62, 2.55, 0.62);
  const fin = new Shape().moveTo(0, 0).quadraticCurveTo(1.3, -0.1, 1.4, -1.3).quadraticCurveTo(0.7, -0.7, 0, -0.7).lineTo(0, 0);
  for (let n = 0; n < 4; n++) {
    const blade = add(rocket, new Group());
    blade.rotation.y = (n * Math.PI) / 2;
    add(blade, new Mesh(new ExtrudeGeometry(fin, { depth: 0.12, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 16 }), amber), 0.75, 1.2, -0.06);
  }
  const flame = add(rocket, new Mesh(new ConeGeometry(0.6, 2, 32).rotateX(Math.PI).translate(0, -1, 0), honey));
  return {
    group,
    update(t, p) {
      floors.forEach((floor, n) => {
        const k = smooth((p * 1.25 - 0.02 - n * 0.24) / 0.2);
        floor.position.y = -7 + n * (H + 0.15) + (1 - k) * 9;
        grow(floor, smooth(k * 2.2));
      });
      const ready = smooth((p - 0.72) / 0.1), lift = smooth((p - 0.8) / 0.2);
      rocket.position.y = 2.2 + lift * 2.6 + Math.sin(t * 2) * 0.12 * lift;
      grow(rocket, ready);
      flame.scale.set(1, Math.max(0.001, lift * (1 + Math.sin(t * 22) * 0.15)), 1);
    },
  };
}

/** Un conseiller au casque : la démo est une conversation. */
function support(): Model {
  const group = new Group(), agent = add(group, new Group(), 0, -6.5, 0);
  agent.rotation.y = Math.PI / 4;
  agent.scale.setScalar(3.6);
  agent.add(person(sea, honey));
  const headset = add(agent, new Group(), 0, 2.35, 0);
  add(headset, new Mesh(new TorusGeometry(0.88, 0.08, 16, 64, Math.PI), white));
  for (const x of [-0.86, 0.86]) add(headset, new Mesh(new SphereGeometry(0.3, 32, 24).scale(0.55, 1, 1), amber), x, 0, 0);
  add(headset, tube([new Vector3(-0.88, -0.1, 0.05), new Vector3(-0.8, -0.45, 0.45), new Vector3(-0.35, -0.5, 0.85)], 0.045, white, 32));
  add(headset, ball(0.11, amber), -0.32, -0.5, 0.86);
  const bubble = add(group, new Group());
  bubble.quaternion.copy(FACING);
  add(bubble, new Mesh(new SphereGeometry(1, 64, 48).scale(3.3, 2.2, 0.7), white));
  add(bubble, new Mesh(new ConeGeometry(0.75, 2, 32), white), -1.9, -2, 0).rotation.z = 2.55;
  const dots = [-1.3, 0, 1.3].map((x) => add(bubble, ball(0.36, amber), x, 0, 0.75));
  return {
    group,
    update(t) {
      headset.parent!.rotation.y = Math.PI / 4 + Math.sin(t * 0.6) * 0.2;
      bubble.position.copy(onScreen(5.6, 7.2 + Math.sin(t * 1.1) * 0.3, 4));
      dots.forEach((dot, n) => { dot.position.y = Math.max(0, Math.sin(t * 3 - n * 0.7)) * 0.5; });
    },
  };
}

/** Guichet, TPE, carte et devises. */
function payment(): Model {
  const group = new Group(), turn = 1.2;
  const machine = atm(), pos = terminal(), card = bankCard();
  const coins = ['$', '€', '£', '¥'].map(money);
  const at = [[-7.4, -9], [-1.8, -10.2], [9.3, 1.5], [9.3, -9.5]];
  group.add(machine.group, pos.group, card, ...coins);
  machine.group.position.copy(onScreen(-5, 1.5)); machine.group.rotation.y = turn;
  pos.group.position.copy(onScreen(4.6, -4.5, 2)); pos.group.rotation.set(0, turn, 0);
  card.rotation.y = turn;
  return {
    group,
    update(t) {
      // Le billet sort de la fente, le ticket de l'imprimante, puis tout recommence.
      machine.note.position.z = lerp(0, 2.6, smooth((t % 5) / 1.4) * (1 - smooth((t % 5) - 4)));
      const printed = smooth(((t + 2) % 5) / 1.8) * (1 - smooth(((t + 2) % 5) - 4));
      pos.receipt.position.set(0, lerp(2.5, 6.9, printed), -0.3);
      // La carte s'approche du TPE pour payer sans contact.
      card.position.copy(onScreen(6.2, 8.8 - 1.6 * Math.sin(t * 1.25) ** 2, 6));
      card.rotation.z = Math.sin(t * 1.25) * 0.06;
      coins.forEach((c, n) => { c.position.copy(onScreen(at[n][0], at[n][1] + Math.sin(t * 0.9 + n * 1.7) * 0.5, 7)); c.rotation.y = 0.95 + Math.sin(t * 0.7 + n) * 0.4; });
    },
  };
}

/** Les transactions deviennent des 0 et des 1, qui entrent dans la base de données. */
function binary(): Model {
  const group = new Group(), LANES = 5, STEPS = 9, GAP = 2.5, LENGTH = STEPS * GAP;
  const solid = (shape: Shape) => new ExtrudeGeometry(shape, { depth: 0.3, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 24 }).translate(0, 0, -0.15);
  const zero = new Shape().absellipse(0, 0, 0.68, 1, 0, Math.PI * 2);
  zero.holes.push(new Path().absellipse(0, 0, 0.32, 0.62, 0, Math.PI * 2, true));
  const one = new Shape([[-0.5, -1], [0.5, -1], [0.5, -0.68], [0.2, -0.68], [0.2, 1], [-0.12, 1], [-0.52, 0.66], [-0.52, 0.3], [-0.16, 0.54], [-0.16, -0.68], [-0.5, -0.68]].map(([x, y]) => new Vector2(x, y)));
  const instanced = (geometry: BufferGeometry, material: MeshStandardMaterial) => {
    const mesh = new InstancedMesh(geometry, material, LANES * STEPS);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const tokens = instanced(new CylinderGeometry(0.85, 0.85, 0.25, 48).rotateX(Math.PI / 2), amber), rims = instanced(new TorusGeometry(0.72, 0.1, 12, 48), honey);
  const digits = [instanced(solid(zero), frost), instanced(solid(one), amber)];

  const base = add(group, new Group(), 7.5, 0, 0);
  const lights = [0, 1, 2].map((n) => {
    add(base, disc(4.5, 2.4, n === 2 ? frost : sea), 0, (n - 1) * 2.9, 0);
    const light = new MeshStandardMaterial({ color: AMBER, emissive: AMBER });
    add(base, new Mesh(new TorusGeometry(4.5, 0.13, 12, 96).rotateX(Math.PI / 2), light), 0, (n - 1) * 2.9, 0);
    return light;
  });

  const matrix = new Matrix4();
  const put = (mesh: InstancedMesh, i: number, s: number, x: number, y: number, z: number) => mesh.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(x, y, z));
  return {
    group,
    update(t) {
      for (let i = 0; i < LANES * STEPS; i++) {
        const lane = i % LANES, bit = ((i * 37) % 11) % 2;
        const x = ((Math.floor(i / LANES) * GAP + t * 1.6 + lane * 0.9) % LENGTH) - 16;
        const z = (lane - 2) * lerp(3.4, 1.9, smooth((x - 0.5) / 4));
        const seen = smooth((x + 16) / 1.5) * (1 - smooth((x - 4) / 1.5)), read = smooth((x + 10.5) / 1.6);
        put(tokens, i, seen * (1 - read), x, 0, z);
        put(rims, i, seen * (1 - read), x, 0, z + 0.13 * (1 - read));
        digits.forEach((mesh, n) => put(mesh, i, n === bit ? seen * read : 0, x, 0, z));
      }
      for (const mesh of [tokens, rims, ...digits]) mesh.instanceMatrix.needsUpdate = true;
      lights.forEach((light, n) => { light.emissiveIntensity = 0.5 * Math.max(0, Math.sin(t * 2.4 - n * 1.2)); });
    },
  };
}

/** Les indicateurs montent, la tendance se trace, puis la décision est prise. */
function kpi(): Model {
  const group = new Group(), FLOOR = -6.5, heights = [2.6, 4.4, 3.7, 7, 9.6];
  add(group, block(4.6, 23, 0.8, 2.25, frost), 0, FLOOR - 0.4, 0).rotation.x = -Math.PI / 2;
  const bars = heights.map((h, n) => {
    const bar = disc(1.45, h, n === 4 ? amber : sea);
    bar.geometry.translate(0, h / 2, 0);
    return add(group, bar, 0, FLOOR, (2 - n) * 4.3);
  });
  const SEGMENTS = 160, RADIAL = 16;
  const curve = new CatmullRomCurve3(heights.map((h, n) => new Vector3(0, FLOOR + h + 2, (2 - n) * 4.3)));
  const trend = add(group, new Mesh(new TubeGeometry(curve, SEGMENTS, 0.2, RADIAL), white));
  const head = add(group, new Mesh(new ConeGeometry(0.65, 1.5, 32), white));
  const board = add(group, new Group());
  add(board, new Mesh(new CylinderGeometry(3.2, 3.2, 0.4, 96).rotateX(Math.PI / 2), white));
  add(board, print(6, 6, (c) => {
    text(c, 'KPI', 0, 0.08, 1.5, INK);
    c.lineWidth = 0.55;
    c.strokeStyle = FROST; c.beginPath(); c.arc(0, 0, 2.45, 0, 7); c.stroke();
    c.strokeStyle = SEA; c.beginPath(); c.arc(0, 0, 2.45, -Math.PI / 2, Math.PI * 1.1); c.stroke();
  }), 0, 0, 0.22);
  const decision = add(board, tick(), 2.3, -2.1, 0.6);
  const vertical = new Vector3(0, 1, 0);
  return {
    group,
    update(t, p) {
      bars.forEach((bar, n) => { bar.scale.y = Math.max(0.001, smooth(p * 3 - 0.2 - n * 0.25)); });
      const k = smooth((p - 0.3) / 0.3);
      trend.geometry.setDrawRange(0, Math.floor(k * SEGMENTS) * RADIAL * 6);
      head.visible = k > 0.02;
      head.position.copy(curve.getPointAt(k));
      head.quaternion.setFromUnitVectors(vertical, curve.getTangentAt(k));
      board.position.copy(onScreen(-5.5, 6.2 + Math.sin(t * 1.2) * 0.25, 3));
      board.rotation.y = 1.1;
      board.scale.setScalar(Math.max(0.001, smooth((p - 0.2) / 0.15)));
      decision.scale.setScalar(Math.max(0.001, 0.62 * smooth((p - 0.55) / 0.1)));
    },
  };
}

export const createModels = (): Record<string, Model> => ({
  globe: globe(), payment: payment(), onboarding: onboarding(), binary: binary(), matching: matching(), maze: maze(), kpi: kpi(), launch: launch(), support: support(),
});

/** Lumière douce, commune à toutes les scènes. */
export function createLights(): [AmbientLight, DirectionalLight] {
  const sun = new DirectionalLight(WHITE, 2);
  sun.position.set(22, 30, 10);
  return [new AmbientLight(WHITE, 1.9), sun];
}
