import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EstoqueStore } from '../dados/estoque-store';
import { AvisoConexao } from '../partes/aviso-conexao';
import { Cabecalho } from '../partes/cabecalho';
import { ComoChegar } from '../partes/como-chegar';
import { Icone } from '../partes/icone';
import { SeloSituacao } from '../partes/situacao';
import { Consulta } from '../regras/consulta';
import { diaCurto, estaDesatualizado, quando, textoHorario } from '../regras/datas';
import { quantidadeAproximada } from '../regras/quantidade';
import { RELOGIO } from '../regras/relogio';

@Component({
  imports: [Cabecalho, AvisoConexao, ComoChegar, Icone, SeloSituacao, RouterLink],
  template: `
    <app-cabecalho />
    <app-aviso-conexao />
    @if (consulta.aberto(); as item) {
      <main>
        <section class="pilha-curta">
          <h1 tabindex="-1">{{ item.nome }} {{ item.dose }}</h1>
          <p>{{ item.forma }}</p>
          <p>Confira a dose na receita.</p>
          <app-situacao class="grande" [situacao]="item.situacao" />
          @if (quantidade(); as q) {
            <p class="quantidade">{{ q }}</p>
          }
          @if (emFalta()) {
            <p class="nao-va">Não vá buscar hoje</p>
          }
          @if (antigo()) {
            <p class="aviso aviso-antigo">
              <app-icone nome="relogio" />
              <span>Faz mais de 3 dias que não atualizamos. O estoque pode ter mudado.</span>
            </p>
          }
        </section>

        @if (local(); as l) {
          <section class="onde" [class.onde-caps]="ehCaps()">
            <h2>
              <app-icone [nome]="ehCaps() ? 'caps' : 'farmacia'" />
              <span>{{ titulo() }}</span>
            </h2>
            @if (l.nomeCompleto) {
              <p>{{ l.nomeCompleto }}</p>
            }
            <p>{{ l.endereco }}</p>
            @if (!emFalta()) {
              <p><strong>{{ horario() }}</strong></p>
              <app-como-chegar [local]="l" />
            }
            @if (ehCaps()) {
              <p><strong>Este remédio não é entregue na Farmácia Central.</strong></p>
            }
          </section>

          <section class="card">
            <h2>
              <app-icone nome="levar" />
              <span>{{ emFalta() ? 'O que levar quando chegar' : 'O que levar' }}</span>
            </h2>
            <p>{{ l.oQueLevar }}</p>
          </section>
        }

        <section class="detalhes" aria-label="Detalhes do estoque">
          @for (linha of detalhes(); track linha) {
            <p>{{ linha }}</p>
          }
        </section>
        <a routerLink="/" class="botao"><app-icone nome="busca" />Procurar outro remédio</a>
      </main>
    }
  `,
})
export class Resultado {
  protected readonly consulta = inject(Consulta);
  private readonly store = inject(EstoqueStore);
  private readonly agora = inject(RELOGIO);

  protected readonly ehCaps = computed(() => this.consulta.aberto()?.local === 'CAPS');
  protected readonly emFalta = computed(() => this.consulta.aberto()?.situacao === 'EM_FALTA');
  protected readonly local = computed(() => {
    const item = this.consulta.aberto();
    return item ? this.store.local(item.local) : undefined;
  });
  protected readonly titulo = computed(() => {
    if (this.emFalta()) {
      return `Onde costuma ser entregue: ${this.ehCaps() ? 'CAPS' : 'FARMÁCIA CENTRAL'}`;
    }
    return this.ehCaps() ? 'Busque no CAPS' : 'Busque na FARMÁCIA CENTRAL';
  });
  protected readonly horario = computed(() => {
    const l = this.local();
    return l ? textoHorario(l.horario, !this.ehCaps(), this.agora()) : '';
  });
  protected readonly antigo = computed(() => {
    const item = this.consulta.aberto();
    return !!item && estaDesatualizado(item.atualizadoEm, this.agora());
  });
  protected readonly quantidade = computed(() => {
    const item = this.consulta.aberto();
    return item && quantidadeAproximada(item);
  });
  protected readonly detalhes = computed(() => {
    const item = this.consulta.aberto();
    if (!item) return [];
    const atualizado = `Atualizado: ${quando(item.atualizadoEm, this.agora())}.`;
    if (item.local === 'CAPS') return [atualizado];
    const { data, quantidade } = item.ultimaChegada;
    const contar = (n: number) =>
      `${n.toLocaleString('pt-BR')} ${n === 1 ? item.unidade.singular : item.unidade.plural}`;
    return [
      `Última chegada: ${diaCurto(data, this.agora())}, ${contar(quantidade)}.`,
      atualizado,
    ];
  });
}
