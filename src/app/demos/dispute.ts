import { Component, computed, inject, signal } from '@angular/core';
import { Locale } from '../core/locale';
import { tween } from '../core/tween';

const DAYS = [30, 24, 18, 18];

/** Litige : une étape par clic. */
@Component({
  selector: 'app-dispute',
  template: `
  <div class="flex flex-wrap justify-between gap-x-8 gap-y-2 rounded-lg bg-white px-6 py-5">
    <div><p class="text-[1.1rem] font-bold">{{ d().case }}</p><p>{{ d().amount }} <b><bdi>{{ locale.amount(1840) }} MAD</bdi></b></p></div>
    <p>{{ d().deadline }} <b>{{ days() }} {{ d().days }}</b></p>
  </div>
  <ol class="my-6">
    @for (name of d().stages; track $index) {
      <li class="relative ps-10 pb-4 transition-opacity duration-300" [class.js:opacity-60]="$index > stage()" [attr.aria-current]="$index === stage() ? 'step' : null">
        <i class="tick top-1 z-1 size-[1.15rem]" [class.bg-amber]="$index === stage()" [class.bg-sea]="$index < stage()"></i>
        @if (!$last) { <i class="absolute start-2 top-4 -bottom-1.5 w-0.5 bg-ink"></i> }
        <b class="block">{{ name }}</b>{{ d().notes[$index] }}
      </li>
    }
  </ol>
  <button class="btn btn-small" type="button" (click)="next()">{{ stage() === 3 ? d().again : d().next }}</button>`,
})
export class Dispute {
  protected readonly locale = inject(Locale);
  protected readonly d = computed(() => this.locale.t().demo.dis);
  protected readonly stage = signal(0);
  protected readonly days = signal(DAYS[0]);
  private stop = () => {};

  protected next(): void {
    this.stage.update((s) => (s + 1) % DAYS.length);
    const from = this.days(), to = DAYS[this.stage()];
    this.stop();
    this.stop = tween(700, (k) => this.days.set(Math.round(from + (to - from) * k)));
  }
}
