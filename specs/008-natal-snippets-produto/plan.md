# Geração dos snippets de Natal

- Definir os IDs e a data em `data/natal.json`, sem duplicar preços ou imagens.
- Gerar `Product` e `Offer` nas fichas públicas selecionadas quando houver um preço confirmado comum às opções. Usar `LimitedAvailability` e `OnSitePickup`; não incluir datas finais nos dados marcados.
- Manter a descrição igual ao texto do produto e não adicionar aviso de prazo no corpo da ficha.
- Publicar URL canônica e adicionar a ficha ao sitemap enquanto a oferta estiver ativa. A prévia e as demais fichas seguem com `noindex`.
- A data inclui o dia 20 no horário de São Paulo. Um build após o prazo ou após o fechamento da agenda remove o snippet e a URL do sitemap. A mudança precisa ser publicada no GitHub Pages.
