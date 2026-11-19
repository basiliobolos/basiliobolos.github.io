# Imagens provisórias de Natal

## Revisão com fotos próprias — 19/11/2026

42 imagens novas em `assets/images/natal/revisao-fotos-reais/`, WebP 800 × 800.
Fontes, prompts completos e saídas do ImageGen integrado estão em
`fotos-natal-2026-revisao.json`. As fotos anteriores foram preservadas.

### Originais locais e manutenção

As 27 fotos originais e a cinta em PDF foram copiadas, sem alteração, para
`recursos/natal-2026/fotos-preliminares/` na raiz do projeto. A origem foi
preservada em `/home/allef/Downloads/bb-natal-2026-fotos-preliminares/`.
O diretório `recursos/` está ignorado pelo Git e não é copiado para `dist/`.
Esses arquivos precisam de backup próprio: um clone do repositório não os inclui.
O manifesto desta revisão registra nomes, tamanhos e SHA-256 das cópias.

Para recuperar uma referência do manifesto que aponta para Downloads, procure
o mesmo nome em `recursos/natal-2026/fotos-preliminares/`. Os caminhos de
`generated_images` e do render do PDF registram a origem da geração; não são
dependências do build nem um arquivo permanente de trabalho. Os WebPs finais
estão versionados em `assets/images/natal/revisao-fotos-reais/`.
O PNG `globo-biscoitos-v1.png` preserva a edição aprovada antes da conversão;
o catálogo usa sua versão WebP.

Para alterar uma foto ou preço, edite a variante ou o recheio correspondente em
`data/natal.json`. Preserve seus IDs e o vínculo `varianteId`. Revise também
`galeria`, textos alternativos e as referências dos kits. Preços sem informação
continuam com `preco:null` e `precoStatus:"sob-consulta"`; não remova os estados
provisórios nem altere a aprovação de publicação apenas por trocar a imagem.

Para uma nova edição, use o original local e o prompt do manifesto. Mantenha
o produto inteiro, fundo marfim e complementos discretos. Exporte em WebP
800 × 800, qualidade 90, e registre uma nova versão sem sobrescrever a fonte.

### Verificação da entrega

A revisão passou em 246 verificações de catálogo/SEO e 1.342 verificações
DOM/fluxos, incluindo seleção de caneca, recheio, galeria, preço e WhatsApp,
nas cinco páginas de Natal. As imagens foram verificadas em 800 × 800 e
conferidas com as cópias geradas em `dist/`. A prévia mantém `noindex`.

Comandos para conferir o catálogo e regenerar a prévia:

```bash
node --check tools/gerar.js
node --check tools/verificar-fluxos-seo-natal.cjs
NATAL_PREVIEW=1 node tools/gerar.js
node tools/verificar-seo-natal.cjs
node tools/verificar-natal.cjs
git diff --check
```

O último teste de fluxos exige Playwright e Chromium no ambiente de QA,
sem acrescentar dependências ao site. Use `NODE_PATH` para a instalação de QA
e `CHROMIUM_PATH` para o executável quando não forem encontrados. O teste
inicia e encerra seus próprios servidores locais. Não versione `dist/`.

As composições usam biscoitos, três canecas, caixas brancas com duas/quatro
divisórias, sacola transparente com alças douradas e a arte da cinta em PDF
fornecidos pelo usuário. Os exemplos personalizados mostram “sua logo”.

Os kits têm variantes por caneca, com preço próprio e três recheios vinculados
por modelo. O mini do kit usa saquinho; individuais pequenos/grandes usam
caixa. Chocolate leva um Ferrero Rocher sem embalagem; o mini com globo leva
brigadeiro branco e confeitos como neve. A foto da apresentação fechada pode
ser compartilhada por recheios cuja diferença está apenas no interior.

Novos valores sem informação ficam sob consulta. A caneca 1 tem valor maior,
conforme informado; nenhuma diferença numérica foi inventada. As imagens
continuam ilustrativas, editadas por IA, sem conceder aprovação de publicação.

## Histórico da primeira geração

39 imagens de produtos WebP de 800 × 800 para 21 produtos: 26 versões,
nove recheios e quatro exemplos adicionais. Mais cinco imagens de hero,
totalizando 44 imagens. Geradas com ImageGen integrado; agentes de
imagens gpt-6-luna. Nenhuma imagem comprova aparência ou composição final.

## Trocar pelas fotos reais

Substitua o WebP em `assets/images/natal/` preservando o nome. A primeira
foto usa `{produtoId}-{versaoOuRecheioId}-01.webp`; extras usam `-02.webp`.
Ajuste `alt`, `largura`, `altura` e remova `imagemProvisoria` no cadastro de
`data/natal.json` apenas após revisão. A galeria usa o array `galeria` na
versão/recheio. Gere novamente com `node tools/gerar.js`. As revisões e os
gates de publicação continuam necessários. As entradas que permanecem fora do catálogo ativo não foram promovidas
nem receberam imagens.

## Prompt base idêntico

Use case: product-mockup. Create ONE square provisional Christmas catalog product photograph for Basilio Bolos, a Brazilian artisan bakery. SHARED BASE: photorealistic tabletop studio photo; seamless warm ivory background and matte ivory surface; soft diffused daylight from upper left, gentle contact shadow; camera at 35-degree downward angle, 70mm lens, entire product centered occupying 70% of frame, generous safe margin on all sides; burgundy-red satin ribbon and restrained pine-green packaging details; realistic handmade food texture; elegant, warm, uncluttered matching catalog collection. No text, no lettering, no numbers, no real or invented brand logos, no watermarks, no people, no hands, no extra food or unrelated props. Product details override styling if needed. SUBJECT:

Após SUBJECT, usar a versão/recheio e a composição descrita no cadastro.
Biscoito carimbado não recebe glacê. Leite em pó usa creme branco; doce
de leite usa caramelo; brigadeiro usa chocolate. Bites avulsos e no kit de caneca são de panetone. Cupcakes levam chantilly e
topos de papel. Caixas de cupcakes têm quatro unidades; pães de mel, duas.

## Heros por página

Cinco imagens principais adicionais, geradas com o mesmo prompt base:

| Arquivo | Assunto |
| --- | --- |
| `hero-colecao-01.webp` | Biscoito decorado, chocotone e kit de caneca |
| `hero-biscoitos-01.webp` | Cartão, globo de mini biscoitos e biscoito carimbado |
| `hero-corporativo-01.webp` | Quatro cupcakes com chantilly/topo de papel e biscoitos com logo ilustrativa |
| `hero-chocotones-01.webp` | Chocotone trufado, mini chocotone e bites de panetone |
| `hero-kits-01.webp` | Kits de canecas com biscoitos e mini chocotone |

Cada página configura seu par principal/detalhe em `paginas[].hero`, no
cadastro de Natal. O detalhe reutiliza uma foto do grupo correspondente.
O hero comum continua como fallback. Para substituir as artes, manter os
nomes, atualizar textos/dimensões e remover `imagemProvisoria` e
`imagemMenorProvisoria` após revisão. Build da prévia: `NATAL_PREVIEW=1 node tools/gerar.js`.

## Novas embalagens corporativas

Mesmo prompt base e ImageGen integrado, com agentes leves gpt-6-luna:

- `cupcakes-logo-chantilly-quatro-caixa-1-01.webp`: exatamente um cupcake
  com chantilly branco e topo de papel, caixa individual creme e laço vinho.
- `cupcakes-logo-chantilly-quatro-caixa-2-01.webp`: exatamente dois cupcakes
  com chantilly e topos de papel, caixa dupla creme e laço vinho.
- `biscoitos-logo-mini-tubo-kraft-tubo-01.webp`: tubolata kraft com rótulo
  verde pinheiro, ramos creme e laço vinho; quatro biscoitos com glacê
  branco e discos de papel arroz com emblemas geométricos ilustrativos.

As três imagens são WebP 800 × 800 e permanecem provisórias. A caixa com
quatro e os heros existentes foram preservados.

## Revisão de 15/11/2026: caneca e personalização

31 gerações/edições pelo ImageGen integrado deram origem a 35 arquivos WebP
800 × 800, preservando as galerias e o layout. Nenhuma imagem é foto real.
Os arquivos abaixo foram substituídos ou acrescentados ao catálogo local.

### Prompt comum da revisão

Use case: product-mockup / precise-object-edit / compositing. ONE square
photorealistic provisional Christmas catalog product photograph for Basilio
Bolos. Warm seamless ivory background and matte ivory tabletop, soft daylight
from upper left, gentle contact shadow, camera 35 degrees downward, complete
centered product with generous safe margins, pine-green packaging and burgundy
satin ribbon. No real brands or watermark. Preserve exact product composition.

### Instruções por grupo

- Caneca: use the exact reference snowman mug, sculpted white rounded body,
  carrot nose, smile, red cheeks, red handle, molded red-white striped scarf
  and black buttons. Remove the book/marble background. Combine only with
  the cookies, globe or mini chocotone specified by the kit.
- Só cobertura: brigadeiro chocolate / white powdered-milk brigadeiro /
  caramel dulce de leche on TOP ONLY. Cut wedge and bread show airy
  chocolate-chip crumb WITHOUT cream inside.
- Recheado: topping AND abundant matching creamy filling. Cut wedge and
  mini show chocolate, WHITE milk cream or CARAMEL dulce de leche filling.
- Bites: irregular small PANETTONE BREAD CUBES with raisins and candied fruit,
  visible airy yellow crumb, some partly dipped in chocolate. Never bonbons,
  cookies or popcorn. Use a transparent globe with burgundy ribbon.
- Carimbado: stamp exact words "Sua logo aqui" on THREE LINES directly into
  BARE COOKIE DOUGH. Natural golden relief, no icing or ink.
- Impresso/tubolata: replace tree prints on white edible paper disks over
  royal icing with exact words "Sua logo aqui", three lines in dark green.
- Cupcakes: preserve white chantilly, exactly 1 / 2 / 4 cupcakes per box.
  Replace tree toppers with flat round white PAPER DISKS against chantilly,
  text "Sua logo aqui" on three lines in dark green, thin circular border.
  No visible toothpicks. The supplied cupcake photograph guides disk placement.
- Mini corporativo: brown paper baking mold, pine-green cardboard sleeve,
  ivory front area reading "Sua logo aqui" on three lines, Christmas sprigs.
  One version topping only, one topping plus filling.
- Heros: collection has snowman mug, cookie and chocotone; kits has the three
  snowman-mug gift compositions; corporate has cupcakes, stamped/printed
  cookies and mini sleeve, all labeled; chocotones has trufado, mini and
  panettone bread cubes in a globe.
- Galerias: same product, changed camera angle, unchanged composition and
  selected version. No words except the corporate placeholder above.

### Arquivos finais

| Grupo | Arquivo |
| --- | --- |
| gen_mug_cookies | `assets/images/natal/caneca-biscoitos-kit-01.webp` |
| mug_cookies_extra | `assets/images/natal/caneca-biscoitos-kit-02.webp` |
| mug_globo_cookies | `assets/images/natal/caneca-globo-biscoitos-kit-01.webp` |
| mug_bites | `assets/images/natal/caneca-globo-bites-kit-01.webp` |
| mug_kit_chocolate | `assets/images/natal/caneca-mini-chocotone-kit-na-sacola-01.webp` |
| mug_kit_chocolate | `assets/images/natal/caneca-mini-chocotone-brigadeiro-01.webp` |
| mug_kit_milk | `assets/images/natal/caneca-mini-chocotone-leite-em-po-01.webp` |
| mug_kit_caramel | `assets/images/natal/caneca-mini-chocotone-doce-de-leite-01.webp` |
| mug_kit_filled_chocolate | `assets/images/natal/caneca-mini-chocotone-kit-recheado-01.webp` |
| mug_kit_filled_chocolate | `assets/images/natal/caneca-mini-chocotone-recheado-brigadeiro-01.webp` |
| mug_kit_filled_milk | `assets/images/natal/caneca-mini-chocotone-recheado-leite-em-po-01.webp` |
| mug_kit_filled_caramel | `assets/images/natal/caneca-mini-chocotone-recheado-doce-de-leite-01.webp` |
| mug_kit_extra | `assets/images/natal/caneca-mini-chocotone-kit-na-sacola-02.webp` |
| mini_topped_chocolate | `assets/images/natal/mini-chocotone-individual-01.webp` |
| mini_topped_chocolate | `assets/images/natal/mini-chocotone-brigadeiro-01.webp` |
| mini_topped_milk | `assets/images/natal/mini-chocotone-leite-em-po-01.webp` |
| mini_topped_caramel | `assets/images/natal/mini-chocotone-doce-de-leite-01.webp` |
| mini_filled_chocolate | `assets/images/natal/mini-chocotone-recheado-01.webp` |
| mini_filled_chocolate | `assets/images/natal/mini-chocotone-recheado-brigadeiro-01.webp` |
| mini_filled_milk | `assets/images/natal/mini-chocotone-recheado-leite-em-po-01.webp` |
| mini_filled_caramel | `assets/images/natal/mini-chocotone-recheado-doce-de-leite-01.webp` |
| mini_corporate_topped | `assets/images/natal/mini-chocotone-corporativo-cobertura-01.webp` |
| mini_corporate_filled | `assets/images/natal/mini-chocotone-corporativo-recheado-01.webp` |
| logo_stamped | `assets/images/natal/logo-carimbada-por-unidade-01.webp` |
| logo_printed | `assets/images/natal/logo-impressa-por-unidade-01.webp` |
| tube_logo | `assets/images/natal/biscoitos-logo-mini-tubo-kraft-tubo-01.webp` |
| cupcake_one | `assets/images/natal/cupcakes-logo-chantilly-quatro-caixa-1-01.webp` |
| cupcake_two | `assets/images/natal/cupcakes-logo-chantilly-quatro-caixa-2-01.webp` |
| cupcakes_four | `assets/images/natal/cupcakes-logo-chantilly-quatro-caixa-01.webp` |
| cupcakes_four_extra | `assets/images/natal/cupcakes-logo-chantilly-quatro-caixa-02.webp` |
| bites_globe | `assets/images/natal/globo-bites-globo-01.webp` |
| hero_collection | `assets/images/natal/hero-colecao-01.webp` |
| hero_kits | `assets/images/natal/hero-kits-01.webp` |
| hero_corporate | `assets/images/natal/hero-corporativo-01.webp` |
| hero_chocotones | `assets/images/natal/hero-chocotones-01.webp` |

Cada variante e sabor mantém `imagemProvisoria:true`. Os preços novos
continuam provisórios; publicado:false e noindex foram preservados.
