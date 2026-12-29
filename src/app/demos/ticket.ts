import { Component, computed, inject, signal } from '@angular/core';
import { Locale } from '../core/locale';

/** Ticket : attribuer, résoudre, rouvrir. */
@Component({
  selector: 'app-ticket',
  template: `<div class="grid justify-items-start gap-2 rounded-lg border-s-10 bg-white px-6 py-5 transition-colors duration-300" [class]="['border-amber', 'border-honey', 'border-sea'][state()]">
    <p class="text-[1.1rem] font-bold">{{ d().title }}</p><p>{{ d().from }}</p>
    <p class="mt-3 font-bold" role="status">{{ d().who[state()] }}</p>
    <div class="mt-2 mb-4 w-full">{{ d().sla }}<div class="mt-1.5 h-3.5 overflow-hidden rounded-[3px] bg-frost"><i class="block h-full bg-sea transition-[width] duration-700" [style.width.%]="[12, 34, 46][state()]"></i></div></div>
    <button class="btn btn-small" type="button" (click)="state.set((state() + 1) % 3)">{{ d().act[state()] }}</button>
  </div>`,
})
export class Ticket {
  private readonly t = inject(Locale).t;
  protected readonly d = computed(() => this.t().demo.tic);
  readonly state = signal(0);
}
