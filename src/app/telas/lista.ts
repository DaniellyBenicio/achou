import { Component, inject } from '@angular/core';
import { AvisoConexao } from '../partes/aviso-conexao';
import { Cabecalho } from '../partes/cabecalho';
import { Icone } from '../partes/icone';
import { SeloSituacao } from '../partes/situacao';
import { Consulta } from '../regras/consulta';
import { estaDesatualizado } from '../regras/datas';
import { RELOGIO } from '../regras/relogio';

@Component({
  imports: [Cabecalho, AvisoConexao, Icone, SeloSituacao],
  template: `
    <app-cabecalho />
    <app-aviso-conexao />
    <main>
      <div>
        <h1 tabindex="-1">Remédios encontrados</h1>
        <p>Confira a dose na receita e toque no remédio.</p>
      </div>
      <ul class="pilha">
        @for (item of consulta.itens(); track item.id) {
          <li>
            <button type="button" class="card card-item" (click)="consulta.abrir(item.id)">
              <span class="card-texto">
                <strong class="nome">{{ item.nome }} {{ item.dose }}</strong>
                <span>{{ item.forma }}</span>
                <app-situacao [situacao]="item.situacao" />
                <span class="local" [class]="item.local === 'CAPS' ? 'local-caps' : 'local-farmacia'">
                  <app-icone [nome]="item.local === 'CAPS' ? 'caps' : 'farmacia'" />
                  <span>{{ textoLocal(item.local, item.situacao) }}</span>
                </span>
                @if (antigo(item.atualizadoEm)) {
                  <span>O estoque pode ter mudado.</span>
                }
              </span>
              <app-icone nome="seta" />
            </button>
          </li>
        }
      </ul>
    </main>
  `,
})
export class Lista {
  protected readonly consulta = inject(Consulta);
  private readonly agora = inject(RELOGIO);

  protected antigo(iso: string): boolean {
    return estaDesatualizado(iso, this.agora());
  }

  protected textoLocal(local: string, situacao: string): string {
    if (situacao === 'EM_FALTA') {
      return `Não vá buscar hoje. Local: ${local === 'CAPS' ? 'CAPS' : 'FARMÁCIA CENTRAL'}`;
    }
    return local === 'CAPS' ? 'Busque no CAPS' : 'Busque na FARMÁCIA CENTRAL';
  }
}
