import dados from '../../../public/dados/estoque.json';
import { ItemEstoque } from '../dados/modelos';
import { buscar } from './busca';

const itens = dados.itens as ItemEstoque[];
const procurar = (texto: string, em = itens) => {
  const r = buscar(texto, em);
  return [r.tipo, ...(r.tipo === 'nada' ? [] : r.itens.map((i) => `${i.nome} ${i.dose}`))];
};

describe('buscar', () => {
  it.each(['losartana', 'LOSARTANA', ' Losártana ', 'losar', 'losartana comprimidos'])(
    'acha "%s" nas duas doses',
    (texto) => expect(procurar(texto)).toEqual(['achou', 'Losartana 50 mg', 'Losartana 100 mg']),
  );

  it.each(['losartana 50mg', 'losartana de 50 mg'])(
    'com a dose em "%s", acha só ela',
    (texto) => expect(procurar(texto)).toEqual(['achou', 'Losartana 50 mg']),
  );

  it('mostra doses diferentes como itens separados', () => {
    expect(procurar('metformina')).toEqual(['achou', 'Metformina 500 mg', 'Metformina 850 mg']);
    expect(procurar('metformina 850')).toEqual(['achou', 'Metformina 850 mg']);
  });

  it.each([
    ['losratana 50', 'Losartana 50 mg'],
    ['fluoxitina', 'Fluoxetina 20 mg'],
    ['captopriu', 'Captopril 25 mg'],
    ['sinvastina 40', 'Sinvastatina 40 mg'],
  ])('com erro em "%s", só sugere %s', (texto, esperado) =>
    expect(procurar(texto)).toEqual(['sugestoes', esperado]),
  );

  it('não troca remédios de nome parecido', () => {
    expect(procurar('prednisona')).toEqual(['achou', 'Prednisona 20 mg']);
    const semPrednisona = itens.filter((i) => i.nome !== 'Prednisona');
    expect(procurar('prednisona', semPrednisona)[0]).toBe('sugestoes');
  });

  it('não troca a dose: sugere as que existem', () => {
    expect(procurar('losartana 75 mg')).toEqual(['sugestoes', 'Losartana 50 mg', 'Losartana 100 mg']);
    expect(procurar('losartana 5')).toEqual(['sugestoes', 'Losartana 50 mg', 'Losartana 100 mg']);
  });

  it.each(['', 'a', '50 mg', 'mg', 'comprimido', 'insulina', '???'])('não acha "%s"', (texto) =>
    expect(procurar(texto)).toEqual(['nada']),
  );
});
