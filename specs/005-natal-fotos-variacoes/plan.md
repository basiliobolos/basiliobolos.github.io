# Plano

Reutilizar variantes, sabores vinculados por varianteId, opcoes e galeria do cadastro existente em data/natal.json. Não criar combinações em JavaScript nem calcular preços por soma implícita.

Preservar o ID da primeira variante e acrescentar IDs estáveis para os outros modelos de caneca. Cada modelo recebe o preço próprio informado ou consulta explícita. Cada sabor tem foto e referência únicas por modelo.

Salvar WebP de 800 × 800 em assets/images/natal/revisao-fotos-reais, mantendo as imagens anteriores. Registrar fontes e prompts na documentação. Regerar dist somente pelo gerador.

Conferir sintaxe, contratos SEO/catálogo e fluxos DOM com Playwright. Os testes cobrem seleção de caneca, sabor, galeria, preço e WhatsApp; não usar capturas de tela nesta revisão.

## Recursos e rastreabilidade

Copiar os 28 arquivos de referência (27 fotos e a cinta em PDF) para recursos/natal-2026/fotos-preliminares, preservando nomes e bytes. Ignorar /recursos/ no Git; os originais não pertencem ao artefato público. Manter no manifesto docs/seo-geo/fotos-natal-2026-revisao.json o inventário com hashes das cópias, as fontes históricas, os prompts e os caminhos dos WebPs versionados. O build depende somente dos arquivos finais em assets, nunca de Downloads ou do scratch da sessão.

## Entrega e pendências

42 WebPs finais de 800 × 800, mais o PNG aprovado do globo, preservado como referência. O catálogo tem 39 variantes. As verificações da revisão passaram: 246 de catálogo/SEO e 1.342 de DOM/fluxos. Comandos e manutenção estão documentados em docs/seo-geo/imagens-provisorias-natal.md.

Os novos preços aguardam informação do usuário; variantes novas continuam sob consulta. A publicação continua desabilitada e as imagens continuam provisórias. O commit local não autoriza push nem publicação.
