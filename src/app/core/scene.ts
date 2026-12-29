import { BoxGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, OrthographicCamera, Group, Scene, ShaderMaterial, Vector3, WebGLRenderer } from 'three';

/**
 * Le cube du logo, fait de 11 × 11 × 11 petits cubes en isométrie. Chaque section de la page
 * (`data-form`) lui donne une forme ; le défilement mélange la forme précédente et la suivante.
 */
const N = 11;
const COUNT = N ** 3;
/** x, y, z, échelle, r, v, b, part de la teinte unie (0 = couleurs du logo par face). */
type Cell = [number, number, number, number, number, number, number, number];
type Form = (i: number, t: number, p: number, out: Cell) => void;

const hex = (h: number): [number, number, number] => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const AMBER = hex(0xff9f1c), HONEY = hex(0xffbf69), FROST = hex(0xcbf3f0), SEA = hex(0x2ec4b6), WHITE = hex(0xffffff);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Pseudo-aléatoire stable (mulberry32) : la même scène à chaque visite. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = random(7);
const seeds = Array.from({ length: COUNT }, () => [rnd(), rnd(), rnd(), rnd()] as const);
const lattice = Array.from({ length: COUNT }, (_, i) => [(i % N) - 5, (Math.floor(i / N) % N) - 5, Math.floor(i / N / N) - 5] as const);

const set = (o: Cell, x: number, y: number, z: number, s: number, c: readonly number[] = WHITE, m = 0) => {
  o[0] = x; o[1] = y; o[2] = z; o[3] = s; o[4] = c[0]; o[5] = c[1]; o[6] = c[2]; o[7] = m;
};

/** Le logo : dessus et face droite pleins, côté gauche dissous en particules qui rejoignent le cube. */
const logo: Form = (i, t, _p, o) => {
  const [a, b, c] = lattice[i], q = seeds[i];
  if (b >= 4) return set(o, a, b + 0.9, c, 0.97);
  if (a >= 4) return set(o, a + 0.5, b - 0.3, c, 0.97);
  if (q[0] > 0.14) return set(o, a, b, c, 0);
  const u = (q[1] + t * 0.035) % 1, k = smooth(u * 1.15);
  const far = 5 + q[2] * 7.5;
  const size = (0.4 + q[3] * 1.3) * Math.sin(Math.PI * clamp(u * 1.02)) ** 0.5;
  const tint = [AMBER, HONEY, HONEY, SEA, WHITE][Math.floor(q[3] * 5)];
  set(o, lerp(-far * 0.75, a * 0.7, k), lerp(b * 1.2 - 1, b * 0.8, k), lerp(far * 0.75, c * 0.7 + 2, k), size || 0, tint, 1);
};

const chaos: Form = (i, t, _p, o) => {
  const q = seeds[i];
  const s = q[3] < 0.6 ? 0 : 0.35 + q[3] * 0.85;
  set(o, (q[0] - 0.5) * 16 + Math.sin(t * 0.3 + q[1] * 9), (q[1] - 0.5) * 26 + Math.sin(t * 0.4 + q[2] * 9), (q[2] - 0.5) * 16 + Math.cos(t * 0.3 + q[0] * 9), s);
};

/** Une porte : ce qui arrive en désordre ressort rangé. */
const gate: Form = (i, t, _p, o) => {
  if (i < 338) {
    const j = i % 169, y = Math.floor(j / 13), z = (j % 13) - 6;
    const hole = Math.abs(z) <= 2 && y < 7;
    return set(o, Math.floor(i / 169) - 0.5, y - 6, z, hole ? 0 : 0.97);
  }
  if (i >= 698) return set(o, 0, -4, 0, 0);
  const j = i - 338, q = seeds[i];
  const x = ((j / 360) * 32 + t * 1.1) % 32 - 16;
  const mess = smooth((-x - 1) / 7);
  const y = lerp(Math.floor((j % 9) / 3) - 5.6, -5 + q[0] * 9, mess), z = lerp((j % 3) - 1, (q[1] - 0.5) * 13, mess);
  const fade = smooth((16 - Math.abs(x)) / 3);
  const lined = Math.round(x + 16 - (t * 1.1) % 1) - 16 + (t * 1.1) % 1;
  set(o, lerp(lined, x, mess), y, z, fade * lerp(0.9, 0.35 + q[2] * 0.8, mess), HONEY, mess);
};

/** Cinq flux de fichiers qui convergent en un seul. */
const lanes: Form = (i, t, _p, o) => {
  const lane = i % 5, j = Math.floor(i / 5), row = Math.floor(j / 4), side = j % 4;
  const speed = 1.4 + lane * 0.25;
  const x = ((row * 0.52 + t * speed) % 34.8) - 17.4;
  const gap = (row + lane * 3) % 13 < 3;
  const merge = smooth((x + 2) / 8);
  const z = (lane - 2) * lerp(4.4, 1.05, merge) + ((side & 1) - 0.5) * 0.52;
  const y = ((side >> 1) - 0.5) * 0.52;
  const fade = smooth((17.4 - Math.abs(x)) / 2.5);
  set(o, x, y, z, gap && merge < 0.5 ? 0 : 0.5 * fade, [AMBER, HONEY, FROST, SEA, WHITE][lane], 1 - merge);
};

/** Deux registres face à face : les lignes concordantes se rejoignent, les écarts restent en ambre. */
const ledger: Form = (i, t, p, o) => {
  if (i >= 1300) return set(o, 0, 0, 0, 0);
  const side = i < 650 ? -1 : 1, j = i % 650, y = Math.floor(j / 25) - 12.5, z = (j % 25) - 12;
  const k = smooth(clamp(p * 1.9 - 0.45) * 1.7 - (z + 12) / 36);
  const odd = (j * 7919) % 41 === 0;
  if (odd) {
    const lift = side * lerp(6, 3.4, k) + Math.sin(t * 1.6 + j) * 0.25 * k;
    return set(o, lift, y * 0.62, z * 0.62, lerp(0.58, 1.05, k), AMBER, k);
  }
  set(o, side * lerp(6, 0.31, k), y * 0.62, z * 0.62, 0.58, side < 0 ? HONEY : SEA, lerp(0.85, 0, k));
};

/** Labyrinthe de 27 × 27 (parcours en profondeur) et sa solution (parcours en largeur). */
const maze = (() => {
  const S = 27, open = new Set<number>(), id = (x: number, z: number) => z * S + x;
  const r = random(21), stack: [number, number][] = [[1, 1]];
  open.add(id(1, 1));
  const dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]];
  while (stack.length) {
    const [x, z] = stack[stack.length - 1];
    const next = dirs.filter(([dx, dz]) => x + dx > 0 && x + dx < S && z + dz > 0 && z + dz < S && !open.has(id(x + dx, z + dz)));
    if (!next.length) { stack.pop(); continue; }
    const [dx, dz] = next[Math.floor(r() * next.length)];
    open.add(id(x + dx / 2, z + dz / 2)).add(id(x + dx, z + dz));
    stack.push([x + dx, z + dz]);
  }
  open.add(id(0, 1)).add(id(S - 1, S - 2));
  const from = new Map<number, number>([[id(0, 1), -1]]), queue = [id(0, 1)];
  for (const cell of queue) {
    const x = cell % S, z = Math.floor(cell / S);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = id(x + dx, z + dz);
      if (x + dx >= 0 && x + dx < S && z + dz >= 0 && z + dz < S && open.has(n) && !from.has(n)) { from.set(n, cell); queue.push(n); }
    }
  }
  const path: number[] = [];
  for (let c = id(S - 1, S - 2); c >= 0; c = from.get(c)!) path.unshift(c);
  const walls = Array.from({ length: S * S }, (_, c) => c).filter((c) => !open.has(c));
  const at = (c: number) => [((c % S) - 13) * 0.8, (Math.floor(c / S) - 13) * 0.8] as const;
  return { walls: walls.map(at), path: path.map(at) };
})();
const labyrinth: Form = (i, _t, p, o) => {
  const { walls, path } = maze;
  if (i < walls.length) return set(o, walls[i][0], 0, walls[i][1], 0.79, SEA, 1);
  const j = i - walls.length;
  if (j >= path.length) return set(o, 0, 0, 0, 0);
  const head = clamp(p * 1.5 - 0.3) * path.length;
  const on = clamp(head - j), lead = clamp(1 - Math.abs(head - j) / 3);
  set(o, path[j][0], lerp(-0.4, 0.25 + lead * 0.7, on), path[j][1], 0.66 * on, AMBER, 1);
};

/** Quatre étages posés l'un après l'autre, un par étape. */
const slabs: Form = (i, _t, p, o) => {
  const [a, b, c] = lattice[i];
  const floor = Math.min(3, Math.floor((b + 5) / 3));
  const k = smooth((p * 1.25 - 0.02 - floor * 0.24) / 0.2);
  set(o, a, b + (floor - 1.5) * 0.8 + (1 - k) * 12, c, 0.97 * smooth(k * 2.2));
};
const cube: Form = (i, _t, _p, o) => { const [a, b, c] = lattice[i]; set(o, a, b, c, 0.97); };

const forms = { logo, chaos, gate, lanes, ledger, maze: labyrinth, slabs, cube };
/** Zoom, décalage horizontal, rotation et hauteur sur mobile propres à chaque forme. */
const views: Record<keyof typeof forms, { zoom: number; shift: number; spin: number; rise?: number }> = {
  logo: { zoom: 1, shift: 0.25, spin: 0 }, chaos: { zoom: 1, shift: 0.27, spin: 0.25, rise: 0.24 },
  gate: { zoom: 0.95, shift: 0.24, spin: 0, rise: 0.24 }, lanes: { zoom: 0.86, shift: 0.235, spin: 0, rise: 0.24 },
  ledger: { zoom: 0.98, shift: 0.25, spin: 0, rise: 0.24 }, maze: { zoom: 0.78, shift: 0.225, spin: 0, rise: 0.24 },
  slabs: { zoom: 0.95, shift: 0.24, spin: 0, rise: -0.2 }, cube: { zoom: 1.05, shift: 0.25, spin: 0, rise: 0.24 },
};

/** Fait faire un tour complet au cube (demande de démo envoyée). */
export interface SceneHandle { cheer(): void }

export function startScene(canvas: HTMLCanvasElement, still: boolean): SceneHandle {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene(), group = new Group();
  const camera = new OrthographicCamera();
  camera.position.set(40, 40, 40);
  camera.lookAt(0, 0, 0);
  const right = new Vector3(1, 0, -1).normalize(), up = new Vector3(-1, 2, -1).normalize();

  const geometry = new BoxGeometry(1, 1, 1);
  const tint = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4);
  geometry.setAttribute('tint', tint);
  const material = new ShaderMaterial({
    vertexShader: `attribute vec4 tint; varying vec3 c;
      void main() {
        vec3 face = normal.y > .5 ? vec3(1., .624, .11) : normal.x > .5 ? vec3(.18, .769, .714) : vec3(1., .749, .412);
        vec3 shade = normal.y > .5 ? vec3(1.) : normal.x > .5 ? vec3(.86, .92, .92) : vec3(.84, .83, .8);
        c = mix(face, tint.rgb * shade, tint.a);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: 'varying vec3 c; void main() { gl_FragColor = vec4(c, 1.); }',
  });
  const mesh = new InstancedMesh(geometry, material, COUNT);
  mesh.frustumCulled = false;
  group.add(mesh);
  scene.add(group);

  const sections = [...document.querySelectorAll<HTMLElement>('[data-form]')];
  const intro = document.querySelector('.hero .copy')!;
  const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
  const pointer = { x: 0, y: 0 };
  let width = 0, height = 0, narrow = false;
  const resize = () => {
    width = innerWidth; height = innerHeight; narrow = width < 860;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
  };
  resize();
  addEventListener('resize', resize);
  if (!still) addEventListener('pointermove', (e) => { pointer.x = e.clientX / width - 0.5; pointer.y = e.clientY / height - 0.5; }, { passive: true });

  const from: Cell = [0, 0, 0, 0, 0, 0, 0, 0], to: Cell = [...from], matrix = new Matrix4();
  const eased = { x: 0, y: 0, lean: 0, turn: 0 };
  let lastY = scrollY, turn = 0;
  const begin = performance.now();

  function draw(now: number) {
    const t = still ? 6 : (now - begin) / 1000;
    const tops = sections.map((s) => s.getBoundingClientRect());
    // La section suivante commence à agir dès que son haut entre dans la moitié basse de l'écran.
    let index = 0;
    tops.forEach((r, k) => { if (r.top / height < 0.62) index = k; });
    const progress = (k: number) => clamp((height * 0.62 - tops[k].top) / tops[k].height);
    const name = (k: number) => sections[k].dataset['form'] as keyof typeof forms;
    let mix = index ? smooth((0.62 - tops[index].top / height) / 0.6) : 1;
    let a = forms[name(Math.max(0, index - 1))];
    const b = forms[name(index)], pa = progress(Math.max(0, index - 1)), pb = progress(index);
    if (index === 0 && !still && t < 2.6) { a = chaos; mix = smooth(t / 2.6); }
    if (still) mix = 1;

    const va = views[name(Math.max(0, index - 1))], vb = views[name(index)];
    const view = (k: 'zoom' | 'shift' | 'spin') => (index ? lerp(va[k], vb[k], mix) : vb[k]);
    // La caméra s'approche lentement tant qu'on reste dans une section.
    const dolly = still ? 1 : lerp(1 + pa * 0.09, 1 + pb * 0.09, mix);
    const unit = (narrow ? 46 : 27) / (view('zoom') * dolly), aspect = width / height;
    const span = narrow ? Math.max(unit, 27 / aspect) : Math.max(unit, 46 / aspect / dolly);
    camera.top = span / 2; camera.bottom = -span / 2; camera.left = (-span * aspect) / 2; camera.right = (span * aspect) / 2;
    camera.near = 0.1; camera.far = 200;
    camera.updateProjectionMatrix();

    // Sur mobile, le logo se place sous le texte d'ouverture ; les autres formes restent en haut d'écran.
    const under = narrow ? 0.5 - (intro.getBoundingClientRect().bottom / height + 0.2) : 0;
    const rise = narrow ? lerp(va.rise ?? under, vb.rise ?? under, mix) : 0;
    group.position.set(0, 0, 0)
      .addScaledVector(right, narrow ? 0 : view('shift') * span * aspect * rtl)
      .addScaledVector(up, rise * span);
    eased.x += (pointer.x - eased.x) * 0.05;
    eased.y += (pointer.y - eased.y) * 0.05;
    // Le cube penche avec la vitesse du défilement et pivote pendant chaque changement de forme.
    eased.lean += (clamp((scrollY - lastY) / height * 5, -1, 1) - eased.lean) * 0.08;
    lastY = scrollY;
    eased.turn += (turn - eased.turn) * 0.045;
    const swing = still || mix >= 1 || !index ? 0 : Math.sin(Math.PI * mix) * 0.5 * (index % 2 ? 1 : -1);
    group.rotation.set(eased.y * 0.1 + eased.lean * 0.1, eased.x * 0.22 + view('spin') * Math.sin(t * 0.15) + swing + eased.turn, eased.lean * -0.14);

    for (let i = 0; i < COUNT; i++) {
      b(i, t, pb, to);
      let k = 1;
      if (mix < 1) {
        a(i, t, pa, from);
        k = smooth(mix * 1.5 - seeds[i][2] * 0.5);
        for (let n = 0; n < 8; n++) to[n] = lerp(from[n], to[n], k);
      }
      matrix.makeScale(to[3], to[3], to[3]).setPosition(to[0], to[1], to[2]);
      mesh.setMatrixAt(i, matrix);
      tint.setXYZW(i, to[4], to[5], to[6], to[7]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    tint.needsUpdate = true;
    renderer.render(scene, camera);
  }

  // Rien à dessiner tant que les sections opaques couvrent tout l'écran.
  const covered = () => {
    const r = document.querySelector('.sheet')!.getBoundingClientRect();
    return r.top <= 0 && r.bottom >= height;
  };
  if (still) {
    let queued = false;
    const once = () => { if (!queued) { queued = true; requestAnimationFrame((n) => { queued = false; if (!covered()) draw(n); }); } };
    addEventListener('scroll', once, { passive: true });
    addEventListener('resize', once);
    once();
  } else {
    renderer.setAnimationLoop((now) => { if (!covered()) draw(now); });
  }
  return { cheer: () => { if (!still) turn += Math.PI * 2; } };
}
