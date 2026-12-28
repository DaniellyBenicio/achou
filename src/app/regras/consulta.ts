import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EstoqueStore } from '../dados/estoque-store';
import { buscar } from './busca';

@Service()
export class Consulta {
  private readonly store = inject(EstoqueStore);
  private readonly router = inject(Router);
  private readonly texto = signal<string | null>(null);
  private readonly idAberto = signal<string | null>(null);

  readonly resultado = computed(() => {
    const texto = this.texto();
    const estoque = this.store.estoque();
    return texto === null || !estoque ? null : buscar(texto, estoque.itens);
  });
  readonly itens = computed(() => {
    const r = this.resultado();
    return r && r.tipo !== 'nada' ? r.itens : [];
  });
  readonly aberto = computed(
    () => this.store.estoque()?.itens.find((i) => i.id === this.idAberto()) ?? null,
  );

  async procurar(texto: string): Promise<void> {
    if (!this.store.estoque()) await this.store.carregar();
    this.texto.set(texto);
    const resultado = this.resultado();
    if (!resultado) return;
    if (resultado.tipo === 'achou' && resultado.itens.length === 1) {
      return this.abrir(resultado.itens[0].id);
    }
    await this.router.navigateByUrl(resultado.tipo === 'achou' ? '/lista' : '/nao-encontrado');
  }

  async abrir(id: string): Promise<void> {
    this.idAberto.set(id);
    await this.router.navigateByUrl('/resultado');
  }
}
