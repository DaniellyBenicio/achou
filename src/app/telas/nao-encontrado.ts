import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvisoConexao } from '../partes/aviso-conexao';
import { Cabecalho } from '../partes/cabecalho';
import { Icone } from '../partes/icone';
import { Consulta } from '../regras/consulta';

@Component({
  imports: [Cabecalho, AvisoConexao, Icone, RouterLink],
  template: `
    <app-cabecalho />
    <app-aviso-conexao />
    <main>
      <h1 tabindex="-1">Não achamos esse remédio</h1>
      @if (consulta.itens().length) {
        <section class="pilha">
          <h2>Você quis dizer?</h2>
          <ul class="pilha">
            @for (item of consulta.itens(); track item.id) {
              <li>
                <button type="button" class="card card-item" (click)="consulta.abrir(item.id)">
                  <strong class="nome">{{ item.nome }} {{ item.dose }}</strong>
                  <app-icone nome="seta" />
                </button>
              </li>
            }
          </ul>
        </section>
      }
      <section class="card">
        <h2>Dica</h2>
        <p>Confira o nome e a dose na receita.</p>
      </section>
      <a routerLink="/" class="botao"><app-icone nome="busca" />Procurar de novo</a>
    </main>
  `,
})
export class NaoEncontrado {
  protected readonly consulta = inject(Consulta);
}
