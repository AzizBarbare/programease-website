import { Component, computed, input } from '@angular/core';

/** Texte découpé en mots masqués, pour les effets de titre. Mots entiers : l'arabe garde ses liaisons. */
@Component({
  selector: 'app-words',
  template: `<span class="sr-only">{{ text() }}</span><span aria-hidden="true">@for (word of words(); track $index) {<span class="mask"><span class="inline-block">{{ word }}</span></span>{{ ' ' }}}</span>`,
})
export class Words {
  readonly text = input.required<string>();
  protected readonly words = computed(() => this.text().split(/\s+/));
}
