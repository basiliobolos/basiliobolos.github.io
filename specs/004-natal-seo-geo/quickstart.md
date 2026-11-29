# Quickstart de validação

Este guia descreve a implementação local e seus testes isolados.
O catálogo real permanece em prévia. Não executar push, merge ou deploy nesta etapa.

## 1. Confirmar o SDD

Na raiz do projeto:

```bash
bash .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
git diff --check
```

O estado local `.specify/feature.json` deve apontar para
`specs/004-natal-seo-geo`. Esse arquivo é ignorado pelo Git por definição do
Spec Kit. Em outro checkout, usar explicitamente:

```bash
SPECIFY_FEATURE_DIRECTORY=specs/004-natal-seo-geo bash .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
```

A saída precisa resolver a pasta desta feature e listar research, data-model,
contracts, quickstart e tasks; o script também verifica os arquivos exigidos
spec.md e plan.md. Não executar `/speckit.implement` interpretando tarefas abertas como
trabalho concluído.

## 2. Validação existente do site

Após mudanças em dados ou no gerador:

```bash
node --check tools/gerar.js
node tools/gerar.js
git diff --check
```

Conferir também JSONs alterados e que dist não entrou no Git.
Antes de bateria completa, conferir recursos do host. Não gerar site sem necessidade.

## 3. Relatório e contratos implementados

```bash
node --check tools/natal-catalogo.cjs
node --check tools/revisar-natal.cjs
node tools/revisar-natal.cjs --check
node tools/revisar-natal.cjs --fingerprints
node tools/verificar-seo-natal.cjs
```

`--check` precisa informar pendências, sem aprovar produtos. Com publicação
solicitada e dados inválidos, o comando e o gerador precisam falhar.
O verificador de saída usa fixtures em memória ou área isolada da sessão,
sem trocar o estado comercial dos arquivos reais.

## 4. Fluxos em navegador

Reusar ambiente de QA com Playwright e Chromium, sem adicionar dependências
ao build público. O verificador atual usa `require('playwright')`; ele precisa
estar disponível no ambiente Node de QA. Registrar como foi fornecido.

O verificador inicia e encerra servidores de QA em 127.0.0.1 automaticamente.
Com Playwright fornecido pelo ambiente de QA (ou NODE_PATH):

```bash
CHROMIUM_PATH=/usr/bin/google-chrome node tools/verificar-natal.cjs
```

CHROMIUM_PATH é opcional quando Chromium do Playwright estiver instalado.
Se não houver pacote, instalar Playwright em um ambiente de QA fora do repositório
e apontar NODE_PATH para seus node_modules. Não adicionar dependência ao site público.
Nesta execução foi usado Playwright no scratch da sessão e Chrome do sistema.
O QA bloqueia recursos HTTPS externos, incluindo GA e fontes; não mede CWV reais.
Não produz nem lê capturas de tela.

O cenário completo também valida a chamada verde/vermelho da home e a ação do
404, incluindo o limite de 31/12 no fuso de São Paulo. Para repetir só esse bloco:

```bash
CHROMIUM_PATH=/usr/bin/google-chrome node tools/verificar-natal.cjs --chamadas
```

Para exibir as chamadas na revisão local, sem liberar catálogo ou indexação:

```bash
NATAL_PREVIEW=1 node tools/gerar.js
```

Um build normal continua omitindo essas chamadas enquanto publicado:false.
Os testes de publicação usam fixtures; nunca mudar os dados reais para aprová-los.

Para conferir uma prévia manualmente, em um terminal controlado:

```bash
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Se preferir apontar o verificador a esse servidor, com ambiente QA disponível:

```bash
NATAL_URL=http://127.0.0.1:4173/natal/ node tools/verificar-natal.cjs
```

Parar o servidor ao concluir. Se iniciado pelo agente, usar a skill web-preview
para expor a prévia quando houver conteúdo para o usuário ver; não prometer
que o processo sobreviverá entre sessões.

Validar por DOM e comportamento, sem leitura de capturas por rotina.

## 5. Cenários de aceitação a executar

| Cenário | Resultado esperado |
| --- | --- |
| Prévia original | 22 cards; noindex; sem Natal em sitemap/llms |
| Preço/foto alterado após revisão | Assinatura inválida; publicação rejeitada |
| Publicação com placeholder no hero | Erro com campo e página |
| Publicação válida de três rotas | 200, canonical próprio, links/trilha e catálogo coerentes |
| Item compartilhado | Um valor, uma condição, mesma foto e ID |
| Categoria biscoitos | Seleção principal esperada; relacionados separados |
| Empresa | Técnica, taxa unitária/adicional e sob consulta sem promessa |
| JavaScript desligado | Preço, detalhes e pedido funcionam |
| Navegação a 390/1440 | Sem corte, foco correto e ação legível |
| Reordenação de variantes | Nomes corretos e fragmentos antigos preservados |
| Cliques com consentimento | Um evento com IDs; nenhum dado de cliente |
| Recusa/revogação | Nenhum evento; links de contato funcionam |
| Agenda encerrada | Aviso e contato geral; sem Offer ou pedido natalino ativo |
| Build repetido | lastmod idêntico sem mudança relevante |
| Categoria sem conteúdo próprio | Rota desabilitada; fora de navegação/sitemap |
| Novo produto/tipo por dados | Novos cards e contagens sem código específico por item |
| Kit com preço próprio | Conteúdo correto; preço não inferido pela soma |
| Kit com referência inválida/cíclica | Erro com o caminho de componentes |
| Rascunho não selecionado | Fora de HTML/JSON público; itens prontos não bloqueados |
| Item público selecionado inválido | Lançamento rejeitado com indicação do item |
| Orçamentos registrados | Valores por tubo/caixa e conservação próprios preservados |
| Cupcake pasta americana | Cobertura acompanha recheio; consumo/conservação próprios |
| Cupcake chantilly | Chantilly e topo de papel; consumo/conservação próprios |

Os números 19/22/dez só aparecem na fixture do catálogo original. Os cenários
genéricos devem variar o número de cadastros e obter contagens da seleção.
Não exigir foto de todos os rascunhos para deixar o site pré-pronto.
Pilotos ainda não implementados não contam como cenários concluídos.

## 6. Inspeções após lançamento autorizado

Rich Results Test para candidatos suportados; Schema.org Validator para
vocabulário; PageSpeed/CrUX com distinção campo/laboratório. Search Console:
inspeção de URL, canonical escolhido, sitemap e inclusão/relatório generativos.
Bing Webmaster Tools: indexação e AI Performance disponíveis na propriedade.

Registrar ausência de acesso ou dados; não aprovar por suposição. Seguir
[medição e lançamento](../../docs/seo-geo/medicao-e-lancamento.md).
Rollback de erro amplo: reverter o commit de lançamento e republicar pelo
workflow habitual, após conferir dados afetados.
