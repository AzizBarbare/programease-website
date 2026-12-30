import { Component, input } from '@angular/core';

/** Contour d'un engrenage de 8 dents, centré sur l'origine. */
const gear = (r: number) => Array.from({ length: 32 }, (_, i) => {
  const a = ((i - 0.5) / 32) * Math.PI * 2, d = i % 4 < 2 ? r : r * 0.78;
  return `${i ? 'L' : 'M'}${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`;
}).join('') + 'Z';

/** Pictogrammes en volume des modules ; chaque `data-part` tombe en place au défilement. */
@Component({
  selector: 'app-iso',
  host: { 'aria-hidden': 'true', class: 'block' },
  template: `<svg viewBox="0 0 320 240" class="h-full w-full overflow-visible" stroke-linejoin="round" stroke-linecap="round">
    @switch (name()) {
      @case ('AccountEase') {
        <!-- Comptabilité et change : des piles de pièces qui montent. -->
        @for (pile of piles; track pile.x) {
          @for (y of pile.levels; track y) {
            <g data-part><g [attr.transform]="'translate(' + pile.x + ' ' + y + ')'">
              <path d="M-42,0V16A42,20 0 0 0 42,16V0Z" fill="#e58a0c" /><ellipse rx="42" ry="20" fill="#ff9f1c" /><ellipse rx="33" ry="15" fill="#ffbf69" />
              @if ($last) { <text transform="scale(1 .55)" y="13" text-anchor="middle" font-size="38" font-weight="800" fill="#0c2b30">{{ pile.sign }}</text> }
            </g></g>
          }
        }
      }
      @case ('MonitorEase') {
        <!-- Surveillance : un écran radar, une onde et une cloche d'alerte. -->
        <g data-part><circle cx="150" cy="132" r="96" fill="#1c9d92" /><circle cx="150" cy="122" r="96" fill="#2ec4b6" /><circle cx="150" cy="122" r="80" fill="#0a3f42" /></g>
        <g data-part fill="none" stroke="#2ec4b6" stroke-width="2"><circle cx="150" cy="122" r="54" /><circle cx="150" cy="122" r="28" /></g>
        <g data-part><path d="M82,126H112L126,96 146,158 166,78 182,126H218" fill="none" stroke="#cbf3f0" stroke-width="8" /></g>
        <g data-part><circle cx="238" cy="58" r="38" fill="#e58a0c" /><circle cx="238" cy="53" r="38" fill="#fff" />
          <path d="M218,66C224,60 222,34 238,34S252,60 258,66Z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="4" /><circle cx="238" cy="74" r="5" fill="#ff9f1c" /></g>
      }
      @case ('ParametEase') {
        <!-- Paramétrage : deux engrenages et un utilisateur. -->
        <g data-part><g transform="translate(130 132)"><path [attr.d]="big" transform="translate(0 10)" fill="#1c9d92" stroke="#1c9d92" stroke-width="8" /><path [attr.d]="big" fill="#2ec4b6" stroke="#2ec4b6" stroke-width="8" /><circle r="46" fill="#fff" /></g></g>
        <g data-part><circle cx="130" cy="119" r="15" fill="#0a3f42" /><path d="M102,162C102,132 158,132 158,162Q130,176 102,162Z" fill="#0a3f42" /></g>
        <g data-part><g transform="translate(244 72)"><path [attr.d]="small" transform="translate(0 8)" fill="#e58a0c" stroke="#e58a0c" stroke-width="6" /><path [attr.d]="small" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="6" /><circle r="17" fill="#ffe3bf" /></g></g>
      }
      @default {
        <!-- Portail marchand : une boutique, son auvent et un paiement accepté. -->
        <g data-part><ellipse cx="160" cy="212" rx="128" ry="20" fill="#14676a" /></g>
        <g data-part><path d="M72,96H248V200Q248,210 238,210H82Q72,210 72,200Z" fill="#cbf3f0" /><path d="M94,210V146A24,24 0 0 1 142,146V210Z" fill="#2ec4b6" /><circle cx="133" cy="176" r="4" fill="#fff" /><circle cx="196" cy="152" r="28" fill="#fff" /><path d="M176,156A20,20 0 0 1 200,133" fill="none" stroke="#8fe3da" stroke-width="6" /></g>
        <g data-part><path d="M82,42H238L262,92H58Z" fill="#ff9f1c" />
          @for (x of [58, 99, 140, 181, 222]; track x) { <path [attr.d]="'M' + x + ',92a20.5,22 0 0 0 41,0Z'" [attr.fill]="$even ? '#ff9f1c' : '#fff'" /> }</g>
        <g data-part><circle cx="256" cy="184" r="30" fill="#e58a0c" /><circle cx="256" cy="179" r="30" fill="#ffbf69" /><path d="M243,180L253,190 270,169" fill="none" stroke="#0c2b30" stroke-width="7" /></g>
      }
    }</svg>`,
})
export class Iso {
  readonly name = input.required<string>();
  protected readonly big = gear(86);
  protected readonly small = gear(40);
  protected readonly piles = [{ x: 60, count: 2, sign: '$' }, { x: 160, count: 5, sign: '€' }, { x: 260, count: 8, sign: '£' }]
    .map(({ x, count, sign }) => ({ x, sign, levels: Array.from({ length: count }, (_, n) => 196 - n * 20) }));
}
