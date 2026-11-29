# Feature Specification: descoberta e recomendação do Natal

**Feature Branch**: `004-natal-seo-geo`

**Created**: 2026-11-14

**Status**: Implementação local do MVP em prévia; revisão comercial e publicação pendentes.

**Input**: Revisar o Natal existente, pesquisar SEO/GEO atual, documentar a base
e usar Spec Kit para requisitos, plano e tarefas. Considerar coleção completa,
biscoitos e empresas, com produtos compartilhados sem divergência.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Encontrar e escolher presentes (Priority: P1)

Uma pessoa encontra a coleção completa ou a seleção de biscoitos e escolhe
um presente sem repetir buscas ou abrir um aplicativo para ver informações.

**Why this priority**: a coleção precisa existir e ajudar na decisão principal.

**Independent Test**: navegar da home para Natal e biscoitos, sem scripts,
comparar versões e abrir o contato com o nome correto.

**Acceptance Scenarios**:

1. **Given** coleção revisada, **When** abrir Natal, **Then** ver todos os itens
   prontos selecionados e acessar biscoitos e empresas por links claros;
   as 22 versões atuais são baseline, não limite ou total fixo.
2. **Given** seleção de biscoitos, **When** comparar duas versões de cartão,
   **Then** encontrar foto, preço, unidade e condições correspondentes.
3. **Given** item presente em duas páginas, **When** consultar ambas,
   **Then** encontrar a mesma identidade, valor e condição.
4. **Given** navegador sem scripts, **When** abrir detalhes e pedir,
   **Then** acessar o conteúdo essencial e o WhatsApp correspondente.

### User Story 2 - Pedir para uma empresa (Priority: P1)

Uma pessoa responsável por presentes empresariais compara biscoitos, cupcakes
e kits disponíveis e leva produto, quantidade desejada e data ao atendimento.

**Why this priority**: é uma intenção diferente, explicitamente solicitada.

**Independent Test**: abrir diretamente a página empresarial e obter as
condições necessárias ao orçamento, sem precisar conhecer a página mãe.

**Acceptance Scenarios**:

1. **Given** página empresarial, **When** comparar técnicas, **Then** ver
   exemplos e diferenças reais, condição de arte e contato próprio.
2. **Given** mínimo/prazo ainda desconhecido, **When** ler a página,
   **Then** encontrar “sob consulta”, sem compromisso inventado.
3. **Given** taxa por arte confirmada, **When** ler o preço,
   **Then** distinguir valor unitário de taxa adicional antes de pedir.

### User Story 3 - Obter respostas corretas em buscas (Priority: P1)

Uma pessoa que usa busca comum ou IA encontra informações coerentes sobre
produto, marca, preço, personalização e retirada.

**Why this priority**: descoberta sem fatos corretos gera contatos inadequados.

**Independent Test**: conferir cada página e sua representação para sistemas de
busca contra a mesma seleção e os mesmos fatos aprovados.

**Acceptance Scenarios**:

1. **Given** páginas distintas, **When** consultar suas informações de busca,
   **Then** cada uma ter nome e finalidade próprios e hierarquia coerente.
2. **Given** produto provisório, **When** preparar publicação,
   **Then** bloquear descoberta pública e ofertas não confirmadas.
3. **Given** políticas oficiais, **When** consultar qualquer página natalina,
   **Then** encontrar retirada agendada, sem entrega própria inventada.
4. **Given** nenhuma mudança relevante, **When** regenerar páginas,
   **Then** não apresentar falsa data recente de revisão.

### User Story 4 - Aprofundar uma escolha específica (Priority: P2)

Uma pessoa chega diretamente a uma família adicional ou produto e entende
sua diferença, composição, opções e condições sem textos redundantes.

**Why this priority**: ampliar só quando houver informação e intenção próprias.

**Independent Test**: avaliar uma rota candidata pelo critério editorial;
gerar apenas candidatas aprovadas e comparar o item com o hub.

**Acceptance Scenarios**:

1. **Given** candidata com conteúdo próprio e dados revisados, **When** abrir
   sua rota, **Then** encontrar escolha útil e caminho para a coleção.
2. **Given** candidata sem diferença útil, **When** avaliar publicação,
   **Then** manter apenas seção na coleção, sem página artificial indexável.
3. **Given** produto com taxa dependente do pedido, **When** exibir condições,
   **Then** não representar preço unitário como total final incondicional.

### User Story 5 - Medir descoberta e contatos (Priority: P2)

O negócio distingue presença em busca, visita, clique e venda e consegue
acompanhar o efeito das páginas com dados disponíveis.

**Why this priority**: permite priorizar melhorias sem perseguir uma nota fictícia.

**Independent Test**: simular clique com consentimento aceito/recusado e
preencher uma linha de baseline sem presumir resultados externos.

**Acceptance Scenarios**:

1. **Given** consentimento aceito, **When** pedir um item, **Then** registrar
   um clique com contexto público, sem mensagem ou dados de cliente.
2. **Given** consentimento recusado ou revogado, **When** usar o site,
   **Then** preservar o pedido sem enviar o evento de analytics.
3. **Given** relatório sem dados suficientes, **When** avaliar resultado,
   **Then** registrar ausência de dados, sem inventar posição ou ganho.

### User Story 6 - Abrir e encerrar a coleção com segurança (Priority: P1)

O negócio revisa a coleção antes de divulgá-la e encerra os pedidos sem
abandonar páginas úteis ou manter condições vencidas.

**Why this priority**: prévia e agenda encerrada não podem parecer venda atual.

**Independent Test**: simular prévia, coleção ativa e encerrada, preservando
os dados reais e verificando cada modo separadamente.

**Acceptance Scenarios**:

1. **Given** fotos/preços pendentes, **When** tentar abrir a coleção,
   **Then** receber erro com os itens a revisar.
2. **Given** coleção ativa, **When** encerrar agenda, **Then** ver aviso de
   encerramento e contato geral, sem CTA que prometa pedido natalino.
3. **Given** novo ano, **When** revisar a próxima coleção, **Then** manter
   URLs úteis e exigir nova revisão dos fatos antes de reabrir.

### User Story 7 - Preparar um catálogo ainda em construção (Priority: P1)

O negócio prepara a estrutura do site enquanto ainda define produtos e kits.
Depois acrescenta cadastros, embalagens e opções sem refazer páginas ou código
para cada item. Rascunhos não impedem divulgar a seleção já pronta.

**Why this priority**: o catálogo está aberto e o objetivo é deixar o site pré-pronto.

**Independent Test**: acrescentar uma família nova e um kit em dados de teste;
conferir contagens derivadas, seleções corretas e exclusão de itens em rascunho.

**Acceptance Scenarios**:

1. **Given** quatro orçamentos ainda sem fotos, **When** registrá-los,
   **Then** preservar os valores informados sem publicar ou mudar o catálogo atual.
2. **Given** produto/categoria novo pronto, **When** cadastrá-lo e selecioná-lo,
   **Then** gerar cards, busca, pedidos e dados de busca sem alterar código por item.
3. **Given** kit com componentes, **When** exibi-lo, **Then** mostrar conteúdo,
   preço próprio e conservação específica, sem somar ou herdar regras por suposição.
4. **Given** coleção com itens prontos e rascunhos, **When** publicar a seleção,
   **Then** excluir rascunhos; se um item selecionado para publicação estiver
   inválido, falhar com indicação clara em vez de ignorar o erro.
5. **Given** cupcakes com coberturas diferentes, **When** consultar conservação,
   **Then** manter as regras próprias; somente a cobertura de brigadeiro acompanha
   o sabor do recheio conforme o orçamento informado.

### Edge Cases

- Produto compartilhado muda de preço: todas as páginas devem mudar juntas.
- Item retirado de uma seleção: não pode continuar no catálogo estruturado dela.
- Busca sem resultado, sem acento, modal fechado e imagem indisponível.
- Link antigo para card continua funcionando após reordenação das variantes.
- Foto do hero, variante ou recheio ainda provisória bloqueia a rota afetada.
- Data futura/inválida, aprovação de ano anterior ou preço sem unidade.
- Prévia pública sem autenticação: noindex não deve ser confundido com segredo.
- Agenda encerra antes do Natal; não expor disponibilidade afirmativa antiga.
- Corpo corporativo sem mínimo definido: continuar orçamento sob consulta.
- Parâmetro de campanha chega pela busca: conteúdo igual, referência preferida estável.
- Dados de ferramenta indisponíveis e ausência de histórico comparável.
- Novo produto, categoria, embalagem ou kit depois do primeiro lançamento.
- Kit com componente pausado, referência inexistente ou ciclo entre kits.
- Kit com preço próprio diferente da soma dos componentes.
- Item em rascunho não selecionado; item selecionado que perdeu prontidão.
- Opções de massa, formato, embalagem e recheio sem combinações comerciais inventadas.
- Validade e consumo sugerido distintos; conservação varia por cobertura.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Oferecer coleção completa, seleção de biscoitos e seleção empresarial
  com finalidades distintas, acessíveis diretamente e a partir da navegação.
  Na revisão solicitada pelo usuário, incluir também chocotones e kits em prévia.
- **FR-002**: Manter uma identidade e um cadastro por produto, versão e recheio;
  repetições entre páginas devem preservar preço, fotos e condições.
- **FR-003**: Preservar as referências e os dados das 22 versões atuais como
  baseline de migração, sem limitar o catálogo a esse total; pedidos continuam
  usando nomes completos e opções escolhidas.
- **FR-004**: Permitir ver informações essenciais e pedir sem scripts, busca
  interna ou modal obrigatório.
- **FR-005**: Cada página deve ter nome, resumo e título principal próprios,
  endereço preferido estável e hierarquia navegável correspondente.
- **FR-006**: Representações de catálogo para busca devem corresponder somente
  aos itens e fatos presentes naquela página.
- **FR-007**: Não anunciar preço, estoque, prazo, avaliação, composição ou
  benefício sem confirmação; preço sob consulta não equivale a zero.
- **FR-008**: Preservar contato, endereço e retirada oficiais; horários especiais
  revisados devem substituir os habituais quando forem aplicáveis.
- **FR-009**: Na página empresarial, distinguir técnicas, taxa por arte, preço
  unitário, informações para orçamento e condições sob consulta.
- **FR-010**: Manter preço, unidade e taxas essenciais perto da ação de pedido;
  detalhes secundários podem ser recolhidos sem esconder fatos dos visitantes.
- **FR-011**: Toda página pública precisa de revisão editorial e comercial
  registrada para o ano vigente; conteúdo provisório fica fora da descoberta.
- **FR-012**: Preservar navegação, foco, leitura e ações em 390px e 1440px,
  sem corte horizontal; usar a identidade natalina atual.
- **FR-013**: Produtos e abertura publicados devem usar fotos reais aprovadas,
  com descrição fiel e representação social coerente.
- **FR-014**: Anunciar à busca somente páginas públicas prontas; datas de revisão
  devem refletir mudanças relevantes, nunca somente nova geração.
- **FR-015**: Categorias e produtos adicionais só devem ganhar página quando
  houver escolha e informação próprias aprovadas pelo critério editorial.
- **FR-016**: Preservar referências antigas e identidade de produto ao compartilhar
  seleções, criar páginas específicas ou reordenar opções.
- **FR-017**: Permitir descoberta por motores de busca sem exigir autorização
  de treinamento; registrar separadamente controles de busca e treinamento.
- **FR-018**: Medir cliques de contato sem duplicação e com contexto de item/página,
  respeitando consentimento e sem dados pessoais de clientes.
- **FR-019**: Documentar baseline, métricas oficiais disponíveis e amostra repetível
  de citações, distinguindo descoberta, citação, visita, contato e venda.
- **FR-020**: Manter URLs recorrentes e estado encerrado útil; remover promessas
  de encomenda natalina depois do encerramento.
- **FR-021**: Toda otimização deve registrar efeito visível/invisível, fonte e
  critério de aceitação; preservar uma decisão por seção e texto enxuto.
- **FR-022**: Aplicar melhorias transversais compatíveis ao site permanente,
  priorizando datas, identidade e revisão de representações de produtos.
- **FR-023**: Manter privacidade e custo atuais; não publicar dados de cliente,
  contratar serviços ou ativar contas e automações nesta fase.
- **FR-024**: Produtos específicos só devem apresentar ofertas para busca quando
  os fatos e as condições forem adequados; listagens comerciais dependem da
  elegibilidade real do canal e não são requisito do catálogo por WhatsApp.
- **FR-025**: Aceitar novos produtos, tipos, opções e embalagens por cadastro,
  sem limite fixo de itens nem alteração de código para cada produto comum;
  contagens, busca e representações para busca devem derivar da seleção efetiva.
- **FR-026**: Separar rascunho, pronto, pausado e arquivado por item. Rascunhos
  fora da seleção pública não bloqueiam itens prontos; item público selecionado
  com dado inválido deve bloquear o lançamento correspondente.
- **FR-027**: Kits devem ter conteúdo/quantidade e preço próprios, com componentes
  referenciados quando reutilizáveis; não somar preços, aplicar desconto ou
  herdar conservação/validade sem regra comercial expressa.
- **FR-028**: Permitir informações e opções próprias de produto/versão: massa,
  recheio, cobertura, formato, embalagem, validade e conservação; não aplicar
  a todos os itens uma regra inferida de outra versão ou orçamento.

### Key Entities *(include if feature involves data)*

- **Negócio**: identidade, local, canais e políticas oficiais.
- **Coleção anual**: ano, revisão, agenda e estado de publicação.
- **Produto**: ID estável, composição, personalização, famílias e condições.
- **Kit**: produto vendável com preço próprio e composição de componentes/quantidades.
- **Rascunho de catálogo**: orçamento informado, campos pendentes e estado sem publicação.
- **Versão e recheio**: identidade, nome, imagem e preço/unidade aplicáveis.
- **Página de seleção**: intenção, seleção ordenada, introdução e dúvidas próprias.
- **Revisão**: responsável, data, ano e fatos aprovados.
- **Observação de descoberta**: fonte, período, pergunta, URL e medida disponível.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: As três páginas iniciais ficam acessíveis a até dois links da home.
- **SC-002**: Itens atuais e novos mantêm dados e pedidos coerentes entre seleções;
  nenhum total fixo de 19 produtos ou 22 cards rege o funcionamento do site.
- **SC-003**: Todos os cenários de consulta e pedido essenciais funcionam sem scripts.
- **SC-004**: Nenhuma rota pública contém foto/preço provisório ou compromisso inventado.
- **SC-005**: Todas as páginas iniciais têm finalidade própria e caminho de volta à coleção.
- **SC-006**: Nenhum clique de contato gera evento sem consentimento ou evento duplicado.
- **SC-007**: As duas larguras exigidas permitem ler preços e acionar pedidos sem cortes.
- **SC-008**: O estado encerrado desativa encomendas da campanha em todas as páginas.
- **SC-009**: O primeiro relatório registra baseline e limitações; a revisão de 28 dias
  distingue presença, visitas e contatos, sem converter clique em venda presumida.
- **SC-010**: Buscar LCP ≤ 2,5s, INP ≤ 200ms e CLS ≤ 0,1 no p75 real, quando houver
  amostra suficiente; enquanto não houver, registrar a ausência e resultados locais.
- **SC-011**: Acrescentar um produto, tipo e kit em dados de teste sem mudar código
  por item; nomes, contagens, seleção e pedidos devem refletir os novos cadastros.
- **SC-012**: Os quatro orçamentos preservam seus preços por embalagem e regras
  próprias; rascunhos permanecem fora do HTML, sitemap e resumos públicos.

## Assumptions

### Divulgação na home e no 404 — 14/11/2026

- Adicionar chamada convidativa da coleção à home, em verde e vermelho escuro.
- Adicionar link para `/natal/` no 404, logo abaixo da ação de voltar ao início.
- Exibir enquanto a divulgação estiver ativa, com agenda não encerrada, até
  31/12/2026 inclusive no fuso de São Paulo. A divulgação não define prazo de pedidos.
- Publicação real continua condicionada à prontidão da coleção. Na revisão local,
  `NATAL_PREVIEW=1` permite testar a divulgação sem mudar publicado:false, tornando
  home e demais páginas de prévia noindex. O build normal não anuncia um catálogo privado.
- O build omite as chamadas vencidas; o navegador também as oculta após o limite,
  inclusive em abas já abertas. Sem JavaScript, remover o HTML antigo exige novo build.

### Revisão solicitada após navegar na prévia — 14/11/2026

- Acrescentar `/natal/chocotones/` e `/natal/kits/`, com dados únicos e noindex.
- Incluir na prévia corporativa o cupcake com chantilly e topo de papel do
  orçamento informado: R$ 44 por caixa com quatro, refrigerado, consumo sugerido
  em três dias após o preparo. Manter ID, condição informada e estado rascunho.
- Mover esse cadastro para natal.json, sem duas fontes ativas. Não publicar,
  aprovar fotos ou herdar taxa de outros produtos. Os demais orçamentos permanecem separados.
- A coleção apresenta as seleções disponíveis; cada filha pode ter apenas a
  trilha de volta à coleção, sem navegação completa entre todas as filhas.
- Grupos relacionados viram “Ver também” ao final do conteúdo, com cards menores
  e links HTML para o produto completo. Não duplicar o produto principal nem
  misturar recomendações à busca, contagem e filtros do catálogo principal.
- ItemList inclui os itens efetivamente visíveis, principais e relacionados;
  cada recomendação resolve uma rota/âncora existente. Sem scripts, os links funcionam.

- O SDD foi preparado antes da implementação. A continuação autorizada implementa
  a estrutura e as três rotas iniciais, mantendo a coleção em prévia e o catálogo
  aberto. Publicação, contas externas e expansão condicionada permanecem separadas.
- Três páginas iniciais são o MVP. Outras três categorias e até três produtos
  são expansão condicionada; sua ausência não impede lançar o MVP pronto.
- Preços, fotos e agenda finais serão revisados pelo negócio antes da publicação;
  informação faltante pode ser “sob consulta” quando isso não ocultar condição essencial.
- Site estático, português do Brasil, retirada agendada e pedido via WhatsApp permanecem.
- Não há promessa de indexação, tráfego, posição ou recomendação por qualquer IA.
- O MVP anterior está na base da branch; não reconstruir nem apagar esse trabalho.
- O catálogo ainda está em catalogação. As famílias e contagens atuais não são
  uma lista fechada. Deixar estrutura pré-pronta não depende de fotos e catálogo
  finais; esses dados são exigidos para publicar os itens correspondentes.
- Os quatro orçamentos de 12/11/2026 são dados informados pelo negócio, registrados
  separadamente como rascunhos; não substituem nem atualizam produtos parecidos
  automaticamente. Cotação não equivale à aprovação de lançamento.
- Relatórios e perfis externos exigem acesso autorizado; sua indisponibilidade não
  bloqueia construção de prévia, mas deve constar do lançamento e da medição.
- Testes focados serão planejados para riscos de preço, indexação, consistência,
  consentimento e fluxos, reaproveitando verificações existentes.

### Revisão da home com produtos e logo natalino — 14/11/2026

- Substituir a faixa escura por destaques de produtos e link para toda a coleção.
- Curadoria editável por IDs de produto/versão em natal.divulgacao, sem copiar preços.
- Cards usam nome completo, foto cadastrada ou espaço honesto para foto futura.
- Hero usa fundo vermelho bem claro até branco e letras pretas. Fazer Pedido usa verde natalino e letras brancas; Natal 2026 usa vermelho forte e letras brancas; Ver Produtos é transparente com letras pretas. Manter contraste mínimo de 4,5:1, conforme a revisão mais recente.
- Preservar Fazer Pedido e Ver Produtos; acrescentar Natal 2026 com pinheiro Lucide e link para /natal/, sujeito ao mesmo vencimento.
- Usar o logo com gorro enviado, aparando somente pixels transparentes das bordas.
- Enquanto houver espaço horizontal, o logo aparece ao lado do texto. Abaixo de
  992px, fica bem embaçado e discreto no fundo, encostado à direita e ocupando
  toda a altura do hero, com a área visível restrita à metade direita da tela.
  A borda esquerda real do logo nunca passa do meio para a esquerda; cortar
  somente o excesso que sair da tela à direita, sem interceptar texto e botões. Elementos sazonais vencem com a divulgação;
  o hero original retorna em 01/01, inclusive em uma aba já aberta.
- Preservar o link do 404, os gates de prévia e o prazo de 31/12.

### Grade do catálogo solicitada na revisão

- Produtos de Natal usam uma coluna abaixo de 760px, duas de 760px a
  1023px e quatro a partir de 1024px. Aplicar também aos cards corporativos.
- Preservar nomes completos, preços, taxas e ações sem cortes a partir de 320px;
  ajustar espaços internos e permitir quebra de texto nos botões.
- No celular, arrastar a foto horizontalmente mostra as demais fotos do
  produto. As bolinhas indicam a foto atual. Um toque abre as opções.
- Em galerias com mais de uma foto, mostrar o contador no canto superior
  direito e até cinco bolinhas normais. A ativa é maior e vermelha; as outras
  normais têm o mesmo tamanho. Manter o grupo enquanto a foto ativa estiver
  entre as bolinhas normais; mover só ao atingir uma ponta. Na volta, manter o
  grupo até a foto ativa precisar entrar pela ponta anterior. Bolinhas pequenas
  nas pontas indicam fotos fora do grupo.

### Acesso aos detalhes e cards corporativos

- Mostrar Ver opções com ícone de lista em cada card. Foto, título, preço,
  botão e área livre abrem o modal. A ação também funciona por teclado.
- Destacar o pedido pelo WhatsApp no modal. Incluir Ver mais detalhes quando
  o produto tiver página própria, com o modelo escolhido. A página piloto
  da Caneca & globo de biscoitos está disponível na prévia.
- Sem JavaScript, oferecer opções e pedidos no card principal e manter o
  link dos relacionados para o card completo.
- Na coleção e na página corporativa, colocar os cupcakes com logo junto dos
  dois biscoitos com logo. Agrupar por público sem alterar o tipo físico, as
  seleções ou o estado rascunho do cupcake; manter as âncoras anteriores.
- Nos cards, mostrar preço/unidade e a taxa curta + R$ 35,00 por arte. Técnica,
  mínimo e prazo ficam dentro de Detalhes, mantendo todas as condições e preços.

### Conteúdo da janela de detalhes

- O card indica a área clicável com o cursor. Quando o produto ainda não
  tem página própria, a janela mostra o menu de detalhes.
- O conteúdo acompanha a versão selecionada, preserva todas as condições e
  começa recolhido ao abrir outro item. Sem scripts, manter detalhes HTML no card.

### Cor do hero na hierarquia de Natal

- O hub e todas as páginas filhas de Natal usam o mesmo fundo verde suave
  no hero, com texto escuro legível e distinto do fundo creme do catálogo.

### Aviso e navegação compartilhada

- Remover a faixa Prévia · fotos e preços provisórios, mantendo os gates de
  publicação e noindex da revisão local.
- A navbar usa os mesmos itens, ordem e submenu dentro e fora do Natal.
  A presença do item Natal é decidida uma só vez para todo o site; na revisão
  local ele aparece em todas as páginas. Cores da coleção podem ser próprias.

### Textos de divulgação sem rótulo de prévia

- Usar Um doce presente no título da chamada de Natal.
- Remover Prévia do rótulo da chamada e omitir a FAQ exclusiva de prévia em
  todas as páginas renderizadas, preservando os controles de publicação.

### Imagens ilustrativas e galeria da prévia

- Cada versão e recheio cadastrado recebe imagem ilustrativa local de 800 × 800.
- Nomes estáveis: `assets/images/natal/{produtoId}-{versaoOuRecheioId}-01.webp`;
  exemplos adicionais usam `-02.webp` e o array `galeria` da versão/recheio.
- Quatro versões possuem foto extra; outras mantêm uma imagem por opção.
- Miniaturas da galeria trocam apenas a foto, preservando versão, recheio e pedido.
- Selecionar outra versão/recheio ou reabrir o modal retorna à primeira foto.
- `imagemProvisoria:true` identifica cada arte gerada; o modal informa
  Imagem ilustrativa. Não pode satisfazer a revisão de fotos para publicação.
- O catálogo permanece em prévia noindex e com `publicado:false`.

### Imagens do hero por página

- O hero da coleção reúne cinco produtos em uma foto quadrada. A foto ocupa
  o quadro inteiro para mostrar todos os itens.
- Biscoitos, corporativo, chocotones e kits usam pares de imagens próprios.
  A foto menor reutiliza uma imagem da categoria.
- `paginas[].hero` substitui os campos do hero comum.
- Caminhos, textos alternativos e dimensões são editáveis pelo cadastro.
- As artes provisórias têm rótulo visível e não contam como fotos aprovadas.
- A revisão e o gate de publicação validam as imagens efetivamente renderizadas.

### Caixas de cupcakes e tubolata corporativo

- Oferecer o cupcake com chantilly e topo de papel em caixa individual.
- Usar R$ 12 por caixa individual e manter o ID da opção avulsa.
- Foto, quantidade, preço e pedido pelo WhatsApp correspondem à caixa individual.
- Incluir duas versões da tubolata na prévia, ambas a R$ 27. Manter
  o ID da versão com quatro biscoitos e um único cadastro para a tubolata.
- Oferecer biscoitos redondos decorados com logo no rótulo ou quatro biscoitos
  com logo da empresa ou de seus clientes em papel de arroz sobre glacê real.
  A arte da versão com quatro biscoitos usa verde pinheiro, ramos creme e laço vinho.
- Manter conservação e validade informadas, estado rascunho e publicação
  bloqueada; não herdar taxa de carimbo nem inventar mínimo ou prazo.

### Ordem e alinhamento dos cards de produto

- Cards do catálogo seguem foto, título, valor e botão, nessa ordem.
- Títulos usam fonte menor que a anterior e maior que a do valor.
- Reservar sempre duas linhas, limitando a exibição a duas, tanto para
  nomes curtos como longos. Manter o nome completo no HTML e no modal.
- Preços e botões de uma mesma linha permanecem alinhados. Nos cards do
  catálogo e de produtos relacionados, “A partir de” fica junto ao valor,
  na mesma linha, com ambos alinhados à direita. Kits, caixas e tubos
  identificam a embalagem junto ao rótulo. Preço indefinido aparece como “Sob consulta”.
- Pedido mínimo confirmado e taxa de arte ficam junto ao preço na vitrine e
  no modal. O cupcake mostra o valor da caixa individual. Notas de rascunho
  ficam em Detalhes.
- Preservar a abertura do modal somente pela foto e as âncoras existentes.

### Caneca de boneco de neve, versões do mini e exemplos corporativos

- Todas as imagens de kits com caneca, incluindo heros e galeria, usam a
  caneca de boneco de neve enviada: corpo branco, alça vermelha, nariz
  de cenoura e cachecol branco e vermelho. Manter imagens ilustrativas.
- Mini chocotone avulso e no kit oferecem só cobertura ou cobertura e
  recheio. Cada versão tem preço próprio, sendo a recheada mais cara.
- Brigadeiro, leite em pó e doce de leite continuam selecionáveis; cada
  combinação explícita tem foto e referência próprias para o WhatsApp.
- Exemplos corporativos mostram literalmente Sua logo aqui no carimbo,
  no papel arroz, nos discos de papel dos cupcakes e na cinta do mini.
- Oferecer mini chocotone corporativo com cinta personalizada, nas duas
  versões, como rascunho selecionado explicitamente na prévia. Condições
  da arte, mínimo e prazo permanecem sob consulta.
- Os bites são apresentados como pedaços de panetone, inclusive no kit
  com caneca, com textura de massa visível. Preços novos são provisórios.
- Preservar IDs, âncoras, taxas existentes, noindex e publicado:false.

- Galeria de um sabor pertence à combinação correspondente; leite em pó
  e doce de leite não reutilizam foto adicional do kit de brigadeiro.
