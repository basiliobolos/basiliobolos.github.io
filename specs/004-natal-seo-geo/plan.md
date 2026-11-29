# Implementation Plan: Natal SEO/GEO

**Branch**: `004-natal-seo-geo` | **Date**: 2026-11-14 | **Spec**: [spec.md](spec.md)

**Input**: `specs/004-natal-seo-geo/spec.md`

## Summary

Evoluir o gerador existente para produzir um hub e duas páginas de intenção,
com dados únicos, links HTML, identidade estável e validação de publicação.
Reutilizar os componentes, cards, WhatsApp e paleta atuais. A implementação
local segue este plano e mantém `publicado:false`; `tasks.md` distingue código
validado de entradas comerciais, expansão condicionada e ações externas.

Base: `feat/natal-2026-landing` em `59a41f8`. Esta branch contém o MVP anterior;
comparações futuras devem separar seus commits da documentação desta feature.
Nenhum push, PR, deploy ou alteração de conta externa nesta etapa.

## Technical Context

**Language/Version**: Node.js/JavaScript; CI atual usa Node 20.

**Primary Dependencies**: gerador sem dependências externas em runtime;
Playwright somente no ambiente de QA já previsto pelo projeto.

**Storage**: JSON em `data/`; fotos locais em `assets/images/`; sem banco.

**Testing**: sintaxe Node, geração, verificador natalino existente e validação
focada de HTML, seleção, schema, estados de publicação e consentimento.

**Target Platform**: GitHub Pages; navegadores mobile/desktop; pt-BR.

**Project Type**: site estático com melhoria progressiva via JavaScript.

**Performance Goals**: acompanhar p75 LCP ≤ 2,5s, INP ≤ 200ms e CLS ≤ 0,1
quando houver campo; testar sem regressão em perfis locais registrados.

**Constraints**: sem checkout novo, backend, anúncios, dependência SaaS,
HTML manual em dist, fatos comerciais inventados ou política de treino alterada.

**Scale/Scope**: 19 produtos/22 cards como baseline atual, sem limite fixo;
catálogo ainda em construção e quatro orçamentos registrados em rascunho.
Três rotas no MVP; categorias e páginas específicas sujeitas ao gate editorial.
O limite de três pilotos é uma etapa de entrega, não limite de produtos.

## Constitution Check

| Princípio | Antes da pesquisa | Após desenho | Evidência |
| --- | --- | --- | --- |
| I. Fonte única | Conforme | Conforme | Conteúdo em JSON; seleção por IDs; dist só gerado |
| II. UX simples | Conforme | Conforme | Cards reutilizados, detalhes nativos, 390/1440, filtro UX por mudança |
| III. Preços íntegros | Conforme | Conforme | Cadastro único, taxa explícita, validação antes de publicar |
| IV. Validação/publicação | Conforme | Conforme | Comandos existentes e workflow Pages preservados |
| V. Simplicidade/segurança | Conforme | Conforme | Sem backend/serviço novo; eventos sem dados de cliente |

Sem mudança de constituição necessária. Seu TODO histórico de ratificação é
preexistente e não foi convertido em requisito desta feature.

## Project Structure

### Documentation (this feature)

```text
docs/seo-geo/
├── README.md
├── auditoria.md
├── fontes-e-diretrizes.md
├── estrategia-natal.md
└── medicao-e-lancamento.md
specs/004-natal-seo-geo/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/publicacao-e-paginas.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
data/
├── site.json                  # identidade/políticas oficiais; horários especiais revisados
├── natal.json                 # catálogo, versões, agenda, páginas e revisão
├── natal-rascunhos.json        # quatro orçamentos; ainda fora do gerador
└── seo-pages.json             # datas de revisão das páginas permanentes (novo)
tools/
├── gerar.js                   # orquestra registro de rotas e renderização
├── natal-catalogo.cjs          # seleção, identidade e prontidão (novo, módulo pequeno)
├── revisar-natal.cjs           # relatório de pendências/assinaturas, somente leitura (novo)
├── promover-natal.cjs          # mover orçamento com ID preservado; simulação por padrão
├── verificar-natal.cjs         # fluxos DOM existentes, ampliados
├── verificar-fluxos-seo-natal.cjs # implementação dos cenários DOM; entrada antiga mantida
└── verificar-seo-natal.cjs     # contratos de saída e fixtures de estados (novo)
js/
├── app.js                     # listener único de whatsapp_click e consentimento
└── natal.js                   # busca/modal por página, sem determinar indexação
css/natal.css                  # reaproveitamento da identidade
assets/images/natal/           # fotos próprias revisadas na implementação
dist/                          # saída ignorada, sem edição manual
```

**Structure Decision**: manter arquitetura atual. Extrair apenas regras
compartilhadas de seleção/prontidão para evitar duplicação entre gerador e
verificação. Não criar framework, CMS ou serviço de catálogo.

## Phase 0: Research

Pesquisa consolidada em [research.md](research.md) e na [base](../../docs/seo-geo/README.md).
Não restam decisões técnicas sem solução para planejar. Dados comerciais
pendentes são entradas do lançamento, não motivo para inventar valores.

Skill local de SEO fornece o filtro de UX; OpenAI Docs valida agentes;
skill externa SEO/GEO serve de roteiro, com afirmações não confirmadas descartadas.
Fluxos/templates Spec Kit 1.0.4 existentes são usados sem reinstalação.

## Phase 1: Design & Contracts

### 1. Cadastro único e seleções

Manter produtos atuais. Acrescentar IDs estáveis às versões e recheios, sem
alterar referências de atendimento. Capturar fragmentos antigos antes de
reordenar. `paginas[]` em natal.json guarda rota, intenção, SEO, grupos ordenados
por produto, FAQs próprias, status e revisão; não copia produtos.

Essa estrutura deve aceitar tipos, públicos, embalagens e kits novos por dados.
Categorias e seleções não ficam limitadas às quatro famílias da prévia.
Separar tipo físico de público: cupcakes e biscoitos podem servir à intenção
corporativa. Seletores por IDs, tipo/público ou todos os prontos evitam manter
listas fechadas no código. Contagens sempre derivam da seleção, sem asserts de
19 produtos/22 cards fora da fixture histórica de migração.

Planejar estados rascunho/pronto/pausado/arquivado por item e composição de kits
com preço próprio. Opções de massa/recheio/cobertura/embalagem respeitam regras
de combinação, validade e conservação específicas. O pré-preparo da estrutura
não depende de terminar fotos e catalogação; publicação continua condicionada.

Os quatro orçamentos em natal-rascunhos.json serão promovidos com IDs preservados,
sem duplicação ativa nem substituição automática de produtos com logo existentes.
Manter preços informados por tubo/caixa; não multiplicar pelo conteúdo da embalagem.

`natal-catalogo.cjs` seleciona/expande versões, verifica referências e retorna
os itens visíveis. Renderização, ItemList, contagem, sitemap e llms usam o
mesmo registro efetivo, sem filtros divergentes. Relações e campos em
[data-model.md](data-model.md).

### 2. Estado e prontidão

Preservar `publicado` como gate global; cada página tem `habilitada` e
`publicada`. Agenda ganha `a-confirmar`, `aberta` ou `encerrada`.
O estado atual migra para prévia, mantendo `publicado:false`.

Página habilitada gera prévia. Página efetivamente pública exige gate global,
flag própria, revisão válida de página/itens selecionados/fotos e agenda aberta ou encerrada.
Em tentativa inválida de publicação, falhar o build com campos faltantes;
não ignorar o erro nem publicar silenciosamente uma mistura de estados.

Rascunhos não selecionados não bloqueiam esse processo. No modo público, não
serializá-los junto com os itens visíveis. Incluir rascunho em prévia deve ser
decisão explícita, com noindex. Um item escolhido como pronto e inválido falha;
não removê-lo silenciosamente para forçar aprovação do build.

Revisão identifica ano, pessoa, data e assinatura SHA-256 do conteúdo comercial
revisado. Assinatura determinística evita aceitar revisão antiga após mudar
preço/foto/composição. O script de revisão só lista pendências e assinaturas;
não aprova fatos automaticamente. Não incluir dados pessoais de clientes.

Campos desconhecidos podem permanecer ausentes se não forem essenciais ao
item; condições relevantes ficam explicitamente “sob consulta”. Preço provisório
e placeholder nunca passam como fatos públicos aprovados.

### 3. Páginas e navegação

Generalizar `renderNatal()` com contexto de página. Preservar hub e seus
fragmentos. Gerar filhas em `<rota>/index.html`; gerar vínculos por `<a href>`.
Cabeçalho e cards recebem os dados certos da página. Breadcrumb visível e
JSON-LD aceitam trilhas, sem concatenar URLs absolutas duas vezes.

MVP: `/natal/`, `/natal/biscoitos/`, `/natal/corporativo/`.
Categorias extras e pilotos ficam desabilitados até revisão editorial.
Não gerar páginas de filtros, faixas de valor, cidades, pessoas ou sabores.

### 4. Metadados e schema

Cada página tem canonical próprio, title/H1/description coerentes e imagem
social real. Coleções: Bakery + WebSite + BreadcrumbList + CollectionPage/ItemList.
Preservar `/#organization` e `/#website`; itens compartilhados têm IDs estáveis.

FAQ visível continua útil, mas não adicionar FAQPage para perseguir destaque
extinto. Preservar markup existente válido quando não afetado; novas páginas
não dependem dele. Product/Offer só nos pilotos elegíveis; sem rating fictício,
GTIN inventado, estoque inferido ou oferta de consulta com valor zero.
Taxa por arte deve continuar explícita; omitir Offer se gerar ambiguidade.

### 5. Descoberta, robôs e datas

Sitemap e llms.txt incluem somente registro público elegível. `updatedAt`
revisado por página substitui `hoje`; se sem evidência, omitir lastmod.
Para permanentes, `data/seo-pages.json` guarda a data e motivo por rota,
sem migrar conteúdo/preço para esse arquivo. Alterações de rodapé/copyright
não tornam todas as páginas novas. Geração deve ser determinística.

Auditar Googlebot, Bingbot, OAI-SearchBot, PerplexityBot e Claude-SearchBot
contra robots existente; não confundir treino com busca. Não adicionar regras
redundantes nem tentar falsificar acesso real com User-Agent de teste.
Search Console tem controle próprio de inclusão generativa a verificar em conta.

### 6. UX, foto e acessibilidade

Cards e modal atuais permanecem; a pessoa pode acessar detalhes por HTML.
Hero ganha imagem editável real, dimensões e fallback honesto. Fotos próprias
por versão/recheio continuam independentes, sem filtro sobre foto real.
Revisar nomes, foco, cor, detalhes nativos e ausência de overflow.
Sem leitura rotineira de capturas; validar DOM e comportamento.

### 7. Medição sem duplicação

Ampliar o listener de `whatsapp_click` em app.js para ler contexto em
`data-*`; natal.js atualiza IDs do link do modal conforme seleção. Não criar
listener concorrente. Respeitar consentimento existente. Payload em contrato;
mensagens, buscas livres e dados de clientes nunca viram parâmetros.
Medição externa segue o roteiro e depende de acesso, sem agendar jobs agora.

O parâmetro legado `location` usa aria-label e pode conter nomes diferentes
por produto. No Natal, substituí-lo por `placement` controlado; manter o evento
e compatibilidade das páginas permanentes durante a migração.

### 8. Encerramento

Com agenda encerrada, manter páginas públicas revisadas e aviso útil. Remover
CTAs de encomenda natalina e Offer ativo; contato geral continua identificado.
Reabertura exige revisão do ano corrente. Não apagar páginas recorrentes nem
redirecionar produtos sem equivalência. Não simular HTTP 301 no HTML.

Como o HTML é estático, encerrar agenda exige regenerar e publicar. Campo de
data não altera sozinho o artefato servido; documentar essa operação manual.

## Delivery Phases

1. **Preparação e fundação**: inventário, IDs, contrato, revisão e registro de rotas.
2. **US7 pré-preparo**: catálogo extensível, rascunhos, kits e regras próprias.
3. **MVP US1 + US2**: hub, biscoitos e empresas com dados compartilhados.
4. **US3**: schema, imagens, datas, navegação rastreável e robôs.
5. **US6**: abertura/encerramento; gate de lançamento obrigatório ao MVP.
6. **US4**: expansão editorial condicionada, após MVP; rotas não aprovadas ficam desligadas.
7. **US5**: eventos e baseline; implementação pode anteceder a expansão.
8. **Polimento e lançamento**: regressões, evidências e ações externas autorizadas.

MVP publicável requer US7, US1, US2, US3 e US6; rascunhos e expansão de páginas
não bloqueiam seu lançamento quando fora da seleção pública.
US5 pode ser entregue antes de US4; ambos dependem da fundação, não um do outro.

## Validation Strategy

Seguir [quickstart.md](quickstart.md): sintaxe, JSON, geração, diff, fixtures
de publicação e verificações existentes focadas. Não executar uma bateria ampla
sem conferir recursos. Não criar testes apenas por espelharem o código;
cobrir dados divergentes, vazamento de prévia, taxas, links e consentimento.

Páginas de prévia, publicadas e encerradas são simuladas sem editar os dados
reais do projeto; o verificador atual já usa execução em memória para isso.
Não fabricar aprovação comercial para fazer teste passar.

## Ampliação da prévia após revisão do usuário

Implementar chocotones por tipo físico e kits por `tipoProduto:kit`, com
seleções principais e curadoria de relacionados por IDs. Páginas continuam
com publicada:false e gate global desligado; conteúdo provisório não vira oferta.

Usar `linksIds` para a navegação escolhida por página. O hub liga às quatro
filhas; filhas usam breadcrumb para voltar, sem exigir links cruzados completos.
Grupos `funcao:relacionados` são renderizados no fim, em cards compactos com
nome, imagem, preço/unidade/taxa e link para um card completo. O destino preferido
é uma filha em que o produto seja principal, com fallback para o hub.

O registro distingue `produtosPrincipais`/`itensPrincipais` dos relacionados,
mantendo `produtos`/`itens` como o conjunto completo de fatos visíveis. Busca e
contagem usam principais; ItemList e revisão cobrem todos os itens renderizados.
Não depender de modal nem de JavaScript para seguir uma recomendação.

Promover o orçamento de chantilly para a fonte única, ainda rascunho. Hub e
corporativo o incluem por ID em grupo editorial com `incluirRascunhos:true`.
Isso não aprova publicação: ativação pública sem remover/revisar essa seleção
é rejeitada. Fixtures públicas retiram os grupos explicitamente editoriais,
demonstrando publicação dos itens prontos sem vazar o cupcake em rascunho.

## Complexity Tracking

### Chamada sazonal da home e link do 404

Conteúdo e limite da divulgação em `natal.divulgacao`, separados da agenda de
produção. Uma função compartilhada calcula elegibilidade por ativa/encerrada,
hub público ou revisão local explícita, e fim exclusivo em 01/01/2027 00h -03:00.
No modo local NATAL_PREVIEW=1, preservar dados comerciais e forçar noindex
nas páginas geradas. O build normal mantém a exclusão de prévias da home.

Usar uma seleção de três produtos do hub em cards claros e ação para toda a
coleção. Resolver produto/versão no registro elegível, sem copiar conteúdo ou
incluir itens excluídos. Hero sazonal usa fundo vermelho bem claro com
transição até branco e letras pretas. Fazer Pedido usa verde natalino e Natal 2026
usa vermelho forte, ambos com texto branco; Ver Produtos fica transparente com
texto preto. Manter contraste mínimo de 4,5:1. A terceira ação usa tree-pine Lucide
embutido em SVG e o mesmo gate/vencimento dos demais elementos sazonais;
logo PNG aparado pelo bounding box alpha, preservando os pixels originais.
Abaixo de 992px, o wrapper do logo sai do fluxo, encosta à direita do hero
e ocupa toda sua altura. O wrapper começa em left:50% e usa overflow:hidden.
O logo mantém sua proporção, com flex-start e margem esquerda automática:
se couber, encosta à direita; se exceder a metade, sua borda esquerda fica no
centro e somente a parte à direita da tela é cortada. Nunca cortar o lado
esquerdo do logo. Mantém blur forte, baixa opacidade e pointer-events:none. Texto e ações ficam
na camada da frente. Desktop mantém o logo nítido ao lado do texto.
CSS :has acompanha a visibilidade dos elementos sazonais: ao vencer, remove
a paleta natalina e revela o logo original, sem duplicar o hero. No 404, colocar a ação
natalina imediatamente abaixo da ação de início. Texto/condição já presentes
em dados, sem preço novo, urgência, prazo de compra ou disponibilidade inferida.

O app verifica o fim ao carregar, recuperar a aba e no limite temporal; ocultar
elementos vencidos sem analytics. Não criar cron nem publicar. Documentar que
HTML estático sem JavaScript exige rebuild para remoção definitiva.

Nenhuma violação da constituição. O pequeno módulo e relatório de revisão
reutilizam Node nativo; sem nova infraestrutura ou dependência de runtime.

### Grade do catálogo e galeria no celular

Usar uma, duas e quatro colunas a partir dos pontos de 760px e 1024px. No
celular, usar rolagem horizontal nativa com encaixe por foto e bolinhas. Montar
as fotos adicionais a partir das mesmas opções do modal, com carga adiada.

### Ação do card e agrupamento corporativo

Mostrar Ver opções e encaminhar o toque no card ao mesmo botão. A rolagem
horizontal usa o gesto nativo sem abrir a janela. Sem scripts, Ver opções
abre o painel com versões e pedidos. Os relacionados preservam o link de
navegação e abrem a janela quando o JavaScript está disponível.
Agrupamento visual da coleção/corporativo usa publicos:corporativo para reunir
os três itens sem mudar tipoProduto, famílias ou gates de publicação. Preservar
âncoras dos grupos movidos. Taxa curta vem de natal.json; condições completas
permanecem no cadastro e são renderizadas no details nativo.

### Detalhes da janela e cursor

Com js-ready, ocultar o painel nativo que serve como alternativa no card.
Na janela, preencher os detalhes a partir do HTML da versão do card ou do
template do item relacionado, sem innerHTML novo,
removendo apenas os links de recheios já cobertos pelo seletor. Atualizar o
conteúdo ao trocar versão e recolher o menu ao abrir um item. Exibir a ação
secundária para a página própria quando o gerador emitir a rota, passando o
modelo escolhido. O pedido no WhatsApp é a ação principal do modal.

### Hero das páginas de Natal

Aplicar pine-light ao seletor compartilhado .natal .hero. Usar ink na descrição
e nota para preservar contraste. A regra atende às cinco rotas e futuras filhas
que reutilizem o template de Natal.

### Navbar com os mesmos itens

Remover o banner visual de prévia sem mudar publicado:false ou robôs.
A navbar compartilhada calcula showNatal pelo mesmo registro em todas as
páginas: registro habilitado no modo local e registro público no build normal.
Retirar o override próprio da coleção; preservar submenu, destinos e cores.

### Arquivos provisórios e galeria

Manter WebP 800 × 800 em `assets/images/natal/`, com nomes pelos IDs canônicos.
`imagem`, `alt`, dimensões e `imagemProvisoria` ficam em cada versão/recheio.
`galeria` contém fotos adicionais com o mesmo contrato. A seleção pública
transporta esses campos; a assinatura de revisão inclui caminho e bytes de
cada foto. A prontidão rejeita qualquer imagem provisória ou foto adicional
sem arquivo/alt. Substituir a arte pelo arquivo autorizado no mesmo caminho
e remover o marcador apenas após revisão comercial; substituir bytes invalida
a revisão anterior. `natal.js` reaproveita as miniaturas nativas e mantém a
galeria independente da seleção que forma o pedido de WhatsApp.

### Hero efetivo por rota

Resolver o hero no registro com `{ ...catalogo.hero, ...page.hero }`. O mesmo
objeto `ctx.hero` alimenta renderização, validação e assinatura da revisão.
`imagemProvisoria` e `imagemMenorProvisoria` bloqueiam publicação de cada arte.
O hero comum serve de fallback para novas páginas sem configuração própria.
Usar WebP de 800 × 800. Na coleção, `imagemMenor: null` exibe apenas a
composição quadrada e dispensa a validação da imagem menor. As outras rotas
reutilizam uma foto da categoria como imagem menor. Preservar a prévia sazonal
da home por `NATAL_PREVIEW=1`.

### Novas embalagens corporativas

Reaproveitar variantes por ID, com quantidade e embalagem em cada versão.
Manter o ID histórico da caixa com quatro e as fotos já aprovadas na prévia.
Calcular o valor por cupcake nos cards e no modal a partir do preço e da
quantidade da opção selecionada. Usar detalhes específicos da versão.
Mover o tubolata de natal-rascunhos.json para natal.json mantendo rascunho;
as seleções explícitas da coleção e corporativo o incluem somente na prévia.
As outras duas entradas continuam separadas. Não mudar galerias ou heros.

### Hierarquia dos cards

Mover o h4 para o início de product-content, após product-media. Usar
product-title com duas linhas fixas de 1.3em e clamp de duas linhas; o
atributo title e o modal mantêm o nome completo. Agrupar preço, valor por
cupcake e taxa em product-pricing, com flex:1 para alinhar os botões.
Remover os antigos tamanhos de título/preço que contrariavam a hierarquia
em telas menores. Manter relacionados compactos e destaques da home.

### Revisão das imagens e versões do mini

As versões com e sem recheio mantêm preço na variante. Sabores de produtos
com mais de uma versão declaram varianteId e saborId, sem produto cartesiano
implícito. O registro valida os vínculos; o gerador registra somente referências
existentes por versão e o modal filtra fotos, sabores e pedidos pela seleção.
Trocar a versão preserva o sabor quando disponível, atualizando preço e foto.
O mini corporativo é cadastro separado por possuir cinta e condição próprias;
permanece rascunho incluído por IDs na prévia. Imagens são geradas com ImageGen
integrado, convertidas para WebP 800 × 800 e continuam sem aprovação de foto real.
