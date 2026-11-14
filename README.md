# Basilio Bolos - Website

Confeitaria artesanal em Santo André/SP.

Site: https://basiliobolos.com.br/

## Documentação Central

- [Requisitos funcionais e não funcionais](specs/000-site-baseline/spec.md)
- [Arquitetura e publicação](ARCHITECTURE.md)
- [Constituição do projeto](.specify/memory/constitution.md)
- [Instruções operacionais para agentes](AGENTS.md)
- [Pesquisa de SEO/GEO e estratégia do Natal](docs/seo-geo/README.md)
- [SDD de SEO/GEO do Natal: requisitos, plano e tarefas](specs/004-natal-seo-geo/spec.md)

## Quick Start

### Editar preços e conteúdo

Preços, descrições, sabores, FAQs, políticas e informações de produtos ficam em `data/*.json`.
Os arquivos HTML são gerados; não edite HTML diretamente.

```bash
node --check tools/gerar.js
node tools/gerar.js
git diff --check
```

O conteúdo público é criado em `dist/`, que não deve ser editado nem versionado. O workflow
`.github/workflows/deploy-pages.yml` gera esse diretório no GitHub Actions e publica somente o
artefato no GitHub Pages.

### Natal em preparação

A branch `004-natal-seo-geo` mantém `publicado:false`. O build gera prévias
em `/natal/`, `/natal/biscoitos/`, `/natal/corporativo/`, `/natal/chocotones/`
e `/natal/kits/`, todas com noindex,
sem anúncio na home, sitemap ou `llms.txt`.

`data/natal.json` concentra produtos, versões com IDs estáveis, kits, agenda
e seleções de páginas. `data/natal-rascunhos.json` preserva os três orçamentos
ainda fora do catálogo. O cupcake com chantilly/topo de papel está em natal.json,
selecionado explicitamente como rascunho na prévia. Cadastro, promoção e revisão estão no
[guia de catalogação](docs/seo-geo/estrategia-natal.md#continuar-a-catalogação).

```bash
node tools/revisar-natal.cjs --check
node tools/revisar-natal.cjs --fingerprints
node tools/verificar-seo-natal.cjs
```

O primeiro comando passa na prévia e lista os impedimentos do lançamento.
Se publicação for solicitada com fatos inválidos, o comando e o build falham.
O [quickstart do SDD](specs/004-natal-seo-geo/quickstart.md) descreve o QA de navegador.

Para revisar também a chamada natalina da home e o link no 404, gerar apenas
a prévia local:

```bash
NATAL_PREVIEW=1 node tools/gerar.js
```

Nesse modo todas as páginas recebem noindex, sem mudar publicado:false. No build
normal, as chamadas só aparecem quando a coleção estiver pública e ativa.
`natal.divulgacao.fimExclusivo` limita a divulgação a 31/12/2026, inclusive,
no horário de São Paulo. Isso não anuncia prazo para encomendas. O navegador
oculta chamadas vencidas; HTML antigo sem JavaScript exige novo build.

### Onde editar

| Arquivo | Conteúdo |
|---|---|
| `data/site.json` | Telefone, endereço, horário, redes sociais e políticas de pedido |
| `data/produtos.json` | Cards da home, ordem, textos, imagens e recomendações |
| `data/bolos.json` | Tamanhos, recheios, coberturas, adicionais e FAQ de bolos |
| `data/bolos-retangulares.json` | Formatos retangular e coração usados em `/bolos/` |
| `data/doces.json` | Doces por cento, premium e FAQ |
| `data/biscoitos.json` | Biscoitos carimbados, decorados à mão e lembrancinhas |
| `data/cupcakes.json` | Opções e preços de cupcakes |
| `data/brownies.json` | Opções e preços de brownies |
| `data/pipoca-gourmet.json` | Sabores, embalagens e preços de pipoca |
| `data/campanhas.json` | Campanhas sazonais ativáveis |

### Deploy

```bash
git add .
git commit -m "descreva a alteração"
git push origin main
```

Em `Settings > Pages`, a origem deve ser `GitHub Actions`. Depois do push, acompanhe o
workflow `Deploy site` na aba `Actions`.

## Informações Oficiais

Os dados abaixo devem ser mantidos somente em `data/site.json` e usados como referência:

- Endereço: Av. Estados Unidos, 439 - Parque das Nações - Santo André/SP.
- Telefone: (11) 97845-8498.
- Retiradas: segunda a sexta, das 9h às 19h; sábado, das 9h às 14h; domingo fechado.
- Retirada: no local, com horário marcado, ou via Uber/99 por conta do cliente; não há entrega.
- Produtos: bolos personalizados, doces, biscoitos carimbados e decorados à mão, cupcakes, brownies e pipoca
  gourmet.

## Validação Externa

- Rich Results: https://search.google.com/test/rich-results
- PageSpeed Insights: https://pagespeed.web.dev/
- Search Console: https://search.google.com/search-console

Consulte `ARCHITECTURE.md` para o fluxo completo de geração, SEO técnico e publicação.

## Estrutura

```text
basiliobolos-website/
├── data/*.json                 # fonte dos preços e conteúdo
├── specs/                      # requisitos e planos por funcionalidade
├── ARCHITECTURE.md             # arquitetura e decisões transversais
├── tools/gerar.js              # gerador estático
├── .github/workflows/          # build e deploy do GitHub Pages
├── dist/                       # artefato gerado e ignorado pelo Git
├── assets/                     # imagens e ícones
├── css/styles.css              # estilos
├── js/app.js                   # interações
└── .specify/memory/constitution.md
```
