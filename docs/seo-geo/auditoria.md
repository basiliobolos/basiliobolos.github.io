# Auditoria: site atual e Natal

## Chamada da home e link no 404 — 14/11/2026

Implementados após solicitação do usuário: card da coleção logo abaixo do hero,
com fundo verde #173e32, ação/acento em vermelho escuro #702a35 e ícone de presente.
O 404 mantém sua ação inicial e recebe, imediatamente abaixo, “Conheça a coleção
de Natal”. Ambas as ações abrem `/natal/` por link HTML normal, inclusive por teclado.

Conteúdo e fim em natal.divulgacao, separados da agenda de encomendas. O fim
exclusivo é 01/01/2027 00h -03:00: 31/12 permanece incluído. Divulgação desligada,
agenda encerrada ou prazo vencido omitem as chamadas. O navegador também oculta
elementos vencidos ao carregar, ao retomar a aba e no limite, sem evento de analytics.
Isso não promete prazo de produção. Para HTML antigo sem JavaScript, a retirada
definitiva ainda exige build/deploy autorizado; nenhum job externo foi criado.

Enquanto publicado:false, o build normal não divulga o catálogo a partir da home
ou do 404. Para revisão visual/funcional local foi usado NATAL_PREVIEW=1: as chamadas
aparecem, mas todas as páginas continuam noindex e os gates reais não são alterados.
O workflow público continua usando o build normal. Nenhuma publicação foi feita.

199 verificações SEO/GEO e 640 DOM/fluxos aprovadas. O bloco focado da divulgação
tem 28 verificações: ordem dos elementos, cores computadas, contraste dos textos,
390/1440px sem cortes, links sem JavaScript, teclado, limite de São Paulo e
expiração em aba aberta. A suíte completa também reconfirmou as cinco rotas,
relacionados, consentimento e encerramento. Nenhuma captura foi produzida ou lida.
O primeiro teste de cor identificou o estado hover após fechar cookies; o teste
foi ajustado para medir o estado normal, e ambos os fundos permanecem escuros.

Sintaxe, JSON de dados, geração e git diff --check aprovados. As chamadas estão
na prévia local de 127.0.0.1:4173, com dados/fotos finais ainda pendentes.
As evidências seguintes são das revisões anteriores e ficam preservadas.

## Revisão da prévia com chocotones, kits e relacionados — 14/11/2026

Ampliação pedida após a navegação local, sem alterar a autorização de publicação.
O gate global e todas as flags publicada permanecem false. As duas novas rotas
têm título, canonical, introdução, seleção e dúvidas próprias; não houve nova pesquisa.

| Página | Cards principais | Ver também |
| --- | --- | --- |
| `/natal/` | 23 | Sem repetição do catálogo completo |
| `/natal/biscoitos/` | 10 | 2 cards compactos |
| `/natal/corporativo/` | 3 | 3 cards compactos |
| `/natal/chocotones/` | 3 | 2 cards compactos |
| `/natal/kits/` | 4 | 2 cards compactos |

Cada filha volta à coleção pelo breadcrumb. `linksIds` controla os links do
topo; não há lista completa de links cruzados em cada página. Os relacionados
ficam na última seção do conteúdo, com miniatura de 88px, nome completo,
preço/unidade, taxa quando declarada e link para o card completo em uma filha
apropriada ou no hub. Busca, filtros e contagem usam somente principais;
ItemList e revisão abrangem principais e relacionados efetivamente visíveis.

O cupcake com chantilly/topo de papel foi movido para natal.json com o ID
`cupcakes-logo-chantilly-quatro`, sem duplicação ativa. R$44 é o preço informado
por caixa com quatro; mantém geladeira e consumo sugerido em três dias após
o preparo. Massa branca/chocolate e os dois recheios permanecem declarados;
não foi criada cobertura combinada nem herdada a taxa de R$35 dos biscoitos.
O cadastro continua rascunho, sem foto/revisão aprovada, com indicação de preparação.
Hub e corporativo o mostram por seleção explícita de prévia. Os outros três
orçamentos mantêm os mesmos campos e valores no arquivo separado.

Uma tentativa de publicar as seleções editoriais é rejeitada. Nas fixtures
públicas, esses grupos são retirados e o cupcake não vaza em HTML/JSON/schema/
sitemap/llms. O teste demonstra publicação parcial sem aprovar o dado real.

189 verificações SEO/GEO e 612 DOM/fluxos passaram. O QA confirma as cinco rotas,
recomendações com/sem JavaScript, clique por teclado, retorno ao card correto,
ausência de duplicação, nomes/preços, menu/modal, consentimento e encerramento.
As larguras 320/390/768/1024/1440px não apresentaram overflow ou corte de texto.
Não foram produzidas ou lidas capturas. Playwright ficou no scratch de QA;
nenhuma dependência foi adicionada ao site. Timings locais com recursos externos
bloqueados: 336/298/275/283/283ms, respectivamente; não representam CWV de campo.

T058–T062 concluídas após esses resultados. Permanecem 11 pendências anteriores
de dados/fotos, expansão remanescente, performance final e ações externas.
As seções seguintes preservam os resultados da entrega anterior.

## Implementação local — 14/11/2026

Base confirmada: HEAD `59a41f8`, branch `004-natal-seo-geo`.
Antes das alterações, havia README modificado e arquivos não rastreados em
docs, specs/004 e natal-rascunhos.json. Foram preservados e evoluídos, sem reset,
stash, troca de branch ou descarte. Os quatro orçamentos não foram alterados.
Nenhum commit, push, merge, deploy ou acesso a conta externa ocorreu.

| Rota local | HTTP no QA | Cards atuais | Estado |
| --- | --- | --- | --- |
| `/natal/` | 200 | 22 | Prévia, noindex |
| `/natal/biscoitos/` | 200 | 14: dez principais e quatro relacionados | Prévia, noindex |
| `/natal/corporativo/` | 200 | 2 | Prévia, noindex |
| `/natal/chocotones/` | 404 | — | Desabilitada |

Totais são o retrato atual. Produtos/tipos novos e kits alteraram seleções,
contagens, schema e pedidos em fixtures, sem código específico por produto.
Corporativo seleciona público, não apenas biscoitos. Orçamentos de cupcakes
permanecem fora do artefato até promoção e revisão. Kits não somam preços
nem herdam conservação. Referências e fragmentos anteriores foram preservados.

### Evidência executada

| Verificação | Resultado |
| --- | --- |
| Spec Kit check-prerequisites com require-spec/tasks/include-tasks | Pasta 004 resolvida; todos os documentos presentes |
| Checklist de requisitos | 17 itens marcados; arquivo não modificado |
| Sintaxe de todos os JS/CJS de tools e js | Aprovada |
| Parse de todos os data/*.json | Aprovado |
| `node tools/gerar.js` | Site permanente e três rotas gerados |
| `node tools/revisar-natal.cjs --check` | Estrutura válida em prévia; impedimentos de lançamento listados |
| `node tools/verificar-seo-natal.cjs` | 122 verificações aprovadas |
| `node tools/verificar-natal.cjs` | 426 verificações DOM/fluxos aprovadas |
| Promoção sem --gravar | Válida; nenhum orçamento movido |
| `git diff --check` | Aprovado |
| `git ls-files dist` | Vazio; artefato fora do versionamento |

QA: Playwright instalado somente em
`/home/allef/.kiro/crew/scratch/runtime-7cb6b6bb/natal-qa/node_modules`,
via NODE_PATH, com `/usr/bin/google-chrome`. Servidores internos em 127.0.0.1,
portas efêmeras; encerrados ao terminar. Nenhuma dependência de runtime foi criada.
Recursos HTTPS externos foram bloqueados, incluindo analytics e fontes.
Links de WhatsApp foram abertos em abas simuladas, sem enviar mensagens reais.
Nenhuma captura de tela foi produzida ou lida.

As verificações cobrem 320/390/768/1024/1440px, preços/taxas sem cortes, busca,
teclado/foco, menu, modal, sabores, links HTML, ausência de scripts, fotos com
erro, IDs/âncoras e um evento por clique aceito. Recusa e revogação geram zero
eventos novos. O payload usa IDs e pathname, sem query, mensagem ou dados pessoais.

Fixtures testam prévia, publicação inválida/válida e encerrada, assinatura alterada
por preço/bytes de foto, revisão antiga/futura, consulta sem valor zero, horários
especiais, rascunho não selecionado, item inválido selecionado e kits com referência
ausente/ciclo/componente pausado. Assinaturas e fotos sintéticas só existem na memória.
Os arquivos reais não recebem aprovação de teste.

### Análise SDD e limites

Requisitos FR-001–FR-028 continuam cobertos por tarefas. Fundação e US7 precederam
as páginas; US6 protege o lançamento. A checagem de coerência entre spec, plano,
contrato e tarefas não encontrou conflito crítico com a constituição. Os hooks
locais de extensão não estão configurados. O checklist de requisitos ficou intacto.

46/57 tarefas foram marcadas após validação. As abertas estão separadas no SDD:
T028/T030/T031 aguardam fatos/fotos; T042–T045 são expansão condicionada;
T052 aguarda performance com mídia final/campo; T055–T057 dependem de autorização,
lançamento e acesso externo. Não há promessa de catálogo final ou piloto ausente.

### SEO transversal e robôs

| Mudança | Efeito | Evidência/critério |
| --- | --- | --- |
| Links HTML e trilha | Visível, componente existente | Uma escolha por página; 390/1440 e sem scripts |
| Fotos/condições por dados | Visível, componente existente | Placeholders só na prévia; versões preservadas |
| Canonical e ItemList por seleção | Invisível | Nome/quantidade/URLs conferidos contra os cards |
| Datas editoriais | Invisível | lastmod omitido sem prova; build repetido idêntico |
| Ofertas permanentes | Invisível | CollectionPage substitui Product/AggregateOffer de famílias |
| Evento contextual | Invisível | Listener único; consentimento; sem dados de cliente |

As sete páginas permanentes representavam famílias como Product/AggregateOffer.
Em doces, minUn/maxCento misturavam unidades no mesmo intervalo; bolos e demais
famílias agrupavam modelos sem produto específico. Agora usam CollectionPage,
preservando preços/tabelas visíveis. Nenhum rating, GTIN ou estoque foi criado.
Os IDs Bakery `/#organization` e WebSite `/#website` foram mantidos.
Coordenadas antigas migraram para site.json como pendentes; sem confirmação,
não entram no schema/meta. Horários especiais estão vazios, com consulta no Natal.

robots.txt foi mantido. A regra `User-agent:*` permite leitura de `/` e bloqueia
`/data/`; não bloqueia o noindex do Natal. Googlebot, Bingbot, OAI-SearchBot,
PerplexityBot e Claude-SearchBot não têm bloqueio específico no arquivo local.
Treinamento não foi tratado como permissão de busca nem teve política alterada.
Não foi testado acesso real desses agentes nem controle generativo em conta.
Fontes permanecem as da pesquisa existente em fontes-e-diretrizes.md, sem nova pesquisa.

### Performance local

Na última rodada: DOMContentLoaded de 361ms no hub, 283ms em biscoitos e 271ms
em corporativo. Medidas locais com recursos externos bloqueados, sem simulação
de rede móvel e sem fotos finais. Não são LCP/INP/CLS p75, nem prova de ganho
contra o baseline. CrUX, Search Console, Bing e dados de campo não foram acessados.
A revisão T052 permanece aberta, sem declarar aprovação de performance final.

## Registro da pesquisa anterior (preservado)

Data: 14/11/2026. Base local: `59a41f8`, branch original
`feat/natal-2026-landing`. Leitura de código e respostas HTTP; sem imagens de tela.

## Produção e prévia são estados diferentes

| Recurso público | Resposta observada | Leitura |
| --- | --- | --- |
| `https://basiliobolos.com.br/` | 200; index, follow; canonical da raiz | Site permanente disponível |
| `https://basiliobolos.com.br/natal/` | 404 | Natal ainda não publicado nessa URL |
| `https://basiliobolos.com.br/robots.txt` | 200; permite `/`; bloqueia `/data/` | Sem bloqueio geral de busca |
| `https://basiliobolos.com.br/sitemap.xml` | 200; URLs permanentes; datas 12/11/2026 | Não anuncia Natal |

São respostas pontuais, não prova de indexação. Search Console, Bing Webmaster
Tools e Perfil da Empresa não foram acessados. Não há volumes de busca,
posições, impressões, tráfego, conversões ou Core Web Vitals medidos nesta auditoria.

## O que já existe no Natal

| Parte | Evidência na fonte |
| --- | --- |
| Catálogo | `data/natal.json`: 19 produtos, 22 versões/cards |
| Grupos | Biscoitos, chocotones/bites, pão de mel, canecas; empresas em seção própria |
| Fotos | 22 versões com `imagem: null`; sabores também têm campos próprios |
| Identidade | Dois fundos alternados, ícones Lucide; `popcorn` já aplicado |
| Escolha | Busca local, categorias, detalhes recolhidos e modal opcional |
| Pedido | Links prontos ao WhatsApp por versão e recheio |
| HTML | Catálogo e pedidos presentes sem JavaScript |
| SEO | Title, descrição e H1 locais; canonical estável `/natal/` |
| Entidades | Bakery, WebSite, BreadcrumbList, CollectionPage e ItemList |
| Prévia | `publicado: false`; `noindex, nofollow`; fora de sitemap e llms.txt |
| Verdade comercial | Preços e sabores provisórios; prazo e mínimo empresarial a confirmar |
| Retirada | Dados de `data/site.json`; não realiza entregas |
| Qualidade | `tools/verificar-natal.cjs` contém verificações de dados, DOM e fluxos |

Os números de testes em specs antigas são relatos anteriores. A suíte de navegador
não foi reexecutada nesta entrega de documentação; Playwright não está instalado
em `tools/node_modules`. Não tratar os relatos como uma nova validação.

## Lacunas e ação proposta

| ID | Prioridade | Lacuna | Ação planejada | Tipo UX |
| --- | --- | --- | --- | --- |
| A01 | P0 | Natal ausente em produção e ainda provisório | Revisão comercial e fluxo de lançamento | Operacional |
| A02 | P1 | Apenas uma rota; filtros são botões | Criar páginas úteis ligadas por links HTML | Visível novo |
| A03 | P1 | Empresa está só em `#empresas` | Página com escolha, personalização e orçamento próprios | Visível novo |
| A04 | P1 | Preço/foto/prazo sem validação por item | Campos de revisão e bloqueio de publicação | Invisível + aviso útil |
| A05 | P1 | Basta trocar `publicado` para indexar | Validar prontidão antes de gerar estado público | Invisível |
| A06 | P1 | `lastmod` usa `hoje` para todas as páginas | Data real por rota, ou omitir sem evidência | Invisível |
| A07 | P1 | Breadcrumb helper só tem dois níveis | Trilhas visíveis e estruturadas com profundidade real | Visível existente |
| A08 | P1 | Hero chama placeholder sem campo de foto real | Hero editável com imagem local revisada | Visível existente |
| A09 | P1 | Natal compartilha apenas logo no Open Graph | Foto real social por coleção/página | Invisível |
| A10 | P1 | `whatsapp_click` existe, sem IDs estruturados de item | Contexto de página, produto, variante e posição | Invisível |
| A11 | P2 | Produtos permanentes usam AggregateOffer genérico | Auditar famílias e elegibilidade por página | Invisível |
| A12 | P2 | Identidade e políticas têm valores no gerador | Revisar GEO/priceRange/políticas contra fonte canônica | Invisível |
| A13 | P2 | Sem rotina documentada de medição de citações | Baseline e protocolo repetível SEO/GEO | Operacional |
| A14 | P2 | Sem ciclo pós-Natal | Estado encerrado sem apagar URLs úteis | Visível existente |

Invisível não significa sem risco: preço em schema, rastreamento e regras de
indexação exigem validação. Alt text é conteúdo de acessibilidade; não inserir
bairros que a foto não mostra.

## Cuidados identificados no código

- `tools/gerar.js`, `renderNatal()`: navegação de categorias por botões;
  nenhum `/natal/biscoitos/` ou `/natal/corporativo/` é gerado hoje.
- `renderNatal()`: produto usa `categoria` para exibição e `familias` para busca.
  Uma caneca com biscoitos pode aparecer em seleções distintas sem novo cadastro.
- IDs de cards com várias versões usam índice numérico. Preservar esses fragmentos
  e criar IDs estáveis para novas referências; reordenar variantes não deve quebrar links.
- `renderNatal()`: não gera Product/Offer natalino hoje. Isso protege preços
  sugeridos; não criar ofertas em categorias para forçar resultados de produto.
- `renderSitemap()`: data global de build. Um build sem alteração editorial
  não deve fingir uma atualização de todas as páginas.
- `js/app.js`: analytics depende de consentimento. O evento já cobre links
  `wa.me`; ampliar o listener existente para evitar dois eventos por clique.
- `localBusinessLd()`: Bakery usa o ID `/#organization`. Preservar esse ID;
  conferir coordenadas e propriedades sem inventar locais ou avaliações.
- O gerador atual já usa FAQPage. A FAQ visível segue útil; a justificativa
  de resultado especial precisa ser atualizada pela pesquisa de 2026.

## Dependências reais

Fotos próprias, preços finais, composição, tamanhos/pesos quando aplicáveis,
quantidades por embalagem, validade/conservação, alergênicos, mínimos, agenda,
horários especiais e condições de personalização precisam de revisão do negócio.
Falta de informação bloqueia a publicação afetada, não a elaboração do SDD.

Não divulgar entrega, retirada sem agendamento, estoque imediato, desconto por
volume, prazo de resposta, nota fiscal ou restrição alimentar sem confirmação.

## Revisão da home com destaques — 14/11/2026

- A faixa escura foi substituída por três produtos escolhidos em natal.divulgacao.destaques: cartão com biscoito decorado, chocotone trufado e caneca com mini chocotone. Conteúdo vem do registro do hub; cada card leva à versão exata e há uma ação para toda a coleção.
- Hero em creme/verde suave, com texto verde e detalhes em vermelho escuro. Logo com gorro fornecido pelo usuário: recorte alpha de (43,83) a (1155,1120), PNG 1112×1037. O original em Downloads foi preservado; comparação de pixels/alpha aprovada.
- Logo visível, sem blur nem marca d’água, também no celular. O vencimento dos elementos sazonais restaura logo e cores originais em aba aberta.
- 199 contratos/fixtures SEO/GEO e 669 verificações DOM/fluxos aprovados, incluindo 57 na home/404. Cobertos 320/390/768/1024/1440px, contraste de texto/ação, destinos de cada destaque, navegação por teclado/sem scripts e vencimento. Sem capturas de tela.
- Sintaxe do gerador, parse de todos os JSONs, geração NATAL_PREVIEW=1 e git diff --check aprovados. Prévia HTTP 200 em http://127.0.0.1:4173/.
- QA usa Playwright do cache npm em /home/allef/.kiro/crew/scratch/runtime-009dc7aa/natal-qa/node_modules e /usr/bin/google-chrome. Recursos HTTPS externos bloqueados. Nenhuma dependência foi adicionada ao site.
- Fotos de produtos e preços continuam provisórios. publicado:false preservado, noindex mantido e nenhum commit/push/deploy executado.
