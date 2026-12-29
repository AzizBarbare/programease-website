import { TestBed } from '@angular/core/testing';
import ar from './content/ar.json';
import en from './content/en.json';
import fr from './content/fr.json';
import { Locale } from './core/locale';
import { Demo } from './demos/demo';
import { Book } from './sections/book';

const keys = (value: unknown, path = ''): string[] =>
  value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => keys(v, `${path}.${k}`)) : [path];

describe('textes', () => {
  it('ont les mêmes clés dans les trois langues', () => {
    expect(keys(fr)).toEqual(keys(en));
    expect(keys(ar)).toEqual(keys(en));
  });
});

describe('démos', () => {
  const setup = async () => {
    vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
    // Mouvement réduit : chaque démo affiche directement son état final.
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    await TestBed.inject(Locale).load('fr');
    const fixture = TestBed.createComponent(Demo);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const click = async (el: Element | null | undefined) => { (el as HTMLElement).click(); await fixture.whenStable(); };
    const button = (panel: string, label: string) => [...root.querySelectorAll(`#panel-${panel} button`)].find((b) => b.textContent!.trim() === label);
    return { root, click, button };
  };
  afterEach(() => vi.unstubAllGlobals());

  it("ouvre un ticket depuis l'écart, puis le résout", async () => {
    const { root, click, button } = await setup();
    await click(button('rec', fr.demo.rec.open));
    expect(root.querySelector('[aria-selected=true]')!.id).toBe('tab-tic');
    await click(button('tic', fr.demo.tic.act[0]));
    await click(button('tic', fr.demo.tic.act[1]));
    expect(root.querySelector('#panel-tic [role=status]')!.textContent).toBe(fr.demo.tic.who[2]);
  });

  it('garde toujours un canal affiché', async () => {
    const { root, click } = await setup();
    const channels = [...root.querySelectorAll('#panel-das button')];
    for (const c of channels) await click(c);
    expect(channels.map((c) => c.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true']);
  });

  it('compte les jours restants à chaque étape du litige', async () => {
    const { root, click, button } = await setup();
    await click(button('dis', fr.demo.dis.next));
    expect(root.querySelector('#panel-dis')!.textContent).toContain('24 jours');
  });
});

describe('formulaire', () => {
  afterEach(() => vi.unstubAllGlobals());

  it("explique la limite d'envoi et garde le message saisi", async () => {
    vi.stubGlobal('fetch', async () => new Response('{"success":false}', { status: 429 }));
    await TestBed.inject(Locale).load('fr');
    const fixture = TestBed.createComponent(Book);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const field = (id: string) => root.querySelector<HTMLInputElement>(`#${id}`)!;
    for (const [id, value] of [['name', 'Test'], ['email', 'test@example.com'], ['message', 'Bonjour']]) {
      field(id).value = value;
      field(id).dispatchEvent(new Event('input'));
    }
    root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await vi.waitFor(() => expect(root.querySelector('[role=status]')!.textContent!.trim()).toBe(fr.cta.busy));
    expect(field('message').value).toBe('Bonjour');
  });
});
