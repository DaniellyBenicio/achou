import { computed, inject, Service, signal } from '@angular/core';
import { RELOGIO } from '../regras/relogio';
import { ESTOQUE_REPOSITORY } from './estoque-repository';
import { limparEstoque } from './limpar-estoque';
import { Estoque, Local, LocalId } from './modelos';

const CHAVE = 'achou.estoque.v1';

interface Salvo {
  salvoEm: string;
  estoque: Estoque;
}

@Service()
export class EstoqueStore {
  private readonly repositorio = inject(ESTOQUE_REPOSITORY);
  private readonly agora = inject(RELOGIO);
  private readonly salvo = signal<Salvo | null>(null);
  private emAndamento: Promise<void> | null = null;

  readonly semInternet = signal(false);
  readonly falhou = signal(false);
  readonly estoque = computed(() => this.salvo()?.estoque ?? null);
  readonly salvoEm = computed(() => this.salvo()?.salvoEm ?? null);

  constructor() {
    addEventListener('online', () => void this.carregar());
    addEventListener('offline', () => this.semInternet.set(true));
  }

  carregar(): Promise<void> {
    this.emAndamento ??= this.buscar().finally(() => (this.emAndamento = null));
    return this.emAndamento;
  }

  local(id: LocalId): Local | undefined {
    return this.estoque()?.locais.find((l) => l.id === id);
  }

  private async buscar(): Promise<void> {
    this.falhou.set(false);
    try {
      const estoque = await this.repositorio.carregar();
      const salvo = { salvoEm: this.agora().toISOString(), estoque };
      this.salvo.set(salvo);
      this.semInternet.set(false);
      gravar(salvo);
    } catch {
      if (!this.salvo()) this.salvo.set(ler());
      this.semInternet.set(true);
      this.falhou.set(!this.salvo());
    }
  }
}

function gravar(salvo: Salvo): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(salvo));
  } catch {
  }
}

function ler(): Salvo | null {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Salvo | null;
    return salvo && { salvoEm: salvo.salvoEm, estoque: limparEstoque(salvo.estoque) };
  } catch {
    return null;
  }
}
