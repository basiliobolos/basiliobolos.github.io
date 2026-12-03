# Arquitetura do Site Basilio Bolos

Este documento descreve a arquitetura vigente e as fronteiras entre fonte, geração e
publicação. Requisitos funcionais e não funcionais ficam em
`specs/000-site-baseline/spec.md`; requisitos de novas funcionalidades usam uma pasta própria
em `specs/`.

## Visão Geral

O projeto é um site estático sem backend, banco de dados, autenticação ou checkout online.
Arquivos JSON mantêm os dados do negócio e dos produtos. Um gerador Node.js transforma esses
dados em HTML pré-renderizado, metadados e artefatos públicos. O GitHub Actions executa a
geração e publica somente `dist/` no GitHub Pages.

```text
data/*.json + templates/regras em tools/gerar.js
                         |
                         v
                 node tools/gerar.js
                         |
                         v
       dist/ (HTML, assets públicos, sitemap, llms.txt)
                         |
                         v
              GitHub Actions -> GitHub Pages
```

## Fontes de Verdade

| Responsabilidade | Fonte canônica | Regra |
|---|---|---|
| Governança | `.specify/memory/constitution.md` | Regras não negociáveis e processo de emenda |
| Requisitos | `specs/*/spec.md` | Comportamento esperado e critérios verificáveis |
| Arquitetura | `ARCHITECTURE.md` e `specs/*/plan.md` | Fronteiras técnicas e decisões por funcionalidade |
| Empresa e políticas | `data/site.json` | Nome, contato, endereço, horário e pedido |
| Catálogo | `data/produtos.json` e demais `data/*.json` | Produtos, opções, preços, FAQs e campanhas |
| Estrutura e cálculo | `tools/gerar.js` | HTML, comportamento gerado, preços derivados e SEO técnico |
| Apresentação | `css/styles.css` | Cores, layout, espaçamento e responsividade |
| Interações | `js/app.js` | Navegação, consentimento e comportamentos do navegador |
| Artefato público | `dist/` | Saída gerada; não é fonte de edição nem deve ser versionada |

Quando duas fontes divergirem, a alteração deve ser feita na fonte canônica adequada e o site
deve ser regenerado. Não se corrige uma divergência editando HTML em `dist/`.

## Organização do Código

- `data/site.json` mantém identidade, contato, endereço, horário, áreas atendidas e políticas.
- `data/produtos.json` mantém cards, ordem, imagens, destaque de preço e recomendações.
- `data/bolos.json` mantém tamanhos, recheios, coberturas, adicionais e regras de bolos.
- `data/bolos-retangulares.json` mantém formatos retangular e coração usados na página de
  bolos.
- `data/doces.json`, `data/biscoitos.json`, `data/cupcakes.json`, `data/brownies.json` e
  `data/pipoca-gourmet.json` mantêm as opções dos demais produtos.
- `data/campanhas.json` controla conteúdo sazonal.
- `tools/gerar.js` lê os JSONs, calcula preços, renderiza páginas e escreve a saída.
- `css/styles.css` e `js/app.js` são copiados para o artefato e carregados pelas páginas.
- `assets/` mantém imagens e outros recursos públicos usados pelo site.

## Artefatos Gerados

Uma execução bem-sucedida do gerador recria `dist/` e produz:

- Home em `/`.
- Páginas comerciais em `/bolos/`, `/bento-cake/`, `/doces/`, `/biscoitos/`, `/cupcakes/`,
  `/brownies/` e `/pipoca-gourmet/`.
- Páginas auxiliares em `/privacidade/` e `/404.html`.
- `sitemap.xml` com as URLs e imagens públicas definidas pelo gerador.
- `llms.txt` com resumo legível do negócio, produtos, preços, links e políticas públicas.
- Recursos copiados de `css/`, `js/`, `assets/` e dos arquivos públicos configurados no
  gerador, incluindo `manifest.json`, favicons, `robots.txt` e `CNAME`.

O HTML incorpora textos, preços, FAQs, metadados e dados estruturados para que as páginas
sejam úteis sem depender de uma API em tempo de execução. O gerador inclui, quando aplicável,
dados estruturados de negócio local, site, produtos, FAQ e breadcrumbs. Esses dados devem
corresponder ao conteúdo visível e nunca podem inventar avaliações, preços, horários ou
disponibilidade.

## Build e Publicação

Validação local para mudanças em dados ou no gerador:

```bash
node --check tools/gerar.js
node tools/gerar.js
git diff --check
```

O workflow `.github/workflows/deploy-pages.yml` roda em pushes para `main` ou manualmente,
configura Node.js 20, executa `node tools/gerar.js`, envia `dist/` como artefato e publica no
GitHub Pages. Não há etapa válida de edição manual ou publicação de arquivos individuais de
`dist/`.

## Regras Transversais

- Conteúdo público deve permanecer em português do Brasil e refletir os dados atuais de
  `data/site.json` e dos arquivos de produtos.
- Alterações de UX devem preservar decisão principal por seção, preços visíveis, contraste,
  foco, texto alternativo e funcionamento em 390px e 1440px.
- SEO técnico deve reforçar descoberta sem criar páginas artificiais, repetir palavras-chave,
  esconder texto ou sacrificar clareza.
- `robots.txt`, canonical, sitemap, schema e `llms.txt` devem apontar para fatos públicos e
  URLs canônicas reais.
- Credenciais, arquivos `.env` e dados sensíveis não pertencem ao repositório nem ao artefato.
- Dependências novas exigem justificativa; o gerador não depende de pacotes externos em tempo
  de execução.

## Natal: cadastro aberto e publicação controlada

O MVP natalino anterior permanece documentado em `specs/003-natal-2026/`.
Sua evolução está em `specs/004-natal-seo-geo/`, sem reconstrução da landing.

- `data/natal.json`: catálogo canônico, tipos físicos, públicos, IDs de versões/recheios,
  composição de kits, estados e registro de páginas. As três rotas iniciais são
  `/natal/`, `/natal/biscoitos/` e `/natal/corporativo/`.
  A revisão da prévia acrescenta `/natal/chocotones/` e `/natal/kits/`.
- `data/natal-rascunhos.json`: entrada separada dos orçamentos ainda não movidos. O build não
  lê nem copia esse arquivo. Promoção move o cadastro mantendo ID e estado rascunho.
- `data/seo-pages.json`: datas editoriais comprovadas por rota, ou motivo da ausência.
  Sem evidência, o sitemap omite lastmod. Rebuild não atualiza datas.
- `tools/natal-catalogo.cjs`: seleção, normalização, composição, referências, assinatura
  SHA-256 e prontidão. O gerador e o relatório compartilham essas regras.
- `tools/revisar-natal.cjs`: somente leitura; relatório e assinaturas não concedem aprovação.
- `tools/promover-natal.cjs`: simulação por padrão; `--gravar` move a entrada sem aprová-la.
- `tools/verificar-seo-natal.cjs`: fixtures de saída em memória; nenhuma revisão real criada.
- `tools/verificar-natal.cjs`: entrada de QA de DOM/fluxos, mantida para os comandos antigos;
  usa `tools/verificar-fluxos-seo-natal.cjs` e Playwright somente no ambiente de QA.

`publicado:false` produz noindex em todas as páginas habilitadas. Uma página pública
exige gate global, flag própria, agenda aberta/encerrada e revisões válidas do ano,
incluindo fatos do negócio, itens selecionados, composição e bytes de fotos.
A validação ocorre antes de limpar/escrever dist. Rascunhos fora da seleção
não bloqueiam a publicação nem aparecem no JSON embutido. Os dados públicos usam
lista de campos; responsáveis, assinaturas e pendências não são serializados.

Navegação pública, sitemap e resumo usam o mesmo registro elegível. As prévias têm
links entre si, mas não recebem links no site permanente. Encerramento mantém as
rotas e contato geral, removendo pedidos da campanha; exige novo build e publicação.

Coleções usam CollectionPage/ItemList sem ofertas. As famílias permanentes também
usam CollectionPage: seus antigos AggregateOffer misturavam modelos ou unidades.
As páginas individuais usam o mesmo cadastro da coleção. O build normal gera as rotas
quando a coleção está pública. O modal liga cada item a sua página e preserva modelo
e recheio selecionados. As fichas escolhidas em `natal.snippetsProdutos` usam
Product/Offer, URL canônica e sitemap enquanto estiverem públicas e dentro do prazo.
As demais fichas usam noindex e ficam fora do sitemap. O prazo é avaliado no build.
O build copia as fotos do catálogo e dos destaques da home. Pedidos levam a referência
escolhida ao WhatsApp da loja.
Coordenadas antigas foram centralizadas em site.json como pendentes e não são
anunciadas até confirmação. Horários especiais vêm da mesma fonte oficial.

`app.js` mantém um único listener de whatsapp_click. O Natal usa IDs estáveis,
placement controlado e pathname sem query. `natal.js` atualiza o link do modal;
recusa/revogação bloqueiam eventos, sem impedir contato.

`linksIds` escolhe vínculos entre páginas. O registro mantém itens principais e
relacionados separados para busca/filtros/contagem, mas revisão e ItemList cobrem
todo o conteúdo visível. Relacionados são cards compactos ao final; apontam para
uma filha em que o produto é principal ou para sua âncora no hub. O cupcake
com chantilly/topo de papel foi movido para natal.json, ainda rascunho, incluído
por seleção editorial explícita na prévia. O mini tubo lata kraft também foi movido, ainda rascunho, para receber
logos em papel arroz. Os outros dois orçamentos continuam separados. `incluirRascunhos:true` não é aceito em publicação solicitada.

`natal.divulgacao` mantém conteúdo e fim da chamada sazonal da home/404, separados
da agenda comercial. `divulgacaoAtiva` exige ativo, prazo válido e coleção pública
não encerrada. O override local `NATAL_PREVIEW=1` permite revisar essas chamadas
sem publicação e força noindex em todas as páginas. O workflow normal não usa
esse override. O build omite chamadas fora do período; app.js também as oculta
no carregamento, pageshow, troca de visibilidade e vencimento. Nenhum job externo
é criado. Sem JavaScript, retirar divulgação de HTML já servido exige novo build.

## Validação após lançamento

Quando uma mudança afetar páginas públicas, revisar também:

- Rich Results: https://search.google.com/test/rich-results
- PageSpeed Insights: https://pagespeed.web.dev/
- Search Console: https://search.google.com/search-console

Essas ferramentas verificam o artefato publicado; não substituem a validação local nem
autorizam alterar conteúdo para perseguir uma métrica isolada.
