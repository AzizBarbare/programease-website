import { Component, inject } from '@angular/core';
import { Locale } from '../core/locale';
import { Iso } from '../ui/iso';

/** Modules complémentaires (cartes empilées) et comparatif. */
@Component({
  selector: 'app-value',
  imports: [Iso],
  host: { class: 'grid gap-[clamp(5rem,10vw,9rem)] *:min-w-0' },
  template: `
  <section class="wrap">
    <h2>{{ t().more.title }}</h2>
    <ul class="mt-10 grid gap-6">
      @for (item of t().more.items; track $index) {
        <li class="wide:sticky wide:top-28" data-card>
          <div class="grid items-center gap-8 rounded-2xl p-7 wide:min-h-[58svh] wide:grid-cols-2 wide:p-14" [class]="tones[$index]">
            <div><h3 class="text-[clamp(1.8rem,3.4vw,3rem)]">{{ item[0] }}</h3><p class="lead mt-4">{{ item[1] }}</p></div>
            <app-iso class="h-44 wide:h-72" [name]="glyphs[$index]" />
          </div>
        </li>
      }
    </ul>
  </section>

  <section class="wrap">
    <h2>{{ t().diff.title }}</h2>
    <table class="mt-10 w-full border-collapse text-start text-[1.1rem] max-wide:block [&_td]:align-top [&_th]:text-start [&_th]:align-top">
      <thead class="max-wide:sr-only"><tr>
        <td class="w-[22%]"></td><th class="w-[39%] px-2.5 py-3 text-[1.3rem] font-[750]" scope="col">{{ t().diff.a }}</th>
        <th class="w-[39%] rounded-t-xl bg-frost px-6 py-3 text-[1.3rem] font-[750]" scope="col">{{ t().diff.b }}</th></tr></thead>
      <tbody class="max-wide:block">
        @for (row of t().diff.rows; track $index) {
          <tr class="max-wide:mb-6 max-wide:block wide:border-b-2 wide:border-ink/15" data-row>
            <th class="px-2.5 py-3 font-semibold max-wide:block max-wide:px-0 max-wide:py-1" scope="row">{{ row[0] }}</th>
            <td class="px-2.5 py-3 max-wide:block max-wide:px-0 max-wide:py-1"><span class="bg-linear-to-r from-amber to-amber bg-[length:0%_2px] bg-[position:0_55%] bg-no-repeat rtl:bg-[position:100%_55%]" data-strike>{{ row[1] }}</span></td>
            <td class="bg-frost px-6 py-3 font-[650] max-wide:block max-wide:rounded-lg" [class.rounded-b-xl]="$last"><span class="block" data-wipe>{{ row[2] }}</span></td>
          </tr>
        }
      </tbody>
    </table>
    <p class="lead">{{ t().diff.who }}</p>
  </section>`,
})
export class Value {
  protected readonly t = inject(Locale).t;
  protected readonly tones = ['bg-frost', 'bg-honey', 'bg-[#ffe3bf]', 'bg-deep text-[#f2fcfb]'];
  protected readonly glyphs = ['AccountEase', 'MonitorEase', 'ParametEase', 'portal'];
}
