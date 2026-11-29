# Design das páginas do Natal 2026

A revisão em paralelo cobriu os resumos das 26 propostas. Cada documento reúne os layouts de desktop e mobile, o inventário de fotos e os ajustes da revisão. A conferência dos arquivos verificou a ordem dos blocos, a descrição, as opções de pedido e as referências das fotos. A prévia desta etapa tem as rotas vazias e deixa os pedidos no catálogo.

- [Requisitos](spec.md)
- [Plano comum](plan.md)

| Produto | Composição | Fotos | Rota |
| --- | --- | ---: | --- |
| [Biscoito carimbado no saquinho](paginas/biscoito-saquinho.md) | Mostruário de carimbos | 7 | `/natal/biscoito-saquinho/` |
| [Biscoito decorado no saquinho](paginas/biscoito-saquinho-decorado.md) | Ateliê de glacê | 6 | `/natal/biscoito-saquinho-decorado/` |
| [Cartão com biscoito carimbado](paginas/cartao-biscoito.md) | Mesa de correspondência | 7 | `/natal/cartao-biscoito/` |
| [Cartão com biscoito decorado](paginas/cartao-biscoito-decorado.md) | Prateleira de cartões | 5 | `/natal/cartao-biscoito-decorado/` |
| [Cartão com meio-globo](paginas/cartao-meio-globo.md) | Vitrine em camadas | 1 | `/natal/cartao-meio-globo/` |
| [Livro com biscoito Polaroid](paginas/livro-polaroid.md) | Álbum de duas páginas | 2 | `/natal/livro-polaroid/` |
| [Globo com mini biscoitos](paginas/globo-mini-biscoitos.md) | Globo e conteúdo | 2 | `/natal/globo-mini-biscoitos/` |
| [Tubo lata com globo](paginas/tubo-lata.md) | Vitrine vertical do tubo | 1 | `/natal/tubo-lata/` |
| [Caixa de biscoitos & doce de leite](paginas/caixa-biscoitos.md) | Caixa em quatro divisórias | 2 | `/natal/caixa-biscoitos/` |
| [Globo com bites de chocotone](paginas/globo-bites.md) | Retrato curto do globo | 1 | `/natal/globo-bites/` |
| [Mini chocotone com cobertura](paginas/mini-chocotone.md) | Menu de recheios | 1 | `/natal/mini-chocotone/` |
| [Mini chocotone com globo de neve](paginas/mini-chocotone-neve.md) | Vitrine de inverno | 1 | `/natal/mini-chocotone-neve/` |
| [Chocotone trufado](paginas/chocotone-trufado.md) | Fatia e peça inteira | 2 | `/natal/chocotone-trufado/` |
| [Pão de mel pequeno no saquinho](paginas/pao-mel-saquinho.md) | Etiqueta de um mimo | 2 | `/natal/pao-mel-saquinho/` |
| [Pão de mel grande no saquinho](paginas/pao-mel-saquinho-grande.md) | Retrato do recheio | 2 | `/natal/pao-mel-saquinho-grande/` |
| [Caixinha com 2 pães de mel](paginas/caixa-pao-mel.md) | Da embalagem ao recheio | 3 | `/natal/caixa-pao-mel/` |
| [Caneca com biscoitos](paginas/caneca-biscoitos.md) | Prateleira de canecas | 4 | `/natal/caneca-biscoitos/` |
| [Caneca & globo de bites](paginas/caneca-globo-bites.md) | Abrir o presente | 6 | `/natal/caneca-globo-bites/` |
| [Caneca & mini chocotone](paginas/caneca-mini-chocotone.md) | Montagem do kit em duas escolhas | 4 | `/natal/caneca-mini-chocotone/` |
| [Caneca & globo de biscoitos](paginas/caneca-globo-biscoitos.md) | Mapa do kit | 6 | `/natal/caneca-globo-biscoitos/` |
| [Biscoito com logo carimbada](paginas/logo-carimbada.md) | Ficha de relevo | 2 | `/natal/logo-carimbada/` |
| [Biscoito decorado com logo](paginas/logo-decorada.md) | Amostras de acabamento | 2 | `/natal/logo-decorada/` |
| [Biscoito com logo impressa](paginas/logo-impressa.md) | Catálogo de formatos | 3 | `/natal/logo-impressa/` |
| [Cupcake com logo \| Chantilly](paginas/cupcakes-logo-chantilly-quatro.md) | Estação de montagem do cupcake | 1 | `/natal/cupcakes-logo-chantilly-quatro/` |
| [Tubolata com biscoitos](paginas/biscoitos-logo-mini-tubo-kraft.md) | Comparação do que vai no tubo | 2 | `/natal/biscoitos-logo-mini-tubo-kraft/` |
| [Mini chocotone com cinta personalizada](paginas/mini-chocotone-corporativo.md) | Mostruário da cinta da empresa | 1 | `/natal/mini-chocotone-corporativo/` |

## Prévia

```bash
cd /home/allef/Dev/basilio-bolos-website
NATAL_PREVIEW=1 node tools/gerar.js
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Abra a [coleção](http://127.0.0.1:8080/natal/) ou use a rota de um item da tabela.
