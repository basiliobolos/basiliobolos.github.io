'use strict';
// QA local, sem screenshots, tráfego de analytics ou mudanças nos dados comerciais.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const { ancoraVersao, criarRegistro } = require('./natal-catalogo.cjs');
const { executarGerador, fixtureAprovada } = require('./verificar-seo-natal.cjs');
// Os cenários de compra exercitam todos os itens. O bloqueio usa um cenário próprio.
const data = { ...require('../data/natal.json'), esgotados: [], variantesEsgotadas: {} };
const site = require('../data/site.json');
const registro = criarRegistro(data, site);
const servers = [];
let checks = 0;
const check = (value, label) => { assert.ok(value, label); checks++; };
async function servir(output) {
  const base = path.resolve(__dirname, '../dist');
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    const rel = pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : '');
    const target = path.resolve(base, rel);
    if (!target.startsWith(base + path.sep)) { res.writeHead(403).end(); return; }
    const content = output?.get(rel);
    if (content !== undefined) { res.writeHead(200, { 'content-type': types[path.extname(rel)] || 'text/plain' }).end(content); return; }
    if (output && !/^(css|js|assets)\//.test(rel)) { res.writeHead(404).end(); return; }
    try { const body = fs.readFileSync(target); res.writeHead(200, { 'content-type': types[path.extname(rel)] || 'application/octet-stream' }).end(body); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}
async function pagina(browser, ctx, origin) {
  const products = ctx.produtosPrincipais;
  const main = ctx.itensPrincipais.filter(({ produto, variante }) => variante === produto.variantes[0]);
  const relatedCount = new Set(ctx.itensRelacionados.map(({ produto }) => produto.id)).size;
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const activePhoto = page.locator('#dialog-photo .photo-frame:not([aria-hidden]) img');
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const url = `${origin}${ctx.pagina.rota}?utm_source=qa`;
  check((await page.goto(url, { waitUntil: 'domcontentloaded' })).status() === 200, 'Acesso direto');
  await page.waitForSelector('body.js-ready');
  await page.locator('[data-privacy-reject]').click();
  check(await page.locator('[data-product]').count() === main.length, 'Contagem só dos produtos principais');
  check(await page.locator('[data-related-product]').count() === relatedCount, 'Relacionados separados da contagem principal');
  check(await page.locator('h1').count() === 1 && await page.locator('h1').textContent() === ctx.pagina.h1, 'H1 único por intenção');
  check(await page.title() === ctx.pagina.seo.title, 'Título por intenção');
  const imagensHero = page.locator('.hero-art img');
  const esperadas = [{ src: ctx.hero.imagem, alt: ctx.hero.alt }];
  if (ctx.hero.imagemMenor !== null) esperadas.push({ src: ctx.hero.imagemMenor, alt: ctx.hero.altMenor });
  const renderizadas = await imagensHero.evaluateAll(images => images.map(image => ({ src: image.getAttribute('src'), alt: image.alt })));
  assert.deepEqual(renderizadas, esperadas, 'Hero usa as fotos e descrições da rota');
  checks++;
  check(await imagensHero.evaluateAll(images => Promise.all(images.map(async image => { await image.decode(); return image.naturalWidth === 800 && image.naturalHeight === 800; })).then(values => values.every(Boolean))), 'Fotos do hero carregam em 800 × 800');
  check(await page.locator('.hero-main img').getAttribute('fetchpriority') === 'high' && await page.locator('.hero-main img').getAttribute('loading') === 'eager', 'Foto principal do hero carrega com prioridade');
  check(await page.locator('.breadcrumb [aria-current="page"]').count() === 1, 'Trilha acessível');
  check(await page.locator('link[rel="canonical"]').getAttribute('href') === `${site.url}${ctx.pagina.rota}`, 'Canonical sem query');
  check(await page.locator('meta[name="robots"]').getAttribute('content') === (ctx.publico ? 'index, follow' : 'noindex, nofollow'), 'Robots corresponde ao estado da página');
  const ids = await page.locator('[id]').evaluateAll(els => els.map(e => e.id));
  check(ids.length === new Set(ids).size, 'IDs únicos em todo o documento');
  check(await page.locator('.footer-gradient .social-link').count() === 5 && await page.locator('.whatsapp-float').isVisible(), 'Rodapé e WhatsApp originais');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${ctx.pagina.id}: sem overflow ${width}`);
    if (ctx.hero.imagemMenor === null) {
      check(await page.locator('.hero-main img').evaluate(image => {
        const { width, height } = image.getBoundingClientRect();
        return width > 0 && Math.abs(width - height) <= 1;
      }), `Composição inteira em ${width}px`);
    }
    check(await page.locator('.product-grid, .company-grid').evaluateAll(grids => grids.every(grid => getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length === (innerWidth >= 1024 ? 4 : innerWidth >= 760 ? 2 : 1))), `${ctx.pagina.id}: uma coluna no celular, duas no tablet e quatro no desktop ${width}`);
    check(await page.locator('.product-card').evaluateAll(cards => cards.every(card => [...card.querySelectorAll('h4, .product-price, .fee-note, .product-open, .product-details summary')].every(el => el.scrollWidth <= el.clientWidth + 1))), `${ctx.pagina.id}: preço/taxa/ação sem corte ${width}`);
    check(await page.locator('.product-card').evaluateAll(cards => cards.every(card => {
      const title = card.querySelector('.product-title'), price = card.querySelector('.product-price strong');
      const ts = getComputedStyle(title), ps = getComputedStyle(price);
      const photoBox = card.querySelector('.product-media').getBoundingClientRect(), titleBox = title.getBoundingClientRect();
      const priceBox = price.getBoundingClientRect(), buttonBox = card.querySelector('.product-open').getBoundingClientRect();
      const photoDots = card.querySelector('.product-photo-dots');
      const dotSlot = photoDots.parentElement.getBoundingClientRect();
      const notes = [...card.querySelectorAll('.product-pricing .fee-note')];
      return Math.abs(dotSlot.height - 18) <= 1 && dotSlot.top >= photoBox.top
        && titleBox.top >= dotSlot.bottom && titleBox.bottom <= priceBox.top + 1
        && notes.every(note => note.getBoundingClientRect().bottom <= priceBox.top + 1)
        && priceBox.bottom <= buttonBox.top + 1
        && Math.abs(titleBox.height - 2 * parseFloat(ts.lineHeight)) <= 1
        && parseFloat(ts.fontSize) > parseFloat(ps.fontSize);
    })), `${ctx.pagina.id}: faixa das bolinhas, título de duas linhas e avisos acima do preço ${width}`);
    check(await page.locator('.product-card .product-price, .related-card .product-price').evaluateAll(prices => prices.every(row => {
      const value = row.querySelector('strong').getBoundingClientRect();
      const prefix = row.querySelector('small');
      const label = prefix.getBoundingClientRect();
      const gap = value.left - label.right;
      return Math.abs(value.right - row.getBoundingClientRect().right) <= 1
        && (prefix.hidden || (gap >= 0 && gap <= 8 && label.bottom > value.top && label.top < value.bottom));
    })), `${ctx.pagina.id}: rótulo junto ao preço, na mesma linha e à direita ${width}`);
    check(await page.locator('.product-grid, .company-grid').evaluateAll(grids => grids.every(grid => {
      const rows = new Map();
      for (const card of grid.querySelectorAll('.product-card')) {
        const row = Math.round(card.getBoundingClientRect().top);
        const position = [
          card.querySelector('.product-title').getBoundingClientRect().top,
          card.querySelector('.product-price').getBoundingClientRect().bottom,
          card.querySelector('.product-open').getBoundingClientRect().top
        ];
        if (rows.has(row) && position.some((value, index) => Math.abs(value - rows.get(row)[index]) > 1)) return false;
        rows.set(row, position);
      }
      return true;
    })), `${ctx.pagina.id}: títulos, bases dos preços e botões alinhados em cada linha ${width}`);
    check(await page.locator('.related-card').evaluateAll(cards => cards.every(el => el.scrollWidth <= el.clientWidth + 1 && el.querySelector('h3').scrollWidth <= el.querySelector('h3').clientWidth + 1)), `${ctx.pagina.id}: recomendação sem corte ${width}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-menu-toggle]').click();
  check(await page.locator('#navbarContent').isVisible(), 'Menu mobile');
  await page.locator('[data-natal-dropdown]').click();
  check(await page.locator('#product-links').isVisible(), 'Submenu de produtos');
  await page.keyboard.press('Escape');
  check(await page.locator('[data-menu-toggle]').getAttribute('aria-expanded') === 'true', 'Primeiro Escape fecha submenu');
  await page.keyboard.press('Escape');
  check(await page.locator('[data-menu-toggle]').getAttribute('aria-expanded') === 'false', 'Segundo Escape fecha menu');
  check(await page.locator('[data-menu-toggle]').evaluate(el => el === document.activeElement), 'Foco do menu restaurado');
  await page.setViewportSize({ width: 320, height: 568 });
  for (const { produto: p, variante: v } of main) {
    const card = page.locator(`[data-product="${p.id}"][data-variant-id="${v.id}"]`);
    check(await card.locator('h4').textContent() === p.nome, `${p.id}: nome completo`);
    const amounts = [...new Set(p.variantes.filter(option => option.precoStatus !== 'sob-consulta' && Number.isFinite(option.preco)).map(option => option.preco))];
    const varies = amounts.length > 1;
    const amount = varies || p.fotoGeral && amounts.length ? Math.min(...amounts) : v.preco;
    const label = await card.locator('.product-price small').textContent();
    check(amount == null ? !label : /a partir de$/i.test(label), `${p.id}: preço com a partir de; consulta sem rótulo`);
    check(await card.locator('.product-price strong').textContent() === (amount == null ? 'Sob consulta' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount)), `${p.id}: valor correto na vitrine`);
    const optionsButton = card.locator('.product-open[aria-haspopup="dialog"]');
    check((await optionsButton.textContent()).trim() === 'Ver opções' && await optionsButton.locator('.lucide-list').count() === 1, 'Ver opções com ícone de lista');
    check(await card.locator('a[href*="wa.me"]:visible').count() === 0, 'Pedido fica na janela de opções');
    await card.locator('.product-open').click();
    const modalOrder = page.locator('#dialog-order');
    const modalPricePrefix = page.locator('#dialog-price .product-price small');
    const modalHasPrice = p.fotoGeral ? amount != null : v.precoStatus !== 'sob-consulta' && Number.isFinite(v.preco);
    check(modalHasPrice ? /a partir de$/i.test(await modalPricePrefix.textContent()) : await modalPricePrefix.isHidden(), 'Detalhes usam a partir de quando há preço');
    const minimum = p.minimo?.estado === 'confirmado' ? p.minimo.mensagem : '';
    const minimumNote = page.locator('#dialog-minimum');
    check(await minimumNote.textContent() === minimum && await minimumNote.isVisible() === Boolean(minimum), `${p.id}: mínimo confirmado em destaque no modal`);
    if (minimum) {
      const cardNote = card.locator('.product-pricing .fee-note').filter({ hasText: minimum });
      check(await cardNote.isVisible() && await cardNote.textContent() === minimum, 'Mínimo junto ao preço no card');
    }
    check((await modalOrder.textContent()).trim() === (ctx.pagina.id === 'corporativo' ? 'Pedir orçamento' : 'Pedir pelo WhatsApp'), 'Ação completa nos detalhes');
    check(await modalOrder.getAttribute('target') === '_blank' && (await modalOrder.getAttribute('rel')).includes('noopener'), 'Contato em nova aba protegida');
    check(await page.locator('#product-dialog').evaluate(dialog => {
      const close = dialog.querySelector('[data-close-dialog]');
      const button = close.getBoundingClientRect();
      const bounds = dialog.getBoundingClientRect();
      const style = getComputedStyle(close);
      const luminance = rgb => rgb.match(/\d+/g).slice(0, 3).map(Number)
        .map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
        .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
      const contrast = (luminance(style.color) + .05) / (luminance(style.backgroundColor) + .05);
      return !dialog.textContent.includes('Detalhes do presente')
        && dialog.scrollHeight <= dialog.clientHeight + 1
        && Math.abs(button.right - bounds.right + 9) <= 1
        && Math.abs(button.top - bounds.top - 9) <= 1
        && contrast >= 4.5;
    }), `${p.id}: modal 320 × 568 sem rolagem, com botão no canto`);
    if (p.fotoGeral) {
      check(await page.locator('#variant-select').inputValue() === '' && await modalOrder.getAttribute('aria-disabled') === 'true', 'A foto geral abre sem modelo escolhido');
      check(await activePhoto.getAttribute('src') === p.fotoGeral.imagem && await modalOrder.getAttribute('href') === null, 'Foto geral sem pedido de versão');
    } else {
      check(await page.locator('#variant-select').inputValue() === v.id && await modalOrder.getAttribute('data-order-reference') === (p.sabores?.find(s => !s.varianteId || s.varianteId === v.id)?.referencia || v.referencia), 'Modal abre versão correta');
      check(await modalOrder.getAttribute('data-variant-id') === v.id, 'Contexto da versão no modal');
      const href = new URL(await modalOrder.getAttribute('href'));
      check(href.origin === 'https://wa.me' && href.pathname === `/${site.whatsappNumero}` && href.searchParams.get('text').includes(await modalOrder.getAttribute('data-order-reference')), 'Destino e referência WhatsApp da opção');
    }
    await page.keyboard.press('Escape');
    check(await card.locator('.product-open').evaluate(el => el === document.activeElement), 'Foco do modal restaurado');
    for (const option of p.variantes) {
      const anchors = [ancoraVersao(p, option), ...(option.ancorasLegadas || [])];
      for (const anchor of anchors) check(await card.evaluate((el, id) => el.contains(document.getElementById(id)), anchor), 'Âncora preservada no card do produto');
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  check(await page.locator('.product-card .product-details:visible').count() === 0, 'Menu Detalhes não aparece fora da janela');
  check(await page.locator('.product-card').evaluateAll(cards => cards.every(card => getComputedStyle(card).cursor === 'pointer')), 'Cursor indica o card inteiro clicável');
  const first = main[0];
  const card = page.locator(`[data-product="${first.produto.id}"][data-variant-id="${first.variante.id}"]`);
  for (const selector of ['.product-photos', 'h4', '.product-price', '.product-content']) {
    await card.locator(selector).click({ position: { x: 5, y: 5 } });
    check(await page.locator('#product-dialog').isVisible() && await page.locator('#dialog-title').textContent() === first.produto.nome, `${selector} abre as opções do item`);
    await page.keyboard.press('Escape');
  }
  const orderInModal = page.locator('#dialog-order');
  const detailsInModal = page.getByRole('link', { name: 'Ver detalhes', exact: true });
  const openFirstProduct = async () => {
    await card.locator('.product-open').click();
    if (await orderInModal.getAttribute('aria-disabled') === 'true') await page.locator('#variant-select').selectOption(first.variante.id);
  };
  await page.context().route('https://wa.me/**', route => route.fulfill({ contentType: 'text/html', body: '<title>WhatsApp simulado no QA</title>' }));
  await openFirstProduct();
  const popupReady = page.waitForEvent('popup');
  await orderInModal.click();
  const popup = await popupReady;
  await popup.waitForLoadState('domcontentloaded');
  check(popup.url() === await orderInModal.getAttribute('href'), 'Clique nativo no modal abre URL exata em aba simulada');
  await popup.close();
  check(await detailsInModal.isVisible() && await page.locator('#product-dialog details').count() === 0, 'Modal usa link para a página do item');
  check((await detailsInModal.boundingBox()).y >= (await orderInModal.boundingBox()).y + (await orderInModal.boundingBox()).height, 'Ver detalhes fica abaixo do pedido');
  await page.keyboard.press('Escape');
  await card.locator('.product-open').focus(); await page.keyboard.press('Enter');
  check(await page.locator('#product-dialog').isVisible(), 'Modal por teclado');
  check(await detailsInModal.isVisible(), 'Ver detalhes fica disponível ao abrir por teclado');
  await page.keyboard.press('Escape');
  await page.locator('#product-search').fill('zzzzzz');
  check(await page.locator('#empty-state').isVisible(), 'Busca vazia');
  await page.locator('#clear-filters').click();
  check(await page.locator('[data-product]:visible').count() === main.length, 'Limpar restaura seleção principal');
  for (const category of [...new Set(products.flatMap(p => p.familias))]) {
    await page.locator(`[data-category="${category}"]`).click();
    check(await page.locator('[data-product]:visible').count() === products.filter(p => p.familias.includes(category)).length, 'Filtro deriva somente dos principais');
  }
  await page.locator('[data-category="todos"]').click();
  if (ctx.pagina.id === 'colecao') {
    await page.locator('#product-search').fill('pao mel pequeno');
    check(await page.locator('[data-product]:visible').count() === 1 && await page.locator('[data-product="pao-mel-saquinho"]').isVisible(), 'Busca sem acento por versão');
    await page.locator('#product-search').fill('');
    const mugs = products.find(p => p.id === 'caneca-biscoitos');
    const mugButton = page.locator('[data-open-product="caneca-biscoitos"]');
    const variantSelect = page.locator('#variant-select');
    const mugOrder = page.locator('#dialog-order');
    const mugPhoto = activePhoto;
    const photoViewport = page.locator('#dialog-photo');
    const nextPhoto = page.locator('.gallery-next');
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await mugButton.click();
      check(await variantSelect.locator('option:checked').textContent() === 'Selecione...', 'Foto geral tem opção neutra visível');
      const photoBox = await photoViewport.boundingBox();
      const nextBox = await nextPhoto.boundingBox();
      const orderBox = await mugOrder.boundingBox();
      const { x, y, width: buttonWidth, height: buttonHeight } = nextBox;
      const clickNext = () => page.mouse.click(x + buttonWidth / 2, y + buttonHeight / 2);
      for (const v of mugs.variantes) {
        await clickNext();
        check(await variantSelect.inputValue() === v.id && await mugPhoto.getAttribute('src') === v.imagem, 'Cada foto seleciona seu próprio modelo');
        check(await mugOrder.getAttribute('data-variant-id') === v.id, 'Pedido segue o modelo escolhido');
        check([photoBox, nextBox, orderBox].every(Boolean)
          && JSON.stringify(await photoViewport.boundingBox()) === JSON.stringify(photoBox)
          && JSON.stringify(await nextPhoto.boundingBox()) === JSON.stringify(nextBox)
          && JSON.stringify(await mugOrder.boundingBox()) === JSON.stringify(orderBox), `Foto e botões mantêm posição a ${width}px`);
      }
      await clickNext();
      check(await variantSelect.inputValue() === '' && await mugPhoto.getAttribute('src') === mugs.fotoGeral.imagem
        && await mugOrder.getAttribute('href') === null, 'Voltar à foto geral limpa modelo e pedido');
      await photoViewport.locator('.photo-frame:only-child').waitFor();
      await variantSelect.selectOption(mugs.variantes[2].id);
      check(await mugPhoto.getAttribute('src') === mugs.variantes[2].imagem, 'Seletor abre a foto do modelo');
      await page.keyboard.press('Escape');
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[data-open-product="chocotone-trufado"]').click();
    await page.locator('#flavor-select').selectOption('leite-em-po');
    const milkFlavor = products.find(p => p.id === 'chocotone-trufado').sabores.find(s => s.id === 'leite-em-po');
    check(await activePhoto.getAttribute('src') === milkFlavor.imagem, 'Recheio usa a foto cadastrada, inclusive embalagem fechada compartilhada');
    check(new URL(await page.locator('#dialog-order').getAttribute('href')).searchParams.get('text').includes(milkFlavor.referencia), 'Recheio no pedido');
    await page.locator('#flavor-select').selectOption('mousse-limao');
    check(await page.locator('#dialog-order').getAttribute('data-flavor-id') === 'mousse-limao', 'Seletor muda recheio por ID');
    await page.keyboard.press('Escape');
    const colors = await page.locator('.catalog-group').evaluateAll(groups => groups.map(g => getComputedStyle(g).backgroundColor));
    check(new Set(colors).size === 2 && colors.every((c, i) => c === colors[i % 2]), 'Duas cores alternadas');
    await page.locator('.hero-main img').dispatchEvent('error');
    check(await page.locator('.hero-main .photo-fallback').isVisible(), `Falha da foto mantém texto e espaço: ${await page.locator('.hero-main').innerHTML()}`);
  }
  for (const p of products.filter(p => p.sabores?.length && p.variantes.some(v => v.id === 'cobertura') && p.variantes.some(v => v.id === 'recheado'))) {
    const [plain, filled] = p.variantes;
    await page.locator(`[data-product="${p.id}"][data-variant-id="${plain.id}"] .product-open`).click();
    const firstFlavor = p.sabores.find(s => s.varianteId === plain.id && s.saborId === 'leite-em-po');
    await page.locator('#flavor-select').selectOption(firstFlavor.id);
    await page.locator('#variant-select').selectOption(filled.id);
    const filledFlavor = p.sabores.find(s => s.varianteId === filled.id && s.saborId === 'leite-em-po');
    check(await page.locator('#flavor-select').inputValue() === filledFlavor.id, 'Trocar para recheado preserva sabor');
    check((await page.locator('#dialog-price').textContent()).includes(filled.preco.toFixed(2).replace('.', ',')), 'Recheado mostra preço maior da versão');
    check(await activePhoto.getAttribute('src') === filledFlavor.imagem, 'Recheado mostra foto da combinação');
    check(new URL(await page.locator('#dialog-order').getAttribute('href')).searchParams.get('text').includes(filledFlavor.referencia), 'WhatsApp leva versão recheada e sabor');
    check(await page.locator('#flavor-select option').count() === 3, 'Seletores mostram só sabores da versão');
    await page.locator('#variant-select').selectOption(plain.id);
    check(await page.locator('#flavor-select').inputValue() === firstFlavor.id && await activePhoto.getAttribute('src') === firstFlavor.imagem, 'Voltar para só cobertura preserva sabor e corrige foto');
    check(new URL(await page.locator('#dialog-order').getAttribute('href')).searchParams.get('text').includes(firstFlavor.referencia), 'WhatsApp volta para versão sem recheio');
    await page.keyboard.press('Escape');
  }
  for (const p of products.filter(p => p.id.startsWith('caneca-'))) {
    await page.locator(`[data-product="${p.id}"][data-variant-id="${p.variantes[0].id}"] .product-open`).click();
    for (const v of p.variantes) {
      await page.locator('#variant-select').selectOption(v.id);
      const fillings = (p.sabores || []).filter(s => !s.varianteId || s.varianteId === v.id);
      for (const visual of fillings.length ? fillings : [v]) {
        if (fillings.length) await page.locator('#flavor-select').selectOption(visual.id);
        check(await activePhoto.getAttribute('src') === visual.imagem, `${p.id}/${v.id}: foto corresponde à caneca e ao recheio`);
        check(await activePhoto.evaluate(async image => { await image.decode(); return image.naturalWidth === 800 && image.naturalHeight === 800; }), 'Foto da combinação carrega');
        const price = v.precoStatus === 'sob-consulta' || v.preco == null ? 'Sob consulta' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v.preco);
        check(await page.locator('#dialog-price strong').textContent() === price, `${p.id}/${v.id}: preço próprio do modelo`);
        check(new URL(await page.locator('#dialog-order').getAttribute('href')).searchParams.get('text').includes(visual.referencia), 'WhatsApp mantém modelo e recheio da combinação');
      }
    }
    await page.keyboard.press('Escape');
  }
  check(await page.locator('.thumb-option, .variant-thumbnails, #dialog-variant-photos').count() === 0, 'Sem miniaturas no catálogo');
  check(!/imagem (meramente )?ilustrativa/i.test(await page.locator('main').innerText()), 'Sem legenda de imagem ilustrativa');
  const galleryItem = main.find(({ produto, variante }) => !produto.sabores?.length && variante.galeria?.length);
  if (galleryItem) {
    const { produto, variante } = galleryItem;
    const trigger = page.locator(`[data-product="${produto.id}"] .product-open`);
    await trigger.click();
    const orderBefore = await page.locator('#dialog-order').getAttribute('href');
    const variantBefore = await page.locator('#variant-select').inputValue();
    const priceBefore = await page.locator('#dialog-price').textContent();
    const dots = page.locator('#gallery-dots button');
    const photo = activePhoto;
    const length = await dots.count();
    await dots.nth(1).click();
    check(await photo.getAttribute('src') === variante.galeria[0].imagem, 'Ponto abre foto adicional local');
    check(await photo.evaluate(async image => { await image.decode(); return image.naturalWidth === 800 && image.naturalHeight === 800; }), 'Foto adicional carrega em 800 × 800');
    check(await dots.nth(1).getAttribute('aria-pressed') === 'true' && await page.locator('.gallery-status').textContent() === `Foto 2 de ${length}`, 'Galeria informa foto ativa');
    check(await page.locator('#dialog-order').getAttribute('href') === orderBefore && await page.locator('#variant-select').inputValue() === variantBefore && await page.locator('#dialog-price').textContent() === priceBefore, 'Outra foto da mesma versão preserva preço e pedido');
    check(await page.locator('#dialog-photo .photo-label').count() === 0, 'Sem rótulo de imagem ilustrativa no modal');
    await page.keyboard.press('ArrowLeft');
    check(await dots.first().getAttribute('aria-pressed') === 'true', 'Teclado volta à foto anterior');
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      check(await page.locator('#product-dialog').evaluate(el => el.scrollWidth <= el.clientWidth + 1), `Galeria sem overflow ${width}`);
    }
    await page.keyboard.press('Escape'); await trigger.click();
    check(await dots.first().getAttribute('aria-pressed') === 'true', 'Reabrir retorna à primeira foto');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
  }
  const pricedGallery = products.find(p => !p.fotoGeral && !p.sabores?.length && p.variantes.length > 1 && p.variantes[0].preco !== p.variantes[1].preco);
  if (pricedGallery) {
    const [first, second] = pricedGallery.variantes;
    await page.locator(`[data-product="${pricedGallery.id}"] .product-open`).click();
    for (let step = 0; step <= new Set((first.galeria || []).map(photo => photo.imagem).filter(imagem => imagem !== first.imagem)).size; step++) await page.locator('.gallery-next').click();
    check(await page.locator('#variant-select').inputValue() === second.id, 'Avançar fotos seleciona a próxima versão');
    check(await page.locator('#dialog-price strong').textContent() === new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(second.preco), 'Foto da versão mostra o preço próprio');
    check(await page.locator('#dialog-order').getAttribute('data-order-reference') === second.referencia, 'Foto da versão também troca o pedido');
    await page.locator('#variant-select').selectOption(first.id);
    check(await activePhoto.getAttribute('src') === first.imagem, 'Select volta à foto da sua versão');
    await page.keyboard.press('Escape');
  }
  if (ctx.pagina.id === 'biscoitos') check(await page.locator('[data-group-role="principal"] [data-product]').count() === products.length, 'Principal separada de relacionados');
  if (['colecao', 'corporativo'].includes(ctx.pagina.id)) {
    const business = page.locator('[data-group="empresas"] [data-product]');
    const ids = await business.evaluateAll(cards => cards.map(card => card.dataset.product));
    check(['logo-carimbada', 'logo-decorada', 'logo-impressa', 'cupcakes-logo-chantilly-quatro'].every(id => ids.includes(id)), 'Cupcake e três cards de biscoito com logo ficam juntos');
    check(await page.locator('#grupo-cupcakes').count() === 1, 'Âncora anterior do grupo de cupcakes preservada');
  }
  if (ctx.pagina.id === 'corporativo') {
    const readProductDetails = async () => {
      const itemPage = await page.context().newPage();
      try {
        const href = await detailsInModal.getAttribute('href');
        check((await itemPage.goto(new URL(href, origin).href)).ok(), 'Página de detalhes responde');
        const facts = itemPage.locator('[data-cookie-conditions-for]:visible');
        await facts.locator('summary').click();
        return await itemPage.locator('main').innerText();
      } finally {
        await itemPage.close();
      }
    };
    const text = await card.innerText();
    check(!text.includes('Quantidade mínima sob consulta.') && !text.includes('Prazo de produção sob consulta.') && !text.includes('Logo carimbada em relevo'), 'Card corporativo mostra só o essencial');
    await card.locator('.product-open').click();
    const businessDetails = await readProductDetails();
    check(businessDetails.includes('Pedido mínimo de 10 unidades.') && businessDetails.includes('Prazo de produção sob consulta.') && businessDetails.includes('Logo carimbada em relevo') && businessDetails.includes('cortador e carimbo'), 'Detalhes informam técnica, mínimo de 10, prazo e composição da taxa');
    check(new URL(await orderInModal.getAttribute('href')).searchParams.get('text').includes('quantidade desejada, data'), 'Orçamento com quantidade e data');
    await page.keyboard.press('Escape');
    const artFee = card.locator('.product-pricing .fee-note').filter({ hasText: '35,00' });
    const unitPrice = await card.locator('.product-price strong').textContent();
    check(await artFee.isVisible() && unitPrice === 'R$\u00a02,90', 'Taxa separada do valor unitário de R$ 2,90');
    const cupcake = page.locator('[data-product="cupcakes-logo-chantilly-quatro"]');
    const content = await cupcake.innerText();
    await cupcake.locator('.product-open').click();
    const cupcakeOption = page.locator('#variant-select option');
    check(await cupcakeOption.count() === 1 && await cupcakeOption.getAttribute('value') === 'caixa-1' && !await page.locator('#variant-field').isVisible(), 'Cupcake avulso tem uma única opção');
    const details = await readProductDetails();
    const order = new URL(await page.locator('#dialog-order').getAttribute('href'));
    check(content.includes('12,00') && content.includes('Caixa a partir de') && !content.includes('por cupcake') && !content.includes('35,00'), 'Cupcake: preço da caixa individual');
    check(details.includes('Quantidade: 1;') && details.includes('topo de papel') && details.includes('Manter na geladeira.') && details.includes('3 dias; após o preparo'), 'Cupcake mantém conteúdo, cobertura e conservação');
    check(order.searchParams.get('text').includes('Caixa com 1 cupcake'), 'Pedido corresponde ao cupcake avulso');
    check(await activePhoto.evaluate(async image => { await image.decode(); return image.naturalWidth === 800; }), 'Foto do cupcake avulso carrega');
    await page.keyboard.press('Escape');
    const tube = page.locator('[data-product="biscoitos-logo-mini-tubo-kraft"]');
    await tube.locator('.product-open').click();
    const tubePrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(27);
    check(await page.locator('#variant-select').inputValue() === 'biscoitos-natalinos' && await page.locator('#dialog-price strong').textContent() === tubePrice, 'Tubolata abre com os biscoitos redondos e o preço de R$ 27');
    check(await activePhoto.evaluate(async image => { await image.decode(); return image.naturalWidth === 800; }), 'Imagem da tubolata carrega');
    await page.locator('#variant-select').selectOption('tubo');
    const tubeDetails = await readProductDetails();
    check(tubeDetails.includes('papel arroz') && tubeDetails.includes('clientes') && tubeDetails.includes('Quantidade: 4;') && !tubeDetails.includes('35,00'), 'A outra versão mostra quatro biscoitos com logo em papel de arroz');
    check(await page.locator('#dialog-price strong').textContent() === tubePrice, 'Versão de quatro biscoitos também custa R$ 27');
    await page.keyboard.press('Escape');

  }
  await page.evaluate(() => {
    window.qaEvents = []; window.gtag = (...args) => window.qaEvents.push(args);
    document.addEventListener('click', event => { if (event.target.closest('a[href*="wa.me"]')) event.preventDefault(); });
  });
  const events = () => page.evaluate(() => window.qaEvents.filter(e => e[0] === 'event' && e[1] === 'whatsapp_click'));
  await openFirstProduct();
  await orderInModal.click();
  check((await events()).length === 0, 'Recusa: zero evento');
  await page.keyboard.press('Escape');
  await page.locator('[data-privacy-settings]').click(); await page.locator('[data-privacy-accept]').click();
  await openFirstProduct();
  await orderInModal.click();
  let captured = await events();
  check(captured.length === 1, 'Aceite: um evento por clique');
  const payload = captured[0][2];
  check(payload.page === ctx.pagina.rota && payload.catalog_page === ctx.pagina.id && payload.product_id === first.produto.id && payload.variant_id === first.variante.id && payload.placement === 'modal', 'Evento do modal usa os IDs públicos da escolha');
  check(Object.keys(payload).every(k => ['page', 'catalog_page', 'product_id', 'variant_id', 'flavor_id', 'placement', 'campaign_year'].includes(k)), 'Sem mensagem ou dados de cliente');
  await page.keyboard.press('Escape');
  if (ctx.pagina.id === 'colecao') {
    await page.locator('[data-open-product="chocotone-trufado"]').click();
    await page.locator('#flavor-select').selectOption('leite-em-po'); await page.locator('#dialog-order').click();
    captured = await events();
    check(captured.at(-1)[2].flavor_id === 'leite-em-po' && captured.at(-1)[2].product_id === 'chocotone-trufado', 'Recheio atualiza evento');
    await page.keyboard.press('Escape');
  }
  await page.locator('[data-privacy-settings]').click(); await page.locator('[data-privacy-reject]').click();
  const before = (await events()).length;
  await openFirstProduct();
  await orderInModal.click();
  check((await events()).length === before, 'Revogação interrompe eventos');
  await page.keyboard.press('Escape');
  check(errors.length === 0, `${ctx.pagina.id}: sem erro JavaScript`);
  check(await page.locator('.selection-links').count() === 0, 'Abertura sem atalhos de categorias');
  if (ctx.itensRelacionados.length) {
    check(await page.locator('main').evaluate(el => el.lastElementChild.classList.contains('related-section')), 'Ver também é a última seção');
    check(await page.locator('.related-card').first().evaluate(el => el.querySelector('img').getBoundingClientRect().width <= 96), 'Card relacionado usa foto menor');
    const mainPhoto = await card.locator('.product-media img').first().boundingBox();
    const relatedPhoto = await page.locator('.related-card img').first().boundingBox();
    check(relatedPhoto.width < mainPhoto.width && relatedPhoto.height < mainPhoto.height, 'Recomendação é menor que o card principal');
  }
  console.log(`${ctx.pagina.rota}: DOMContentLoaded local ${await page.evaluate(() => Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd))} ms; ${main.length} cards principais + ${relatedCount} relacionados; fontes externas bloqueadas no QA.`);
  if (ctx.itensRelacionados.length) {
    const link = page.locator('.related-card').first();
    const relatedId = await link.getAttribute('data-related-product');
    const related = ctx.itensRelacionados.find(({ produto }) => produto.id === relatedId).produto;
    check((await link.locator('.related-action').textContent()).trim() === 'Ver opções', 'Recomendação indica a mesma ação');
    await link.focus(); await page.keyboard.press('Enter');
    check(await page.locator('#product-dialog').isVisible() && await page.locator('#dialog-title').textContent() === related.nome, 'Recomendação abre as opções por teclado');
    check(await detailsInModal.isVisible() && (await detailsInModal.getAttribute('href')).startsWith(`/natal/${related.id}/`), 'Recomendação liga à página do produto');
    await page.keyboard.press('Escape');
  }
  if (ctx.pagina.id === 'colecao') {
    const enlarged = products.find(p => p.id === 'pao-mel-saquinho-grande').variantes[0];
    const anchored = page.locator('[data-product="pao-mel-saquinho-grande"]');
    await page.goto(url + '#produto-pao-mel-saquinho-grande', { waitUntil: 'domcontentloaded' });
    check(await anchored.locator('#produto-pao-mel-saquinho-grande').count() === 1, 'Âncora antiga aponta para o card grande');
    check(await anchored.locator('.product-media img').first().getAttribute('src') === enlarged.imagem, 'Link direto mantém a foto da versão');
    const expectedPrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(enlarged.preco);
    check(await anchored.locator('.product-price strong').textContent() === expectedPrice, 'Link direto mantém o preço da versão');
    await anchored.locator('.product-open').click();
    check(await page.locator('#variant-select').inputValue() === enlarged.id, 'O modal abre na versão do link direto');
    check(new URL(await orderInModal.getAttribute('href')).searchParams.get('text').includes(enlarged.referencia), 'Link direto mantém o pedido da versão no modal');
    await page.keyboard.press('Escape');
  }
  await page.close();
  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const fallback = await noJs.newPage(); await fallback.goto(url);
  check(await fallback.locator('[data-product]:visible').count() === main.length, 'Seleção principal completa sem scripts');
  check(await fallback.locator('.product-fallback-action:visible').count() === main.length, 'Ver opções disponível sem scripts');
  check(await fallback.locator('.product-media .photo-frame:visible').count() === main.length && await fallback.locator('.product-open:visible').count() === 0, 'Fotos visíveis sem controles inativos quando não há JavaScript');
  check(await fallback.locator('[data-related-product]:visible').count() === relatedCount, 'Recomendações visíveis sem scripts');
  check(!await fallback.locator('.catalog-tools').isVisible() && await fallback.locator('#product-links a').first().isVisible(), 'Navegação sem scripts, controles locais ocultos');
  const fallbackCard = fallback.locator('.product-card').first();
  await fallbackCard.locator('.product-fallback-action').click();
  const fallbackVariant = fallbackCard.locator('.product-details').first();
  if (await fallbackVariant.getAttribute('open') === null) await fallbackVariant.locator('summary').click();
  check(await fallbackVariant.locator('.details-body').isVisible(), 'Detalhes sem scripts');
  check(await fallbackVariant.locator('.fallback-order a[href*="wa.me"]').isVisible(), 'Pedido nativo sem scripts');
  check(await fallback.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sem scripts: sem overflow 390px');
  if (ctx.itensRelacionados.length) {
    const link = fallback.locator('.related-card').first();
    const expected = new URL(await link.getAttribute('href'), url);
    await link.click();
    check(fallback.url() === expected.href && await fallback.locator(`[id="${expected.hash.slice(1)}"][data-product]`).count() === 1, 'Recomendação navega sem JavaScript');
  }
  await noJs.close();
}
async function estoque(browser) {
  const id = 'chocotone-trufado';
  const origin = await servir(executarGerador({
    ...data, esgotados: [id], variantesEsgotadas: { 'caneca-mini-chocotone': ['kit-recheado'] }
  }));
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(origin + '/natal/');
  const card = page.locator(`[data-product="${id}"]`);
  await page.locator('[data-privacy-reject]').click();
  check(await card.locator('.product-photo-stage > .stock-badge').isVisible(), 'Selo no card esgotado');
  await card.locator('.product-open').click();
  await page.locator('#flavor-select').selectOption('leite-em-po');
  const badge = page.locator('#dialog-photo > .stock-badge');
  check(await badge.isVisible(), 'Foto do modal identifica o produto esgotado');
  const order = page.locator('#dialog-order');
  check(await page.locator('#dialog-sold-out:disabled').isVisible() && await order.isHidden()
    && !await order.getAttribute('href') && !await order.getAttribute('data-order-reference'), 'Trocar recheio mantém o pedido bloqueado');
  const ficha = await page.locator('#dialog-product-page').getAttribute('href');
  await page.keyboard.press('Escape');
  await page.locator('[data-product="livro-polaroid"] .product-open').click();
  check(await order.isVisible() && await order.getAttribute('href'), 'Produto disponível recupera o pedido');
  check(await badge.isHidden(), 'O selo não persiste ao abrir outro produto');
  await page.keyboard.press('Escape');
  await page.locator('[data-product="caneca-mini-chocotone"] .product-open').click();
  await page.locator('#variant-select').selectOption('kit-recheado');
  check(await badge.isVisible(), 'Foto indica o modelo esgotado');
  await page.locator('#variant-select').selectOption('kit-recheado-caneca-2');
  check(await badge.isHidden(), 'Foto do modelo disponível sem selo');
  await page.goto(origin + ficha);
  check(await page.locator('main .stock-disabled:disabled').isVisible() && !await page.locator('main [data-cookie-order]').count(), 'Ficha direta sem link de pedido');
  await page.close();
}

async function estados(browser) {
  const f = fixtureAprovada();
  const origin = await servir(executarGerador(f.catalogo, f.site));
  const page = await browser.newPage(); await page.goto(origin);
  check(await page.locator('#mainNav a[href="/natal/"]').count() === 1, 'Natal público na home');
  await page.locator('#mainNav a[href="/natal/"]').click(); check(page.url() === `${origin}/natal/`, 'Coleção em um link');
  check((await page.goto(`${origin}/natal/biscoitos/`)).status() === 200, 'Endereço direto da categoria continua válido');
  await page.goto(`${origin}/natal/`);
  await page.locator('#grupo-pao-de-mel h3 a').click();
  check(page.url() === `${origin}/natal/pao-de-mel/`, 'Pão de mel tem link direto na coleção');
  check((await page.request.get(`${origin}/natal/canecas/`)).status() === 404, 'Desabilitada: HTTP 404 real');
  const closed = fixtureAprovada('encerrada');
  const closedOrigin = await servir(executarGerador(closed.catalogo, closed.site));
  for (const ctx of criarRegistro(closed.catalogo, closed.site)) {
    await page.goto(`${closedOrigin}${ctx.pagina.rota}`); await page.waitForSelector('body.js-ready');
    check(await page.locator('.agenda-note').isVisible() && await page.locator('[data-order-reference]').count() === 0, 'Encerrada: sem pedido de campanha');
    await page.locator('.product-open').first().click();
    check(await page.locator('#dialog-order').textContent() === 'Contato geral', 'Encerrada: contato geral no modal');
    check(!new URL(await page.locator('#dialog-order').getAttribute('href')).searchParams.get('text').includes('Natal'), 'Encerrada: mensagem geral');
    await page.keyboard.press('Escape');
  }
  await page.close();
}
async function chamadas(browser) {
  const output = executarGerador(data, undefined, { preview: true });
  const origin = await servir(output);
  const end = Date.parse(data.divulgacao.fimExclusivo);
  const readNavigation = nav => ({
    items: [...nav.querySelectorAll('.navbar-nav > li')].map(item => item.querySelector(':scope > a, :scope > button').textContent.replace(/\s+/g, ' ').trim()),
    products: [...nav.querySelectorAll('.dropdown-item')].map(link => ({ label: link.textContent.trim(), href: link.getAttribute('href') }))
  });
  const rotasComDestaques = ['/natal/biscoitos/', '/natal/corporativo/', '/natal/chocotones/', '/natal/kits/', '/natal/pao-de-mel/'];
  const rotas = ['/', '/404.html', ...rotasComDestaques];
  for (const route of rotas) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.context().addInitScript(({ now }) => {
      const NativeDate = Date;
      window.qaNow = now;
      window.Date = class extends NativeDate {
        constructor(...args) { super(...(args.length ? args : [window.qaNow])); }
        static now() { return window.qaNow; }
      };
    }, { now: end - 5000 });
    await page.goto(`${origin}${route}`, { waitUntil: 'domcontentloaded' });
    if (await page.locator('[data-privacy-reject]').isVisible()) await page.locator('[data-privacy-reject]').click();
    const inicio = route === '/';
    const destaque = rotasComDestaques.includes(route);
    const promotion = page.locator(inicio ? '.hero-natal-cta' : destaque ? '#natal-em-destaque' : '.not-found-natal');
    const link = inicio ? promotion : promotion.locator('a[href="/natal/"]');
    check(await promotion.isVisible() && await link.isVisible(), `${route}: chamada sazonal visível até 31/12`);
    check(await page.locator('meta[name="robots"]').getAttribute('content') === 'noindex, nofollow', `${route}: prévia continua noindex`);
    const blocoDestaques = page.locator('#natal-em-destaque');
    check(await blocoDestaques.count() === Number(inicio || destaque), `${route}: escopo do bloco de produtos`);
    if (inicio) {
      check(await page.locator('#hero + #natal-em-destaque').isVisible(), 'Destaques logo abaixo do hero da home');
      check(await blocoDestaques.locator('h2').textContent() === data.divulgacao.titulo, 'Título da divulgação na home');
      check(await blocoDestaques.locator('[data-feature-product]').count() === data.divulgacao.destaques.length, 'Home exibe a seleção de produtos de Natal');
      const commonNavigation = await page.locator('#mainNav').evaluate(readNavigation);
      check(commonNavigation.items.includes('Natal'), 'Prévia tem o item Natal também fora da coleção');
      for (const ctx of registro) {
        await page.goto(`${origin}${ctx.pagina.rota}`, { waitUntil: 'domcontentloaded' });
        const navigation = await page.locator('#mainNav').evaluate(readNavigation);
        check(JSON.stringify(navigation) === JSON.stringify(commonNavigation), `${ctx.pagina.id}: mesmos itens, ordem e submenu da navbar principal`);
        check(await page.locator('.preview-note').count() === 0 && !/pr[eé]via/iu.test(await page.locator('body').innerText()), `${ctx.pagina.id}: faixa de prévia removida`);
      }
      await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });
      const logo = page.locator('.hero-natal-logo');
      await logo.evaluate(el => el.decode());
      check(await logo.isVisible() && await logo.evaluate(el => el.naturalWidth === Number(el.getAttribute('width')) && el.naturalHeight === Number(el.getAttribute('height'))), 'PNG com gorro carrega nas dimensões aparadas');
      check(!await page.locator('.hero-default-logo').isVisible(), 'Só um logo visível no hero sazonal');
      for (const width of [320, 390, 768, 991, 992, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Home sem overflow a ${width}`);
        const visual = await logo.evaluate(el => {
          const image = getComputedStyle(el), wrapper = getComputedStyle(el.closest('.hero-visual-wrapper'));
          const hero = el.closest('#hero').getBoundingClientRect(), bounds = el.getBoundingClientRect();
          const clip = el.closest('.hero-visual-wrapper').getBoundingClientRect();
          return { filter: image.filter, position: wrapper.position, opacity: Number(wrapper.opacity), events: wrapper.pointerEvents, logoLeft: bounds.left - hero.left, logoWidth: bounds.width, rightGap: hero.right - bounds.right, topGap: bounds.top - hero.top, heightGap: hero.height - bounds.height, clipStart: clip.left - hero.left, heroWidth: hero.width, clipOverflow: wrapper.overflowX };
        });
        if (width < 992) {
          check(/blur\((\d+(?:\.\d+)?)px\)/.test(visual.filter) && Number(visual.filter.match(/blur\(([^p]+)px/)[1]) >= 10 && visual.position === 'absolute' && visual.opacity <= .2 && visual.events === 'none', `Logo no fundo bem embaçado a ${width}`);
          const expectedLeft = Math.max(visual.heroWidth / 2, visual.heroWidth - visual.logoWidth);
          check(Math.abs(visual.logoLeft - expectedLeft) <= 1 && visual.rightGap <= 1 && Math.abs(visual.topGap) <= 1 && Math.abs(visual.heightGap) <= 1, `Borda esquerda do logo não passa do meio; corte só à direita a ${width}: ${JSON.stringify(visual)}`);
          check(visual.clipStart >= visual.heroWidth / 2 - 1 && visual.clipOverflow === 'hidden', `Logo limitado à metade direita a ${width}`);
        } else check(!visual.filter.includes('blur') && visual.opacity === 1 && visual.position !== 'absolute', `Logo nítido ao lado no desktop a ${width}`);
        check(await page.locator('.hero-cta-stack a').evaluateAll(links => links.every(link => {
          const b = link.getBoundingClientRect();
          const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          return hit?.closest('a') === link;
        })), `Logo não cobre nem intercepta os botões a ${width}`);
      }
    } else if (destaque) {
      check(await promotion.evaluate(el => el.parentElement.matches('main') && !el.nextElementSibling), 'Chamada fecha o conteúdo da categoria');
      await page.mouse.move(0, 0);
      const colors = await page.locator('.natal-callout-card').evaluate(el => ({ light: getComputedStyle(el).backgroundColor, red: getComputedStyle(el.querySelector('.natal-callout-button')).backgroundColor, text: getComputedStyle(el).color, buttonText: getComputedStyle(el.querySelector('.natal-callout-button')).color }));
      check(colors.light === 'rgb(255, 251, 245)' && colors.red === 'rgb(112, 42, 53)', 'Destaques em creme com ação em vermelho escuro');
      const luminance = rgb => rgb.match(/\d+/g).slice(0, 3).map(Number).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
      const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
      check(contrast(colors.light, colors.text) >= 4.5 && contrast(colors.red, colors.buttonText) >= 4.5, 'Texto e ação preservam contraste legível');
      const highlights = page.locator('[data-feature-product]');
      check(await page.locator('#natal-callout-title').textContent() === 'Veja outros itens de Natal', 'Título do bloco na categoria');
      check(await highlights.count() === data.divulgacao.destaques.length, 'Destaques usam a curadoria de dados');
      for (const ref of data.divulgacao.destaques) {
        const feature = page.locator(`[data-feature-product="${ref.produtoId}"][data-feature-variant="${ref.varianteId}"]`);
        const product = registro.find(ctx => ctx.pagina.id === 'colecao').produtosPrincipais.find(p => p.id === ref.produtoId);
        const variant = product.variantes.find(v => v.id === ref.varianteId);
        check(await feature.locator('h3').textContent() === ref.titulo, 'Destaque usa título curto');
        const capaPrevia = data.capasPrevia?.find(capa => capa.produtoId === ref.produtoId && capa.varianteId === ref.varianteId);
        check(await feature.locator('img').getAttribute('src') === (ref.imagem || capaPrevia?.imagem || variant.imagem), 'Destaque usa a foto escolhida no cadastro da prévia');
        const target = await feature.getAttribute('href');
        await page.goto(`${origin}${target}`);
        check(await page.locator(`[id="${target.split('#')[1]}"]`).count() === 1, 'Destaque chega ao produto exato');
        await page.goto(`${origin}${route}`);
      }
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        check(await highlights.locator('img').evaluateAll(images => images.every(image => {
          const frame = image.parentElement.getBoundingClientRect();
          const box = image.getBoundingClientRect();
          return getComputedStyle(image).objectFit === 'contain'
            && ['left', 'right', 'top', 'bottom'].every(edge => Math.abs(frame[edge] - box[edge]) <= 1);
        })), `Fotos dos destaques usam toda a área sem corte a ${width}`);
      }
    }
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route}: sem overflow a ${width}`);
      check(await link.evaluate(el => el.scrollWidth <= el.clientWidth + 1), `${route}: ação sem corte a ${width}`);
      check(await promotion.evaluate(el => [...el.querySelectorAll('h2, p, a')].every(node => node.scrollWidth <= node.clientWidth + 1)), `${route}: textos cabem a ${width}`);
    }
    await page.evaluate(now => { window.qaNow = now; document.dispatchEvent(new Event('visibilitychange')); }, end);
    check(!await promotion.isVisible(), `${route}: some em 01/01, inclusive em aba aberta`);
    if (inicio) {
      check(!await blocoDestaques.isVisible(), 'Ano novo oculta os destaques da home');
      check(!await page.locator('.hero-natal-logo').isVisible() && await page.locator('.hero-default-logo').isVisible(), 'Ano novo restaura logo original em aba aberta');
      check(!await page.locator('.hero-natal-eyebrow').isVisible(), 'Ano novo remove chamada natalina do hero');
      check(await page.locator('.hero-title').evaluate(el => getComputedStyle(el).color === 'rgb(56, 34, 27)'), 'Ano novo restaura cor original do hero');
    }
    await page.evaluate(now => { window.qaNow = now; document.dispatchEvent(new Event('visibilitychange')); }, end - 1);
    await link.focus(); await page.keyboard.press('Enter');
    await page.waitForURL(`${origin}/natal/`);
    check(await page.locator('h1').count() === 1, `${route}: ação por teclado abre a coleção`);
    check(errors.length === 0, `${route}: sem erros JavaScript na divulgação`);
    await page.close();
  }
  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await noJs.newPage();
  for (const route of rotas) {
    await page.goto(`${origin}${route}`);
    const link = route === '/' ? '.hero-natal-cta[href="/natal/"]' : '[data-natal-promotion] a[href="/natal/"]';
    check(await page.locator(link).isVisible(), 'Divulgação ativa também é link HTML sem JavaScript');
    if (route === '/' || rotasComDestaques.includes(route)) {
      const feature = page.locator('[data-feature-product]').first();
      const target = await feature.getAttribute('href');
      await feature.click();
      check(page.url() === `${origin}${target}`, 'Produto em destaque funciona sem JavaScript');
      check(await page.locator(`[id="${target.split('#')[1]}"]`).count() === 1, 'Âncora do destaque existe sem JavaScript');
    }
  }
  await noJs.close();
}

async function opcoesNoCelular(browser) {
  const origin = await servir(executarGerador(data, undefined, { preview: true, legacyProductLayouts: true }));
  const product = data.produtos.find(p => p.id === 'caneca-globo-biscoitos');
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.goto(`${origin}/natal/`);
  await desktop.locator('[data-privacy-reject]').click();
  const desktopCard = desktop.locator(`[data-product="${product.id}"]`);
  const desktopCounter = desktopCard.locator('.photo-counter');
  check(await desktopCard.locator('.product-photo-dots').isVisible() && await desktopCounter.isVisible(), 'Card desktop exibe bolinhas e contador');
  await desktopCard.getByRole('button', { name: 'Próxima foto' }).click();
  await desktopCounter.filter({ hasText: /^2\// }).waitFor();
  check(!await desktop.locator('#product-dialog').isVisible(), 'Seta desktop navega sem abrir o modal');
  await desktopCard.getByRole('button', { name: 'Foto anterior' }).click();
  await desktopCounter.filter({ hasText: /^1\// }).waitFor();
  const onePhoto = desktop.locator('[data-product="globo-bites"]');
  check(!await onePhoto.locator('.product-photo-controls').isVisible(), 'Card de foto única não exibe setas');
  await onePhoto.locator('.product-open').click();
  const zoom = desktop.getByRole('button', { name: 'Ampliar foto' });
  await zoom.focus();
  await desktop.keyboard.press('Enter');
  const enlarged = desktop.locator('#natal-photo-lightbox');
  check(await enlarged.isVisible(), 'Lupa amplia a foto única por teclado');
  await desktop.keyboard.press('Escape');
  check(!await enlarged.isVisible() && await desktop.locator('#product-dialog').isVisible(), 'Escape fecha a ampliação e volta ao modal');
  check(await zoom.evaluate(el => el === document.activeElement), 'Foco volta à lupa');
  await desktop.close();

  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.goto(`${origin}/natal/kits/`);
  await page.locator('[data-privacy-reject]').click();
  const card = page.locator(`[data-product="${product.id}"]`);
  const track = card.locator('.product-photos');
  const dots = card.locator('.product-photo-dots');
  const counter = card.locator('.photo-counter');
  const status = page.locator('#gallery-status');
  const indicadorInstagram = locator => locator.evaluate(container => {
    const bolinhas = [...container.children];
    const indiceAtivo = bolinhas.findIndex(bolinha => bolinha.classList.contains('is-active'));
    if (indiceAtivo < 0) return false;
    const visiveis = bolinhas.filter(bolinha => !bolinha.hidden && getComputedStyle(bolinha).display !== 'none');
    const normais = visiveis.filter(bolinha => !bolinha.classList.contains('is-small'));
    const pequenas = visiveis.filter(bolinha => bolinha.classList.contains('is-small'));
    const indicesNormais = normais.map(bolinha => bolinhas.indexOf(bolinha));
    const primeiraNormal = indicesNormais[0] ?? 0;
    const fimNormal = primeiraNormal + normais.length;
    const esperadas = new Set([
      ...indicesNormais,
      ...(primeiraNormal > 0 ? [primeiraNormal - 1] : []),
      ...(fimNormal < bolinhas.length ? [fimNormal] : [])
    ]);
    const tamanho = bolinha => parseFloat(getComputedStyle(bolinha, bolinha.matches('button') ? '::before' : null).width);
    return normais.length === Math.min(5, bolinhas.length)
      && indicesNormais.every((indice, posicao) => indice === primeiraNormal + posicao)
      && indiceAtivo >= primeiraNormal && indiceAtivo < fimNormal
      && pequenas.length === esperadas.size - normais.length
      && visiveis.length === esperadas.size
      && visiveis.every(bolinha => esperadas.has(bolinhas.indexOf(bolinha)))
      && normais.every(bolinha => tamanho(bolinha) === (bolinha.classList.contains('is-active') ? 8 : 6))
      && pequenas.every(bolinha => tamanho(bolinha) === 3);
  });
  const touch = await page.context().newCDPSession(page);
  const swipeLeft = async locator => {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    const x = box.x + box.width * .88;
    const y = box.y + box.height * .32; // Iniciar sobre a foto, fora das setas laterais.
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 5; i++) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - box.width * .14 * i, y }] });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  check(await dots.getAttribute('aria-label') === `Foto 1 de ${await track.locator('img').count()}`, 'Indicador no card começa na primeira foto');
  check(await indicadorInstagram(dots), 'Até cinco bolinhas normais e pontas pequenas no card');
  await card.getByRole('button', { name: 'Próxima foto' }).tap();
  await counter.filter({ hasText: /^2\// }).waitFor();
  check(!await page.locator('#product-dialog').isVisible(), 'Seta no celular navega sem abrir o modal');
  await card.getByRole('button', { name: 'Foto anterior' }).tap();
  await counter.filter({ hasText: /^1\// }).waitFor();
  await swipeLeft(track);
  await page.waitForFunction(() => {
    const gallery = document.querySelector('[data-product="caneca-globo-biscoitos"] .product-photos');
    return gallery.scrollLeft >= gallery.clientWidth * .99;
  });
  check(!await page.locator('#product-dialog').isVisible(), 'Arrastar foto no card não abre o modal');
  const slide = await track.evaluate(gallery => Math.round(gallery.scrollLeft / gallery.clientWidth));
  check((await dots.getAttribute('aria-label')).startsWith(`Foto ${slide + 1} de`), 'Indicador acompanha o toque');
  const photo = await track.locator('img').nth(slide).getAttribute('src');
  await track.tap();
  check(await page.locator('#dialog-photo .photo-frame:not([aria-hidden]) img').getAttribute('src') === photo, 'Toque abre o modal na foto exibida');
  const firstStatus = await status.textContent();
  await swipeLeft(page.locator('#dialog-photo'));
  check(await status.textContent() !== firstStatus, 'Arrastar também muda a foto no modal');
  const enlargedPhoto = page.locator('#natal-photo-lightbox');
  check(!await enlargedPhoto.isVisible(), 'Arrastar mantém a ampliação fechada');
  const active = page.locator('#dialog-photo .photo-frame:not([aria-hidden]) img');
  const activeSource = await active.getAttribute('src');
  await page.locator('#dialog-photo .photo-frame:only-child').waitFor();
  await active.evaluate(image => image.decode());
  await page.waitForTimeout(350); // Separar o toque do gesto de arraste no emulador móvel.
  await active.tap();
  await enlargedPhoto.waitFor();
  check(await enlargedPhoto.isVisible() && (await enlargedPhoto.locator('img').getAttribute('src')).endsWith(activeSource), 'Toque amplia a foto atual');
  await enlargedPhoto.getByRole('button', { name: 'Fechar foto' }).tap();
  check(!await enlargedPhoto.isVisible() && await page.locator('#product-dialog').isVisible(), 'Fechar a foto mantém as opções abertas');
  check(await indicadorInstagram(page.locator('#gallery-dots')), 'Modal mantém cinco bolinhas normais e pontas pequenas');
  const option = product.variantes.at(-1);
  await page.locator('#variant-select').selectOption(option.id);
  const order = page.locator('#dialog-order');
  const details = page.getByRole('link', { name: 'Ver detalhes', exact: true });
  check(await order.isVisible() && await details.isVisible(), 'Pedido e página própria no modal da caneca');
  check(await page.locator('#product-dialog details').count() === 0, 'Prévia mantém os detalhes na página própria');
  check(new URL(await order.getAttribute('href')).searchParams.get('text').includes(option.referencia), 'WhatsApp leva o modelo escolhido');
  check(await order.evaluate(el => getComputedStyle(el).backgroundColor) !== await details.evaluate(el => getComputedStyle(el).backgroundColor), 'Pedido em destaque no modal');
  await details.click();
  await page.waitForURL(`${origin}/natal/${product.id}/?modelo=${option.id}`);
  check(await page.locator(`[data-kit-model="${option.id}"]`).isChecked(), 'Página própria abre com o modelo do modal');
  await page.close();
}

async function paginasIndividuais(browser, origin) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${origin}/natal/`);
  await page.waitForSelector('body.js-ready');
  await page.locator('[data-privacy-reject]').click();
  const capas = new Map(await page.locator('[data-product]').evaluateAll(cards =>
    cards.map(card => [card.dataset.product, card.querySelector('.product-media img').getAttribute('src')])
  ));
  const produtos = registro.find(ctx => ctx.pagina.id === 'colecao').produtosPrincipais;
  const track = page.locator('[data-cookie-track]');
  const esperarFoto = index => page.waitForFunction(expected => {
    const gallery = document.querySelector('[data-cookie-track]');
    return Math.round(gallery.scrollLeft / gallery.clientWidth) === expected
      && gallery.children[expected]?.getAttribute('aria-current') === 'true';
  }, index);
  const modeloAtual = () => page.locator('[data-cookie-option]:checked').getAttribute('data-cookie-option');
  for (const produto of produtos) {
    const rota = `${origin}/natal/${produto.id}/`;
    check((await page.goto(rota, { waitUntil: 'domcontentloaded' })).ok(), `${produto.id}: rota acessível`);
    await page.waitForSelector('body.js-ready');
    const heading = page.locator('h1');
    check(await heading.count() === 1 && await heading.textContent() === produto.nome, `${produto.id}: nome do produto`);
    check(await page.locator('main a[href="/natal/#produto-' + produto.id + '"]').count() === 1, `${produto.id}: retorno ao catálogo`);
    const fotoPrincipal = track.locator('img').first();
    check(await fotoPrincipal.evaluate(async image => {
      await image.decode();
      return image.naturalWidth > 0 && image.alt.trim().length > 0;
    }), `${produto.id}: foto principal carrega com descrição`);
    check(await fotoPrincipal.getAttribute('src') === capas.get(produto.id), `${produto.id}: primeira foto igual à capa do cartão`);
    const opcoes = await page.locator('[data-cookie-option]').evaluateAll(inputs => inputs.map(input => input.dataset.cookieOption));
    const fotos = await track.locator('[data-cookie-photo-for]').evaluateAll(slides =>
      slides.map(slide => slide.dataset.cookiePhotoFor.split(' '))
    );
    const ordemDasFotos = fotos.map(([modelo]) => modelo).filter((modelo, index, ids) => index === 0 || ids[index - 1] !== modelo);
    check(ordemDasFotos[0] === opcoes[0]
      && ordemDasFotos.every((modelo, index) => index === 0 || opcoes.indexOf(ordemDasFotos[index - 1]) < opcoes.indexOf(modelo)),
      `${produto.id}: grupos de fotos e opções na mesma ordem`);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${produto.id}: cabe em ${width}px`);
      if (![390, 1440].includes(width)) continue;
      for (const [index, modelos] of fotos.entries()) {
        await track.evaluate((el, slide) => el.scrollTo({ left: el.clientWidth * slide, behavior: 'instant' }), index);
        await esperarFoto(index);
        check(modelos.includes(await modeloAtual()), `${produto.id}: foto ${index + 1} corresponde à opção selecionada a ${width}px`);
      }
      for (const modelo of opcoes) {
        if (await modeloAtual() === modelo) continue;
        await page.locator('label.cookie-option').filter({ has: page.locator(`[data-cookie-option="${modelo}"]`) }).click();
        const propria = fotos.findIndex(([dono]) => dono === modelo);
        const primeira = propria < 0 ? fotos.findIndex(modelos => modelos.includes(modelo)) : propria;
        await esperarFoto(primeira);
        check(await modeloAtual() === modelo, `${produto.id}: trocar opção abre a primeira foto correspondente a ${width}px`);
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${origin}/natal/`);
  await page.locator('[data-product="caneca-mini-chocotone"] .product-open').click();
  await page.locator('#variant-select').selectOption('kit-recheado-caneca-2');
  await page.locator('#flavor-select').selectOption('recheado-prestigio-caneca-2');
  await page.getByRole('link', { name: 'Ver detalhes', exact: true }).click();
  await page.waitForURL(/caneca-mini-chocotone\/\?modelo=kit-recheado-caneca-2&sabor=recheado-prestigio-caneca-2/);
  const recheioVisivel = page.locator('[data-cookie-flavors-for]:visible select');
  const linkPedido = page.locator('[data-cookie-order-link]');
  const textoDoPedido = async () => new URL(await linkPedido.getAttribute('href')).searchParams.get('text');
  check(await recheioVisivel.inputValue() === 'recheado-prestigio-caneca-2', 'A página recebe modelo e recheio do catálogo');
  await page.locator('label.cookie-option').filter({ has: page.locator('[data-cookie-option="kit-recheado-caneca-3"]') }).click();
  const caneca = produtos.find(produto => produto.id === 'caneca-mini-chocotone');
  const escolha = caneca.sabores.find(sabor => sabor.id === 'recheado-prestigio-caneca-3');
  check(await recheioVisivel.inputValue() === escolha.id && (await textoDoPedido()).includes(escolha.referencia), 'Troca de caneca preserva recheio e atualiza pedido');
  await page.getByRole('button', { name: 'Próxima foto' }).click();
  const modeloDaFoto = await modeloAtual();
  const recheioDaFoto = caneca.sabores.find(sabor => sabor.varianteId === modeloDaFoto && sabor.saborId === escolha.saborId);
  check((await textoDoPedido()).includes(recheioDaFoto.referencia), 'Navegar pelas fotos sincroniza o pedido e preserva o recheio compatível');
  const foto = page.locator('[data-cookie-photo-for][aria-current="true"]');
  await foto.focus();
  await page.keyboard.press('Enter');
  const lightbox = page.locator('#natal-photo-lightbox');
  check(await lightbox.isVisible(), 'Foto amplia pelo teclado');
  await page.keyboard.press('Escape');
  check(!(await lightbox.isVisible()) && await foto.evaluate(el => el === document.activeElement), 'Escape fecha a foto e devolve o foco');
  await page.goto(`${origin}/natal/mini-chocotone-corporativo/?modelo=recheado`);
  await esperarFoto(0);
  await foto.click();
  await page.keyboard.press('Escape');
  check(await modeloAtual() === 'recheado', 'Ampliar uma foto compartilhada preserva o modelo escolhido');
  await page.goto(`${origin}/natal/logo-carimbada/`);
  check(await linkPedido.innerText() === 'Pedir orçamento' && (await textoDoPedido()).includes('orçamento'), 'Página corporativa oferece orçamento');
  check(await page.locator('main .fee-note').filter({ hasText: 'R$ 35,00' }).isVisible(), 'Taxa de arte aparece separada do preço');
  check(errors.length === 0, 'Páginas de produto sem erros de JavaScript');
  await page.close();

  const semJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const fallback = await semJs.newPage();
  await fallback.goto(`${origin}/natal/${caneca.id}/`);
  check(await fallback.locator('noscript a[href*="wa.me"]:visible').count() === caneca.sabores.length, 'Todos os recheios podem ser pedidos sem JavaScript');
  await semJs.close();
}

(async () => {
  let browser;
  try {
    const soProdutos = process.argv.includes('--produtos');
    const urlInformada = process.env.NATAL_URL ? new URL(process.env.NATAL_URL).origin : null;
    const servirPrevia = () => servir(executarGerador(data, undefined, { preview: true }));
    browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
    const qa = {
      async newContext(options) { const context = await browser.newContext(options); await context.route('https://**', route => route.abort()); return context; },
      async newPage(options) { const context = await this.newContext(options); return context.newPage(); }
    };
    if (soProdutos) {
      await paginasIndividuais(qa, urlInformada || await servirPrevia());
      console.log(`${checks} verificações DOM das páginas de produto aprovadas.`);
      return;
    }
    if (!process.argv.includes('--chamadas')) {
      const origin = urlInformada || await servir(executarGerador(data));
      for (const ctx of registro) await pagina(qa, ctx, origin);
      await estoque(qa);
      await estados(qa);
      await opcoesNoCelular(qa);
      await paginasIndividuais(qa, await servirPrevia());
    }
    await chamadas(qa);
    console.log(`${checks} verificações DOM/fluxos aprovadas: ${process.argv.includes('--chamadas') ? 'home, 404 e divulgação sazonal' : `${registro.length} rotas, pedidos, relacionados, consentimento, encerramento e divulgação sazonal`}; teclado, responsividade e sem scripts.`);
  } finally {
    await browser?.close(); await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
