# Data Model: coleção, produtos e páginas

Modelo aplicado à estrutura local; revisão comercial e pilotos continuam condicionados.
Todos os campos editoriais continuam em `data/`, conforme a constituição.

## Negócio — data/site.json

Preservar `nome`, `url`, telefone, endereço, mapa, redes, horários e políticas.
Acrescentar horários especiais somente após confirmação, por data local e fuso
`America/Sao_Paulo`. Usar `horariosEspeciais[]` com `data`, `fechado`, `abre`,
`fecha` e `revisadoEm`. Se não confirmados, orientar consulta no atendimento.
Coordenadas, quando migradas do gerador, são números revisados na mesma fonte.
Horário especial afeta texto e schema; dia fechado não pode receber opens/closes.
Adicionar `revisao` para os fatos comuns usados pelo Natal, seguindo a regra
de assinatura abaixo; a validação inclui nome, contato, endereço, coordenadas,
políticas e horários que efetivamente aparecem nas páginas.

## Coleção — data/natal.json

| Campo | Regra |
| --- | --- |
| `ano` | Inteiro correspondente à coleção em revisão |
| `publicado` | Gate global já existente; permanece false na migração |
| `agenda.estado` | `a-confirmar`, `aberta` ou `encerrada` |
| `agenda.encerramento` | ISO com fuso, opcional; não inventar prazo natalino |
| `agenda.mensagem` | Texto público curto e revisado sobre agenda |
| `hero.imagem` | Caminho local real, necessário para página pública |
| `hero.imagemMenor` | Caminho local real se o bloco continuar visível |
| `hero.alt` / `hero.altMenor` | Descrição da imagem, sem lista de palavras-chave |
| `produtos[]` | Cadastros atuais e futuros, sem total fixo nem clone por página |
| `paginas[]` | Registro de rotas, seleções e conteúdo próprios |

Não usar data do computador para declarar agenda encerrada em builds sem
republicação. Uma data de encerramento só produz efeito no site estático após
novo deploy. Registrar operação manual de fechamento; não prometer atualização
automática de um HTML já publicado.

## Produto e versões — extensões compatíveis

Produto preserva `id`, `nome`, `categoria`, `familias`, `detalhes`, personalização,
`taxaArte`, `variantes` e `sabores`. Não renumerar os IDs existentes; o total
atual de 19 é um retrato, não um limite. Novos tipos usam o cadastro de categorias,
sem condicionais de renderização específicas para cada nome de produto.

| Campo novo ou revisado | Regra |
| --- | --- |
| `variantes[].id` | Slug explícito, único dentro do produto; nunca índice de array |
| `sabores[].id` | Slug explícito, único dentro do produto |
| `variantes[].referencia` / `sabores[].referencia` | Nome completo atual, único no catálogo |
| `variantes[].ancorasLegadas` | IDs de card existentes antes da migração |
| `variantes[].precoStatus` | `provisorio`, `informado`, `confirmado` ou `sob-consulta`; informado registra cotação, sem aprovar publicação |
| `variantes[].preco` | Número positivo para preço confirmado; null para consulta |
| `variantes[].unidade` | Texto aprovado: unidade, caixa, kit etc. |
| `variantes[].imagem` / `sabores[].imagem` | Caminho local de foto real; sem placeholder público |
| `conteudoEmbalagem` | Quantidades/componentes confirmados, sem suposição |
| `peso` / `dimensoes` | Opcionais; valor, unidade e estado revisado |
| `conservacao` / `validade` | Textos aprovados; ausência não vira promessa |
| `alergenicos` | Informação aprovada; sem alegação “livre de” inferida |
| `personalizacao` | Técnica, itens incluídos, taxa e condições revisadas |
| `revisao` | Aprovação de fatos e imagens usados, conforme contrato abaixo |
| `statusCatalogo` | `rascunho`, `pronto`, `pausado`, `arquivado`; migração mantém estado compatível dos itens existentes |
| `tipoProduto` | Tipo físico: biscoitos, cupcakes, kit etc.; distinto do público |
| `publicos` | Intenções aplicáveis, como corporativo; não implica categoria física |
| `opcoes` | Eixos declarados como massa, formato e embalagem, sem criar combinações fictícias |
| `componentes[]` | Para kits: componente, quantidade, unidade e versão quando houver referência |

Quantidade da caixa é conteúdo do produto; não confundir com mínimo de encomenda.
Taxa de arte é por arte/pedido conforme a regra aprovada, não preço por unidade.
Modelar mínimo e prazo empresarial como `confirmado` com valor, ou `sob-consulta`
com mensagem explícita. Não usar zero como substituto de desconhecido.

## Catálogo em construção e entrada de orçamentos

`data/natal-rascunhos.json` mantém os orçamentos ainda não movidos, com IDs
reservados, preço por embalagem, conteúdo, opções e conservação. O gerador
não lê esse arquivo. Dos quatro orçamentos originais, o cupcake com chantilly/topo de papel e o
mini tubo lata kraft estão agora em natal.json, ainda rascunhos, por
solicitação expressa de inclusão na prévia corporativa. Nenhum orçamento foi publicado.
Essa é a fonte canônica desses rascunhos, não uma cópia de produtos ativos.
Ao promover um cadastro para natal.json, mover o registro mantendo seu ID;
não deixar duas fontes ativas para o mesmo produto nem substituir produto
parecido sem verificar identidade. `tools/promover-natal.cjs` simula esse fluxo;
com `--gravar`, move o cadastro preservando o estado rascunho, sem aprovação.

Preço `informado` é o preço exato do orçamento; o estado de rascunho vem de
catalogação/revisão pendentes, não de considerar o valor fictício. Não herdar
a taxa de arte de R$ 35 de outro biscoito com logo; esses novos orçamentos
não definem taxa adicional, técnica de logo nem mínimo.

`pronto` significa candidato à seleção pública, ainda sujeito à revisão válida
do ano/página/agenda. Rascunho não selecionado permanece fora do HTML, JSON
embutido, schema, sitemap e llms públicos. Prévia editorial pode incluí-lo
explicitamente em modo noindex. `pausado`/`arquivado` não oferecem compra.

O hub público é completo em relação aos itens prontos escolhidos para a
coleção, não em relação a todos os rascunhos guardados. Acrescentar um rascunho
não invalida as páginas prontas que não o incluem. Se um item selecionado como
pronto perder revisão/foto/preço válidos, a publicação deve falhar claramente.

## Kits e condições por versão

Kit tem ID vendável, preço por kit e componentes com quantidade/unidade.
Componente reutilizável pode referenciar produto e versão existentes. Componente
sem cadastro vendável, como uma caneca, pode ser descrito no próprio kit;
não criar produto avulso fictício só para montar a composição.
Validar referências, quantidades positivas e ausência de ciclos entre kits.
Um componente pausado deve exigir revisão do kit que o usa, não manter uma
oferta válida por inércia. Nenhum preço é somado automaticamente nem há desconto
inferido; o preço informado do kit é sua própria condição comercial.

Conservação/validade e consumo sugerido têm tipo, prazo, marco inicial e texto
próprios. Podem existir em produto ou versão; versão explícita prevalece, sem
misturar dados de irmãos. `consumoSugerido` aceita `dias`, `marcoInicial` opcional
ou `texto` e pode coexistir com `validade`. O prazo sugerido aparece em Detalhes,
fechado por padrão. Kit exige regra própria aprovada ou orientação de
consulta explícita; não inferir prazo pelo menor componente nem copiar refrigeração.

Os cupcakes de pasta americana e de chantilly são casos independentes:
refrigeração e consumo sugerido diferem. Na pasta americana, cobertura de
brigadeiro segue o recheio; no chantilly, cobertura é chantilly e topo é papel.
Não gerar seleção de cobertura independente que viole essas regras.
Tamanho informado de biscoito redondo permanece literalmente “5 x 5 cm” até
esclarecimento; não converter por suposição em diâmetro confirmado.

## Página — natal.paginas[]

| Campo | Regra |
| --- | --- |
| `id` | `colecao`, `biscoitos`, `corporativo` ou ID editorial estável |
| `rota` | Caminho absoluto local com barra final; único; sem query/hash |
| `tipo` | `colecao`, `categoria`, `intencao` ou `produto` |
| `habilitada` | Gera arquivo quando true; false não gera a rota |
| `publicada` | Solicita descoberta; depende também do gate global e revisão |
| `intencao` | Uma frase que define a escolha própria da página |
| `seo` | Title, description, imagem social e alt reais |
| `h1` / `introducao` | Conteúdo curto próprio; sem copiar apenas troca de cidade |
| `breadcrumb` | IDs de páginas ancestrais; registro resolve nome/URL |
| `linksIds` | IDs das páginas escolhidas para vínculos no topo; lista vazia permite somente a volta pelo breadcrumb |
| `grupos[]` | ID, título, função `principal`/`relacionados` e seleção configurável |
| `faqIds` / `faqProprias` | Reuso de respostas comuns e perguntas de intenção |
| `produtoId` | Obrigatório apenas no tipo produto; não duplica o cadastro |
| `revisaoEditorial` | Intenção, diferença útil, critério aprovado, pessoa/data/ano |
| `updatedAt` | Data da última mudança relevante comprovada; ou ausente |
| `revisao` | Assinatura dos campos editoriais, seleção e mídias da página |

A seleção admite modos explícitos: IDs ordenados, tipo de produto, público
ou todos os prontos da coleção. O modo determina campos obrigatórios e uma
ordem estável. A categoria usa tipo; corporativo usa público, podendo incluir
biscoitos, cupcakes e kits. Dados definem quais itens participam, sem alteração
de código por produto. Seleção manual permite curadoria quando necessário.

A página aponta para produtos; cada produto expande suas versões. Itens de
um grupo não se repetem dentro do mesmo grupo. Um item relacionado não entra
silenciosamente na seleção principal. ItemList e numberOfItems usam o mesmo
conjunto efetivamente renderizado, incluindo grupos se forem listados juntos.

As categorias adicionais e pilotos têm `habilitada:false` inicialmente.
Uma rota desabilitada não entra na navegação, sitemap ou resumo público.

## Revisão e invalidação

`revisao` contém `ano`, `responsavel`, `revisadoEm` e `assinatura`.
Responsável é identificação editorial acordada, nunca dado de cliente.

Assinatura = SHA-256 de JSON com chaves ordenadas dos campos revisáveis,
excluindo a própria revisão e flags de controle (`publicado`, `publicada`,
`habilitada`). Assim, ativar uma página já revisada não invalida sua aprovação.
Incluir ano, preço/status/unidade, nomes, detalhes,
composição, taxas, disponibilidade, fotos e seus hashes de bytes. Página inclui
seleção, metadados, conteúdo e mídias; alteração de arquivo na mesma URL também
invalida revisão. Mesma função compartilhada calcula e verifica assinaturas.

Revisão do negócio oficial também deve ser registrada se campos canônicos usados
mudarem. Não exigir que todos os produtos sejam aprovados para construir uma
prévia. Para publicar uma página, validar todos os fatos/imagens exibidos nela,
mais os fatos comuns que ela usa. O hub público mostra a seleção completa de
itens prontos e exige revisão desses itens; rascunhos fora dela não bloqueiam
o lançamento nem entram na assinatura do conteúdo efetivamente publicado.

`tools/revisar-natal.cjs --check` retorna falha se a publicação solicitada for
inválida; `--fingerprints` apenas imprime as assinaturas e pendências para uma
revisão humana. Nenhum comando autoriza fatos por conta própria.

## Estados efetivos

| Gate global | Página habilitada | Página publicada | Agenda | Resultado |
| --- | --- | --- | --- | --- |
| Qualquer | Não | Qualquer | Qualquer | Sem arquivo/links públicos |
| Não | Sim | Qualquer | Qualquer | Prévia noindex, fora de descoberta |
| Sim | Sim | Não | Qualquer | Prévia noindex; sem link público a ela |
| Sim | Sim | Sim | A confirmar | Erro de prontidão |
| Sim | Sim | Sim | Aberta, revisão inválida | Erro de prontidão |
| Sim | Sim | Sim | Aberta, revisão válida | Página pública e pedidos contextuais |
| Sim | Sim | Sim | Encerrada, revisão válida | Página pública encerrada, contato geral |

Prévia pode ser lida por quem tem URL; noindex não controla acesso nem garante
que todos os sistemas a esquecerão. Não conter segredos.

## Identidade e páginas de produto

Bakery mantém `https://basiliobolos.com.br/#organization`.
WebSite mantém `https://basiliobolos.com.br/#website`.
Página mantém `<canonical>#webpage` e lista `<canonical>#catalogo`.
Produto/versão têm IDs estáveis em `/natal/#produto-<id>` e
`/natal/#produto-<id>-<versaoId>`, independentes da página onde aparecem.
Esses fragmentos devem ter âncoras correspondentes no hub.
Detalhe específico recebe `url` próprio quando a rota estiver habilitada;
senão aponta para o card do hub. `@id` não muda por aparecer em outra coleção.

## Datas permanentes — data/seo-pages.json

Mapa de rota para `updatedAt` e `motivo`. Não guardar preços, políticas ou
texto comercial nesse mapa. Sem data comprovada, omitir lastmod. Campos de
revisão são privados ao build; somente fatos públicos necessários entram em dist.

## Hero por página

`paginas[].hero` pode substituir qualquer campo de `hero`, inclusive
`imagem`, `imagemMenor`, `alt`, `altMenor`, dimensões e rótulos de apoio.
Dimensões da foto menor usam `larguraMenor` e `alturaMenor`.
Os marcadores `imagemProvisoria` e `imagemMenorProvisoria` identificam as artes
geradas e devem ser removidos após substituir e revisar cada foto real.
A assinatura da página usa os campos e bytes do hero efetivo da rota.

## Caixas corporativas e tubolata

O ID histórico `cupcakes-logo-chantilly-quatro` permanece estável. Suas versões
são `caixa-1`, `caixa-2` e `caixa` (quatro unidades, ID original). Cada versão
define `conteudoEmbalagem`, embalagem, referência, preço e foto próprios; não
herda uma quantidade global de quatro. Preço por cupcake é calculado pelo
valor da caixa dividido por seu conteúdo. R$15 e R$26 são propostas; R$44
permanece informado. O tubolata mantém ID, R$25 por tubo e quatro biscoitos
do orçamento, com aplicação em papel arroz confirmada pelo usuário.

## Sabores por versão comercial

Quando há múltiplas variantes, cada sabores[] declara varianteId existente,
saborId estável e referencia completa exclusiva para aquela combinação.
Toda variante deve ter suas próprias combinações; vínculos ausentes ou
inexistentes falham na validação. Produto com uma só variante preserva
o formato anterior sem varianteId. Preço pertence à variante, nunca ao sabor.
O modal preserva saborId ao trocar versão, filtra as miniaturas e usa somente
a referência explícita da combinação. varianteId e saborId são campos públicos.
