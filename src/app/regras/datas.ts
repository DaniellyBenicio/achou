import { Horario } from '../dados/modelos';

const FUSO = 'America/Fortaleza';
const DIA_MS = 24 * 60 * 60 * 1000;
const DIAS_ATE_AVISAR = 3;

const formatoDia = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const formatoHora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const dia = (d: Date) => formatoDia.format(d);

export function diaCurto(data: string, agora: Date): string {
  const [ano, mes, d] = data.split('-');
  return ano === dia(agora).slice(0, 4) ? `${d}/${mes}` : `${d}/${mes}/${ano}`;
}

export function quando(iso: string, agora: Date): string {
  const data = new Date(iso);
  const hora = formatoHora.format(data);
  if (dia(data) === dia(agora)) return `hoje, ${hora}`;
  if (dia(data) === dia(new Date(+agora - DIA_MS))) return `ontem, ${hora}`;
  return `${diaCurto(dia(data), agora)}, ${hora}`;
}

export function estaDesatualizado(iso: string, agora: Date): boolean {
  return +agora - Date.parse(iso) > DIAS_ATE_AVISAR * DIA_MS;
}

const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

const hora = (h: string) => {
  const [horas, minutos] = h.split(':');
  return `${+horas}h${minutos === '00' ? '' : minutos}`;
};

export function textoHorario(horario: Horario | undefined, feminino: boolean, agora: Date): string {
  if (!horario) return 'Horário a confirmar';
  const { dias, abre, fecha } = horario;
  const faixa = `das ${hora(abre)} às ${hora(fecha)}`;
  const seguidos = dias.length > 2 && dias.every((d, i) => i === 0 || d === dias[i - 1] + 1);
  const quais = seguidos
    ? `de ${NOMES[dias[0]]} a ${NOMES[dias[dias.length - 1]]}`
    : dias.map((d) => NOMES[d]).join(', ');
  const a = feminino ? 'a' : 'o';

  const diaDaSemana = new Date(`${dia(agora)}T12:00:00Z`).getUTCDay();
  if (!dias.includes(diaDaSemana)) return `Fechad${a} hoje. Funciona ${quais}, ${faixa}`;
  if (formatoHora.format(agora) >= fecha) return `Já fechou hoje. Funciona ${quais}, ${faixa}`;
  return `Abert${a} hoje, ${faixa}`;
}
