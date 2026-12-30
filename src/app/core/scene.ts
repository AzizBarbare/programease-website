import { Group, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { createLights, createModels } from './models';

/** Le défilement raconte une histoire : chaque section (`data-form`) a sa scène, qui laisse la place à la suivante. */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Zoom, décalage horizontal et hauteur sur mobile propres à chaque scène. */
const views: Record<string, { zoom: number; shift: number; rise?: number }> = {
  globe: { zoom: 1, shift: 0.25 }, payment: { zoom: 0.92, shift: 0.25, rise: 0.24 },
  onboarding: { zoom: 1, shift: 0.24, rise: 0.24 }, binary: { zoom: 0.92, shift: 0.25, rise: 0.24 },
  matching: { zoom: 1, shift: 0.25, rise: 0.24 }, maze: { zoom: 1, shift: 0.24, rise: 0.24 },
  kpi: { zoom: 0.95, shift: 0.24, rise: 0.24 }, launch: { zoom: 1, shift: 0.24, rise: -0.2 }, support: { zoom: 1, shift: 0.25, rise: 0.24 },
};

/** Fait faire un tour complet à la scène (demande de démo envoyée). */
export interface SceneHandle { cheer(): void }

export function startScene(canvas: HTMLCanvasElement, still: boolean): SceneHandle {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene(), group = new Group(), models = createModels();
  const camera = new OrthographicCamera();
  camera.position.set(40, 40, 40);
  camera.lookAt(0, 0, 0);
  const right = new Vector3(1, 0, -1).normalize(), up = new Vector3(-1, 2, -1).normalize();
  for (const model of Object.values(models)) group.add(model.group);
  scene.add(group, ...createLights());

  const sections = [...document.querySelectorAll<HTMLElement>('[data-form]')];
  const names = sections.map((s) => s.dataset['form']!);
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

  const eased = { x: 0, y: 0, lean: 0, turn: 0 };
  let lastY = scrollY, turn = 0;
  const begin = performance.now();

  function draw(now: number) {
    const t = still ? 6 : (now - begin) / 1000;
    const tops = sections.map((s) => s.getBoundingClientRect());
    // La section suivante commence à agir dès que son haut entre dans la moitié basse de l'écran.
    let index = 0;
    tops.forEach((r, k) => { if (r.top / height < 0.62) index = k; });
    const last = Math.max(0, index - 1);
    const progress = (k: number) => clamp((height * 0.62 - tops[k].top) / tops[k].height);
    const mix = index && !still ? smooth((0.62 - tops[index].top / height) / 0.6) : 1;
    const pa = progress(last), pb = progress(index), va = views[names[last]], vb = views[names[index]];
    // La caméra s'approche lentement tant qu'on reste dans une section.
    const dolly = still ? 1 : lerp(1 + pa * 0.09, 1 + pb * 0.09, mix);
    const unit = (narrow ? 46 : 27) / (lerp(va.zoom, vb.zoom, mix) * dolly), aspect = width / height;
    const span = narrow ? Math.max(unit, 27 / aspect) : Math.max(unit, 46 / aspect / dolly);
    camera.top = span / 2; camera.bottom = -span / 2; camera.left = (-span * aspect) / 2; camera.right = (span * aspect) / 2;
    camera.near = 0.1; camera.far = 200;
    camera.updateProjectionMatrix();

    // Sur mobile, le globe se place sous le texte d'ouverture ; les autres scènes restent en haut d'écran.
    const under = narrow ? 0.5 - (intro.getBoundingClientRect().bottom / height + 0.2) : 0;
    const rise = narrow ? lerp(va.rise ?? under, vb.rise ?? under, mix) : 0;
    group.position.set(0, 0, 0)
      .addScaledVector(right, narrow ? 0 : lerp(va.shift, vb.shift, mix) * span * aspect * rtl)
      .addScaledVector(up, rise * span);
    eased.x += (pointer.x - eased.x) * 0.05;
    eased.y += (pointer.y - eased.y) * 0.05;
    // La scène penche avec la vitesse du défilement et pivote pendant chaque passage.
    eased.lean += (clamp((scrollY - lastY) / height * 5, -1, 1) - eased.lean) * 0.08;
    lastY = scrollY;
    eased.turn += (turn - eased.turn) * 0.045;
    const swing = mix >= 1 ? 0 : Math.sin(Math.PI * mix) * 0.5 * (index % 2 ? 1 : -1);
    group.rotation.set(eased.y * 0.1 + eased.lean * 0.1, eased.x * 0.22 + swing + eased.turn, eased.lean * -0.14);

    // La scène quittée s'élève et se retire pendant que la suivante monte d'en bas.
    names.forEach((name, k) => {
      const { group: model, update } = models[name];
      const shown = k === index ? mix : k === last ? 1 - mix : 0;
      const size = smooth(shown * 1.4 - 0.4) * (k || still ? 1 : smooth(t / 1.6));
      model.visible = size > 0.001;
      if (!model.visible) return;
      model.scale.setScalar(size);
      model.position.copy(up).multiplyScalar((1 - size) * (k === index ? -9 : 9));
      update(t, k === index ? pb : pa);
    });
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
    // Les textes des objets se redessinent quand la police arrive.
    void document.fonts.load('800 40px "Archivo Variable"').then(once, () => undefined);
    once();
  } else {
    renderer.setAnimationLoop((now) => { if (!covered()) draw(now); });
  }
  return { cheer: () => { if (!still) turn += Math.PI * 2; } };
}
