import { inject } from '@angular/core';
import { RELOGIO } from '../regras/relogio';
import { EstoqueRepository } from './estoque-repository';
import { limparEstoque } from './limpar-estoque';
import { Estoque, ItemEstoque } from './modelos';

const DIA_MS = 24 * 60 * 60 * 1000;
const ESPERA_MAXIMA_MS = 10_000;

export type EstoqueJson = Estoque & { referencia: string };

export class JsonEstoqueRepository implements EstoqueRepository {
  private readonly agora = inject(RELOGIO);

  async carregar(): Promise<Estoque> {
    const resposta = await fetch('dados/estoque.json', {
      cache: 'no-store',
      signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    });
    if (!resposta.ok) throw new Error(`Falha ao carregar o estoque: ${resposta.status}`);
    return limparEstoque(trazerParaHoje(await resposta.json(), this.agora()));
  }
}

export function trazerParaHoje(dados: EstoqueJson, agora: Date): Estoque {
  const dias = Math.max(0, Math.floor((+agora - Date.parse(dados.referencia)) / DIA_MS));
  const andar = (iso: string) => new Date(Date.parse(iso) + dias * DIA_MS).toISOString();
  return {
    locais: dados.locais,
    itens: dados.itens.map((item): ItemEstoque => {
      const atualizadoEm = andar(item.atualizadoEm);
      if (item.local !== 'FARMACIA_CENTRAL') return { ...item, atualizadoEm };
      const { data, quantidade } = item.ultimaChegada;
      return {
        ...item,
        atualizadoEm,
        ultimaChegada: { data: andar(data).slice(0, 10), quantidade },
      };
    }),
  };
}
