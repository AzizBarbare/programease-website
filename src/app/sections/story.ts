import { Component, inject } from '@angular/core';
import { Locale } from '../core/locale';
import { Words } from '../ui/words';

/** Ouverture, constat et les cinq étapes : une scène 3D par section défile derrière le texte (`data-form`). */
@Component({
  selector: 'app-story',
  imports: [Words],
  template: `
  <section class="hero wrap flex items-start pt-8 pb-[48svh] wide:min-h-[calc(100svh-4.4rem)] wide:items-center wide:pb-16" data-form="globe" data-scene="frost">
    <div class="copy w-full wide:w-[min(48%,44rem)]">
      <h1><app-words [text]="t().hero.title" /></h1>
      <p class="lead max-w-[27em]" data-fade>{{ t().hero.sub }}</p>
      <p class="mt-8 flex flex-wrap gap-3" data-fade>
        <a class="btn" [href]="t().path + '#book'">{{ t().nav.book }}</a>
        <a class="btn btn-ghost" [href]="t().path + '#demo'">{{ t().hero.see }}</a>
      </p>
      <ul class="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-base" data-fade>
        @for (fact of t().hero.facts; track $index) { <li><b class="font-[750]"><bdi>{{ fact[0] }}</bdi></b> {{ fact[1] }}</li> }
      </ul>
    </div>
  </section>

  <section class="wrap min-h-[150svh] max-wide:flex max-wide:items-end wide:min-h-[190svh]" data-form="payment" data-scene="frost">
    <div class="w-full max-wide:bg-page max-wide:py-4 wide:sticky wide:top-[20svh] wide:w-[min(100%,38rem)]" data-assemble>
      <h2><app-words [text]="t().cracks.title" /></h2>
      <p class="lead" data-piece>{{ t().cracks.sub }}</p>
      <dl class="mt-10 grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-x-10 gap-y-6">
        @for (item of t().cracks.items; track $index) { <div data-piece><dt>{{ item[0] }}</dt><dd>{{ item[1] }}</dd></div> }
      </dl>
    </div>
  </section>

  <div class="relative" id="how">
    <nav class="pointer-events-none absolute inset-y-0 start-5 hidden lap:block" [attr.aria-label]="t().nav.steps">
      <ol class="pointer-events-auto sticky top-[38svh] grid gap-3">
        @for (step of t().steps; track $index) {
          <li><a class="group block p-1" data-mark [href]="t().path + '#step-' + ($index + 1)" [attr.aria-label]="step.title">
            <span class="relative block h-12 w-3 overflow-hidden rounded-[3px] bg-frost/25 transition-colors group-hover:bg-frost/50"><i class="absolute inset-0 origin-top scale-y-(--done,0) bg-amber"></i></span></a></li>
        }
      </ol>
    </nav>
    @for (step of t().steps; track $index) {
      <section class="wrap min-h-[150svh] wide:min-h-[185svh]" [id]="'step-' + ($index + 1)" data-step [attr.data-form]="forms[$index]" data-scene="deep">
        <div class="sticky top-[50svh] w-full pb-[4svh] wide:top-[26svh] wide:w-[min(44%,34rem)] wide:pb-[20svh]">
          <h2 class="max-wide:text-[1.7rem]"><app-words [text]="step.title" /></h2>
          <p class="lead max-wide:mt-3">@for (word of step.text.split(' '); track $index) {<span data-word>{{ word }}</span>{{ ' ' }}}</p>
          <dl class="mt-4 wide:mt-8">
            @for (row of [[t().io.in, step.in], [t().io.out, step.out]]; track $index) {
              <div class="relative grid grid-cols-[5.5rem_1fr] py-2 wide:py-3"><i class="absolute inset-x-0 top-0 h-0.5 origin-left bg-rule rtl:origin-right" data-rule></i><dt>{{ row[0] }}</dt><dd>{{ row[1] }}</dd></div>
            }
          </dl>
        </div>
      </section>
    }
  </div>`,
})
export class Story {
  protected readonly t = inject(Locale).t;
  protected readonly forms = ['onboarding', 'binary', 'matching', 'maze', 'kpi'];
}
