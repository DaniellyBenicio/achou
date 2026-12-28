import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const site = join(raiz, 'dist/achou/browser');
const fotos = join(raiz, 'verificacao');
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const tipos = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2',
};
if (!existsSync(join(site, 'index.html'))) throw new Error('Rode "npm run build" antes.');
const base = readFileSync(join(site, 'index.html'), 'utf8').match(/<base href="([^"]+)"/)[1];
mkdirSync(fotos, { recursive: true });

const servidor = createServer((req, res) => {
  const pedido = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!pedido.startsWith(base)) return res.writeHead(404).end();
  const caminho = normalize(join(site, pedido.slice(base.length)));
  const existe = caminho.startsWith(site) && extname(caminho) && existsSync(caminho);
  if (!existe && extname(caminho)) return res.writeHead(404).end();
  const arquivo = existe ? caminho : join(site, 'index.html');
  res.writeHead(200, { 'content-type': tipos[extname(arquivo)] ?? 'application/octet-stream' });
  res.end(readFileSync(arquivo));
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const url = `http://localhost:${servidor.address().port}${base}`;
const navegador = await chromium.launch({ channel: 'chrome' });
const falhas = [];
const exigir = (ok, texto) => ok || falhas.push(texto);

async function novaPagina(largura = 360) {
  const contexto = await navegador.newContext({ viewport: { width: largura, height: 740 }, locale: 'pt-BR' });
  const pagina = await contexto.newPage();
  pagina.setDefaultTimeout(15000);
  pagina.on('request', (r) => exigir(r.url().startsWith(url), `pedido externo: ${r.url()}`));
  pagina.on('pageerror', (e) => falhas.push(`erro na página: ${e.message}`));
  await pagina.goto(url);
  await pagina.getByText('Horários').waitFor();
  return { contexto, pagina };
}

async function procurar(pagina, texto, item) {
  await pagina.getByLabel('Qual remédio você procura?').fill(texto);
  await pagina.getByRole('button', { name: 'Procurar' }).click();
  await pagina.locator('.botao-voltar').waitFor();
  if (item) {
    if (!pagina.url().endsWith('/resultado')) await pagina.getByRole('button', { name: item }).click();
    await pagina.getByRole('heading', { level: 1, name: item }).waitFor();
  }
}

async function conferir(pagina, nome) {
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.waitForFunction(() => {
    const logo = document.querySelector('.topo img');
    return logo?.complete && logo.naturalWidth > 0 && logo.getBoundingClientRect().height >= 40;
  });
  await pagina.screenshot({ path: join(fotos, `${nome}.png`), fullPage: true });
  await pagina.addScriptTag({ path: axe });
  const r = await pagina.evaluate(async () => {
    const visiveis = [...document.querySelectorAll('app-root *')].filter((e) => e.getClientRects().length);
    const comTexto = visiveis.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
    const { violations } = await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] });
    return {
      axe: violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
      sobra: document.documentElement.scrollWidth - innerWidth,
      baixos: visiveis.filter((e) => e.matches('button, a, input') && e.getBoundingClientRect().height < 48).map((e) => e.textContent),
      miudos: comTexto.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 18).map((e) => e.textContent),
      fontes: ['700 20px "Baloo 2"', '18px "PT Sans"'].filter((f) => !document.fonts.check(f)),
      imagens: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
    };
  });
  exigir(r.sobra <= 0, `${nome}: passa ${r.sobra}px da largura`);
  for (const chave of ['axe', 'baixos', 'miudos', 'fontes', 'imagens']) {
    exigir(!r[chave].length, `${nome}: ${chave}: ${r[chave].join(' | ')}`);
  }
}

const telas = [
  ['inicio'],
  ['lista', 'metformina'],
  ['lista-losartana', 'losartana'],
  ['lista-caps', 'diazepam'],
  ['resultado-farmacia', 'losartana', 'Losartana 50 mg'],
  ['resultado-caps', 'fluoxetina', 'Fluoxetina 20 mg'],
  ['resultado-em-falta', 'sinvastatina', 'Sinvastatina 20 mg'],
  ['resultado-antigo', 'paracetamol', 'Paracetamol 500 mg'],
  ['quis-dizer', 'losratana'],
  ['nao-encontrado', 'insulina'],
];

async function conferirTela([nome, busca, item]) {
  const { contexto, pagina } = await novaPagina();
  if (busca) await procurar(pagina, busca, item);
  await conferir(pagina, nome);
  if (nome === 'resultado-caps') {
    await pagina.locator('.botao-voltar').click();
    await pagina.getByLabel('Qual remédio você procura?').waitFor();
  }
  await contexto.close();
}

async function conferirSemInternetEPrivacidade() {
  const { contexto, pagina } = await novaPagina();
  await pagina.evaluate(() => navigator.serviceWorker.ready);
  await pagina.evaluate(async () => {
    const total = Object.keys((await (await fetch('ngsw.json')).json()).hashTable).length;
    for (let i = 0; i < 100; i++) {
      const nome = (await caches.keys()).find((n) => n.endsWith('assets:site:cache'));
      if (nome && (await (await caches.open(nome)).keys()).length >= total) return;
      await new Promise((ok) => setTimeout(ok, 100));
    }
    throw new Error('O service worker não guardou todos os arquivos: ' + (await caches.keys()));
  });
  await contexto.setOffline(true);
  await pagina.reload();
  await pagina.getByText('Estes dados foram salvos em: hoje').waitFor();
  await conferir(pagina, 'sem-internet');
  await procurar(pagina, 'fluoxetina', 'Fluoxetina 20 mg');
  const rastro = await pagina.evaluate(() => ({
    endereco: location.href + document.title,
    chaves: [...Object.keys(localStorage), ...Object.keys(sessionStorage)],
    caps: JSON.parse(localStorage.getItem('achou.estoque.v1')).estoque.itens.filter((i) => i.local === 'CAPS'),
  }));
  exigir(!/fluoxetina/i.test(rastro.endereco), 'a busca aparece no endereço');
  exigir(rastro.chaves.join() === 'achou.estoque.v1', `dados salvos inesperados: ${rastro.chaves}`);
  exigir(rastro.caps.length && rastro.caps.every((i) => !('quantidade' in i)), 'quantidade do CAPS salva');
  exigir((await contexto.cookies()).length === 0, 'o site gravou cookies');
  await contexto.close();
}

try {
  const tarefas = [...telas.map((t) => [t[0], () => conferirTela(t)]), ['sem internet', conferirSemInternetEPrivacidade]];
  const fila = tarefas.values();
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (const [nome, tarefa] of fila) await tarefa().catch((e) => falhas.push(`${nome}: ${e.message}`));
    }),
  );
} finally {
  await navegador.close();
  servidor.close();
}
if (falhas.length) {
  console.error(`FALHOU:\n- ${falhas.join('\n- ')}`);
  process.exit(1);
}
console.log(`Tudo certo em ${telas.length + 1} telas. Capturas em ${fotos}`);
