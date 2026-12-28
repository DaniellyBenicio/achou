export type Situacao = 'TEM' | 'ACABANDO' | 'EM_FALTA';
export type LocalId = 'FARMACIA_CENTRAL' | 'CAPS';

export interface Horario {
  dias: number[];
  abre: string;
  fecha: string;
}

export interface Local {
  id: LocalId;
  nome: string;
  nomeCompleto?: string;
  endereco: string;
  mapa?: string;
  horario?: Horario;
  oQueLevar: string;
}

interface ItemBase {
  id: string;
  nome: string;
  dose: string;
  forma: string;
  situacao: Situacao;
  atualizadoEm: string;
}

export interface ItemFarmacia extends ItemBase {
  local: 'FARMACIA_CENTRAL';
  quantidade: number;
  unidade: { singular: string; plural: string };
  ultimaChegada: { data: string; quantidade: number };
}

export interface ItemCaps extends ItemBase {
  local: 'CAPS';
  quantidade?: never;
  unidade?: never;
  ultimaChegada?: never;
}

export type ItemEstoque = ItemFarmacia | ItemCaps;

export interface Estoque {
  locais: Local[];
  itens: ItemEstoque[];
}
