import { Component, computed, inject, signal } from '@angular/core';
import { EstoqueStore } from '../dados/estoque-store';
import { MARCA } from '../marca';
import { AvisoConexao } from '../partes/aviso-conexao';
import { ComoChegar } from '../partes/como-chegar';
import { Icone } from '../partes/icone';
import { Consulta } from '../regras/consulta';
import { textoHorario } from '../regras/datas';
import { RELOGIO } from '../regras/relogio';

@Component({
  imports: [Icone, AvisoConexao, ComoChegar],
  template: `
    <header class="topo topo-inicio">
      <img [src]="marca.logoFundoAzul" [alt]="marca.nome" width="198" height="90" />
      <p>{{ marca.subtitulo }}</p>
    </header>
    <app-aviso-conexao />
    <main>
      <form (submit)="procurar($event, campo.value)" autocomplete="off" novalidate>
        <h1 tabindex="-1"><label for="remedio">Qual remédio você procura?</label></h1>
        <div class="campo">
          <app-icone nome="busca" />
          <input
            #campo
            id="remedio"
            type="text"
            enterkeyhint="search"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="Ex.: Losartana"
            [attr.aria-invalid]="erro() ? true : null"
            aria-describedby="erro-busca"
          />
        </div>
        <p id="erro-busca" class="erro" role="alert">{{ erro() }}</p>
        <button type="submit" class="botao" [disabled]="procurando()">
          <app-icone nome="busca" />{{ procurando() ? 'Procurando...' : 'Procurar' }}
        </button>
      </form>

      @if (store.falhou()) {
        <section class="aviso aviso-bloco" role="alert">
          <p>Não conseguimos carregar os dados. Verifique sua internet.</p>
          <button type="button" class="botao" (click)="store.carregar()">Tentar de novo</button>
        </section>
      }

      @if (locais().length) {
        <section class="pilha">
          <h2>Horários e endereços</h2>
          @for (l of locais(); track l.id) {
            <article class="card linha" [class]="l.id === 'CAPS' ? 'card-caps' : 'card-farmacia'">
              <app-icone [nome]="l.id === 'CAPS' ? 'caps' : 'farmacia'" />
              <div>
                <h3>{{ l.nome }}</h3>
                @if (l.nomeCompleto) {
                  <p>{{ l.nomeCompleto }}</p>
                }
                <p>{{ l.endereco }}</p>
                <p><strong>{{ l.horarioHoje }}</strong></p>
                <app-como-chegar [local]="l" />
              </div>
            </article>
          }
        </section>
      }
      <p class="frase">{{ marca.fraseDivulgacao }}</p>
    </main>
  `,
})
export class Inicio {
  protected readonly marca = MARCA;
  protected readonly store = inject(EstoqueStore);
  private readonly consulta = inject(Consulta);
  private readonly agora = inject(RELOGIO);
  protected readonly erro = signal('');
  protected readonly procurando = signal(false);
  protected readonly locais = computed(() =>
    (this.store.estoque()?.locais ?? []).map((l) => ({
      ...l,
      horarioHoje: textoHorario(l.horario, l.id === 'FARMACIA_CENTRAL', this.agora()),
    })),
  );

  constructor() {
    void this.store.carregar();
  }

  protected async procurar(evento: Event, texto: string): Promise<void> {
    evento.preventDefault();
    if (texto.trim().length < 2) {
      this.erro.set('Escreva o nome do remédio.');
      return;
    }
    this.erro.set('');
    this.procurando.set(true);
    await this.consulta.procurar(texto);
    this.procurando.set(false);
  }
}
