import { afterNextRender, Component, ElementRef, inject, viewChild } from '@angular/core';
import { Locale } from './core/locale';
import { Stage } from './core/stage';
import { Demo } from './demos/demo';
import { Book } from './sections/book';
import { Header } from './sections/header';
import { Story } from './sections/story';
import { Value } from './sections/value';
import { Weeks } from './sections/weeks';

@Component({
  selector: 'app-home',
  imports: [Header, Story, Demo, Value, Weeks, Book],
  template: `
  <a class="fixed start-4 -top-20 z-20 bg-white px-4 py-3 text-ink focus:top-4" [href]="t().path + '#main'">{{ t().nav.skip }}</a>
  <canvas #scene class="pointer-events-none fixed inset-0 z-0 h-full w-full [.no-webgl_&]:hidden" aria-hidden="true"></canvas>
  <app-header />
  <main class="relative z-1 outline-none" id="main">
    <app-story />
    <div class="sheet grid gap-[clamp(5rem,10vw,9rem)] bg-white py-[clamp(4rem,9vw,8rem)] text-ink *:min-w-0">
      <app-demo />
      <app-value />
    </div>
    <app-weeks />
    <app-book />
  </main>
  <footer class="wrap relative z-1 flex flex-wrap items-center gap-x-10 gap-y-2.5 py-8">
    <img class="h-auto w-44" src="/logo-horizontal.svg" alt="" width="208" height="40" loading="lazy">
    <p>{{ t().foot.line }}</p><p class="wide:ms-auto">© {{ year }} ProgramEase. {{ t().foot.rights }}</p>
  </footer>`,
})
export class Home {
  protected readonly t = inject(Locale).t;
  protected readonly year = new Date().getFullYear();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('scene');

  constructor() {
    const stage = inject(Stage);
    afterNextRender(() => stage.start(this.canvas().nativeElement));
  }
}
