import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { environment } from '../../environments/environment';
import { Locale } from '../core/locale';
import { Stage } from '../core/stage';
import { Words } from '../ui/words';

type Status = 'idle' | 'sending' | 'ok' | 'ko' | 'busy';

@Component({
  selector: 'app-book',
  imports: [FormField, Words],
  template: `<section class="wrap pt-[58svh] pb-[4svh] wide:pt-[7svh]" id="book" data-form="cube" data-scene="deep">
    <div class="w-full max-wide:bg-page max-wide:py-4 wide:w-[min(50%,38rem)]" data-assemble>
      <h2><app-words [text]="t().cta.title" /></h2>
      <p class="lead">{{ t().cta.sub }}</p>
      <form class="mt-9 grid gap-4 wide:grid-cols-2" novalidate (submit)="$event.preventDefault(); send()">
        <div>
          <label class="mb-1.5 block font-[650]" for="name">{{ t().cta.name }}</label>
          <input class="control" [class.invalid]="bad('name')" id="name" autocomplete="name" [formField]="request.name" aria-describedby="name-error">
          <p class="mt-1.5 font-semibold text-honey empty:hidden" id="name-error">{{ bad('name') ? t().cta.eName : '' }}</p>
        </div>
        <div>
          <label class="mb-1.5 block font-[650]" for="email">{{ t().cta.email }}</label>
          <input class="control" [class.invalid]="bad('email')" id="email" type="email" dir="ltr" autocomplete="email" [formField]="request.email" aria-describedby="email-error">
          <p class="mt-1.5 font-semibold text-honey empty:hidden" id="email-error">{{ bad('email') ? t().cta.eEmail : '' }}</p>
        </div>
        <div class="wide:col-span-2">
          <label class="mb-1.5 block font-[650]" for="company">{{ t().cta.company }}</label>
          <input class="control" id="company" autocomplete="organization" [formField]="request.company">
        </div>
        <div class="wide:col-span-2">
          <label class="mb-1.5 block font-[650]" for="message">{{ t().cta.msg }}</label>
          <textarea class="control" [class.invalid]="bad('message')" id="message" rows="4" [formField]="request.message" aria-describedby="message-error"></textarea>
          <p class="mt-1.5 font-semibold text-honey empty:hidden" id="message-error">{{ bad('message') ? t().cta.eMsg : '' }}</p>
        </div>
        <!-- Piège à robots : un visiteur ne le voit pas. -->
        <input class="pointer-events-none absolute size-px opacity-0" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true" [formField]="request.robot">
        <button class="btn justify-self-start wide:col-span-2" type="submit" [disabled]="status() === 'sending'">{{ t().cta.send }}</button>
        <p class="min-h-[1.6em] font-semibold wide:col-span-2" [class.text-honey]="status() === 'ko' || status() === 'busy'" role="status">
          @switch (status()) { @case ('sending') { {{ t().cta.sending }} } @case ('ok') { {{ t().cta.ok }} } @case ('ko') { {{ t().cta.ko }} } @case ('busy') { {{ t().cta.busy }} } }
        </p>
      </form>
    </div>
  </section>`,
  styles: `.invalid { border-color: var(--color-amber); box-shadow: 0 0 0 2px var(--color-amber); }`,
})
export class Book {
  protected readonly t = inject(Locale).t;
  private readonly stage = inject(Stage);
  private readonly empty = { name: '', email: '', company: '', message: '', robot: false };
  private readonly model = signal({ ...this.empty });
  protected readonly status = signal<Status>('idle');
  protected readonly request = form(this.model, (path) => {
    required(path.name);
    required(path.email);
    email(path.email);
    required(path.message);
  });

  protected bad(field: 'name' | 'email' | 'message'): boolean {
    const state = this.request[field]();
    return state.touched() && state.invalid();
  }

  protected async send(): Promise<void> {
    const { name, email: from, company, message, robot } = this.model();
    if (robot || this.status() === 'sending') return;
    this.status.set('idle');
    await submit(this.request, async () => {
      this.status.set('sending');
      try {
        const response = await fetch(environment.contactUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email: from, company, message }),
        });
        if (response.status === 429) {
          this.status.set('busy');
          return;
        }
        if (!((await response.json()) as { success?: boolean }).success) throw new Error('rejected');
        this.status.set('ok');
        this.stage.cheer();
      } catch {
        this.status.set('ko');
      }
    });
    if (this.status() === 'ok') this.request().reset({ ...this.empty });
    else {
      const first = (['name', 'email', 'message'] as const).find((field) => this.bad(field));
      if (first) document.getElementById(first)?.focus();
    }
  }
}
