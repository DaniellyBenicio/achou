import { ItemEstoque } from '../dados/modelos';

export function quantidadeAproximada(item: ItemEstoque): string | null {
  if (item.local !== 'FARMACIA_CENTRAL' || item.situacao === 'EM_FALTA' || item.quantidade <= 0) return null;
  const { quantidade, unidade } = item;
  if (quantidade < 10) return `Menos de 10 ${unidade.plural}`;
  if (quantidade < 100) return `Menos de 100 ${unidade.plural}`;
  return `Cerca de ${(Math.floor(quantidade / 100) * 100).toLocaleString('pt-BR')} ${unidade.plural}`;
}
