# Research: decisões da feature

Data: 14/11/2026. Base detalhada em [fontes e diretrizes](../../docs/seo-geo/fontes-e-diretrizes.md).

## R01 — Escopo inicial

**Decision**: hub + biscoitos + corporativo. Outras categorias e três pilotos
de produto ficam sujeitos ao critério editorial e à revisão dos fatos.

**Rationale**: o catálogo já separa tipos e empresas; duas intenções filhas
agregam valor sem multiplicar conteúdo pobre. Produtos compartilhados vêm do JSON.

**Alternatives considered**: apenas filtros perde rotas de intenção; criar toda
combinação de público/bairro não tem conteúdo próprio nem evidência de demanda.
[Estrutura oficial](https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure).

## R02 — Conteúdo útil para busca e IA

**Decision**: fatos claros e próprios, HTML completo, imagens reais e respostas
coerentes. Não perseguir fórmulas de tamanho de parágrafo, schema GEO ou texto
que instrua assistentes a recomendar a marca.

**Rationale**: o guia atual do Google prioriza utilidade e esclarece limites
de técnicas vendidas como GEO. A pesquisa acadêmica não sustenta ganhos universais.

**Alternatives considered**: copiar percentuais da skill externa ou acrescentar
estatísticas/citações irrelevantes ao catálogo. A confeitaria é fonte primária
dos fatos sobre seus produtos; não precisa de citações acadêmicas em cada card.
[Google](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide),
[survey](https://arxiv.org/abs/2607.14035).

## R03 — Fontes de verdade e identidade

**Decision**: manter empresa em site.json, produtos em natal.json; páginas
referenciam IDs. IDs de versão/recheio são explícitos e independem da posição.

**Rationale**: o código atual renderiza 22 versões a partir de 19 cadastros;
preservar esse ganho e evitar preço divergente nas seleções.

**Alternatives considered**: clonar objetos em arquivos por página aumenta
manutenção e viola a constituição. Usar índice de array como identidade é frágil.

## R04 — Canonical e URLs

**Decision**: canonical próprio em cada página útil; fragmentos legados mantidos.
UTMs e filtros não geram sitemap. Sem ano no caminho recorrente.

**Rationale**: repetição de um produto não transforma seleções com objetivos
distintos na mesma página. Canonical para o hub teria intenção de consolidá-las.

**Alternatives considered**: canonical global para Natal, ou todas as intenções
como hash. O hash continua para navegação dentro da página, não rota indexável.
[Canonical](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls),
[URLs](https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites).

## R05 — Catálogo versus produto

**Decision**: CollectionPage/ItemList em seleções; candidatos a Product/Offer
somente em páginas específicas com dados e condições adequados. ItemList não
tem promessa de rich result. FAQ não é aposta de destaque em 2026.

**Rationale**: resultados de produto têm foco específico; o Google encerrou
FAQ rich results em maio de 2026. Isso não torna respostas visíveis inúteis.

**Alternatives considered**: inserir Product em todas as categorias, publicar
oferta provisória, ou gerar FAQPage alegando ganho percentual em IA.
[Product](https://developers.google.com/search/docs/appearance/structured-data/product-snippet),
[mudanças FAQ](https://developers.google.com/search/updates#may-2026).

## R06 — Publicação e validade da revisão

**Decision**: manter gate global, acrescentar elegibilidade por página e revisão
do ano com assinatura determinística. Gerador falha se uma tentativa pública
contiver placeholder ou conteúdo não aprovado. O relatório não aprova sozinho.

**Rationale**: hoje `publicado:true` habilita descoberta sem conferir dados
provisórios. Assinatura muda se o conteúdo revisado for alterado depois.

**Alternatives considered**: somente checkbox de revisão pode envelhecer sem
ser percebido; criar CMS é custo desnecessário para o site estático.

## R07 — Datas e ciclo anual

**Decision**: datas editoriais verificáveis por rota, sem `hoje` automático;
agenda encerrada conserva URL e elimina promessa de encomenda atual.

**Rationale**: confiança e atualização precisam refletir fatos. Não transformar
um rebuild em sinal falso de novidades.

**Alternatives considered**: apagar Natal todo janeiro, publicar rota anual
nova ou atualizar lastmod de tudo diariamente.
[Sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

## R08 — Robôs e observabilidade

**Decision**: auditar regras atuais, distinguir busca de treino, conferir
Search generative AI na propriedade e usar relatórios atuais disponíveis.

**Rationale**: regras `*` já permitem busca. OAI-SearchBot não é GPTBot;
Claude-SearchBot não é ClaudeBot. Não alterar treino para “melhorar GEO”.

**Alternatives considered**: liberar todo robô de treino ou medir IA apenas
por tráfego Google agregado. Novos controles/relatórios exigem verificação.
[OpenAI Docs](https://developers.openai.com/api/docs/bots),
[Search Console](https://support.google.com/webmasters/answer/16908024).

## R09 — Medição comercial

**Decision**: ampliar evento existente, preservar consentimento e medir
camadas separadas. Amostra de IA inclui repetições e fatos conferidos.

**Rationale**: um clique não demonstra venda e uma menção não demonstra tráfego.
Diferenças por plataforma e execução limitam comparações simples.

**Alternatives considered**: métrica única “nota GEO”, duplicar eventos ou
comprar automação antes de obter baseline.
[Bing](https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/),
[LIVE-GEO](https://arxiv.org/abs/2611.01126).

## R10 — Canais comerciais e agentes

**Decision**: WhatsApp continua como venda. Merchant Center/listagens, IndexNow,
UCP e outras experiências são oportunidades condicionadas, não dependências do MVP.

**Rationale**: compra direta no site e regras do canal não podem ser presumidas
em um catálogo de encomendas. O fluxo atual não deve ganhar checkout só para SEO.

**Alternatives considered**: feed automático com preços sugeridos ou reserva
automática de pedidos sem processo operacional pronto.
[Loja online](https://support.google.com/merchants/answer/12160471?hl=en),
[IndexNow](https://www.indexnow.org/documentation).

## R11 — Catálogo aberto e preparação antecipada

**Decision**: tratar 19 produtos/22 cards como baseline histórico, acrescentar
estado por item, tipos/públicos separados e kits com preço/condições próprios.
Rascunhos fora da seleção pública não bloqueiam os produtos prontos. A estrutura
deve ser implementável antes de o negócio concluir fotos e catalogação.

**Rationale**: o usuário esclareceu que ainda está catalogando e forneceu quatro
orçamentos reais, incluindo cupcakes com logo. A página empresarial não pode
ficar limitada aos dois biscoitos atuais. Dados de entrada estão em
`data/natal-rascunhos.json`, sem integração automática ao gerador.

**Alternatives considered**: fechar catálogo em 22 cards, exigir todos os
rascunhos prontos para publicar qualquer página, somar componentes do kit ou
herdar conservação/taxa por semelhança. Essas regras contradizem o pedido e
as condições distintas dos orçamentos. Nenhuma fonte externa é necessária
para transcrever os dados comerciais fornecidos pelo negócio.

## Pendências atuais de lançamento

Dados comerciais finais, fotos, horários especiais, mínimos, composição e agenda
estão sem aprovação. Contas de busca/analytics e métricas reais não foram
inspecionadas. Isso está modelado como gate de lançamento e observação externa,
não como decisão técnica em aberto. Não há marcadores de clarificação pendentes.
