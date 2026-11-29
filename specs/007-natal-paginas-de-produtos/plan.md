# Plano das páginas de Natal

## Estrutura

`data/natal.json` é a fonte de verdade. Os preços e textos nas propostas registram o cadastro lido. O layout final lê os dados do gerador. Cada documento define a composição, a ordem dos blocos, o uso das fotos e o teste do fluxo.

Mantenha navbar, rodapé e os tokens de `css/natal.css`. Use Fraunces em títulos e Nunito Sans no texto. Use pistas do produto para o acento local. Em desktop, comece com largura de 960 a 1160 px, foto de 320 a 480 px e vãos de 24 a 40 px. No móvel, comece com margens de 16 a 20 px e vãos de 12 a 24 px. Ajuste onde o documento especificar outro formato. A primeira dobra deve mostrar nome, descrição e parte essencial da escolha ou do preço.

## Dois layouts por rota

Cada documento descreve a distribuição de blocos a 1440 px e o fluxo a 390 px. Use a hierarquia descrita para cada tela. Comparações lado a lado no desktop podem virar visores, seletores ou listas próprios no mobile. Nos produtos com uma imagem, diferencie a relação entre foto, ficha e ação.

Use a mesma URL, fonte de dados e seleção de pedido nas duas composições. Mantenha um único título principal e uma única trilha de foco por largura. Se houver controles visuais distintos, os dois leem e escrevem o mesmo estado. Redimensionar preserva variante, recheio e vista quando disponíveis. Em 768 e 1024 px, mantenha a composição móvel até a composição larga caber sem comprimir texto ou controle.

Os valores em pixels de cada documento são larguras de referência do quadro da foto em CSS. Use o menor valor entre a largura de referência e o espaço real, inclusive em 320 px. A proporção original e o tamanho legível têm prioridade. Confirme o produto inteiro e o detalhe útil da foto em desktop e mobile.

## Imagens e interação

- Conserve proporção e enquadramento. Carregue sob demanda as imagens secundárias. Reúna fotos de mesmo caminho sem perder a associação a cada variante. Um sabor só muda a foto quando tem imagem própria.
- No móvel, até duas fotos de produto abertas juntas. No desktop, prefira uma foto principal e use apenas vistas menores ou controles quando ajudarem a comparação. Um índice, miniatura ou botão rotulado deve levar a cada foto em até dois passos a partir do grupo.
- Mostre contador e indicadores nas galerias conforme a especificação 006. Inclua setas ou seleção direta rotulada. Sem rotação automática. O visualizador fecha com Escape e devolve o foco. Links para fotos continuam funcionais sem JavaScript.
- Use alvos de 44 × 44 px, contraste AA, foco visível e estados indicados em texto ou marca. Preserve ordem de leitura e zoom de 200%. Apresente foto, modelo, recheio e ângulo como controles distintos conforme sua função.
- O acesso por `?modelo=<id>&sabor=<id>` respeita o vínculo válido. Se não houver combinação válida, use a primeira variante e peça o recheio quando necessário. Mantenha o sabor na troca de variante apenas se o mesmo `saborId` continuar disponível.
- O WhatsApp recebe a referência canônica da opção atual. Decisões que não possuem IDs, como massa, acompanham a referência como texto. Preço, unidade, taxa por arte, quantidade mínima e prazo seguem o cadastro. Na agenda encerrada, ofereça contato geral.
- O retorno aponta para a âncora original no catálogo. Retirada em Santo André e política de retirada vêm do cadastro.

## Etapas

1. Esboçar as 26 composições e suas diferenças.
2. Revisar os documentos em paralelo e consolidar ajustes antes do desenho final.
3. Gerar a prévia vazia sem retirar o modal do catálogo. A abertura direta usa as rotas do índice. Use `NATAL_PRODUCT_LAYOUTS=legacy` junto com `NATAL_PREVIEW=1` para conferir os pilotos existentes. O consentimento de cookies continua parte do site.
4. Em etapa posterior, implementar e reativar o link do modal quando a rota tiver conteúdo completo.
5. Validar HTML, teclado, botão, fotos, ordem e ausência de overflow em 390 e 1440 px. Conferir também em 320, 768 e 1024 px, em zoom de 200% e com JavaScript desabilitado.

A revisão dos documentos julga o desenho proposto. Aparência, contraste e fluxos reais serão medidos quando as telas forem implementadas.
