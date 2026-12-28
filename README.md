# Achou

**[Abrir o site](https://daniellybenicio.github.io/achou/)** · Angular, TypeScript, SCSS e PWA

Site para moradores de Lavras da Mangabeira, Ceará, saberem se um remédio do SUS está disponível e se devem buscar na Farmácia Central ou no CAPS.

**Protótipo, não é um site oficial. Dados fictícios.** Remédios e quantidades são inventados, e os horários ainda estão a confirmar. Os endereços e os pontos no mapa dos dois locais são reais, conferidos no Google Maps.

## Como rodar

Você precisa do [Node.js](https://nodejs.org) com npm. O projeto instala sozinho, só para ele, a versão do Node que o Angular exige.

```bash
npm install
npm start
```

Abra http://localhost:4200. Neste modo, o uso sem internet fica desligado.

O npm pode mostrar avisos `EBADENGINE` se o Node do computador for mais antigo. Eles não impedem o uso, desde que você rode tudo com `npm run` ou `npm start`, e não com `ng` direto.

## Comandos

| Comando | O que faz |
|---|---|
| `npm start` | Abre o site para desenvolvimento |
| `npm test` | Roda os testes |
| `npm run build` | Gera o site em `dist/achou/browser` |
| `npm run verificar` | Confere o site gerado no Google Chrome: 360px, contraste AA, botões de 48px, privacidade e uso sem internet. Rode o build antes. As capturas ficam em `verificacao/` |

Cada envio para a branch `main` roda os testes e publica o site no GitHub Pages.

## Onde mexer

| O quê | Onde |
|---|---|
| Nome, textos e imagens da marca | `src/marca.json` (gera também `src/index.html` e o manifesto) |
| Logos e ícones | `public/marca/` |
| Dados fictícios | `public/dados/estoque.json` |
| Botão "Como chegar" | campo `mapa` ("latitude,longitude") de cada local, em `public/dados/estoque.json`. Sem o campo, o botão não aparece |
| Origem dos dados | `src/app/dados/estoque-repository.ts` e `src/app/app.config.ts` |
| Busca | `src/app/regras/busca.ts` |
| Cores e fontes | `src/styles.scss` |

## Regras importantes

- **CAPS sem quantidade.** O tipo proíbe o campo, `limparEstoque` o descarta se vier por engano, e os testes conferem o JSON, o repositório e a tela.
- **Nunca trocar um remédio por outro.** Se o nome ou a dose não bate, o site pergunta "Você quis dizer?".
- **Privacidade.** A busca fica só na memória da página. Por isso, ao recarregar, o site volta ao início. O aparelho guarda apenas o último estoque, para uso sem internet.
- **Datas do protótipo.** O repositório JSON adianta as datas fictícias até hoje. Isso não pode ser usado com dados reais.
- **Segredos.** Chaves ficam em arquivos `.env`, que o git ignora.
