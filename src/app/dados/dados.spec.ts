import { TestBed } from '@angular/core/testing';
import dados from '../../../public/dados/estoque.json';
import { RELOGIO } from '../regras/relogio';
import { ESTOQUE_REPOSITORY } from './estoque-repository';
import { EstoqueStore } from './estoque-store';
import { EstoqueJson, JsonEstoqueRepository, trazerParaHoje } from './json-estoque-repository';
import { limparEstoque } from './limpar-estoque';
import { Estoque } from './modelos';

const json = dados as EstoqueJson;
const agora = new Date('2026-12-30T09:00:00-03:00');
const PERMITIDOS_CAPS = ['atualizadoEm', 'dose', 'forma', 'id', 'local', 'nome', 'situacao'];
const comVazamento = {
  ...json,
  itens: json.itens.map((i) => ({ ...i, quantidade: 77, ultimaChegada: { data: '2026-12-01', quantidade: 77 } })),
} as unknown as Estoque;

function criarStore(carregar: () => Promise<Estoque>): EstoqueStore {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      { provide: RELOGIO, useValue: () => agora },
      { provide: ESTOQUE_REPOSITORY, useValue: { carregar } },
    ],
  });
  return TestBed.inject(EstoqueStore);
}

describe('CAPS nunca informa quantidade', () => {
  const doCaps = (e: Estoque) => e.itens.filter((i) => i.local === 'CAPS');

  it('no arquivo JSON', () => {
    expect(doCaps(json).length).toBeGreaterThan(0);
    for (const item of doCaps(json)) expect(Object.keys(item).sort()).toEqual(PERMITIDOS_CAPS);
  });

  it('nem quando a origem manda por engano', () => {
    for (const item of doCaps(limparEstoque(comVazamento))) {
      expect(Object.keys(item).sort()).toEqual(PERMITIDOS_CAPS);
    }
  });

  it('nem na resposta do repositório', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(comVazamento)));
    TestBed.configureTestingModule({ providers: [{ provide: RELOGIO, useValue: () => agora }] });
    const estoque = await TestBed.runInInjectionContext(() => new JsonEstoqueRepository()).carregar();
    vi.unstubAllGlobals();
    for (const item of doCaps(estoque)) expect(Object.keys(item).sort()).toEqual(PERMITIDOS_CAPS);
  });
});

describe('dados fictícios', () => {
  it('têm ids únicos e quantidade coerente com a situação', () => {
    expect(new Set(json.itens.map((i) => i.id)).size).toBe(json.itens.length);
    for (const i of json.itens) {
      if (i.local === 'FARMACIA_CENTRAL') expect(i.quantidade === 0).toBe(i.situacao === 'EM_FALTA');
    }
  });

  it('andam em dias inteiros até hoje', () => {
    const item = trazerParaHoje(json, agora).itens[0];
    expect(item.atualizadoEm).toBe('2026-12-30T11:10:00.000Z');
    expect(item.ultimaChegada?.data).toBe('2026-12-17');
  });
});

describe('EstoqueStore sem internet', () => {
  const falha = () => Promise.reject(new Error('sem internet'));
  beforeEach(() => localStorage.clear());

  it('usa os últimos dados salvos e a data deles', async () => {
    await criarStore(async () => limparEstoque(json)).carregar();
    const store = criarStore(falha);
    await store.carregar();
    expect(store.semInternet()).toBe(true);
    expect(store.falhou()).toBe(false);
    expect(store.salvoEm()).toBe(agora.toISOString());
    expect(store.estoque()?.itens.length).toBe(json.itens.length);
  });

  it('avisa quando não há nada salvo', async () => {
    const store = criarStore(falha);
    await store.carregar();
    expect(store.falhou()).toBe(true);
  });
});
