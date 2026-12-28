import { Estoque, ItemEstoque } from './modelos';

export function limparEstoque(origem: Estoque): Estoque {
  return { locais: origem.locais, itens: origem.itens.map(limparItem) };
}

function limparItem(item: ItemEstoque): ItemEstoque {
  const { id, nome, dose, forma, situacao, atualizadoEm } = item;
  const base = { id, nome, dose, forma, situacao, atualizadoEm };
  if (item.local !== 'FARMACIA_CENTRAL') return { ...base, local: 'CAPS' };
  const { quantidade, unidade, ultimaChegada } = item;
  return { ...base, local: 'FARMACIA_CENTRAL', quantidade, unidade, ultimaChegada };
}
