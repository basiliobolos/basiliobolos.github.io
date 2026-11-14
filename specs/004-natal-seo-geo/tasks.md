# Tasks: Natal SEO/GEO

**Input**: documentos de `specs/004-natal-seo-geo/`.

**Prerequisites**: spec.md, plan.md, research.md, data-model.md,
contracts/publicacao-e-paginas.md e quickstart.md.

**Estado**: 54 de 65 tarefas concluídas e validadas localmente. As 11 abertas
separam entradas comerciais, expansão condicionada e ações após autorização.
O catálogo real permanece em prévia, sem publicação.

**Tests**: focados nos riscos explicitados na spec: dados comerciais,
publicação, identidade, consentimento e fluxos existentes.

**Format**: `- [ ] Txxx [P?] [USx] descrição com caminho`.
`[P]` permite trabalho em arquivo independente depois das dependências comuns.
Não significa abrir agentes ou executar tarefas agora.

## Phase 1: Setup

- [x] T001 Confirmar o baseline antes de codificar e atualizar commit/HTTP/inventário em docs/seo-geo/auditoria.md (FR-021, FR-022).
- [x] T002 [P] Preparar fixtures isoladas de prévia, ativa inválida, ativa válida e encerrada em tools/verificar-seo-natal.cjs, sem editar dados reais (FR-011, FR-023).

## Phase 2: Foundational

- [x] T003 Migrar versões/recheios para IDs estáveis e registrar âncoras antigas em data/natal.json, preservando as 22 referências atuais (FR-002, FR-003, FR-016).
- [x] T004 Implementar seleção/expansão, registro de rotas, validação e assinatura determinística em tools/natal-catalogo.cjs, incluindo hashes de fotos e rejeição de referências inválidas (FR-002, FR-006, FR-011).
- [x] T005 Criar relatório somente leitura --check/--fingerprints em tools/revisar-natal.cjs usando o módulo compartilhado, sem aprovar fatos automaticamente (FR-007, FR-011).
- [x] T006 Adaptar tools/gerar.js para contexto de página e registro único, preservando a saída da prévia atual antes de acrescentar filhas (FR-003, FR-004, FR-006).
- [x] T007 [P] Criar mapa editorial inicial em data/seo-pages.json com datas comprovadas ou ausentes e motivos, sem datas inventadas (FR-014, FR-022).

**Checkpoint**: catálogo canônico, IDs e contrato de prontidão disponíveis.
T003–T006 são sequenciais. T007 pode acompanhar esse bloco sem editar os mesmos arquivos.

## Phase 3: User Story 7 — catálogo ainda em construção (P1)

**Goal**: deixar a estrutura pré-pronta para novos itens e kits sem fechar o catálogo.

**Independent Test**: cadastrar produto/tipo e kit por dados; publicar apenas seleção pronta, sem rascunhos.

- [x] T008 [US7] Implementar estados por item e fluxo de promoção de data/natal-rascunhos.json para data/natal.json com IDs preservados, sem fontes ativas duplicadas nem aprovação automática (FR-025, FR-026).
- [x] T009 [US7] Acrescentar composição de kits com quantidades, referências válidas/sem ciclos, preço próprio e condições explícitas em tools/natal-catalogo.cjs (FR-027, FR-028).
- [x] T010 [US7] Normalizar opções e regras de produto/versão em tools/natal-catalogo.cjs, distinguindo massa, recheio, cobertura, formato e embalagem sem combinações inventadas (FR-025, FR-028).
- [x] T011 [US7] Derivar tipos, seleções, contagens e dados públicos em tools/gerar.js; excluir rascunhos não selecionados do HTML/JSON/schema e rejeitar itens públicos selecionados inválidos (FR-025, FR-026).
- [x] T012 [US7] Cobrir produto/tipo novo, kit com preço não aditivo, referência inválida/ciclo e catálogo parcial em tools/verificar-seo-natal.cjs, sem total fixo fora da fixture histórica (FR-025, FR-026, FR-027).
- [x] T013 [US7] Validar os quatro orçamentos e diferenças de conservação/cobertura por versão em tools/verificar-seo-natal.cjs, preservando preço por tubo/caixa e sem taxa herdada (FR-027, FR-028).
- [x] T014 [US7] Documentar cadastro, promoção, composição e retirada de itens em docs/seo-geo/estrategia-natal.md para continuar catalogando depois de a estrutura estar pronta (FR-025, FR-026, FR-027, FR-028).

**Checkpoint pré-preparo**: estrutura aceita novos produtos e kits por dados; terminar
fotos e catálogo não é pré-requisito para desenvolver a estrutura. Os quatro
orçamentos reais continuam rascunhos até sua promoção/revisão correspondente.

## Phase 4: User Story 1 — encontrar presentes (P1)

**Goal**: hub e biscoitos úteis, ligados por HTML e com os mesmos produtos.

**Independent Test**: da home até uma escolha em dois links, dados iguais e pedido sem scripts.

- [x] T015 [US1] Definir hub/biscoitos, grupos principais/relacionados, metadados e dúvidas próprias em data/natal.json; manter publicado:false (FR-001, FR-005, FR-021).
- [x] T016 [US1] Gerar hub e /natal/biscoitos/ com seleção e links de navegação reais em tools/gerar.js, sem depender dos filtros para descoberta (FR-001, FR-004, FR-005).
- [x] T017 [P] [US1] Ajustar somente os componentes necessários em css/natal.css para links, breadcrumb e páginas filhas, mantendo paleta/foco e 390/1440 sem cortes (FR-012, FR-021).
- [x] T018 [US1] Adaptar busca/modal ao subconjunto recebido e aos novos IDs em js/natal.js, mantendo links nativos de pedido (FR-003, FR-004, FR-016).
- [x] T019 [US1] Conferir dados únicos e contagens derivadas da seleção; preservar dez versões de biscoitos somente na fixture original, relacionados e fragmentos legados em tools/verificar-seo-natal.cjs (FR-002, FR-003, FR-006, FR-016).
- [x] T020 [US1] Ampliar fluxos sem scripts, teclado e larguras em tools/verificar-natal.cjs para hub e biscoitos, sem leitura de capturas por rotina (FR-004, FR-012).

## Phase 5: User Story 2 — empresas (P1)

**Goal**: uma página que responda às condições do orçamento empresarial.

**Independent Test**: abrir /natal/corporativo/ e distinguir técnicas, unidade, taxa e contato.

- [x] T021 [US2] Definir página empresarial com biscoitos/cupcakes/kits prontos e suas condições, técnicas, taxas e perguntas em data/natal.json; valores não confirmados permanecem sob consulta (FR-001, FR-007, FR-009).
- [x] T022 [US2] Renderizar /natal/corporativo/, relações e pedido contextual em tools/gerar.js, com taxa perto do valor e sem pedido confirmado presumido (FR-005, FR-009, FR-010).
- [x] T023 [P] [US2] Preparar exemplos e pendências de aprovação de foto/logo e condições em docs/seo-geo/estrategia-natal.md, sem usar marcas de clientes sem autorização (FR-007, FR-009, FR-023).
- [x] T024 [US2] Cobrir acesso direto, ausência de mínimo/prazo, técnica e taxa em tools/verificar-natal.cjs (FR-007, FR-009, FR-010).

## Phase 6: User Story 3 — fatos corretos em busca (P1)

**Goal**: HTML, metadados, schema e descoberta coerentes com a página.

**Independent Test**: validar as três rotas com fixtures de publicação, sem resultados externos presumidos.

- [x] T025 [US3] Generalizar breadcrumbs visíveis/JSON-LD e canonical próprio em tools/gerar.js, preservando IDs de Bakery/WebSite (FR-005, FR-008, FR-016).
- [x] T026 [US3] Produzir CollectionPage/ItemList por seleção em tools/gerar.js, com nomes, posições, contagens e URLs reais; sem ofertas de categoria ou dependência de FAQ rich result (FR-006, FR-007, FR-024).
- [x] T027 [US3] Usar registro público único e datas reais/omitidas para sitemap e llms.txt em tools/gerar.js, eliminando lastmod de build (FR-014, FR-022).
- [ ] T028 [P] [US3] Revisar nome, endereço, políticas, coordenadas e horários especiais confirmados em data/site.json, sem anunciar entrega ou loja de acesso livre (FR-008, FR-022).
- [x] T029 [US3] Conectar identidade/horários especiais e fallback de consulta no texto e schema em tools/gerar.js, sem sobrescrever políticas por texto duplicado (FR-007, FR-008, FR-022).
- [ ] T030 [P] [US3] Preparar fotos reais autorizadas e tamanhos otimizados em assets/images/natal/, registrando versões/recheios cobertos; pendências impedem publicação (FR-013, FR-023).
- [ ] T031 [US3] Ligar fotos revisadas e imagem social a dados do hero/versões/recheios/páginas em data/natal.json, sem reutilização indevida (FR-013).
- [x] T032 [US3] Renderizar hero real, alt fiel, dimensões e prioridade/lazy load em tools/gerar.js, sem filtros sobre fotos reais (FR-012, FR-013).
- [x] T033 [P] [US3] Registrar auditoria de robots.txt e controles de busca/treino em docs/seo-geo/auditoria.md; alterar robots.txt só se houver bloqueio comprovado e preservar /data/ (FR-017).
- [x] T034 [US3] Cobrir canonical, trilhas, ItemList, imagens, datas e vazamento de prévia em tools/verificar-seo-natal.cjs (FR-005, FR-006, FR-013, FR-014, FR-017).
- [x] T035 [US3] Registrar auditoria das ofertas genéricas permanentes e corrigir em tools/gerar.js somente os casos confirmados de família/preço inadequado, com evidência em docs/seo-geo/auditoria.md (FR-007, FR-022, FR-024).

## Phase 7: User Story 6 — abrir e encerrar (P1)

**Goal**: permitir publicação somente do que foi revisado, e fechar sem apagar páginas úteis.

**Independent Test**: mesmas fixtures nos estados prévia, ativa inválida, ativa válida e encerrada.

- [x] T036 [US6] Modelar agenda, revisão por ano/página/produto e flags com migração segura em data/natal.json; preservar a prévia até aprovação real (FR-011, FR-020).
- [x] T037 [US6] Aplicar falha de prontidão pública e validação de assinatura/ano/fotos em tools/gerar.js usando tools/natal-catalogo.cjs, antes de produzir artefato elegível a deploy (FR-007, FR-011).
- [x] T038 [US6] Renderizar encerramento, remover CTAs de campanha/Offer ativo e preservar contato geral em tools/gerar.js (FR-010, FR-020).
- [x] T039 [US6] Cobrir assinatura invalidada por preço ou bytes de foto, aprovação antiga e estados encerrados em tools/verificar-seo-natal.cjs, sem aprovar dados reais (FR-011, FR-020).
- [x] T040 [US6] Documentar revisão humana, reabertura anual, fechamento manual/deploy e rollback em docs/seo-geo/medicao-e-lancamento.md (FR-011, FR-019, FR-020).

**Checkpoint MVP**: US7 + US1 + US2 + US3 + US6 prontas. Ainda requer dados comerciais,
revisão e lançamento. Não habilitar página só para tornar o checklist verde.

## Phase 8: User Story 4 — expansão condicionada (P2)

**Goal**: ampliar somente as escolhas que tiverem dados e diferença próprias.

**Independent Test**: uma candidata aprovada funciona sozinha; uma rejeitada fica sem rota pública.

- [x] T041 [US4] Avaliar chocotones, pão de mel, canecas e até três produtos pelo gate editorial e registrar decisões em docs/seo-geo/estrategia-natal.md (FR-015, FR-021).
- [ ] T042 [US4] Cadastrar em data/natal.json somente rotas aprovadas com seleção/conteúdo próprios e dados completos; demais continuam desabilitadas (FR-002, FR-013, FR-015).
- [ ] T043 [US4] Gerar detalhes de produtos piloto e vínculos em tools/gerar.js, preservando âncoras antigas e pedidos por versão/recheio (FR-004, FR-015, FR-016).
- [ ] T044 [US4] Aplicar Product/Offer apenas aos pilotos adequados em tools/gerar.js; omitir oferta ambígua, provisória ou sob consulta e documentar elegibilidade de canal (FR-007, FR-024).
- [ ] T045 [US4] Validar independência editorial, rota desabilitada, variantes e taxa em tools/verificar-seo-natal.cjs (FR-002, FR-015, FR-016, FR-024).

## Phase 9: User Story 5 — medição (P2)

**Goal**: um clique coerente e um relatório que separe os resultados reais.

**Independent Test**: um evento por clique aceito; zero recusado; baseline com ausência de dados explícita.

- [x] T046 [US5] Acrescentar contexto público data-* aos links em tools/gerar.js conforme contrato, sem incluir mensagem ou dados de cliente (FR-018, FR-023).
- [x] T047 [US5] Ampliar o listener único de whatsapp_click em js/app.js, mantendo consentimento e os eventos das páginas permanentes compatíveis (FR-018, FR-023).
- [x] T048 [US5] Atualizar IDs/contexto do link do modal em js/natal.js ao trocar versão/recheio, sem listener concorrente (FR-003, FR-018).
- [x] T049 [US5] Verificar aceitação/recusa/revogação, ausência de dados pessoais e não duplicação em tools/verificar-natal.cjs (FR-018, FR-023).
- [x] T050 [P] [US5] Registrar baseline disponível e protocolo de oito perguntas/três repetições em docs/seo-geo/medicao-e-lancamento.md; separar métricas e acesso pendente (FR-019).

## Phase 10: Polish & Cross-Cutting Concerns

- [x] T051 Executar os comandos e cenários de specs/004-natal-seo-geo/quickstart.md após checar recursos; registrar resultados em docs/seo-geo/auditoria.md (FR-002, FR-004, FR-011, FR-012, FR-021).
- [ ] T052 Medir performance local e campo disponível, distinguindo amostra/limites, e corrigir apenas regressões confirmadas em css/natal.css, js/natal.js ou tools/gerar.js; registrar em docs/seo-geo/auditoria.md (FR-012, FR-013).
- [x] T053 Atualizar README.md e ARCHITECTURE.md com rotas/estados/fontes de verdade finais, preservando referências a specs/003-natal-2026/ (FR-020, FR-021, FR-022).
- [x] T054 Revisar em docs/seo-geo/medicao-e-lancamento.md os gates comerciais, acesso de contas, consentimento e exclusão de dados internos de dist antes de preparar lançamento (FR-007, FR-011, FR-017, FR-023).
- [ ] T055 Preparar revisão do diff e publicação pelo fluxo .github/workflows/deploy-pages.yml, distinguindo base anterior e esta feature, sem publicação automática fora de autorização (FR-011, FR-021).
- [ ] T056 Após lançamento autorizado, conferir HTTP real, indexabilidade, sitemap, canonical escolhido e painéis/perfis com acesso, registrando ausências em docs/seo-geo/auditoria.md (FR-014, FR-017, FR-019).
- [ ] T057 Após lançamento, realizar revisões manuais dos dias 7/14/28 e registrar observações/ações em docs/seo-geo/medicao-e-lancamento.md; IndexNow/feeds só após checar elegibilidade e autorização, sem armar jobs nesta etapa (FR-019, FR-023, FR-024).

## Dependencies & Execution Order

```text
Setup -> Fundação -> US7 (pré-preparo) -> US1 -> US2 -> US3 -> US6 -> MVP validável
               ├── US4 (após gate editorial; integrar sem conflito)
               └── US5 (pode anteceder US4; integrar após links finais)
MVP + entregas selecionadas -> Polimento -> Lançamento -> Observação
```

- US1, US2 e US3 têm aceitação própria, mas compartilham gerador/dados;
  implementar e integrar sequencialmente para evitar escritores concorrentes.
- US7 prepara catálogo aberto e kits; depende da fundação, antes das páginas.
- US6 define a publicação do MVP e não depende de US4/US5.
- US4 não bloqueia MVP. Pode terminar em decisão documentada de adiar rotas,
  com flags desabilitadas; não marcar implementação de rota ausente como feita.
- US5 não depende de US4; entrega valor com as três páginas iniciais.
- T055–T057 têm dependências externas reais. Sem lançamento/acesso, ficam
  pendentes e não significam falha do código ou do planejamento.

## Parallel Execution Examples

| Bloco | Trabalhos independentes | Restrição |
| --- | --- | --- |
| Setup | T001 auditoria / T002 fixtures | Não executar publicação |
| Fundação | T003–T006 / T007 datas | Apenas arquivos distintos |
| US1 | T016 gerador / T017 CSS | Contrato de componentes conhecido |
| US2 | T022 gerador / T023 exemplos | Sem aprovação comercial automática |
| US3 | T028 dados locais / T030 fotos / T033 auditoria robôs | Integrar T029/T031 depois das entradas |
| US5 | T046–T049 eventos / T050 baseline | Sem mexer nos mesmos arquivos |

Não paralelizar edições simultâneas em tools/gerar.js, data/natal.json ou nos
mesmos verificadores. Nenhum agente foi disparado por este documento.

## Requirement Coverage

| Requisito | Tarefas principais |
| --- | --- |
| FR-001 | T015, T016, T021 |
| FR-002 | T003, T004, T019, T042, T045 |
| FR-003 | T003, T006, T018, T019, T048 |
| FR-004 | T006, T016, T020, T043 |
| FR-005 | T015, T016, T022, T025, T034 |
| FR-006 | T004, T006, T019, T026, T034 |
| FR-007 | T005, T021, T024, T026, T029, T035, T037, T044 |
| FR-008 | T025, T028, T029 |
| FR-009 | T021, T022, T023, T024 |
| FR-010 | T022, T024, T038 |
| FR-011 | T002, T004, T005, T036, T037, T039, T040, T054 |
| FR-012 | T017, T020, T032, T052 |
| FR-013 | T030, T031, T032, T034, T042, T052 |
| FR-014 | T007, T027, T034, T056 |
| FR-015 | T041, T042, T043, T045 |
| FR-016 | T003, T018, T019, T025, T043, T045 |
| FR-017 | T033, T034, T054, T056 |
| FR-018 | T046, T047, T048, T049 |
| FR-019 | T040, T050, T056, T057 |
| FR-020 | T036, T038, T039, T040, T053 |
| FR-021 | T001, T015, T017, T041, T051, T053, T055 |
| FR-022 | T001, T007, T027, T028, T029, T035, T053 |
| FR-023 | T002, T023, T030, T046, T047, T049, T054, T057 |
| FR-024 | T026, T035, T044, T045, T057 |

| FR-025 | T008, T010, T011, T012, T014 |
| FR-026 | T008, T011, T012, T014 |
| FR-027 | T009, T012, T013, T014 |
| FR-028 | T009, T010, T013, T014 |

SC-011: T012; SC-012: T011/T013.

SC-001/005: T016/T025; SC-002: T019; SC-003/007: T020;
SC-004: T034/T037/T039; SC-006: T049; SC-008: T038/T039;
SC-009: T050/T056/T057; SC-010: T052.

## Implementation Strategy

Começar por fundação e US7, preservar prévia e demonstrar US1. Integrar empresas,
descoberta e ciclo de publicação antes do MVP público. Dados comerciais são
gate real. Entregar medição antes da expansão se isso trouxer informação para
priorizar as próximas páginas. Nenhum item aberto significa execução concluída.

## Entrega local — 14/11/2026

## Ampliação solicitada na revisão da prévia

- [x] T058 [US4] Habilitar prévias de chocotones e kits em data/natal.json, com metadados, seleção e dúvidas próprias, sem liberar publicação.
- [x] T059 [US7] Mover o cupcake de chantilly/topo de papel para data/natal.json como rascunho, preservando preço por caixa, composição e conservação; incluí-lo explicitamente na prévia corporativa e no hub, sem duplicação.
- [x] T060 [US1] Tornar links entre páginas configuráveis por linksIds em data/natal.json e tools/gerar.js, preservando a volta à coleção por breadcrumb.
- [x] T061 [US1] Renderizar Ver também no final com cards compactos e destinos reais em tools/gerar.js/css/natal.css; separar principais de relacionados no registro, busca e contagens.
- [x] T062 Validar as cinco rotas, recomendações com/sem scripts, responsividade, preços do cupcake e bloqueio de publicação; registrar evidências em docs/seo-geo/auditoria.md.

Validação desta ampliação: 189 verificações SEO/GEO e 612 de DOM/fluxos
aprovadas. As cinco rotas mantêm noindex. O cupcake permanece rascunho e sem
aprovação comercial, selecionado apenas na prévia por decisão do usuário.

### Divulgação sazonal solicitada na home e no 404

- [x] T063 Implementar conteúdo, gate de divulgação e modo local noindex, sem alterar publicado:false.
- [x] T064 Criar chamada verde/vermelho escuro na home e link natalino abaixo da ação de início no 404.
- [x] T065 Validar expiração em 31/12 no fuso de São Paulo, agenda encerrada, prévia/publicação e DOM/responsividade/teclado das duas chamadas; registrar resultados.

Validação atual: 199 contratos/fixtures e 640 verificações DOM/fluxos aprovados,
incluindo 28 focadas na home/404. Prévia local gerada com NATAL_PREVIEW=1, sem
alterar flags reais ou publicar. No build normal, o catálogo ainda privado não
recebe divulgação pública. Expiração validada em 01/01/2027 00h de São Paulo.

### Evidência da entrega anterior (preservada)

Base preservada: `59a41f8`, branch `004-natal-seo-geo`. Nenhum commit/push/deploy.
Evidências em `docs/seo-geo/auditoria.md`: 122 verificações de contratos/fixtures,
426 de DOM/fluxos, sintaxe de todos os scripts/JSONs, build, Spec Kit e diff.
Os testes não equivalem a aprovação dos fatos comerciais.

| Grupo | Tarefas abertas | Estado e próximo insumo |
| --- | --- | --- |
| Dados oficiais | T028 | Coordenadas/horários especiais e revisão humana; fonte centralizada, valores antigos pendentes |
| Fotos comerciais | T030, T031 | Receber fotos autorizadas, preparar tamanhos e vincular a cada versão/recheio/página; campos e renderização já prontos |
| Expansão opcional | T042–T045 | Sem rotas adicionais aprovadas; categorias desligadas, pilotos não gerados nem marcados como implementados |
| Performance final | T052 | Timings locais registrados; falta mídia final e amostra CWV real, sem aprovar p75 por laboratório |
| Lançamento | T055 | Revisão/preparo de publicação futura com autorização; execução remota vedada nesta sessão |
| Contas e observação | T056, T057 | Somente após lançamento autorizado e acesso; sem jobs/monitores armados |

T008 inclui `tools/promover-natal.cjs` e função pura de promoção: simulação
validada e sem mover os quatro orçamentos reais. T020/T024/T049 usam a entrada
`tools/verificar-natal.cjs`, com implementação dos cenários no módulo de QA
`tools/verificar-fluxos-seo-natal.cjs`. Playwright ficou fora do build/repositório.
T028/T030/T031 não são dispensadas pelo uso de fotos/revisões sintéticas em testes.

### Revisão da home: produtos, hero leve e logo com gorro

- [x] T066 Trocar a faixa escura por três destaques editáveis em dados e link para toda a coleção, usando as referências/âncoras do hub.
- [x] T067 Aplicar creme, verde suave e acentos vermelhos no hero; usar o logo enviado com bordas transparentes aparadas e visível no celular.
- [x] T068 Validar destinos com/sem scripts, contraste, 320/390/768/1024/1440px, PNG e restauração do hero/logo originais em 01/01.

Validação: 199 verificações SEO/GEO, 669 DOM/fluxos (57 na home/404),
JSONs, sintaxe do gerador e git diff --check aprovados. PNG 1112×1037
com pixels/alpha idênticos ao recorte original. Sem screenshots.
