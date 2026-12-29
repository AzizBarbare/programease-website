import { Component, computed, DestroyRef, inject, output, signal } from '@angular/core';
import { Locale } from '../core/locale';
import { prefersStill } from '../core/tween';

/** Données d'exemple : référence, montant processeur, montant réseau. */
const LINES = [[482913, 1250, 1250], [482914, 86.4, 86.4], [482915, 312, 312], [482916, 700, 750], [482917, 45.9, 45.9], [482918, 2060, 2060]];

/** Rapprochement : les lignes se relient une à une, l'écart reste ouvert. */
@Component({
  selector: 'app-reconcile',
  template: `
  <div class="mb-2 grid grid-cols-[1fr_1.2rem_1fr] font-bold wide:grid-cols-[1fr_3rem_1fr]"><p>{{ d().left }}</p><p class="col-start-3">{{ d().right }}</p></div>
  <ul class="grid gap-2">
    @for (line of lines; track line[0]) {
      @let matched = $index < done(); @let gap = line[1] !== line[2];
      @let tone = !matched ? 'bg-white' : gap ? 'bg-honey' : 'bg-mint';
      <li class="grid grid-cols-[1fr_1.2rem_1fr] items-center wide:grid-cols-[1fr_3rem_1fr]">
        <span class="flex justify-between gap-2 rounded-md px-2 py-2 transition-colors duration-300 max-wide:text-[.92rem] wide:px-3.5" [class]="tone"><bdi>{{ line[0] }}</bdi><bdi>{{ locale.amount(line[1]) }}</bdi></span>
        <i class="h-[3px] origin-left transition-transform duration-300 rtl:origin-right" [class]="(matched ? 'scale-x-100 ' : 'scale-x-0 ') + (gap ? 'bg-[repeating-linear-gradient(90deg,var(--color-amber)_0_6px,transparent_6px_12px)]' : 'bg-sea')"></i>
        <span class="flex justify-between gap-2 rounded-md px-2 py-2 transition-colors duration-300 max-wide:text-[.92rem] wide:px-3.5" [class]="tone"><bdi>{{ line[0] }}</bdi><bdi>{{ locale.amount(line[2]) }}</bdi></span>
      </li>
    }
  </ul>
  <div class="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-semibold">
    <p role="status">{{ finished() ? d().done : d().run }}</p>
    <div class="flex items-center gap-4 transition-opacity duration-300" [class.invisible]="!finished()" [class.opacity-0]="!finished()"><p>{{ d().why }}</p>
      <button class="btn btn-small" type="button" (click)="ticket.emit()">{{ d().open }}</button></div>
  </div>`,
})
export class Reconcile {
  protected readonly locale = inject(Locale);
  protected readonly d = computed(() => this.locale.t().demo.rec);
  protected readonly lines = LINES;
  protected readonly done = signal(LINES.length);
  protected readonly finished = computed(() => this.done() === LINES.length);
  readonly ticket = output<void>();
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  play(): void {
    clearInterval(this.timer);
    if (prefersStill()) return;
    this.done.set(0);
    this.timer = setInterval(() => {
      this.done.update((n) => n + 1);
      if (this.finished()) clearInterval(this.timer);
    }, 400);
  }
}
