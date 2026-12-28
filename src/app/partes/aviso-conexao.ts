import { Component, computed, inject } from '@angular/core';
import { EstoqueStore } from '../dados/estoque-store';
import { quando } from '../regras/datas';
import { RELOGIO } from '../regras/relogio';
import { Icone } from './icone';

@Component({
  selector: 'app-aviso-conexao',
  imports: [Icone],
  template: `<div role="status">
    @if (texto(); as t) {
      <p class="aviso aviso-conexao"><app-icone nome="semInternet" /><span>{{ t }}</span></p>
    }
  </div>`,
})
export class AvisoConexao {
  private readonly store = inject(EstoqueStore);
  private readonly agora = inject(RELOGIO);
  protected readonly texto = computed(() => {
    const salvoEm = this.store.salvoEm();
    if (!this.store.semInternet() || !salvoEm) return null;
    return `Sem internet. Estes dados foram salvos em: ${quando(salvoEm, this.agora())}.`;
  });
}
