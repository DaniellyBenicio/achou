import { ItemEstoque } from '../dados/modelos';

export type ResultadoBusca =
  | { tipo: 'achou'; itens: ItemEstoque[] }
  | { tipo: 'sugestoes'; itens: ItemEstoque[] }
  | { tipo: 'nada' };

const MAXIMO_SUGESTOES = 6;
const LIGACOES = new Set(['de', 'do', 'da', 'e', 'com', 'em']);
const UNIDADES = new Set(['mg', 'ml', 'g', 'mcg', 'ui']);

export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b([1-9]\d{0,2})\.(\d{3})\b/g, '$1$2')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/[^a-z0-9.]+|\.(?!\d)/g, ' ')
    .trim();
}

const palavras = (texto: string) => normalizar(texto).split(' ').filter(Boolean);
const ehNumero = (p: string) => /^\d/.test(p);

export function buscar(texto: string, itens: readonly ItemEstoque[]): ResultadoBusca {
  const termos = palavras(texto).filter((p) => !LIGACOES.has(p));
  const numeros = termos.filter(ehNumero);
  const unidades = termos.filter((p) => UNIDADES.has(p));
  const nomes = termos.filter((p) => !ehNumero(p) && !UNIDADES.has(p));
  if (!nomes.some((n) => n.length >= 2)) return { tipo: 'nada' };

  const mesmaDose = (item: ItemEstoque) => {
    const dose = palavras(item.dose);
    return [...numeros, ...unidades].every((n) => dose.includes(n));
  };

  const achados = itens.filter((i) => distancia(nomes, i, false) === 0 && mesmaDose(i));
  if (achados.length) return { tipo: 'achou', itens: ordenar(achados) };

  const parecidos = itens
    .map((item) => ({ item, erro: distancia(nomes, item, true) }))
    .filter((p) => p.erro < Infinity)
    .sort((a, b) => a.erro - b.erro || comparar(a.item, b.item))
    .map((p) => p.item);
  const comADose = parecidos.filter(mesmaDose);
  const sugestoes = (comADose.length ? comADose : parecidos).slice(0, MAXIMO_SUGESTOES);
  return sugestoes.length ? { tipo: 'sugestoes', itens: sugestoes } : { tipo: 'nada' };
}

function distancia(termos: string[], item: ItemEstoque, aceitaErro: boolean): number {
  const nome = palavras(item.nome);
  const forma = palavras(item.forma);
  let total = 0;
  let casouNome = false;
  for (const termo of termos) {
    if (nome.some((p) => p.startsWith(termo))) {
      casouNome = true;
      continue;
    }
    if (termo.length >= 3 && forma.some((p) => p.startsWith(termo.replace(/s$/, '')))) continue;
    if (!aceitaErro) return Infinity;
    const erro = Math.min(...nome.map((p) => errosDeDigitacao(termo, p)));
    if (erro > errosAceitos(termo)) return Infinity;
    casouNome = true;
    total += erro;
  }
  return casouNome ? total : Infinity;
}

function errosAceitos(termo: string): number {
  if (termo.length < 4) return 0;
  return termo.length < 6 ? 1 : 2;
}

export function errosDeDigitacao(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const troca = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + troca);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

const comparar = (a: ItemEstoque, b: ItemEstoque) =>
  a.nome.localeCompare(b.nome, 'pt-BR') || parseFloat(a.dose) - parseFloat(b.dose);
const ordenar = (itens: ItemEstoque[]) => [...itens].sort(comparar);
