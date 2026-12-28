import { readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const m = JSON.parse(readFileSync(new URL('src/marca.json', raiz), 'utf8'));
const html = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

writeFileSync(
  new URL('src/index.html', raiz),
  `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>${html(m.nome)}</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${html(m.descricao)}" />
    <meta name="theme-color" content="${m.corPrincipal}" />
    <link rel="icon" type="image/svg+xml" href="${m.iconeSvg}" />
    <link rel="icon" type="image/png" sizes="512x512" href="${m.iconePng}" />
    <link rel="apple-touch-icon" href="${m.iconePng}" />
    <link rel="manifest" href="manifest.webmanifest" />
  </head>
  <body>
    <app-root></app-root>
    <noscript>Para usar este site, ative o JavaScript no navegador.</noscript>
  </body>
</html>
`,
);

writeFileSync(
  new URL('public/manifest.webmanifest', raiz),
  JSON.stringify(
    {
      name: m.nome,
      short_name: m.nome,
      description: m.descricao,
      lang: 'pt-BR',
      display: 'standalone',
      scope: './',
      start_url: './',
      theme_color: m.corPrincipal,
      background_color: m.corFundo,
      icons: [
        { src: m.iconePng, sizes: '512x512', type: 'image/png' },
        { src: m.iconeSvg, sizes: 'any', type: 'image/svg+xml' },
      ],
    },
    null,
    2,
  ) + '\n',
);
