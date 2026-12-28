import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import dados from '../../public/dados/estoque.json';
import { App } from './app';
import { routes } from './app.routes';
import { ESTOQUE_REPOSITORY } from './dados/estoque-repository';
import { Estoque } from './dados/modelos';
import { MARCA } from './marca';
import { Consulta } from './regras/consulta';
import { RELOGIO } from './regras/relogio';

async function abrir(busca?: string, id?: string, estoque = dados as unknown as Estoque) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes),
      { provide: RELOGIO, useValue: () => new Date('2026-12-28T10:00:00-03:00') },
      { provide: ESTOQUE_REPOSITORY, useValue: { carregar: async () => estoque } },
    ],
  });
  const fixture = TestBed.createComponent(App);
  const router = TestBed.inject(Router);
  router.initialNavigation();
  await fixture.whenStable();
  if (busca) await TestBed.inject(Consulta).procurar(busca);
  if (id) await TestBed.inject(Consulta).abrir(id);
  await fixture.whenStable();
  const tela = fixture.nativeElement as HTMLElement;
  return { tela, texto: tela.textContent!.replace(/\s+/g, ' '), router };
}

const emOrdem = (texto: string, partes: string[]) => {
  const posicoes = partes.map((p) => texto.indexOf(p));
  expect(posicoes, partes.join(' > ')).not.toContain(-1);
  expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));
};

describe('telas do morador', () => {
  beforeEach(() => localStorage.clear());

  it('início: busca, horários, frase e rodapé', async () => {
    const { texto } = await abrir();
    emOrdem(texto, ['Qual remédio você procura?', 'Farmácia Central', 'CAPS', 'Tem? Achou!', MARCA.rodape]);
  });

  it('Farmácia Central: segue a ordem e mostra quantidade e chegada', async () => {
    const { texto } = await abrir('losartana', 'losartana-50-mg');
    emOrdem(texto, [
      'Losartana 50 mg', 'Confira a dose na receita', 'TEM', 'Cerca de 1.200 comprimidos',
      'Busque na FARMÁCIA CENTRAL', 'O que levar', 'Última chegada: 15/12, 3.000 comprimidos', 'Atualizado: hoje, 08:10',
    ]);
    expect(texto).not.toContain('Tem? Achou!');
  });

  it('CAPS: não mostra quantidade nem última chegada', async () => {
    const { texto } = await abrir('fluoxetina', 'fluoxetina-20-mg');
    emOrdem(texto, ['Fluoxetina 20 mg', 'TEM', 'Busque no CAPS', 'O que levar', 'Atualizado']);
    expect(texto).not.toMatch(/quantidade|cerca de|menos de|última chegada|\d+ cápsula/i);
  });

  it('como chegar: só com ponto no mapa, e sem enviar o remédio', async () => {
    const { tela } = await abrir('fluoxetina', 'fluoxetina-20-mg');
    const link = tela.querySelector<HTMLAnchorElement>('.botao-mapa')!;
    expect(link.href).toBe('https://www.google.com/maps/dir/?api=1&destination=-6.7559303%2C-38.9625385');
    expect(link.rel).toContain('noreferrer');
  });

  it('como chegar: a Farmácia Central leva ao ponto dela', async () => {
    const { tela } = await abrir('losartana', 'losartana-50-mg');
    const link = tela.querySelector<HTMLAnchorElement>('.botao-mapa')!;
    expect(link.href).toBe('https://www.google.com/maps/dir/?api=1&destination=-6.7519279%2C-38.9640898');
  });

  it('como chegar: não aparece em falta nem em local sem ponto no mapa', async () => {
    const semPonto = structuredClone(dados) as unknown as Estoque;
    semPonto.locais.forEach((l) => delete l.mapa);
    const { tela } = await abrir('losartana', 'losartana-50-mg', semPonto);
    expect(tela.querySelector('.botao-mapa')).toBeNull();
    const emFaltaNoCaps = structuredClone(dados) as unknown as Estoque;
    emFaltaNoCaps.itens.find((i) => i.id === 'fluoxetina-20-mg')!.situacao = 'EM_FALTA';
    TestBed.resetTestingModule();
    const caps = await abrir('fluoxetina', 'fluoxetina-20-mg', emFaltaNoCaps);
    expect(caps.texto).toContain('Não vá buscar hoje');
    expect(caps.tela.querySelector('.botao-mapa')).toBeNull();
  });

  it('em falta: manda não ir buscar', async () => {
    const { texto } = await abrir('sinvastatina', 'sinvastatina-20-mg');
    emOrdem(texto, ['EM FALTA', 'Não vá buscar hoje', 'Última chegada']);
    expect(texto).not.toMatch(/quantidade|cerca de|menos de/i);
    expect(texto).not.toContain('Busque na');
  });

  it('avisa quando faz mais de 3 dias', async () => {
    const { texto } = await abrir('paracetamol', 'paracetamol-500-mg');
    expect(texto).toContain('O estoque pode ter mudado');
  });

  it('um remédio só: abre direto o resultado', async () => {
    const { texto, router } = await abrir('captopril');
    expect(router.url).toBe('/resultado');
    expect(texto).toContain('Captopril 25 mg');
  });

  it('uma sugestão só: ainda pede confirmação', async () => {
    const { router } = await abrir('captopriu');
    expect(router.url).toBe('/nao-encontrado');
  });

  it('lista cada dose com situação e local', async () => {
    const { tela, router } = await abrir('metformina');
    expect(router.url).toBe('/lista');
    const cards = [...tela.querySelectorAll('.card-item')].map((c) => c.textContent);
    expect(cards.length).toBe(2);
    expect(cards[1]).toContain('850 mg');
    expect(cards[1]).toContain('ACABANDO');
    expect(cards[1]).toContain('FARMÁCIA CENTRAL');
  });

  it('erro de digitação pergunta "Você quis dizer?"', async () => {
    const { texto, router } = await abrir('losratana');
    expect(router.url).toBe('/nao-encontrado');
    emOrdem(texto, ['Não achamos esse remédio', 'Você quis dizer?', 'Losartana 50 mg', 'Losartana 100 mg', 'Procurar de novo']);
  });

  it('não encontrado, sem sugestão', async () => {
    const { texto } = await abrir('insulina');
    expect(texto).toContain('Não achamos esse remédio');
    expect(texto).not.toContain('Você quis dizer?');
  });
});
