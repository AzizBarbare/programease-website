import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../environments/environment';
import en from '../content/en.json';

const SITE = environment.site;

export type Content = typeof en;
export type Lang = 'en' | 'fr' | 'ar';

export const LANGS = [
  { lang: 'en', path: '/', name: 'English', short: 'EN' },
  { lang: 'fr', path: '/fr/', name: 'Français', short: 'FR' },
  { lang: 'ar', path: '/ar/', name: 'العربية', short: 'ع' },
] as const;

/** Textes de la langue courante. */
@Injectable({ providedIn: 'root' })
export class Locale {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly content = signal<Content>(en);
  readonly t = this.content.asReadonly();

  async load(lang: Lang): Promise<Content> {
    const content: Content =
      lang === 'fr' ? (await import('../content/fr.json')).default : lang === 'ar' ? (await import('../content/ar.json')).default : en;
    this.content.set(content);
    // L'en-tête est écrit au prérendu ; le navigateur le reçoit déjà complet.
    if (!this.browser) this.writeHead(content);
    return content;
  }

  /** Chiffres latins partout, y compris en arabe (usage au Maroc). */
  number(value: number, options?: Intl.NumberFormatOptions): string {
    return value.toLocaleString(this.t().lang === 'fr' ? 'fr-FR' : 'en-US', options);
  }

  amount(value: number): string {
    return this.number(value, { minimumFractionDigits: 2 });
  }

  private writeHead(t: Content): void {
    const { documentElement: html, head } = this.document;
    html.lang = t.lang;
    html.dir = t.dir;
    this.title.setTitle(t.meta.title);
    const url = SITE + t.path;
    for (const [name, content] of [['description', t.meta.desc], ['twitter:card', 'summary_large_image']]) this.meta.updateTag({ name, content });
    for (const [property, content] of [
      ['og:type', 'website'], ['og:url', url], ['og:title', t.meta.title], ['og:description', t.meta.desc],
      ['og:image', `${SITE}/og-image.png`], ['og:image:width', '1200'], ['og:image:height', '630'],
    ]) this.meta.updateTag({ property, content });

    const link = (attributes: Record<string, string>) => {
      const el = this.document.createElement('link');
      Object.entries(attributes).forEach(([k, v]) => el.setAttribute(k, v));
      head.appendChild(el);
    };
    link({ rel: 'canonical', href: url });
    LANGS.forEach((l) => link({ rel: 'alternate', hreflang: l.lang, href: SITE + l.path }));
    link({ rel: 'alternate', hreflang: 'x-default', href: `${SITE}/` });
    const data = this.document.createElement('script');
    data.type = 'application/ld+json';
    data.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'ProgramEase', url: `${SITE}/`, logo: `${SITE}/logo-horizontal.svg`, description: t.meta.desc });
    head.appendChild(data);
  }
}
