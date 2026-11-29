# SEO e GEO da Basilio Bolos

Pesquisa, planejamento e implementação local em 14/11/2026. Foco: catálogo de Natal.

## Leitura

1. [Auditoria do site e da prévia](auditoria.md).
2. [Base de pesquisa e fontes](fontes-e-diretrizes.md).
3. [Páginas, conteúdo e prioridades](estrategia-natal.md).
4. [Medição e lançamento](medicao-e-lancamento.md).
5. [Especificação Spec Kit](../../specs/004-natal-seo-geo/spec.md).
6. [Plano técnico](../../specs/004-natal-seo-geo/plan.md).
7. [Tarefas](../../specs/004-natal-seo-geo/tasks.md).

## Estrutura implementada

Prévia em `/natal/`, `/natal/biscoitos/`, `/natal/corporativo/`,
`/natal/chocotones/` e `/natal/kits/`.
Cada página responde a uma escolha diferente. Produtos podem se repetir;
preços, fotos e regras vêm do mesmo cadastro. As páginas têm canonical próprio.

Pão de mel, canecas e páginas de produtos entram depois,
conforme os critérios editoriais e comerciais registrados na estratégia.

## Catálogo aberto

O site aceita novos produtos, kits, embalagens e tipos por dados.
19 produtos e 22 cards são apenas o retrato atual, não limite da estrutura.
Rascunhos ficam separados dos itens prontos e não bloqueiam sua publicação.
Três orçamentos permanecem em `data/natal-rascunhos.json`. O de cupcakes com
chantilly/topo de papel foi movido para natal.json e incluído explicitamente
na prévia corporativa, ainda rascunho, preservando preço, conteúdo e conservação.
O objetivo é concluir a estrutura antes de terminar toda a catalogação.

## Estado desta entrega

As cinco rotas estão implementadas em prévia local. Cadastro único,
seleções por tipo/público/IDs, kits com preço próprio, promoção de rascunhos,
revisões com assinatura, encerramento e medição com consentimento funcionam.
O relatório `tools/revisar-natal.cjs` mostra pendências sem aprovar fatos.
Filhas têm navegação escolhida e “Ver também” ao final, com cards compactos.
A branch `004-natal-seo-geo` parte de `feat/natal-2026-landing`, commit `59a41f8`.
O MVP anterior ainda depende de integração à produção.

No site público, `/natal/` respondeu 404 em 14/11/2026. Na fonte local,
`data/natal.json` mantém `publicado: false`, preços ilustrativos e fotos pendentes.
Publicar e habilitar indexação exige validar esses dados primeiro.
Resultados e limites da validação estão em [auditoria.md](auditoria.md).
Tarefas de código, entradas comerciais e ações externas estão separadas
no [SDD](../../specs/004-natal-seo-geo/tasks.md). Nenhum commit, push ou deploy foi feito.

## Limites

SEO melhora as condições de descoberta. GEO busca facilitar respostas corretas
e citações em buscas com IA. Não há promessa de posição ou recomendação.
A prioridade é permitir que alguém descubra, compare e peça o produto certo.
As referências e os limites de evidência estão na base de pesquisa.

Nenhuma conta externa, anúncio, serviço pago ou automação foi ativado.
