import { Component, inject } from '@angular/core';
import { Locale } from '../core/locale';

@Component({
  selector: 'app-weeks',
  template: `<section class="wrap pt-[12svh] pb-[62svh] wide:py-[22svh]" id="weeks" data-form="launch" data-scene="frost">
    <div class="w-full max-wide:bg-page max-wide:py-4 wide:w-[min(46%,36rem)]">
      <h2>{{ t().weeks.title }}</h2>
      <ol class="relative mt-4 ps-9">
        <li class="absolute inset-y-0 start-0 w-1.5 overflow-hidden rounded-full bg-ink/15" aria-hidden="true"></li>
        <li class="absolute inset-y-0 start-0 w-1.5 origin-top rounded-full bg-amber" data-line aria-hidden="true"></li>
        @for (item of t().weeks.items; track $index) {
          <li class="py-[5svh] transition-opacity duration-500 js:not-[.is-on]:opacity-60 wide:py-[13svh]" data-week>
            <p class="font-[650]">{{ item[0] }}</p><h3 class="mt-1 mb-2.5 text-[clamp(1.6rem,2.6vw,2.2rem)]">{{ item[1] }}</h3><p>{{ item[2] }}</p>
          </li>
        }
      </ol>
    </div>
  </section>`,
})
export class Weeks {
  protected readonly t = inject(Locale).t;
}
