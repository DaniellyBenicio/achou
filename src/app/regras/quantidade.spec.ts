import dados from '../../../public/dados/estoque.json';
import { ItemEstoque } from '../dados/modelos';
import { quantidadeAproximada } from './quantidade';

const itens = dados.itens as ItemEstoque[];
const com = (quantidade: number) =>
  quantidadeAproximada({ ...itens.find((i) => i.id === 'losartana-50-mg')!, quantidade } as ItemEstoque);

describe('quantidadeAproximada', () => {
  it.each([
    [1240, 'Cerca de 1.200 comprimidos'],
    [1299, 'Cerca de 1.200 comprimidos'],
    [100, 'Cerca de 100 comprimidos'],
    [99, 'Menos de 100 comprimidos'],
    [10, 'Menos de 100 comprimidos'],
    [9, 'Menos de 10 comprimidos'],
    [1, 'Menos de 10 comprimidos'],
    [0, null],
  ])('%i: %s', (quantidade, esperado) => expect(com(quantidade)).toBe(esperado));

  it('nunca aparece em falta nem no CAPS, mesmo se vier por engano', () => {
    for (const item of itens.filter((i) => i.situacao === 'EM_FALTA' || i.local === 'CAPS')) {
      expect(quantidadeAproximada({ ...item, quantidade: 500 } as unknown as ItemEstoque)).toBeNull();
    }
  });
});
