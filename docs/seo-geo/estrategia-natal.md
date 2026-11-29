# Estratégia de páginas e recomendação

Proposta editorial em 14/11/2026. Termos abaixo são hipóteses de intenção;
não são pesquisas com volume medido.

## Arquitetura proposta

```text
Home
└── /natal/                           coleção completa
    ├── /natal/biscoitos/              escolha por tipo
    ├── /natal/corporativo/            escolha para empresas
    ├── /natal/chocotones/             expansão condicionada
    ├── /natal/pao-de-mel/             expansão condicionada
    ├── /natal/canecas/                expansão condicionada
    └── /natal/produtos/<slug>/        até três pilotos, condicionados
```

Primeiro incremento: três páginas, com a coleção atual preservada.
Links reais revelam a estrutura; pastas sozinhas não a demonstram.
[Referência oficial](https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure).

| Página | Pergunta principal | Seleção inicial | Informação própria |
| --- | --- | --- | --- |
| `/natal/` | Qual presente escolher? | Todos os itens prontos selecionados; hoje 22 cards na prévia | Comparar famílias, acessar seleções e entender retirada |
| `/natal/biscoitos/` | Qual biscoito ou cartão escolher? | Biscoitos selecionados; hoje dez versões principais | Carimbado, decorado, cartão, foto, embalagem e conteúdo |
| `/natal/corporativo/` | Como pedir para uma empresa? | Biscoitos, cupcakes e kits aptos; dois biscoitos atuais mais orçamentos em rascunho | Personalização, embalagem, composição e condições próprias |
| `/natal/chocotones/` | Qual chocotone ou bite escolher? | Três produtos da categoria; kits relacionados separados | Recheios, peso confirmado, panetone versus chocotone |
| `/natal/pao-de-mel/` | Pequeno, grande ou caixa? | Três versões da categoria | Tamanho, quantidade, recheio e embalagem confirmados |
| `/natal/canecas/` | Qual kit com caneca escolher? | Quatro kits | Itens incluídos, modelos e sabores confirmados |

Caneca com biscoitos e itens com logo podem aparecer como relacionados em
biscoitos. A seleção principal não muda de preço ou identidade por página.
Não transformar `familias` automaticamente em dezenas de páginas.

## Estrutura pronta antes do catálogo final

O catálogo não é uma lista fechada. Novos tipos, produtos, embalagens e kits
devem entrar por dados, sem refazer layout ou codificar um card por nome.
As quantidades descritas acima são retratos da prévia, não regras do sistema.
Criar um novo tipo de produto não obriga criar uma nova URL indexável.

Separar tipo físico (biscoito, cupcake, kit) de intenção (corporativo, presente).
Assim, a página de empresas não fica limitada a biscoitos com logo.
Componentes de kit podem ser reutilizados; preço e conservação do kit exigem
condições próprias. Não presumir soma, desconto ou conservação uniforme.

Os quatro orçamentos foram registrados em `data/natal-rascunhos.json`, única
fonte desses cadastros até promoção. O arquivo não é lido pelo gerador atual.
Preços por embalagem e regras próprias são os informados pelo negócio.
Não adicionar taxa de arte de outro produto nem inferir mínimo ou prazo.
Não juntar as duas coberturas de cupcake sob uma regra de armazenamento.

Rascunho não selecionado não aparece na versão pública nem bloqueia os itens
prontos. Se item selecionado perder revisão válida, o lançamento deve falhar
com indicação do item. Prévia editorial pode mostrar pendências de forma clara,
mantendo noindex. A estrutura pode ser concluída enquanto o negócio termina
a catalogação, sem exigir catálogo completo para começar a implementação.

### Critério para cada nova página indexável

Todos os pontos precisam passar:

1. Existe uma escolha distinta da página mãe, descrita em uma frase.
2. A seleção aponta para produtos reais, com cadastro único.
3. Há informação própria que muda essa escolha: técnica, composição, formato,
   condição de encomenda ou comparação. Trocar só título/cidade não basta.
4. Título, H1, introdução curta, seleção e dúvidas correspondem à intenção.
5. A pessoa pode pedir diretamente, voltar à coleção e abrir páginas relacionadas.
6. Fotos, preços, condições e publicação passaram pela revisão registrada.

Esse é um critério editorial do projeto, não uma contagem de palavras imposta
pelo Google. Se não houver diferença útil, manter seção/âncora e adiar a rota.
Não publicar uma página vazia ou quase idêntica só para ocupar uma busca.
[Política de páginas em escala](https://developers.google.com/search/docs/essentials/spam-policies).

## Compartilhamento sem duplicar cadastro

- Um produto mantém seu ID, versões, fotos, preço e condições em `data/natal.json`.
- Cada página guarda intenção, metadados, ordem e IDs selecionados.
- O mesmo item pode integrar várias páginas; não copiar o objeto completo.
- O hub e as filhas têm canonical próprio quando seu conteúdo é distinto.
- Não apontar todas as filhas para `/natal/`: isso enviaria sinal de consolidação.
- UTMs e filtros da interface não geram páginas novas no sitemap.
- Fragmentos antigos de cards continuam válidos. Quando houver página de produto,
  links de detalhes apontam a ela; WhatsApp continua direto.

Canonical é sinal, não ordem garantida ao buscador.
[Documentação](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## Briefings do primeiro incremento

### Coleção completa

- Title proposto: **Presentes de Natal em Santo André | Basilio Bolos**.
- H1: **Presentes de Natal em Santo André**.
- Apoio: biscoitos, chocotones, pão de mel e canecas sob encomenda.
- Navegação: coleção, biscoitos e empresas; outras famílias podem usar âncoras.
- Cards: foto, nome completo, versão, preço/condição e WhatsApp.
- Details: composição, recheios, embalagem e conservação quando confirmados.
- Bloco de retirada: fonte oficial; sem promessa de entrega.

### Biscoitos e cartões

- Title proposto: **Biscoitos de Natal em Santo André | Basilio Bolos**.
- H1: **Biscoitos e cartões de Natal**.
- Apoio: distinguir carimbo, glacê real e opção com foto.
- Seleção: saquinhos, cartões, globos, livro, caixa e tubo.
- Comparação curta: técnica, embalagem, quantidade, personalização e preço.
- Relacionados: canecas com biscoitos; link para orçamento de logo.
- Dúvidas: composição do cartão, envio de foto e diferença entre técnicas.

### Empresas

- Title proposto: **Lembrancinhas de Natal para empresas em Santo André | Basilio Bolos**.
- H1: **Lembrancinhas de Natal para empresas**.
- Apoio: doces e kits personalizados para clientes, parceiros e equipes.
- Seleção: biscoitos, cupcakes e kits efetivamente prontos; fotos próprias.
  Logo carimbada e impressa são opções atuais, não limite da página.
- Informação de decisão: o que a personalização inclui, taxa por arte quando
  confirmada, como enviar a marca e quais dados levar ao atendimento.
- Pedido: WhatsApp pede produto, quantidade desejada e data; não exige formulário.
- Dúvidas: mínimo, prazo e arte com resposta fiel ao que estiver confirmado.
- Embalagem e personalização seguem o cadastro específico. Desconto, mínimo,
  entrega, nota fiscal ou tempo de produção não informados continuam sem promessa.

Textos são rascunhos editoriais; não publicar enquanto a coleção for provisória.
O orçamento deve deixar claro que é uma conversa, não pedido confirmado.

## Páginas de produto: piloto posterior

Avaliar até três famílias: cartão com biscoito, chocotone trufado e biscoito
com logo carimbada. Preferir as que tiverem dados completos e procura observada.
Slugs iniciais propostos:

- `/natal/produtos/cartao-com-biscoito/`.
- `/natal/produtos/chocotone-trufado/`.
- `/natal/produtos/biscoito-com-logo-carimbada/`.

Cada uma precisa ter foto real, conteúdo da embalagem, versões/recheios,
preço e unidade, restrições confirmadas, condições e pedido contextual.
Campos desconhecidos não viram dados inventados. Não abrir uma URL para cada
sabor nesta etapa. Product/Offer só se aplicam após conferir os fatos e a
elegibilidade; categorias seguem CollectionPage/ItemList.
[Regras de Product](https://developers.google.com/search/docs/appearance/structured-data/product-snippet).

No caso de logo com taxa por arte, o preço unitário não é o total do pedido.
Exibir a condição perto do preço. Se a oferta não puder ser expressa sem
ambiguidade, omitir Offer; não trocar a taxa por frete nem por falso preço zero.

## Conteúdo que facilita uma recomendação correta

Uma resposta de busca precisa conseguir identificar: quem vende; qual produto;
para que uso ele serve; o que vem; preço e unidade; diferença entre versões;
como personalizar; onde retirar; quando pedir; limites e modo de contato.
Isso é uma meta de clareza, não uma receita garantida para ser citado.

| Intenção hipotética | Destino | Prova útil |
| --- | --- | --- |
| Presente natalino perto de mim | Hub + mapa | Endereço e retirada agendada |
| Cartão com biscoito para professor | Biscoitos | Foto, técnica e conteúdo do cartão |
| Lembrancinha para clientes com logo | Corporativo | Exemplos autorizados, técnica e condição de arte |
| Mini chocotone com recheio | Hub; futura filha | Recheios e peso real |
| Kit natalino com caneca | Hub; futura filha | Lista dos itens incluídos |
| Presente até certo valor | Hub | Preços claros; sem reintroduzir filtro de valor |
| Panetone ou chocotone | Detalhes e dúvida | Bites de panetone versus kits de chocotone |
| Alergia ou conservação | Detalhes e atendimento | Informação aprovada; sem garantia alimentar inventada |

Não escrever páginas separadas para professores, vizinhos, cada bairro e cada
faixa de preço. Usar dados reais de buscas e dúvidas antes de expandir.

## UX e imagens

Toda tarefa recebe uma classe: invisível, visível existente ou visível novo.
Novas páginas e links devem passar pelo filtro da skill local: uma decisão por
seção, apoio curto, sem repetição inútil, detalhes recolhidos, cores atuais,
foco/nomes acessíveis e funcionamento em 390px e 1440px.

Fatos essenciais de preço e condição não ficam só no modal. Details nativo
mantém informação no HTML. Não criar blocos de palavras-chave escondidos.
Alt descreve a foto; não recebe cidade por regra automática.

Substituir placeholders por fotos próprias; o hero também precisa de campo
editável. Manter dimensões, imagem principal prioritária, lazy load abaixo da
dobra e formatos/tamanhos adequados. Foto social deve representar a coleção.
[Orientação de imagens](https://developers.google.com/search/docs/appearance/google-images).

## Entidade, reputação e presença local

Reutilizar `/#organization` para Bakery. Conferir nome, endereço, telefone,
mapa, coordenadas e horários; não criar outra empresa para cada página.
Revisar Perfil da Empresa e Bing Places com fotos reais e horários especiais.
O endereço é de retirada agendada, não loja aberta para visitas livres.

Exemplos reais de trabalhos e menções de parceiros podem apoiar confiança,
com autorização para fotos/logos. Avaliações devem vir de clientes reais,
sem pagamento ou incentivo condicionado à nota. Não adicionar estrelas
autoratribuídas ao schema para aparentar prova social.
[Busca local](https://support.google.com/business/answer/7091?hl=pt-BR).

## Ciclo anual

Manter URLs sem ano; o ano pertence ao conteúdo da coleção. Depois do prazo,
mostrar encerramento e remover chamadas de compra da campanha, sem apagar
a página útil. Não manter oferta antiga como atual. Antes de reabrir, revisar
todo o conteúdo. O fechamento exige novo build e deploy: uma data no cadastro
não altera sozinha o HTML já publicado. Produto removido só redireciona se existir substituto adequado;
GitHub Pages não oferece configuração geral de 301 no repositório.
Não simular 301 com meta refresh.

Recorrência da URL é uma decisão inspirada nas orientações de eventos;
não pressupõe elegibilidade para experiências promocionais.
[Google: eventos recorrentes](https://developers.google.com/search/blog/2021/07/deals-best-practices).

## Continuar a catalogação

### Ajuste após revisão da prévia

Chocotones e kits agora têm prévias próprias, ainda sem publicação. A coleção
liga às quatro filhas; filhas não precisam se ligar todas entre si. `linksIds`
define quais links aparecem no topo, além do caminho de volta pelo breadcrumb.
Use grupos `funcao:relacionados` para o “Ver também” no final; o sistema gera
cards compactos com links reais, mantendo recomendações fora da busca principal.

O cupcake com chantilly e topo de papel está em natal.json, ainda rascunho,
selecionado explicitamente no hub e em corporativo para revisão. O cadastro foi
retirado de natal-rascunhos.json, sem mudar preço por caixa, quantidade ou conservação.
Não executar sua promoção novamente. Três orçamentos permanecem separados.
Antes de publicar, remover o grupo editorial ou concluir sua revisão, mudar
o estado do produto e retirar `incluirRascunhos:true` da seleção. Nenhuma aprovação
é concedida pelo fato de aparecer na prévia.

Estrutura implementada localmente em 14/11/2026. O catálogo permanece aberto.
Os totais históricos não são limites de código. Não alterar `publicado:false`
nem as flags `publicada:false` enquanto houver fatos pendentes.

1. Cadastrar produto e versões uma única vez em `data/natal.json`, ou registrar
   o orçamento em `data/natal-rascunhos.json` até preparar sua promoção.
2. Preservar `id`, `variantes[].id`, `sabores[].id` e nomes completos de atendimento.
   Não recalcular IDs quando reordenar. `ancorasLegadas` liga cada fragmento antigo
   à mesma versão; novos cadastros não precisam inventar âncoras antigas.
3. Escolher `statusCatalogo`: rascunho não entra nas seleções usuais; pronto é
   candidato, ainda sujeito à revisão. Pausado e arquivado ficam sem compra.
4. Definir `tipoProduto` pelo produto físico e `publicos` pela intenção.
   Corporativo usa `publicos:["corporativo"]`, podendo incluir cupcakes e kits.
   `categoria` organiza os blocos do hub; `familias` controla filtros locais.
   Acrescentar rótulo/ícone em `categorias` para nomear novos blocos, sem novo código.
5. Informar `unidade` e `precoStatus` por versão. `informado` preserva a cotação;
   não concede aprovação. `confirmado` exige preço positivo; `sob-consulta` usa
   preço ausente/null. Não multiplicar preços de caixa/tubo pelo conteúdo.
6. Preencher somente opções e regras existentes. A versão pode substituir campos
   comuns de conservação, validade, cobertura, embalagem, personalização, mínimo e prazo.
   O código não cria combinações entre massa, recheio e embalagem. Sabores com
   várias embalagens exigem cadastros/referências de combinações expressamente definidas.
7. Kits usam `tipoProduto:"kit"`, preço próprio e `componentes[]`: nome ou produtoId,
   quantidade positiva, unidade e varianteId quando aplicável. Componentes não vendáveis
   podem ter apenas nome. Referências inexistentes e ciclos são rejeitados.
   Quantidade pendente pode ficar null na prévia, bloqueando a publicação do kit.
   Conservação e validade do kit precisam de regra própria ou consulta explícita;
   não há soma, desconto, taxa ou prazo herdado dos componentes.
8. Selecionar por `grupos[].selecao`: `prontos`, `tipo` com tipoProduto, `publico`
   com publico, ou `ids` ordenados. `excluirIds` permite separar relacionados.
   `incluirRascunhos:true` só é aceito em prévia editorial explícita.
9. Rodar relatório, build e verificadores. Revisar fatos antes de registrar pessoa,
   ano, data e assinatura. O relatório não aprova nem atualiza flags automaticamente.

### Promover um dos quatro orçamentos

Simular primeiro, sem escrita:

```bash
node tools/promover-natal.cjs biscoitos-logo-mini-tubo-kraft
```

Quando quiser mover o cadastro, usar a mesma chamada com `--gravar`.
Ela retira o ID do arquivo de rascunhos e o coloca em natal.json como rascunho.
Não muda preço, unidade, conservação, cobertura ou status comercial; não herda
taxa de arte. Em erro de escrita, tenta restaurar os dois conteúdos originais.
Nesta execução só foi usada a simulação: os quatro orçamentos seguem intactos.

### Decisão sobre expansão

| Candidata | Estado local | Falta para habilitar |
| --- | --- | --- |
| Chocotones | Prévia habilitada | Peso/composição/fotos e revisão comercial para publicação |
| Kits | Prévia habilitada | Componentes/quantidades/modelos/conservação/fotos finais |
| Pão de mel | Desabilitada | Tamanhos/recheios/composição/fotos e revisão |
| Canecas | Desabilitada | Componentes/quantidades/modelos/conservação/fotos |
| Pilotos de produtos | Não cadastrados nem gerados | Gate editorial/comercial e implementação de Product/Offer |

As três rotas iniciais não dependem dessa expansão. A infraestrutura de seleção
é reutilizável, mas a implementação de pilotos ausentes não foi marcada como concluída.

### Exemplos empresariais

Logo carimbada e impressa são técnicas distintas nos cadastros atuais. Os quatro
orçamentos preservam técnicas/condições ainda pendentes, sem assumir equivalência.
Não há nova foto de cliente ou autorização de marca nesta entrega. Antes de usar
um exemplo real, registrar autorização e fotografar a embalagem/versão correspondente.
Mínimo e prazo ficam sob consulta; taxa só aparece quando declarada no próprio cadastro.
