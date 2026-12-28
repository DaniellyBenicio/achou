import { Component, computed, input } from '@angular/core';

const TRACOS = {
  busca: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M15.5 15.5 20.5 20.5',
  voltar: 'M20 12H4.5M11 5l-7 7 7 7',
  seta: 'M9 5l7 7-7 7',
  tem: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M7.8 12.4l2.9 2.9 5.6-6',
  acabando: 'M12 3.5 21.5 20h-19zM12 10v4.5M12 17.2v.1',
  falta: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M8.7 8.7l6.6 6.6M15.3 8.7l-6.6 6.6',
  farmacia: 'M3 8.5 5 3h14l2 5.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM4.5 11.5V21h15v-9.5M12 13.5v5M9.5 16h5',
  caps: 'M8.5 21.5v-4A8 8 0 1 1 19 10l2 4-2 1v2a2 2 0 0 1-2 2h-2v2.5M11.5 14 8.4 10.9a1.9 1.9 0 0 1 3.1-2.2 1.9 1.9 0 0 1 3.1 2.2z',
  levar: 'M4 4h16v16H4zM7.5 9l1.5 1.5L11.5 8M14 9.5h3M7.5 15l1.5 1.5 2.5-2.5M14 15.5h3',
  mapa: 'M12 21.5s7-6.2 7-11.5a7 7 0 0 0-14 0c0 5.3 7 11.5 7 11.5M12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5',
  relogio: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M12 7v5.5l3.5 2',
  semInternet: 'M3 9.5a13 13 0 0 1 18 0M6.5 13.3a8 8 0 0 1 11 0M12 18v.1M4 4l16 16',
} as const;

export type NomeIcone = keyof typeof TRACOS;

@Component({
  selector: 'app-icone',
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="traco()" /></svg>`,
  styles: `
    :host { display: inline-flex; flex: none; }
    svg {
      width: var(--icone, 1.5rem); height: var(--icone, 1.5rem); fill: none; stroke: currentColor;
      stroke-width: var(--traco, 2.2); stroke-linecap: round; stroke-linejoin: round;
    }
  `,
})
export class Icone {
  readonly nome = input.required<NomeIcone>();
  protected readonly traco = computed(() => TRACOS[this.nome()]);
}
