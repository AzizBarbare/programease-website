import { Injectable } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { SceneHandle } from './scene';
import { prefersStill } from './tween';

const all = <T extends HTMLElement>(selector: string, root: ParentNode = document) => [...root.querySelectorAll<T>(selector)];
/** Décalages stables pour les mots et blocs « en morceaux ». */
const scatter = (i: number, spread: number) => Math.sin(i * 12.9898 + 4.1) * spread;

/** Scène 3D et effets de défilement de la page. À démarrer une fois la page affichée. */
@Injectable({ providedIn: 'root' })
export class Stage {
  private scene?: SceneHandle;

  start(canvas: HTMLCanvasElement): void {
    const still = prefersStill();
    gsap.registerPlugin(ScrollTrigger);
    const lenis = still ? undefined : this.smoothScroll();
    this.followAnchors(lenis);
    this.followTheme();
    if (!still) this.effects();
    void document.fonts.ready.then(() => ScrollTrigger.refresh());

    // Three.js est chargé à part : le texte s'affiche sans l'attendre.
    void import('./scene')
      .then(({ startScene }) => { this.scene = startScene(canvas, still); })
      .catch(() => document.documentElement.classList.add('no-webgl'));
  }

  cheer(): void {
    this.scene?.cheer();
  }

  private smoothScroll(): Lenis {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
  }

  /** Liens internes : défilement doux, sans rechargement malgré `<base href="/">`. */
  private followAnchors(lenis?: Lenis): void {
    document.addEventListener('click', (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      history.replaceState(history.state, '', location.pathname + link.hash);
      // 80 px : hauteur de l'en-tête (`scroll-padding-top`).
      if (lenis) lenis.scrollTo(target.getBoundingClientRect().top + scrollY - 80);
      else target.scrollIntoView();
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  /** Fond, couleur du texte, repère d'étapes et semaines suivent la section affichée. */
  private followTheme(): void {
    all('[data-scene]').forEach((section) => ScrollTrigger.create({
      trigger: section, start: 'top 55%', end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) document.body.dataset['theme'] = section.dataset['scene']; },
    }));
    all('[data-week]').forEach((week) => ScrollTrigger.create({
      trigger: week, start: 'top 62%', end: 'max', onToggle: (self) => week.classList.toggle('is-on', self.isActive || self.progress === 1),
    }));
    const marks = all('[data-mark]');
    all('[data-step]').forEach((step, i) => ScrollTrigger.create({
      trigger: step, start: 'top 55%', end: 'bottom 55%',
      onUpdate: (self) => marks[i].style.setProperty('--done', String(self.progress)),
      onToggle: (self) => {
        if (self.isActive) marks[i].setAttribute('aria-current', 'step'); else marks[i].removeAttribute('aria-current');
        marks[i].style.setProperty('--done', String(self.progress));
      },
    }));
  }

  private effects(): void {
    const scrub = (trigger: Element, start: string, end: string, lag: number | true = 0.6) => ({ trigger, start, end, scrub: lag, invalidateOnRefresh: true });

    // Ouverture : les mots montent un à un…
    gsap.from('.hero .mask > span', { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.07 });
    // … puis le titre se disloque avec le cube quand on descend.
    const hero = document.querySelector('.hero')!;
    all('.hero .mask').forEach((word, i) => gsap.to(word, {
      x: scatter(i + 1, 170), y: () => -innerHeight * (0.12 + 0.1 * (i % 3)), rotation: scatter(i + 3, 24), autoAlpha: 0, ease: 'power1.in', scrollTrigger: scrub(hero, 'top top', 'bottom 35%'),
    }));
    gsap.to('.hero [data-fade]', { y: -60, autoAlpha: 0, stagger: 0.08, ease: 'power1.in', scrollTrigger: scrub(hero, '12% top', 'bottom 45%') });

    // « En morceaux » : titre et problèmes arrivent éparpillés et se mettent en place.
    all('[data-assemble]').forEach((group) => {
      const pieces = all('.mask, [data-piece]', group);
      pieces.forEach((piece, i) => gsap.from(piece, {
        x: scatter(i + 2, 140), y: 70 + Math.abs(scatter(i + 5, 150)), rotation: scatter(i, 16), autoAlpha: 0, ease: 'power2.out', scrollTrigger: scrub(group, 'top 95%', 'top 38%'),
      }));
    });

    // Étapes : le texte s'éclaire mot à mot, les filets se tracent.
    all('[data-step]').forEach((step) => {
      gsap.from(all('.mask > span', step), { yPercent: 115, duration: 0.9, ease: 'power4.out', stagger: 0.06, scrollTrigger: { trigger: step, start: 'top 72%', toggleActions: 'play none none reverse' } });
      gsap.fromTo(all('[data-word]', step), { opacity: 0.28 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: scrub(step, 'top 45%', 'top -12%', true) });
      gsap.from(all('[data-rule]', step), { scaleX: 0, stagger: 0.3, ease: 'none', scrollTrigger: scrub(step, 'top 15%', 'top -25%') });
    });

    // La feuille blanche s'ouvre jusqu'aux bords, la fenêtre de démo se redresse depuis la vue isométrique.
    const sheet = document.querySelector('.sheet')!;
    gsap.fromTo(sheet, { clipPath: 'inset(0% 9% 0% 9% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: scrub(sheet, 'top bottom', 'top 25%', true) });

    const media = gsap.matchMedia();
    media.add('(min-width: 860px)', () => {
      const demo = document.querySelector('[data-tilt]')!;
      gsap.fromTo(demo, { transformPerspective: 1600, rotationX: 48, rotationZ: -16, scale: 0.78, y: 120 }, { rotationX: 0, rotationZ: 0, scale: 1, y: 0, ease: 'power1.out', scrollTrigger: scrub(demo.parentElement!, 'top bottom', 'top 22%') });
      // Cartes empilées : chacune recule quand la suivante la recouvre.
      const cards = all('[data-card]');
      cards.slice(0, -1).forEach((card, i) => gsap.to(card.firstElementChild, { scale: 0.9 + i * 0.02, y: -18, ease: 'none', scrollTrigger: scrub(cards[i + 1], 'top 85%', 'top 20%', true) }));
    });
    // Les petits cubes de chaque carte tombent en place.
    all('[data-card]').forEach((card) => gsap.from(all('[data-cube]', card), { y: -140, opacity: 0, stagger: 0.06, ease: 'power2.out', scrollTrigger: scrub(card, 'top 85%', 'top 25%') }));

    // Comparatif : l'ancienne façon se raye, la nouvelle se dévoile.
    const from = document.documentElement.dir === 'rtl' ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    all('[data-row]').forEach((row) => {
      gsap.fromTo(row.querySelector('[data-strike]'), { backgroundSize: '0% 2px' }, { backgroundSize: '100% 2px', ease: 'none', scrollTrigger: scrub(row, 'top 78%', 'top 58%') });
      gsap.fromTo(row.querySelector('[data-wipe]'), { clipPath: from }, { clipPath: 'inset(0 0% 0 0%)', ease: 'none', scrollTrigger: scrub(row, 'top 72%', 'top 50%') });
    });

    const line = document.querySelector('[data-line]')!;
    gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: scrub(line.parentElement!, 'top 62%', 'bottom 62%', true) });
  }
}
