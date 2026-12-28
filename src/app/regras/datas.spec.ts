import { estaDesatualizado, quando, textoHorario } from './datas';

const segunda = new Date('2026-12-28T10:00:00-03:00');
const horario = { dias: [1, 2, 3, 4, 5], abre: '07:00', fecha: '16:00' };

describe('datas', () => {
  it('escreve quando foi atualizado, no fuso do Ceará', () => {
    expect(quando('2026-12-28T08:10:00-03:00', segunda)).toBe('hoje, 08:10');
    expect(quando('2026-12-27T23:50:00-03:00', segunda)).toBe('ontem, 23:50');
    expect(quando('2026-12-22T09:30:00-03:00', segunda)).toBe('22/12, 09:30');
    expect(quando('2025-12-22T09:30:00-03:00', segunda)).toBe('22/12/2025, 09:30');
  });

  it('avisa só depois de 3 dias completos', () => {
    expect(estaDesatualizado('2026-12-25T10:00:00-03:00', segunda)).toBe(false);
    expect(estaDesatualizado('2026-12-25T09:59:59-03:00', segunda)).toBe(true);
  });

  it('informa o horário conforme o dia e a hora', () => {
    const em = (iso: string) => textoHorario(horario, true, new Date(iso));
    expect(em('2026-12-28T10:00:00-03:00')).toBe('Aberta hoje, das 7h às 16h');
    expect(em('2026-12-28T16:00:00-03:00')).toBe('Já fechou hoje. Funciona de segunda a sexta, das 7h às 16h');
    expect(em('2026-12-27T10:00:00-03:00')).toBe('Fechada hoje. Funciona de segunda a sexta, das 7h às 16h');
  });
});
