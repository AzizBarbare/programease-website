import { afterNextRender, Component, ElementRef, inject, signal, viewChild, viewChildren } from '@angular/core';
import { Locale } from '../core/locale';
import { Dash } from './dash';
import { Dispute } from './dispute';
import { Reconcile } from './reconcile';
import { Report } from './report';
import { Ticket } from './ticket';

const KEYS = ['rec', 'dis', 'rep', 'das', 'tic'] as const;
type Key = (typeof KEYS)[number];

/** Fenêtre de démonstration : un onglet par module. Sans JavaScript, tous les panneaux restent visibles. */
@Component({
  selector: 'app-demo',
  imports: [Reconcile, Dispute, Report, Dash, Ticket],
  template: `<section class="wrap grid items-start gap-x-[clamp(2rem,5vw,5rem)] gap-y-8 lap:grid-cols-[minmax(16rem,1fr)_minmax(0,2fr)]" id="demo">
    <div><h2>{{ t().demo.title }}</h2><p class="lead">{{ t().demo.sub }}</p></div>
    <div class="min-w-0"><div #window class="overflow-hidden rounded-2xl bg-frost" data-tilt>
      <div class="flex overflow-x-auto bg-deep [scrollbar-width:none]" role="tablist" [attr.aria-label]="t().demo.tabs">
        @for (key of keys; track key) {
          <button #tab class="min-h-14 flex-[1_0_auto] px-4 font-semibold text-[#f2fcfb] hover:bg-white/10 focus-visible:-outline-offset-4 focus-visible:outline-amber! aria-selected:bg-frost aria-selected:text-ink" type="button" role="tab"
            [id]="'tab-' + key" [attr.aria-controls]="'panel-' + key" [attr.aria-selected]="key === open()" [tabindex]="key === open() ? 0 : -1"
            (click)="select(key)" (keydown.arrowRight)="step($event, 1)" (keydown.arrowLeft)="step($event, -1)">{{ t().demo[key].name }}</button>
        }
      </div>
      @for (key of keys; track key) {
        <div class="min-h-132 p-[clamp(1.2rem,3vw,2.4rem)]" [class.js:hidden]="key !== open()" role="tabpanel" tabindex="0" [id]="'panel-' + key" [attr.aria-labelledby]="'tab-' + key">
          <div class="mb-6 flex items-start justify-between gap-4"><h3 class="leading-[1.3]">{{ t().demo[key].lead }}</h3>
            @if (key === 'rec' || key === 'rep') { <button class="min-h-9 shrink-0 font-semibold underline underline-offset-4" type="button" (click)="play(key)">{{ t().demo.replay }}</button> }
          </div>
          @switch (key) {
            @case ('rec') { <app-reconcile (ticket)="openTicket()" /> }
            @case ('dis') { <app-dispute /> }
            @case ('rep') { <app-report /> }
            @case ('das') { <app-dash /> }
            @case ('tic') { <app-ticket /> }
          }
        </div>
      }
    </div></div>
  </section>`,
})
export class Demo {
  protected readonly t = inject(Locale).t;
  protected readonly keys = KEYS;
  protected readonly open = signal<Key>('rec');
  private readonly window = viewChild.required<ElementRef<HTMLElement>>('window');
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');
  private readonly rec = viewChild.required(Reconcile);
  private readonly rep = viewChild.required(Report);
  private readonly das = viewChild.required(Dash);
  private readonly tic = viewChild.required(Ticket);

  constructor() {
    // La première démo démarre quand on la voit.
    afterNextRender(() => new IntersectionObserver((entries, observer) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      if (this.open() === 'rec') this.rec().play();
    }, { threshold: 0.5 }).observe(this.window().nativeElement));
  }

  protected select(key: Key): void {
    this.open.set(key);
    this.play(key);
  }

  protected play(key: Key): void {
    if (key === 'rec') this.rec().play();
    if (key === 'rep') this.rep().play();
    if (key === 'das') this.das().play();
  }

  protected openTicket(): void {
    this.tic().state.set(0);
    this.select('tic');
    this.focusOpenTab();
  }

  protected step(event: Event, by: number): void {
    event.preventDefault();
    const move = this.t().dir === 'rtl' ? -by : by;
    this.select(KEYS[(KEYS.indexOf(this.open()) + move + KEYS.length) % KEYS.length]);
    this.focusOpenTab();
  }

  private focusOpenTab(): void {
    this.tabs()[KEYS.indexOf(this.open())].nativeElement.focus({ preventScroll: true });
  }
}
