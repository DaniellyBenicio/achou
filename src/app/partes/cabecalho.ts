import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MARCA } from '../marca';
import { Icone } from './icone';

@Component({
  selector: 'app-cabecalho',
  imports: [Icone],
  template: `<header class="topo topo-interno">
    <button type="button" class="botao-voltar" (click)="local.back()">
      <app-icone nome="voltar" />Voltar
    </button>
    <img [src]="marca.logoFundoAzul" [alt]="marca.nome" width="110" height="50" />
  </header>`,
})
export class Cabecalho {
  protected readonly marca = MARCA;
  protected readonly local = inject(Location);
}
