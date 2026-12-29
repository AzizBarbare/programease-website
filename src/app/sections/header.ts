import { Component, computed, inject } from '@angular/core';
import { LANGS, Locale } from '../core/locale';

@Component({
  selector: 'app-header',
  host: { role: 'banner', class: 'sticky top-0 z-10 block bg-page transition-colors duration-700' },
  template: `<div class="wrap flex items-center gap-2.5 py-3 wide:gap-6">
    <a class="me-auto shrink-0" [href]="t().path"><img class="h-auto w-36 wide:w-52" src="/logo-horizontal.svg" alt="ProgramEase" width="208" height="40"></a>
    <nav class="hidden gap-6 lap:flex" [attr.aria-label]="t().nav.main">
      @for (link of links(); track link.id) {
        <a class="py-2.5 text-[.98rem] font-semibold decoration-2 underline-offset-[.3em] hover:underline" [href]="t().path + '#' + link.id">{{ link.label }}</a>
      }
    </nav>
    <div class="flex" role="group" [attr.aria-label]="t().nav.langs">
      @for (l of langs; track l.lang) {
        <a class="min-w-9 py-2.5 text-center text-[.98rem] font-semibold decoration-2 underline-offset-[.3em] hover:underline aria-[current]:underline wide:min-w-11"
          [href]="l.path" [attr.lang]="l.lang" [attr.hreflang]="l.lang" [attr.aria-label]="l.name" [attr.aria-current]="l.lang === t().lang ? 'page' : null">{{ l.short }}</a>
      }
    </div>
    <a class="btn btn-small max-wide:hidden" [href]="t().path + '#book'">{{ t().nav.book }}</a>
  </div>`,
})
export class Header {
  protected readonly t = inject(Locale).t;
  protected readonly langs = LANGS;
  protected readonly links = computed(() => {
    const { how, demo, weeks } = this.t().nav;
    return [{ id: 'how', label: how }, { id: 'demo', label: demo }, { id: 'weeks', label: weeks }];
  });
}
