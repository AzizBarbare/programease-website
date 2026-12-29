import { Component, computed, inject, signal } from '@angular/core';
import { Locale } from '../core/locale';
import { tween } from '../core/tween';

const HOURS = 24;
const curve = (peak: number, width: number, top: number) => Array.from({ length: HOURS }, (_, h) => top * (0.08 + Math.exp(-(((h - peak) / width) ** 2))));
/** Données d'exemple : point de vente, e-commerce, GAB. */
const SERIES = [curve(14, 4.5, 11200), curve(20, 5, 9100), curve(11, 5.5, 4300)];
const RATES = [0.978, 0.939, 0.982];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Tableau de bord : la courbe suit les canaux choisis. */
@Component({
  selector: 'app-dash',
  template: `
  <div class="flex flex-wrap gap-x-12 gap-y-4 [&_b]:block [&_b]:text-[clamp(1.8rem,3.4vw,2.7rem)] [&_b]:leading-tight">
    <p>{{ d().auth }}<b><bdi>{{ total() }}</bdi></b></p><p>{{ d().rate }}<b><bdi>{{ rate() }}</bdi></b></p></div>
  <div class="my-6 flex flex-wrap gap-2">
    @for (name of d().channels; track $index) {
      <button class="min-h-11 rounded-md border-2 border-deep px-4 font-semibold aria-pressed:bg-deep aria-pressed:text-white" type="button" [attr.aria-pressed]="on()[$index]" (click)="toggle($index)">{{ name }}</button>
    }
  </div>
  <svg class="block h-52 w-full" viewBox="0 0 600 200" preserveAspectRatio="none" role="img" [attr.aria-label]="d().chart">
    <path class="fill-sea/45" [attr.d]="'M0,200L' + line() + 'L600,200Z'" /><path class="fill-none stroke-deep stroke-3" vector-effect="non-scaling-stroke" stroke-linejoin="round" [attr.d]="'M' + line()" /></svg>
  <p class="flex justify-between border-t-2 border-deep pt-1 text-[.95rem]" aria-hidden="true" dir="ltr">@for (hour of ['00:00', '06:00', '12:00', '18:00', '23:00']; track hour) { <span>{{ hour }}</span> }</p>`,
})
export class Dash {
  private readonly locale = inject(Locale);
  protected readonly d = computed(() => this.locale.t().demo.das);
  protected readonly on = signal([true, true, true]);
  private readonly goal = computed(() => Array.from({ length: HOURS }, (_, h) => sum(SERIES.map((s, i) => (this.on()[i] ? s[h] : 0)))));
  private readonly shown = signal(this.goal());
  private readonly volumes = computed(() => SERIES.map((s, i) => (this.on()[i] ? sum(s) : 0)));
  protected readonly total = computed(() => this.locale.number(Math.round(sum(this.volumes()))));
  protected readonly rate = computed(() => this.locale.number(sum(this.volumes().map((v, i) => v * RATES[i])) / sum(this.volumes()), { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  protected readonly line = computed(() => this.shown().map((v, h) => `${((h / (HOURS - 1)) * 600).toFixed(1)},${(192 - v / 125).toFixed(1)}`).join('L'));
  private stop = () => {};

  protected toggle(index: number): void {
    const next = this.on().map((v, i) => (i === index ? !v : v));
    // Au moins un canal reste affiché.
    if (!next.some(Boolean)) return;
    this.on.set(next);
    this.move(this.shown());
  }

  play(): void {
    this.move(Array<number>(HOURS).fill(0));
  }

  private move(from: number[]): void {
    this.stop();
    this.stop = tween(800, (k) => this.shown.set(this.goal().map((g, h) => from[h] + (g - from[h]) * k)));
  }
}
