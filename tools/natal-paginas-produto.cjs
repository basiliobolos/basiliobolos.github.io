'use strict';

const fotosDeCorte = new Set([
  'chocotone-trufado',
  'pao-mel-saquinho-grande',
  'globo-mini-biscoitos',
  'caneca-globo-bites'
]);

function fotosDoProduto(produto) {
  const fotos = new Map();
  const incluir = foto => {
    if (foto?.imagem && !fotos.has(foto.imagem)) fotos.set(foto.imagem, foto);
  };
  incluir(produto.fotoGeral);
  for (const modelo of [...produto.variantes, ...(produto.sabores || [])]) {
    incluir(modelo);
    (modelo.galeria || []).forEach(incluir);
  }
  return [...fotos.values()];
}

function renderProdutoNatal(produto, { esc, site, waHref, waIcon, encerrada, icon, preco, moeda, condicoes, ancora, pedido, orcamento }) {
  const { variantes } = produto;
  const primeira = variantes[0];
  const fotos = fotosDoProduto(produto);
  const capa = (fotosDeCorte.has(produto.id) && primeira.galeria?.[0]?.imagem && primeira.galeria[0])
    || produto.fotoGeral || fotos[0];
  const corporativo = produto.publicos.includes('corporativo');
  const mensagem = corporativo ? orcamento : pedido;
  const acao = encerrada ? 'Contato geral' : corporativo ? 'Pedir orçamento' : 'Pedir pelo WhatsApp';
  const unidade = { unidade: 'por unidade', caixa: 'por caixa', kit: 'por kit', tubo: 'por tubo' };
  const compararModelos = new Set(variantes.map(v => v.imagem).filter(Boolean)).size > 1;
  const imagensDeModelo = new Set(compararModelos ? variantes.map(v => v.imagem) : []);
  const galerias = fotos.filter(f => f.imagem !== capa?.imagem && !imagensDeModelo.has(f.imagem));
  const escolherModelo = variantes.length > 1;
  const escolherRecheio = Boolean(produto.sabores?.length);

  const foto = (media, { capa: principal = false, legenda = false } = {}) => {
    const alt = media.alt || media.foto || media.referencia || produto.nome;
    return `<figure class="item-photo">
      <a href="${esc(media.imagem)}" data-natal-lightbox aria-label="Ampliar foto: ${esc(alt)}">
        <img src="${esc(media.imagem)}" alt="${esc(alt)}" width="${Number(media.largura) || 800}" height="${Number(media.altura) || 800}" ${principal ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      </a>
      ${legenda ? `<figcaption>${esc(alt)}</figcaption>` : ''}
    </figure>`;
  };

  const compra = (variante, sabores) => {
    if (encerrada || !sabores.length) {
      return `<a class="n-button item-pedir" href="${esc(waHref(encerrada ? '' : mensagem(variante.referencia)))}" target="_blank" rel="noopener">${waIcon} ${acao}</a>`;
    }
    const grupos = sabores.map((sabor, index) => `<label>
      <input type="radio" name="text" class="sr-only" value="${esc(mensagem(sabor.referencia))}" data-page-flavor="${esc(sabor.id)}"${index === 0 ? ' checked' : ''}>
      <span>${esc(sabor.nome)}${Number.isFinite(sabor.preco) && sabor.preco !== variante.preco ? ` <small>${esc(preco(sabor))}</small>` : ''}</span>
    </label>`).join('');
    return `<form action="${esc(waHref().split('?')[0])}" method="get" target="_blank" rel="noopener">
      <fieldset class="item-sabores"><legend>Escolha o recheio</legend><div>${grupos}</div></fieldset>
      <button class="n-button item-pedir" type="submit">${waIcon} ${acao}</button>
    </form>`;
  };

  const modelos = variantes.map((variante, index) => {
    const sabores = (produto.sabores || []).filter(s => !s.varianteId || s.varianteId === variante.id);
    const resumo = `<span class="item-modelo-resumo">
      ${compararModelos && variante.imagem ? `<img src="${esc(variante.imagem)}" alt="" width="84" height="84" loading="lazy" decoding="async">` : ''}
      <span><span class="item-modelo-titulo">${esc(variante.nome)}</span><strong>${esc(preco(variante))}</strong>${preco(variante) !== 'Sob consulta' ? ` <small>${esc(unidade[variante.unidade] || '')}</small>` : ''}</span>
    </span>`;
    const regras = condicoes(produto, variante, corporativo);
    const detalhamento = variante.detalhes && ![produto.detalhes, produto.descricao].includes(variante.detalhes)
      ? `<p>${esc(variante.detalhes)}</p>` : '';
    const corpo = `<div class="item-modelo-corpo">${detalhamento}${compra(variante, sabores)}
      ${regras ? `<details class="item-regras"><summary>Condições desta opção</summary>${regras}</details>` : ''}
    </div>`;
    return escolherModelo && sabores.length
      ? `<details class="item-modelo" data-page-model="${esc(variante.id)}"${index === 0 ? ' open' : ''}><summary>${resumo}${icon('chevron')}</summary>${corpo}</details>`
      : `<article class="item-modelo" data-page-model="${esc(variante.id)}" aria-label="${esc(variante.nome)}">${resumo}${corpo}</article>`;
  }).join('\n');

  const observacoes = [
    produto.minimo?.mensagem,
    produto.prazo?.mensagem,
    produto.taxaArte ? `Taxa de ${moeda(produto.taxaArte)} ${produto.taxaArteDescricao || 'por arte'}.` : ''
  ].filter(Boolean);
  return `<main class="item-page" data-product-page="${esc(produto.id)}" id="conteudoPrincipal" tabindex="-1">
    <a class="item-back" href="/natal/#${esc(ancora)}">${icon('arrow')} Voltar ao catálogo de Natal</a>
    <div class="item-layout">
      <header class="item-intro">
        <h1>${esc(produto.nome)}</h1>
        <p>${esc(produto.descricao)}</p>
      </header>
      <div class="item-capa">${capa ? foto(capa, { capa: true }) : '<p>Foto em breve</p>'}</div>
      <section class="item-opcoes" aria-labelledby="titulo-opcoes">
        <h2 id="titulo-opcoes">${escolherModelo ? 'Escolha sua opção' : escolherRecheio ? 'Recheios e pedido' : 'Preço e pedido'}</h2>
        ${observacoes.length ? `<div class="item-observacoes">${observacoes.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}
        <div class="item-modelos">${modelos}</div>
      </section>
      ${galerias.length ? `<section class="item-galeria" aria-labelledby="titulo-galeria">
        <h2 id="titulo-galeria">Mais fotos</h2>
        <div class="item-galeria-media" data-natal-strip>
          <div class="item-galeria-track" data-natal-track>${galerias.map(media => foto(media, { legenda: true })).join('')}</div>
          <span class="photo-counter" data-natal-counter aria-hidden="true" hidden></span>
          <div class="photo-dots" data-natal-dots role="img" hidden></div>
        </div>
      </section>` : ''}
      <div class="item-notas">
        ${produto.detalhes && produto.detalhes !== produto.descricao ? `<section aria-label="Sobre o produto"><p>${esc(produto.detalhes)}</p></section>` : ''}
        <details class="item-retirada"><summary>${icon('pin')} Retirada em ${esc(site.endereco.cidade)}</summary><p>${esc(site.politicas.retirada)}</p></details>
      </div>
    </div>
    ${capa?.imagem ? `<dialog class="item-lightbox" id="natal-photo-lightbox" aria-label="Foto do produto">
      <form method="dialog"><button class="icon-button dialog-close" aria-label="Fechar foto" autofocus>${icon('close')}</button></form>
      <img src="${esc(capa.imagem)}" alt="" width="800" height="800" loading="lazy" decoding="async">
    </dialog>` : ''}
  </main>`;
}



function renderBiscoitoCarimbado(produto, {
  esc, site, waHref, waIcon, encerrada, icon, preco, ancora, pedido, ano
}) {
  const vistos = new Set();
  const fotos = [];
  for (const variante of produto.variantes) {
    for (const media of [variante, ...(variante.galeria || [])]) {
      if (!media?.imagem || vistos.has(media.imagem)) continue;
      vistos.add(media.imagem);
      fotos.push({ ...media, varianteId: variante.id });
    }
  }
  const rotulo = media => media.alt || media.foto || media.referencia || produto.nome;
  const fotosMarkup = fotos.map((media, index) => {
    const variante = produto.variantes.find(item => item.id === media.varianteId) || produto.variantes[0];
    const alt = rotulo(media);
    return '<a class="cookie-photo" href="' + esc(media.imagem) + '" data-natal-lightbox data-cookie-photo-for="' + esc(variante.id) + '" aria-label="Escolher ' + esc(variante.nome) + ' e ampliar foto: ' + esc(alt) + '">' +
      '\n          <img src="' + esc(media.imagem) + '" alt="' + esc(alt) + '" width="' + (Number(media.largura) || 800) + '" height="' + (Number(media.altura) || 800) + '" ' + (index === 0 ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">' +
      '\n          <span class="cookie-zoom" aria-hidden="true">' + icon('search') + '</span>\n        </a>';
  }).join('\n');
  const pontos = fotos.map((media, index) =>
    '<button type="button" aria-label="Ver foto ' + (index + 1) + ': ' + esc(rotulo(media)) + '"></button>'
  ).join('\n');
  const opcoes = produto.variantes.map((variante, index) => {
    const imagem = fotos.find(media => media.varianteId === variante.id);
    const valor = encerrada ? variante.id : pedido(variante.referencia);
    return '<label class="cookie-option">' +
      '\n        <input class="sr-only" type="radio" name="' + (encerrada ? 'modelo' : 'text') + '" value="' + esc(valor) + '" data-cookie-option="' + esc(variante.id) + '" data-cookie-name="' + esc(variante.nome) + '" data-cookie-price="' + esc(preco(variante)) + '" data-cookie-details="' + esc(variante.detalhes || produto.detalhes) + '"' + (index === 0 ? ' checked' : '') + '>' +
      '\n        <span class="cookie-option-card">' +
      '\n          <img src="' + esc(imagem?.imagem || '') + '" alt="" width="72" height="72" loading="lazy" decoding="async">' +
      '\n          <span class="cookie-option-copy"><strong>' + esc(variante.nome) + '</strong><small>' + esc(preco(variante)) + ' por unidade</small></span>' +
      '\n          <span class="cookie-option-mark" aria-hidden="true"></span>' +
      '\n        </span>\n      </label>';
  }).join('\n');
  const first = produto.variantes[0];
  const min = produto.minimo?.estado === 'confirmado' ? produto.minimo.mensagem : '';
  const formTag = encerrada ? 'div' : 'form';
  const formAttrs = encerrada ? '' : ' action="' + esc(waHref().split('?')[0]) + '" method="get" target="_blank" rel="noopener"';
  const order = encerrada
    ? '<a class="n-button cookie-order-button" href="' + esc(waHref()) + '" target="_blank" rel="noopener">' + waIcon + '<span>Contato geral</span></a>'
    : '<button class="n-button cookie-order-button" type="submit">' + waIcon + '<span>Pedir pelo WhatsApp</span></button>';
  return '<main class="cookie-page" data-cookie-pilot id="conteudoPrincipal" tabindex="-1">' +
    '\n    <a class="cookie-back" href="/natal/#' + esc(ancora) + '">' + icon('arrow') + ' Voltar ao catálogo</a>' +
    '\n    <div class="cookie-layout">' +
    '\n      <section class="cookie-gallery" aria-label="Fotos do produto">' +
    '\n        <div class="cookie-gallery-stage">' +
    '\n          <div class="cookie-photos" data-cookie-track>' + fotosMarkup + '</div>' +
    '\n          <span class="cookie-gallery-counter" data-cookie-counter aria-hidden="true" hidden></span>' +
    '\n          <div class="gallery-arrows cookie-gallery-arrows" role="group" aria-label="Navegar pelas fotos" hidden>' +
    '\n            <button class="icon-button gallery-prev" type="button" data-cookie-step="-1" aria-label="Foto anterior">' + icon('chevron') + '</button>' +
    '\n            <button class="icon-button gallery-next" type="button" data-cookie-step="1" aria-label="Próxima foto">' + icon('chevron') + '</button>' +
    '\n          </div>' +
    '\n        </div>' +
    '\n        <div class="cookie-dots" data-cookie-dots role="group" aria-label="Escolher foto" hidden>' + pontos + '</div>' +
    '\n        <p class="cookie-gallery-note">Deslize para ver cada desenho</p>' +
    '\n      </section>' +
    '\n      <section class="cookie-info">' +
    '\n        <header class="cookie-heading">' +
    '\n          <p class="cookie-eyebrow">' + icon('tree') + ' Natal ' + ano + ' <span>·</span> Biscoitos</p>' +
    '\n          <h1>' + esc(produto.nome) + '</h1>' +
    '\n          <p class="cookie-description">' + esc(produto.descricao) + '</p>' +
    '\n          <p class="cookie-gift-note">' + icon('gift') + ' ' + esc(produto.detalhes) + '</p>' +
    '\n        </header>' +
    '\n        <' + formTag + ' class="cookie-form"' + formAttrs + '>' +
    '\n          <fieldset class="cookie-options">' +
    '\n            <legend>Escolha a opção</legend>' +
    '\n            <div class="cookie-option-list">' + opcoes + '</div>' +
    '\n          </fieldset>' +
    '\n          <div class="cookie-selected">' +
    '\n            <span>Sua opção</span>' +
    '\n            <h2 data-cookie-current-name>' + esc(first.nome) + '</h2>' +
    '\n            <p data-cookie-current-details>' + esc(first.detalhes || produto.detalhes) + '</p>' +
    '\n          </div>' +
    '\n          <div class="cookie-order">' +
    '\n            <span class="cookie-order-price"><small>Por unidade</small><strong data-cookie-current-price>' + esc(preco(first)) + '</strong></span>' +
    '\n            ' + order +
    '\n          </div>' +
    (min ? '\n          <p class="fee-note">' + esc(min) + '</p>' : '') +
    '\n        </' + formTag + '>' +
    '\n        <details class="cookie-extra">' +
    '\n          <summary>' + icon('pin') + ' Retirada em ' + esc(site.endereco.cidade) + ' ' + icon('chevron') + '</summary>' +
    '\n          <p>' + esc(site.politicas.retirada) + '</p>' +
    '\n        </details>' +
    '\n      </section>' +
    '\n    </div>' +
    (first.imagem ? '\n    <dialog class="cookie-lightbox" id="natal-photo-lightbox" aria-label="Foto do produto">' +
      '\n      <form method="dialog"><button class="icon-button dialog-close" aria-label="Fechar foto" autofocus>' + icon('close') + '</button></form>' +
      '\n      <img src="' + esc(first.imagem) + '" alt="" width="' + (Number(first.largura) || 800) + '" height="' + (Number(first.altura) || 800) + '" loading="lazy" decoding="async">' +
      '\n    </dialog>' : '') +
    '\n  </main>';
}

module.exports = { renderProdutoNatal, renderBiscoitoCarimbado };
