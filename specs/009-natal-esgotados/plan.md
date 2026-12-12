# Plano de implementação

1. Em data/natal.json, preencher a lista esgotados com IDs únicos do catálogo. Exemplo de teste `"esgotados": ["mini-chocotone"]`. Remover o ID para reabrir pedidos. Gerar e publicar novamente após cada mudança.
2. Validar os IDs antes da geração e aplicar o estado operacional após as verificações editoriais. Compartilhar o estado entre páginas e emitir OutOfStock nas ofertas afetadas.
3. Aplicar selo e tratamento visual nos cartões. Manter a consulta de opções e substituir ações de compra por um botão desativado. Omitir URLs de pedidos no HTML e nos dados do navegador.
4. Testar com dados temporários, incluindo alternância entre itens no modal, fichas especiais, navegação sem JavaScript, oferta e regressão de produtos disponíveis.

Usar variantesEsgotadas por ID de produto e validar os IDs locais das variantes. Calcular o estado por versão após as revisões. Omitir links de modelos esgotados e sincronizar a ação com a seleção. Se todas as variantes esgotarem, aplicar o tratamento do produto inteiro.
