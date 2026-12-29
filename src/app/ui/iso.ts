import { Component, computed, input } from '@angular/core';

type Cube = readonly [x: number, y: number, z: number, amber?: boolean];
const column = (x: number, z: number, height: number, amber = false): Cube[] => Array.from({ length: height }, (_, y): Cube => [x, y, z, amber && y === height - 1]);

/** Pictogrammes isométriques, dessinés avec les petits cubes du logo. */
const GLYPHS: Record<string, Cube[]> = {
  // Comptabilité : colonnes qui montent.
  AccountEase: [1, 2, 3, 5].flatMap((h, i) => [...column(i, 0, h, true), ...column(i, 1, h, true)]),
  // Surveillance : une onde avec un pic d'alerte.
  MonitorEase: [1, 2, 1, 2, 5, 2, 1].flatMap((h, i) => column(i, 0, h, h === 5)),
  // Paramétrage : trois curseurs.
  ParametEase: [1, 4, 2].flatMap((knob, row) => Array.from({ length: 6 }, (_, x): Cube => [x, 0, row * 2]).concat([[knob, 1, row * 2, true]])),
  // Portail marchand : une boutique avec son auvent.
  portal: [...[0, 1, 2, 3].flatMap((x) => [0, 1, 2].flatMap((z) => (z === 2 && (x === 1 || x === 2) ? [] : column(x, z, 3)))), ...[0, 1, 2, 3].map((x): Cube => [x, 3, 2, true]), ...[0, 1, 2, 3].map((x): Cube => [x, 2.98, 3, true])],
};
const X = 26, Y = 15, H = 30;

@Component({
  selector: 'app-iso',
  host: { 'aria-hidden': 'true', class: 'block' },
  template: `<svg [attr.viewBox]="shape().box" class="h-full w-full overflow-visible">
    @for (c of shape().cubes; track $index) {
      <g data-cube><g [attr.transform]="c.at">
        <path d="M0,-30 26,-15 0,0 -26,-15Z" [attr.fill]="c.amber ? '#ff9f1c' : '#fff'" />
        <path d="M0,0 26,-15 26,15 0,30Z" [attr.fill]="c.amber ? '#e58a0c' : '#2ec4b6'" />
        <path d="M0,0 -26,-15 -26,15 0,30Z" [attr.fill]="c.amber ? '#ffbf69' : '#8fe3da'" />
      </g></g>
    }</svg>`,
})
export class Iso {
  readonly name = input.required<string>();
  protected readonly shape = computed(() => {
    const cubes = [...(GLYPHS[this.name()] ?? GLYPHS['portal'])]
      .sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]))
      .map(([x, y, z, amber]) => ({ x: (x - z) * X, y: (x + z) * Y - y * H, amber }));
    const xs = cubes.map((c) => c.x), ys = cubes.map((c) => c.y);
    const left = Math.min(...xs) - X, top = Math.min(...ys) - H;
    return {
      cubes: cubes.map((c) => ({ at: `translate(${c.x} ${c.y})`, amber: c.amber })),
      box: `${left} ${top} ${Math.max(...xs) + X - left} ${Math.max(...ys) + H - top}`,
    };
  });
}
