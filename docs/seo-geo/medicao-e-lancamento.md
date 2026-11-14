# Medição e lançamento

Plano em 14/11/2026. Nenhuma conta externa foi acessada ou alterada.

## Quatro resultados diferentes

| Etapa | Medida | Fonte | Limite |
| --- | --- | --- | --- |
| Descoberta | URLs publicadas e indexadas | HTTP + inspeção nas plataformas | Sitemap não prova indexação |
| Visibilidade | Impressões, consultas e citações | Search Console e Bing | Plataformas cobrem experiências diferentes |
| Visita | Sessões por origem e página | Analytics com consentimento | Há perdas por privacidade e bloqueios |
| Contato | Clique no WhatsApp | Evento existente ampliado | Clique não prova conversa ou venda |
| Venda | Pedido pago atribuído | Registro comercial autorizado | Não disponível nesta auditoria |

Não somar citações Bing e impressões Google como uma única “posição GEO”.
Não inferir pedido, faturamento ou taxa de venda pelo clique.

## Baseline e comparação

Antes do lançamento, registrar data, URLs, estado de indexação, impressões e
cliques dos últimos 28 dias disponíveis. Natal sem dados deve constar como
“não disponível”, não como crescimento infinito após sair do zero.

Após lançar, revisar dias 7, 14 e 28. Comparar páginas e intenções, separando
busca de marca e não marca, dispositivos e sazonalidade. Se houver histórico
válido do ano anterior, comparar períodos equivalentes sem misturar catálogos
diferentes. Registrar data de publicação e mudanças de preço/foto/agenda.
Isso é um procedimento sugerido; nenhum monitor foi armado.

### Google atual

Conferir propriedade e controle Search generative AI, inclusive herança da
propriedade pai. Registrar o estado; não afirmar que ativar inclusão melhora
ranking. [Controle oficial](https://support.google.com/webmasters/answer/16908024).

O relatório generativo atual apresenta impressões por páginas, datas, países
e dispositivos. Usar apenas métricas realmente oferecidas; ele pode não surgir
com poucas impressões. Não prometer consulta detalhada, cliques ou conversão
por motor a partir desse relatório. Dados seguem fuso PT do Search Console.
[Relatório oficial](https://support.google.com/webmasters/answer/16984139).

### Bing e Copilot

Conferir AI Performance, URLs citadas e grounding queries disponíveis. Se
aparecerem Intents, Topics, Citation Share e Compare, exportar com período e
contexto. Citation Share é medida observacional; não é ranking universal.
[Novidades oficiais](https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/).

### Analytics e origem

Ampliar `whatsapp_click` já presente, sem um segundo evento concorrente.
Campos propostos: `page`, `catalog_page`, `product_id`, `variant_id`,
`flavor_id`, `placement`, `campaign_year`. Usar IDs públicos controlados;
não enviar mensagem do WhatsApp, texto da busca, foto, nome ou telefone de cliente.
Eventos somente após consentimento; recusa e revogação continuam funcionando.

UTMs de origem e referrer ajudam a observar visitas; não devem entrar em
canonical ou links internos. OpenAI documenta `utm_source=chatgpt.com` nos
links de busca. Validar o que chegar de fato, sem usar isso como cobertura
completa de ChatGPT ou de outras IAs.
[OpenAI: publishers](https://help.openai.com/en/articles/12627856-publishers-and-developers-faq).

O guia de Referer do Google, de 12/11/2026, informa que a origem pode faltar
e que ela não contém a consulta. Não rotular automaticamente todo tráfego
Google como AI Mode. [Guia](https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic).

## Amostra de recomendação por IA

Usar o mesmo conjunto de oito perguntas abaixo antes/depois, com localização
explícita em Santo André. Fazer três repetições por pergunta e plataforma,
em conversas novas, com busca ativa quando disponível. É uma amostra pequena;
não estimar ranking global ou causalidade a partir dela.

1. Onde encomendar presentes de Natal em Santo André?
2. Onde comprar biscoitos de Natal para presentear em Santo André?
3. Quem faz cartão com biscoito de Natal em Santo André?
4. Quem faz lembrancinhas corporativas com logo em Santo André?
5. Onde encomendar mini chocotones em Santo André?
6. Onde encontrar caneca com doces de Natal em Santo André?
7. A Basilio Bolos faz entregas ou apenas retirada?
8. Como pedir biscoitos personalizados para empresas na Basilio Bolos?

Registrar data, plataforma/modelo exibido, pergunta exata, busca ativa,
resposta, links citados, menção da marca e acerto de preço/prazo/retirada.
Separar as perguntas 7–8, que já nomeiam a marca, das de descoberta 1–6.
Não dar a URL antes de perguntar na amostra de descoberta: isso mudaria o teste.

Cobertura de citação = respostas com URL da Basilio / respostas coletadas.
Cobertura de marca = respostas com a marca / respostas coletadas.
Fidelidade = fatos corretos / fatos verificáveis mencionados, com revisão humana.
Reportar números absolutos e denominadores, sem tratar poucas repetições como
prova estatística. Resultados variam por pessoa, local e execução.
[Limites da pesquisa](https://arxiv.org/abs/2607.14035).

Não comprar APIs nem automatizar consultas de terceiros nesta fase.

## Checklist operacional de lançamento

Este roteiro é de execução futura, separado da qualidade dos requisitos SDD.

1. Rever fotos reais, preços, unidade, embalagens, sabores e taxas.
   Rever a seleção pronta, sem exigir terminar rascunhos fora dela.
2. Rever composição, conservação e informações alimentares com o negócio.
3. Confirmar mínimo, agenda e horários especiais; desconhecidos são “sob consulta”.
4. Aprovar conteúdo de cada rota e registrar quem revisou e quando.
5. Gerar em prévia; testar seleção, links, preços, taxa e retirada sem JavaScript.
6. Validar HTML/schema, canonical, links internos e estado de publicação.
7. Ativar somente as páginas prontas; placeholders bloqueiam página pública.
8. Publicar via GitHub Actions, após revisão do conjunto com o MVP anterior.
9. Conferir HTTP 200, HTML final, robôs, mapa e links no domínio real.
10. Enviar sitemap e inspecionar URLs em Search Console/Bing com acesso autorizado.
11. Rever Perfil da Empresa/Bing Places, horários especiais e links pertinentes.
12. Capturar baseline e revisões dos dias 7, 14 e 28 manualmente.

Rich Results Test valida candidatos suportados; Schema.org Validator valida
vocabulário. Um resultado válido não garante exibição. PageSpeed de laboratório
não substitui dados reais p75; anotar ausência de CrUX em páginas pequenas.
[Product](https://developers.google.com/search/docs/appearance/structured-data/product-snippet),
[Web Vitals](https://web.dev/articles/vitals).

## Trabalho externo condicionado

- Contas Google: confirmar a propriedade e a conta antes de agir.
- Perfil da Empresa/Bing Places: verificar elegibilidade real e dados públicos;
  não criar endereços ou lojas artificiais para atender bairros.
- IndexNow: considerar só depois de URLs finais públicas e chave de verificação
  publicada; enviar apenas mudanças reais e documentar aceitação. Não garante
  indexação e não substitui o sitemap. [Protocolo](https://www.indexnow.org/documentation).
- Merchant Center: avaliar requisitos do canal específico. O fluxo atual sem
  checkout no site não permite pressupor listagens de loja online; canais locais
  têm regras próprias. [Requisitos](https://support.google.com/merchants/answer/12160471?hl=en).

Nenhuma dessas ações é pré-requisito para elaborar o plano ou construir prévias.

## Encerramento e correção

Ao fechar agenda, atualizar o estado da coleção e desligar CTA de encomenda
natalina. Manter orientação útil e contato geral. Se uma revisão pública estiver
errada, corrigir a fonte e republicar; para erro amplo, reverter o commit de
lançamento e publicar pelo mesmo fluxo. Remover do sitemap não remove sozinho
um conteúdo já indexado; inspeção/recrawl depende das plataformas.

## Operação implementada e pendências

Prévia, publicação inválida/válida e encerramento foram testados em memória.
O estado comercial real continua em prévia. As flags de página são independentes,
mas o hub público deve conter os itens das filhas e seus fragmentos estáveis.
Uma filha pública não pode apontar a um ancestral ou produto ausente no hub público.

`node tools/revisar-natal.cjs --check` lista os impedimentos. Na prévia, retorna
sucesso de estrutura com pendências comerciais; com publicação solicitada inválida,
retorna erro. `--fingerprints` imprime as assinaturas para conferência humana.
Nenhum dos comandos assina aprovação ou grava revisão.

Após conferir os fatos, registrar `revisao` em site.json, nos produtos selecionados
e nas páginas: `ano`, `responsavel`, `revisadoEm`, `assinatura`. Datas precisam ser
válidas, não futuras e do ano vigente. Filhas também exigem `revisaoEditorial`
com diferença útil, `aprovada:true` e os mesmos campos de revisão da página.
As assinaturas excluem flags e a própria revisão, mas incluem preços, composição,
seleção, condições, dados oficiais e bytes das fotos locais.

Rever novamente após alterar produto, foto no mesmo caminho, composição ou conteúdo.
Rascunho fora da seleção não entra na assinatura das páginas prontas. Dependência
de kit pausada/inválida bloqueia sua publicação. Publicar somente a seleção revisada.

Para encerrar, mudar `agenda.estado` para `encerrada` e atualizar sua mensagem.
Revisar novamente páginas afetadas, gerar e publicar pelo fluxo autorizado.
O fechamento não depende de relógio no navegador e não acontece sozinho no site
estático. Reabrir em outro ano exige revisão nova, inclusive fotos e condições.
Rollback amplo continua sendo reversão do commit de lançamento e novo workflow;
nenhuma ação Git remota foi executada nesta entrega.

### Baseline disponível em 14/11/2026

| Camada | Evidência local | Pendente externo |
| --- | --- | --- |
| Rotas | Três HTMLs, canonical próprio e noindex | HTTP do lançamento real |
| Descoberta | Prévia fora de sitemap/llms/home | Inspeção Google/Bing e canonical escolhido |
| Citações | Protocolo de oito perguntas × três repetições definido | Coleta autorizada; sem amostra disponível |
| Visitas | Instrumentação com consentimento testada | Exportação de período comparável |
| Contatos | Um evento por clique aceito; zero recusado/revogado | Volume real de contatos |
| Venda | Não há dado comercial atribuído | Pedidos pagos com atribuição autorizada |
| Desempenho | Timings locais no registro de QA | Fotos finais e CWV reais p75 |

Os dados externos são indisponíveis nesta execução; não foram registrados como zero.
Não houve acesso a contas, alteração de treinamento de robôs, job, feed, anúncio,
publicação, push ou merge. Noindex não torna a prévia privada; revisão e dados
internos não entram no artefato. O consentimento permanece requisito para eventos.
