import { Component, computed, inject, signal } from '@angular/core';
import { Locale } from '../core/locale';
import { tween } from '../core/tween';

/** Nombre et montant d'exemple par ligne ; un facteur par type de rapport. */
const ROWS = [[184220, 61904310], [42115, 38220500], [1906, 702448], [96300, 0]];
const FACTORS = [1, 0.37, 1.62];

/** Rapport : le tableau se remplit, puis les contrôles passent. */
@Component({
  selector: 'app-report',
  template: `
  <div class="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1.5"><label class="font-[650]" for="kind">{{ d().pick }}</label>
    <select class="control w-auto max-w-full" id="kind" (change)="choose($event)">@for (kind of d().kinds; track $index) { <option>{{ kind }}</option> }</select></div>
  <table class="w-full border-collapse [&_td]:text-end [&_td,&_th]:border-b-2 [&_td,&_th]:border-ink/15 [&_td,&_th]:p-2.5 [&_th]:text-start [&_thead_th:not(:first-child)]:text-end">
    <thead><tr>@for (col of d().cols; track $index) { <th scope="col">{{ col }}</th> }</tr></thead>
    <tbody>@for (row of rows; track $index; let i = $index) { <tr><th class="font-medium" scope="row">{{ d().rows[i] }}</th>@for (value of row; track $index) { <td><bdi>{{ show(value) }}</bdi></td> }</tr> }</tbody>
  </table>
  <ul class="mt-5 grid gap-1">@for (check of d().checks; track $index) { <li class="relative ps-7"><i class="tick top-[.4em] size-4" [class.bg-sea]="progress() > 0.62 + $index * 0.16"></i>{{ check }}</li> }</ul>
  <p class="mt-4 min-h-[1.6em] font-[750]" role="status">{{ progress() < 1 ? '' : d().ready }}</p>`,
})
export class Report {
  private readonly locale = inject(Locale);
  protected readonly d = computed(() => this.locale.t().demo.rep);
  protected readonly rows = ROWS;
  protected readonly progress = signal(1);
  private readonly kind = signal(0);
  private stop = () => {};

  protected show(value: number): string {
    return this.locale.number(Math.round(value * FACTORS[this.kind()] * Math.min(1, this.progress() / 0.6)));
  }

  protected choose(event: Event): void {
    this.kind.set((event.target as HTMLSelectElement).selectedIndex);
    this.play();
  }

  play(): void {
    this.stop();
    this.stop = tween(3200, (k) => this.progress.set(k));
  }
}
