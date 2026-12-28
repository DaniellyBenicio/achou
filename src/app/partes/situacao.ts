import { Component, computed, input } from '@angular/core';
import { Situacao } from '../dados/modelos';
import { Icone, NomeIcone } from './icone';

const SITUACOES: Record<Situacao, { texto: string; icone: NomeIcone }> = {
  TEM: { texto: 'TEM', icone: 'tem' },
  ACABANDO: { texto: 'ACABANDO', icone: 'acabando' },
  EM_FALTA: { texto: 'EM FALTA', icone: 'falta' },
};

@Component({
  selector: 'app-situacao',
  imports: [Icone],
  template: `<span class="selo" [attr.data-situacao]="situacao()">
    <app-icone [nome]="info().icone" />{{ info().texto }}
  </span>`,
})
export class SeloSituacao {
  readonly situacao = input.required<Situacao>();
  protected readonly info = computed(() => SITUACOES[this.situacao()]);
}
