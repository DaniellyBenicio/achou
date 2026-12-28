import { Component, computed, input } from '@angular/core';
import { Local } from '../dados/modelos';
import { Icone } from './icone';

@Component({
  selector: 'app-como-chegar',
  imports: [Icone],
  template: `@if (link(); as href) {
    <a
      class="botao botao-mapa"
      [href]="href"
      target="_blank"
      rel="noopener noreferrer"
      [attr.aria-label]="'Como chegar: ' + local().nome + '. Abre o Google Maps.'"
    >
      <app-icone nome="mapa" />Como chegar
    </a>
  }`,
})
export class ComoChegar {
  readonly local = input.required<Local>();
  protected readonly link = computed(() => {
    const ponto = this.local().mapa;
    return ponto && `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ponto)}`;
  });
}
