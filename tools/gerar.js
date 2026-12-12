/**
 * gerar.js - Gerador estático do site Basilio Bolos
 *
 * Uso:  node tools/gerar.js
 *
 * Lê os arquivos de data/*.json e gera o HTML final de todas as páginas
 * (com preços e textos embutidos, ideal para SEO e rastreadores de IA),
 * além de sitemap.xml e llms.txt.
 *
 * Não tem dependências externas: basta ter Node.js instalado.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const natalAssetsVersion = require('node:crypto').createHash('sha256')
  .update(fs.readFileSync(path.join(ROOT, 'css/natal.css')))
  .update(fs.readFileSync(path.join(ROOT, 'js/natal.js')))
  .digest('hex').slice(0, 12);

const PUBLIC_DIRECTORIES = ['css', 'js', 'assets'];
const PUBLIC_FILES = [
  'manifest.json',
  'browserconfig.xml',
  'favicon.ico',
  'favicon-v2.ico',
  'favicon-v2.svg',
  'favicon-v2-96x96.png',
  'robots.txt',
  'BingSiteAuth.xml',
  'CNAME'
];

function prepareDist() {
  const expectedDist = path.join(ROOT, 'dist');
  if (DIST !== expectedDist || path.basename(DIST) !== 'dist' || path.dirname(DIST) !== ROOT) {
    throw new Error(`Caminho de build inseguro: ${DIST}`);
  }

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
}

function copyPublicDirectory(relPath) {
  const source = path.join(ROOT, relPath);
  const destination = path.join(DIST, relPath);
  if (!fs.existsSync(source)) throw new Error(`Recurso público não encontrado: ${relPath}`);
  const natalDir = path.join(ROOT, 'assets/images/natal') + path.sep;
  fs.cpSync(source, destination, {
    recursive: true,
    filter: file => !file.startsWith(natalDir) || fotosNatal.has(file) || fs.statSync(file).isDirectory()
  });
  console.log('✔', `${relPath}/`);
}

function copyPublicFile(relPath) {
  const source = path.join(ROOT, relPath);
  const destination = path.join(DIST, relPath);
  if (!fs.existsSync(source)) throw new Error(`Arquivo público não encontrado: ${relPath}`);
  fs.copyFileSync(source, destination);
  console.log('✔', relPath);
}

// ---------- Carregamento dos dados ----------
const readJSON = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', file), 'utf8'));

const site = readJSON('site.json');
const produtosData = readJSON('produtos.json');
const produtos = produtosData.produtos;
const produtosNoSitemap = produtos.filter(produto => !produto.url.includes('#'));
const recomendacoes = produtosData.recomendacoes || {};
const produtoPorSlug = new Map(produtos.map((p) => [p.slug, p]));
const campanha = readJSON('campanhas.json');
const natalPreview = process.env.NATAL_PREVIEW === '1';
const natal = readJSON('natal.json');
if (natalPreview) {
  for (const { produtoId, varianteId, substituicoesGaleria = {}, ...capa } of natal.capasPrevia || []) {
    const produto = natal.produtos.find(item => item.id === produtoId);
    const variante = produto?.variantes.find(item => item.id === varianteId);
    if (!variante) throw new Error(`Capa de prévia sem variante: ${produtoId}/${varianteId}`);
    const { imagem, alt, largura, altura, imagemProvisoria, galeria = [] } = variante;
    Object.assign(variante, capa, {
      foto: capa.alt,
      imagemProvisoria: true,
      galeria: [{ imagem, alt, largura, altura, imagemProvisoria }, ...galeria.map(foto => {
        const substituta = substituicoesGaleria[foto.imagem];
        return substituta ? { ...foto, imagem: substituta, imagemProvisoria: true } : foto;
      })]
    });
  }
}
const seoPages = readJSON('seo-pages.json');
const natalCatalogo = require('./natal-catalogo.cjs');
const { seloEsgotado, botaoEsgotado, renderProdutoNatal, renderProdutoNatalDetalhado, renderBiscoitoCarimbado } = require('./natal-paginas-produto.cjs');
// Validar antes de limpar/escrever dist: build rejeitado não produz artefato publicável.
const natalRegistro = natalCatalogo.criarRegistro(natalPreview ? { ...natal, publicado: false } : natal, site);
const natalProductLayouts = new Set((natalPreview ? process.env.NATAL_PRODUCT_LAYOUTS || '' : '').split(',').map(id => id.trim()).filter(Boolean));
const natalPublico = natalPreview ? [] : natalRegistro.filter(ctx => ctx.publico);
const colecao = natalRegistro.find(ctx => ctx.pagina.id === 'colecao');
const produtosComPagina = colecao && (natalPreview || colecao.publico) ? colecao.produtosPrincipais : [];
const rotasDeProduto = new Map(produtosComPagina.map(produto => [produto.id, `/natal/${produto.id}/`]));
const rotasDeColecao = new Set(natalRegistro.map(ctx => ctx.pagina.rota));
for (const rota of rotasDeProduto.values()) {
  if (rotasDeColecao.has(rota)) throw new Error(`Rota de produto de Natal já em uso: ${rota}`);
}
const divulgarNatal = natalCatalogo.divulgacaoAtiva(natal, natalRegistro, { preview: natalPreview });
const estilosDestaquesNatal = divulgarNatal ? '<link rel="stylesheet" href="/css/natal-destaques.css">' : '';
const fotosNatal = new Set();
function registrarFotos(valor) {
  if (typeof valor === 'string' && /^\/?assets\/images\/natal\//.test(valor)) {
    fotosNatal.add(path.join(ROOT, valor));
  } else if (valor && typeof valor === 'object') {
    Object.values(valor).forEach(registrarFotos);
  }
}
for (const ctx of natalRegistro) {
  registrarFotos([ctx.hero, ctx.pagina.seo, ctx.produtos.map(natalCatalogo.produtoPublico)]);
}
if (divulgarNatal) registrarFotos(natal.divulgacao);
const bolos = readJSON('bolos.json');
const bolosRetangulares = readJSON('bolos-retangulares.json');
const doces = readJSON('doces.json');
const topoBolo = bolos.acrescimos.find((a) => a.nome === 'Topos de bolo');
const outrosAcrescimos = bolos.acrescimos.filter((a) => a !== topoBolo);
const outrosAcrescimosBento = outrosAcrescimos.filter(
  (a) => a.nome !== 'Brigadeiros' && a.nome !== 'Frutas'
);
const biscoitos = readJSON('biscoitos.json');
const paginasSimples = [
  biscoitos,
  readJSON('cupcakes.json'),
  readJSON('brownies.json'),
  readJSON('pipoca-gourmet.json')
];

const imagemSocialPadrao = {
  ogImage: `${site.url}/assets/images/hero/hero.jpeg`,
  ogImageAlt: `Seleção de bolos e doces artesanais ${site.nome}`,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1002,
  ogImageHeight: 991
};

const dimensoesImagensSociais = {
  bolos: { type: 'image/webp', width: 800, height: 800 },
  'bento-cake': { type: 'image/webp', width: 720, height: 720 },
  doces: { type: 'image/webp', width: 800, height: 800 },
  cupcakes: { type: 'image/webp', width: 1600, height: 1600 },
  biscoitos: { type: 'image/webp', width: 2048, height: 2048 },
  brownies: { type: 'image/webp', width: 800, height: 800 },
  'pipoca-gourmet': { type: 'image/webp', width: 800, height: 800 }
};

function imagemProduto(slug) {
  const produto = produtoPorSlug.get(slug);
  if (!produto?.imagem) throw new Error(`Produto sem imagem configurada: ${slug}`);
  return produto.imagem;
}

function metadadosImagemSocial(slug) {
  const produto = produtoPorSlug.get(slug);
  if (!produto?.imagem) return imagemSocialPadrao;
  const dimensoes = dimensoesImagensSociais[slug];
  return {
    ogImage: `${site.url}/${produto.imagem}`,
    ogImageAlt: `${produto.titulo} - ${site.nome}`,
    ...(dimensoes ? {
      ogImageType: dimensoes.type,
      ogImageWidth: dimensoes.width,
      ogImageHeight: dimensoes.height
    } : {})
  };
}

// ---------- Helpers ----------
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

/** URL segura para atributos: aceita apenas http(s), com escape de atributo. */
const safeUrl = (u) => {
  const s = String(u == null ? '' : u).trim();
  return /^https?:\/\//i.test(s) ? esc(s) : '#';
};

/** Coordenadas do negócio (fonte única). */
const GEO = site.coordenadas?.estado === 'confirmado' ? site.coordenadas : null;

const money = (n) => 'R$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const moneyCents = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',');

/** Arredonda para o valor terminado em 9 mais próximo (ex.: 244,9 -> 249). */
const round9 = (v) => Math.max(9, Math.round((v + 1) / 10) * 10 - 1);

const temPrecoPorTamanho = (t) => Boolean(t.pesoKg || t.precoReferencia);

/** Calcula o preço de um tamanho, permitindo que um formato reutilize outro. */
const precoTamanhoCalculado = (data, r, t) => {
  const referenciaP = bolos.tamanhos.find((tamanho) => tamanho.id === 'P');
  const faixaP = round9(r.precoKg * (referenciaP?.pesoKg || 1));
  const precosDaPagina = data.precosPorFaixaP?.[faixaP];
  if (precosDaPagina?.[t.nome] != null) return precosDaPagina[t.nome];
  if (t.precoReferencia) {
    const precoReferencia = precosDaPagina?.[t.precoReferencia]
      ?? bolos.precosPorFaixaP?.[faixaP]?.[t.precoReferencia];
    if (precoReferencia != null) return precoReferencia;
    const referencia = bolos.tamanhos.find((tamanho) => tamanho.id === t.precoReferencia);
    return round9(r.precoKg * (referencia?.pesoKg || t.pesoKg || 1));
  }
  return round9(r.precoKg * (t.pesoKg || 0) * (data.fatorPreco || 1));
};

/** Menor preço de bolo por tamanho, calculado de precoKg x pesoKg. */
const minPorTamanho = {};
for (const t of bolos.tamanhos.filter((t) => t.pesoKg)) {
  minPorTamanho[t.id] = Math.min(...bolos.recheios.map((r) => {
    return precoTamanhoCalculado(bolos, r, t);
  }));
}
const minPorTamanhoRetangular = {};
for (const t of bolosRetangulares.tamanhos.filter(temPrecoPorTamanho)) {
  minPorTamanhoRetangular[t.id] = Math.min(...bolos.recheios.map((r) => {
    return precoTamanhoCalculado(bolosRetangulares, r, t);
  }));
}
const bentoPreco = (bolos.tamanhos.find((t) => t.id === 'bento') || {}).precoFixo || 39;

const formatosBolo = [
  {
    id: 'redondo',
    titulo: 'Redondo',
    descricao: 'Do P ao GG, o formato clássico para aniversários e celebrações.',
    fatiasResumo: '10 a 48 fatias',
    icone: 'fa-circle',
    imagem: 'assets/images/formatos/bolo-redondo.webp',
    imagemAlt: 'Foto de um bolo redondo decorado com flores azuis',
    data: bolos,
    tamanhos: bolos.tamanhos.filter((t) => t.pesoKg),
    minimos: minPorTamanho,
    notaTamanhos: bolos.notaTamanhos,
    colunaMedida: 'Diâmetro'
  },
  {
    id: 'retangular',
    titulo: 'Retangular',
    descricao: '17x25cm ou 22x30cm.',
    fatiasResumo: '24 a 44 fatias',
    icone: 'fa-square',
    imagem: 'assets/images/formatos/bolo-retangular.webp',
    imagemAlt: 'Foto de um bolo retangular decorado com chocolate e cerejas douradas',
    data: bolosRetangulares,
    tamanhos: bolosRetangulares.tamanhos.filter((t) => t.id !== 'coracao'),
    minimos: minPorTamanhoRetangular,
    notaTamanhos: bolosRetangulares.notaTamanhos,
    colunaMedida: 'Medidas'
  },
  {
    id: 'coracao',
    titulo: 'Coração',
    descricao: 'Formato especial para celebrar.',
    fatiasResumo: '10 a 14 fatias',
    icone: 'fa-heart',
    imagem: 'assets/images/formatos/bolo-coracao.webp',
    imagemAlt: 'Foto de um bolo em formato de coração decorado com cobertura branca',
    data: bolosRetangulares,
    tamanhos: bolosRetangulares.tamanhos.filter((t) => t.id === 'coracao'),
    minimos: minPorTamanhoRetangular,
    notaTamanhos: bolosRetangulares.notaTamanhos,
    colunaMedida: 'Medidas'
  }
];

const precoMinimoFormato = (formato) => Math.min(...formato.tamanhos.map((t) => formato.minimos[t.id]));
const precoMaximoFormato = (formato) => Math.max(...formato.tamanhos.map((t) => {
  return Math.max(...bolos.recheios.map((r) => precoTamanhoCalculado(formato.data, r, t)));
}));
const minBolosPersonalizados = Math.min(...formatosBolo.map(precoMinimoFormato));
const maxBolosPersonalizados = Math.max(...formatosBolo.map(precoMaximoFormato));
const boloUnificado = {
  slug: 'bolos',
  titulo: 'Bolos personalizados',
  tituloVisivel: 'Bolos de aniversário personalizados',
  tituloCompleto: 'Bolos de aniversário personalizados para cada comemoração',
  subtitulo: bolos.subtitulo,
  imagem: imagemProduto('bolos'),
  precoDestaque: `A partir de ${money(minBolosPersonalizados)}`,
  mensagemWhatsApp: 'Olá! Quero encomendar um bolo personalizado. Podem me ajudar a escolher o formato e montar?'
};

const nomeTamanhoHtml = (t) => t.id === 'coracao'
  ? '<span class="heart-size-name"><span class="sr-only">Coração</span><i class="fa-solid fa-heart heart-size-icon" aria-hidden="true"></i></span>'
  : esc(t.nome);

/** Junta lista em texto humano: "a, b, c e d". */
const joinHuman = (items) => items.length > 1
  ? items.slice(0, -1).join(', ') + ' e ' + items[items.length - 1]
  : (items[0] || '');

/** Resposta da FAQ de preços de bolo, sempre sincronizada com as tabelas calculadas. */
function faqPrecoBolos(comTabela) {
  const iniciaisPorFormato = formatosBolo.map((formato) => `${money(precoMinimoFormato(formato))} no formato ${formato.titulo.toLowerCase()}`);
  const base = `Na ${site.nome}, o bentô cake de 10cm custa a partir de ${money(bentoPreco)}. Os bolos personalizados custam de ${money(minBolosPersonalizados)} a ${money(maxBolosPersonalizados)}; os preços começam em ${joinHuman(iniciaisPorFormato)}. O valor final varia conforme o tamanho e o recheio; ganache e decoração podem ter acréscimo.`;
  return comTabela ? base + ' Veja todos os formatos e preços na página de Bolos personalizados.' : base;
}

/** Resposta curta sobre formatos, tamanhos e rendimento dos bolos. */
function faqFormatosBolos() {
  const formatos = formatosBolo.map((formato) => {
    const medidas = formato.tamanhos.map((t) => t.diametro);
    if (formato.id === 'coracao') return `em formato de coração (${formato.fatiasResumo})`;
    const nome = formato.id === 'redondo' ? 'redondos' : 'retangulares';
    return `${nome} de ${joinHuman(medidas)} (${formato.fatiasResumo})`;
  });
  return `Estão disponíveis bolos ${joinHuman(formatos)}. O número de fatias é uma estimativa e pode variar conforme o corte.`;
}

const waHref = (msg) => `https://wa.me/${site.whatsappNumero}?text=${encodeURIComponent(msg || site.mensagemPadrao)}`;

const waIcon = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';

/** Superfícies de conteúdo: alternância neutra definida pelo guia de UX. */
const surface = (tone) => tone === 'dark' ? 'section-surface-dark' : 'section-surface-light';

/** Extrai o primeiro número de um texto de preço ("A partir de R$ 5" -> 5). */
const primeiroNumero = (texto) => {
  const m = String(texto).replace(/\./g, '').replace(',', '.').match(/(\d+(\.\d+)?)/);
  return m ? Number(m[1]) : null;
};

// ---------- SEO por página ----------
const SEO = {
  home: {
    title: 'Basilio Bolos | Confeitaria em Santo André',
    description: divulgarNatal
      ? `Bolos e doces sob encomenda em Santo André. Conheça o Natal ${natal.ano} da Basilio Bolos, com biscoitos, chocotones e kits. Retirada no Parque das Nações.`
      : 'Bolos de aniversário e doces sob encomenda no Parque das Nações, em Santo André, perto de Santa Terezinha e Vila Curuçá. Peça pelo WhatsApp!'
  },
  bolos: {
    title: 'Bolos de Aniversário em Santo André | Basilio Bolos',
    description: `Bolos de aniversário em Santo André: formatos redondo, coração e retangular, com ${bolos.recheios.length} sabores, ${bolos.massas.length} massas e cobertura de chantilly ou ganache. Peça pelo WhatsApp!`
  },
  'bento-cake': {
    title: 'Bentô Cake em Santo André | Basilio Bolos',
    description: `Bentô cake em Santo André a partir de R$ ${bentoPreco}: bolo individual de 10cm, com ${bolos.recheiosBento.length} sabores e decoração personalizada. Peça pelo WhatsApp!`
  },
  doces: {
    title: 'Doces para Festa em Santo André | Basilio Bolos',
    description: 'Doces para festa em Santo André: cento a partir de R$ 189 e doces premium a partir de R$ 3,20. Escolha os sabores e peça pelo WhatsApp.'
  },
  biscoitos: {
    title: `${biscoitos.tituloCompleto} | ${site.nome}`,
    description: biscoitos.descricaoSeo
  },
  cupcakes: {
    title: 'Cupcakes Decorados em Santo André | Basilio Bolos',
    description: 'Cupcakes recheados e decorados em Santo André: unidade R$ 13, caixa com 2 por R$ 24 ou caixa com 6 por R$ 66. Chantilly sem acréscimo ou pasta americana conforme a complexidade.'
  },
  brownies: {
    title: 'Brownies Artesanais em Santo André | Basilio Bolos',
    description: 'Brownies artesanais em Santo André: marmitinhas a partir de R$ 12 e caixa de bites por R$ 48. Encomende pelo WhatsApp!'
  },
  'pipoca-gourmet': {
    title: 'Pipoca Gourmet em Santo André | Basilio Bolos',
    description: 'Pipoca gourmet em Santo André a partir de R$ 15 (100g), nos sabores chocolate e leite ninho. Pacotes de até 500g e versões para lembrancinhas.'
  }
};

// ---------- Componentes de layout ----------
function head({ seo, canonical, jsonLd, ogType = 'website', robots = 'index, follow', usaSwiper = false, comEstilosDestaques = false, ogImage, ogImageAlt, ogImageType, ogImageWidth, ogImageHeight }) {
  const socialImage = ogImage
    ? { ogImage, ogImageAlt, ogImageType, ogImageWidth, ogImageHeight }
    : imagemSocialPadrao;
  const socialImageTags = [
    `  <meta property="og:image" content="${esc(socialImage.ogImage)}" />`,
    socialImage.ogImageAlt ? `  <meta property="og:image:alt" content="${esc(socialImage.ogImageAlt)}" />` : '',
    socialImage.ogImageType ? `  <meta property="og:image:type" content="${esc(socialImage.ogImageType)}" />` : '',
    socialImage.ogImageWidth != null ? `  <meta property="og:image:width" content="${esc(socialImage.ogImageWidth)}" />` : '',
    socialImage.ogImageHeight != null ? `  <meta property="og:image:height" content="${esc(socialImage.ogImageHeight)}" />` : ''
  ].filter(Boolean).join('\n');
  // </script> não é escapado por JSON.stringify; < vira < (válido em JSON, seguro em script)
  const safeLd = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
  const ldScripts = (jsonLd || []).map((obj) => `  <script type="application/ld+json">\n${safeLd(obj).split('\n').map((l) => '  ' + l).join('\n')}\n  </script>`).join('\n');
  const swiperCss = usaSwiper ? '\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css">' : '';
  return `<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="facebook-domain-verification" content="je4rmli8qrjcfqhelsv4yz707eji10" />
  <title>${esc(seo.title)}</title>
  <meta name="description" content="${esc(seo.description)}" />
  <meta name="robots" content="${esc(robots)}" />
  <meta name="author" content="${esc(site.nome)}" />
  <meta name="geo.region" content="BR-SP" />
  <meta name="geo.placename" content="Santo André" />
  ${GEO ? `<meta name="geo.position" content="${GEO.lat};${GEO.lng}" />` : ''}
  ${GEO ? `<meta name="ICBM" content="${GEO.lat}, ${GEO.lng}" />` : ''}
  <link rel="canonical" href="${site.url}${canonical}" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:title" content="${esc(seo.title)}" />
  <meta property="og:description" content="${esc(seo.description)}" />
  <meta property="og:url" content="${site.url}${canonical}" />
  <meta property="og:site_name" content="${esc(site.nome)}" />
${socialImageTags}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(seo.title)}" />
  <meta name="twitter:description" content="${esc(seo.description)}" />
  <meta name="twitter:image" content="${esc(socialImage.ogImage)}" />
${socialImage.ogImageAlt ? `  <meta name="twitter:image:alt" content="${esc(socialImage.ogImageAlt)}" />` : ''}
  <meta name="twitter:site" content="@basiliobolos" />
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon-v2-96x96.png">
  <link rel="icon" href="/favicon-v2.ico">
  <link rel="icon" type="image/svg+xml" href="/favicon-v2.svg">
  <link rel="manifest" href="/manifest.json" />
  <link rel="shortcut icon" href="/favicon-v2.ico" />
  <meta name="theme-color" content="#54382F" />
  <meta name="msapplication-TileColor" content="#54382F" />
  <meta name="msapplication-config" content="/browserconfig.xml" />

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://cdn.jsdelivr.net">
  <link rel="preconnect" href="https://cdnjs.cloudflare.com">

  <link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@300;400;600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />${swiperCss}
  <link rel="stylesheet" href="/css/styles.css">
  ${comEstilosDestaques ? estilosDestaquesNatal : ''}
${ldScripts}
</head>`;
}

function navbar(active, { icon: renderIcon, nativeDropdown = false, message, closed = false } = {}) {
  const showNatal = (natalPreview ? natalRegistro : natalPublico).some(ctx => ctx.pagina.rota === '/natal/');
  const isProductPage = produtos.some((p) => p.slug === active);
  const glyph = (name, fa) => renderIcon ? renderIcon(name) : `<i class="fa-solid fa-${fa}" aria-hidden="true"></i>`;
  const item = (href, label, slug) => `
          <li class="nav-item">
            <a class="nav-link${slug && active === slug ? ' active' : ''}" href="${href}"${slug && active === slug ? ' aria-current="page"' : ''}>${label}</a>
          </li>`;
  const dropdownItems = produtos.map((p) => `
              <li><a class="dropdown-item${active === p.slug ? ' active' : ''}" href="/${esc(p.url)}"${active === p.slug ? ' aria-current="page"' : ''}>${esc(p.titulo)}</a></li>`).join('');
  return `
  <nav id="mainNav" class="navbar navbar-expand-lg navbar-light fixed-top navbar-glass" aria-label="Navegação principal">
    <div class="container">
      <a class="navbar-brand fw-bold d-flex align-items-center gap-2" href="/">
        <img src="/assets/images/brand/logo.jpeg" alt="Logo ${esc(site.nome)}" class="brand-icon" width="34" height="34" loading="eager" decoding="async">
        <span class="brand-text">${esc(site.nome)}</span>
      </a>
      <button class="navbar-toggler border-0" type="button" data-menu-toggle
              aria-controls="navbarContent" aria-expanded="false" aria-label="Abrir menu">
        ${renderIcon ? renderIcon('menu') : '<span class="navbar-toggler-icon"></span>'}
      </button>
      <div class="navbar-collapse" id="navbarContent" data-menu-panel>
        <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center gap-lg-1">${item('/#hero', `${glyph('home', 'home')} Início`, active === 'home' ? 'home' : null)}
          <li class="nav-item dropdown">
            <${nativeDropdown ? 'button type="button"' : 'a href="/#produtos" role="button"'} class="nav-link dropdown-toggle${isProductPage ? ' active' : ''}" id="produtosDropdown" ${nativeDropdown ? 'data-natal-dropdown aria-controls="product-links"' : 'data-bs-toggle="dropdown"'} aria-expanded="false">
              ${glyph('cake', 'cake-candles')} Produtos ${renderIcon ? renderIcon('chevron') : ''}
            </${nativeDropdown ? 'button' : 'a'}>
            <ul class="dropdown-menu" id="product-links" aria-labelledby="produtosDropdown">${dropdownItems}
            </ul>
          </li>${showNatal ? item('/natal/', `${glyph('gift', 'gift')} Natal`, 'natal') : ''}${item('/#sobre', `${glyph('heart', 'heart')} Sobre`)}${item('/#contato', `${glyph('mail', 'envelope')} Contato`)}
          <li class="nav-item ms-lg-2">
            <a class="btn btn-sm btn-whatsapp" href="${waHref(message)}" target="_blank" rel="noopener" data-track="nav">
              ${waIcon} ${closed ? 'Fale com a gente' : 'Fazer Pedido'}
            </a>
          </li>
        </ul>
      </div>
    </div>
  </nav>`;
}

function footer({ pinIcon = '<i class="fa-solid fa-location-dot"></i>' } = {}) {
  return `
  <footer class="py-4 footer-gradient">
    <div class="container footer-bar d-flex justify-content-between align-items-center">
      <div class="footer-note">
        <span>© <span id="anoAtual">2026</span> ${esc(site.nome)} · Confeitaria artesanal em Santo André/SP</span>
        <span class="footer-legal-links">
          <a href="/privacidade/">Privacidade e cookies</a>
          <button type="button" class="footer-privacy-button" data-privacy-settings>Preferências de cookies</button>
        </span>
      </div>
      <div class="d-flex gap-3 social-links">
        <a href="${safeUrl(site.social.instagram)}" class="social-link" aria-label="Instagram" target="_blank" rel="noopener"><i class="fa-brands fa-instagram"></i></a>
        <a href="${safeUrl(site.social.facebook)}" class="social-link" aria-label="Facebook" target="_blank" rel="noopener"><i class="fa-brands fa-facebook"></i></a>
        <a href="${safeUrl(site.social.tiktok)}" class="social-link" aria-label="TikTok" target="_blank" rel="noopener"><i class="fa-brands fa-tiktok"></i></a>
        <a href="${waHref()}" target="_blank" rel="noopener" aria-label="WhatsApp" class="social-link"><i class="fa-brands fa-whatsapp"></i></a>
        <a href="${safeUrl(site.endereco.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="social-link" aria-label="Ver endereço no Google Maps">${pinIcon}</a>
      </div>
    </div>
  </footer>`;
}

function waFloat(message) {
  return `
  <a href="${waHref(message)}" target="_blank" rel="noopener" class="whatsapp-float" aria-label="Fale conosco no WhatsApp" data-track="float">
    ${waIcon}
    <span class="pulse-ring"></span>
  </a>`;
}

const scripts = (usaSwiper = false) => `
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>${usaSwiper ? '\n  <script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>' : ''}
  <script src="/js/app.js"></script>`;

function privacyBanner() {
  return `
  <aside class="privacy-banner" data-privacy-banner aria-labelledby="privacy-banner-title" aria-describedby="privacy-banner-description" aria-hidden="true" hidden>
    <div class="privacy-banner-inner">
      <div class="privacy-banner-copy">
        <p id="privacy-banner-title" class="privacy-banner-title">Cookies</p>
        <p id="privacy-banner-description">Usamos cookies. <a href="/privacidade/">Saiba mais</a>.</p>
      </div>
      <div class="privacy-banner-actions">
        <button type="button" class="btn privacy-button privacy-button-secondary" data-privacy-reject>Recusar cookies</button>
        <button type="button" class="btn privacy-button privacy-button-primary" data-privacy-accept>Aceitar cookies</button>
      </div>
    </div>
  </aside>`;
}

function layout({ seo, canonical, active, jsonLd, body, usaSwiper = false, ogType = active === 'home' ? 'website' : 'product', robots = 'index, follow', minimal = false, ogImage, ogImageAlt, ogImageType, ogImageWidth, ogImageHeight }) {
  return `<!doctype html>
<html lang="pt-BR">
${head({ seo, canonical, jsonLd, ogType, robots: natalPreview ? 'noindex, nofollow' : robots, usaSwiper, comEstilosDestaques: active === 'home' || minimal, ogImage, ogImageAlt, ogImageType, ogImageWidth, ogImageHeight })}
<body>
  <a class="skip-link" href="#conteudoPrincipal">Pular para o conteúdo principal</a>
${navbar(active)}
  <main id="conteudoPrincipal" tabindex="-1">
${body}
  </main>
${minimal ? '' : footer()}
${minimal ? '' : waFloat()}
${minimal ? '' : privacyBanner()}
${scripts(usaSwiper)}
</body>
</html>
`;
}

// ---------- Blocos reutilizáveis ----------
function breadcrumb(items) {
  const lis = items.map((it, i) => it.url
    ? `<li class="breadcrumb-item"><a href="${it.url}">${esc(it.nome)}</a></li>`
    : `<li class="breadcrumb-item active" aria-current="page">${esc(it.nome)}</li>`).join('\n        ');
  return `
    <nav aria-label="Você está em" class="breadcrumb-nav">
      <ol class="breadcrumb">
        ${lis}
      </ol>
    </nav>`;
}

function pageHero(data, seo) {
  const tituloHero = data.tituloVisivel || data.tituloCompleto;
  return `
    <header class="page-hero page-hero--with-image" style="--hero-image:url('/${esc(data.imagem)}')">
      <div class="container">
        ${breadcrumb([{ nome: 'Início', url: '/' }, { nome: data.titulo }])}
        <div class="row align-items-center g-4">
          <div class="col-lg-7">
            <h1 class="page-hero-title">${esc(tituloHero)}</h1>
            <p class="page-hero-subtitle">${esc(data.subtitulo)}</p>
            <p class="page-hero-price">${esc(data.precoDestaque)}</p>
          </div>
          <div class="col-lg-5 text-center">
            <div class="page-hero-image">
              <img src="/${esc(data.imagem)}" alt="${esc(tituloHero)} em Santo André - ${esc(site.nome)}" loading="eager" fetchpriority="high" decoding="async" width="600" height="600">
            </div>
          </div>
        </div>
      </div>
    </header>`;
}

function ctaBand(data) {
  const ctaTitle = data.slug === 'bolos'
    ? 'Peça seu bolo'
    : `Pronto para encomendar ${data.titulo.toLowerCase()}?`;
  const ctaText = data.slug === 'bolos'
    ? 'Retirada em Santo André.'
    : 'Atendemos Santo André e região com retirada no local.';
  const boloOrderAttrs = data.slug === 'bolos'
    ? ` data-bolo-order data-bolo-order-base="${esc(data.mensagemWhatsApp)}"`
    : '';
  return `
    <section class="cta-band" aria-label="Faça sua encomenda">
      <div class="container text-center">
        <h2 class="cta-band-title">${esc(ctaTitle)}</h2>
        <p class="cta-band-text">${esc(ctaText)}</p>
        <a href="${waHref(data.mensagemWhatsApp)}" class="btn btn-lg cta-band-btn" target="_blank" rel="noopener" data-track="cta-band"${boloOrderAttrs}>
          ${waIcon} Pedir pelo WhatsApp
        </a>
      </div>
    </section>`;
}

function topoBoloSection({ compact = false, tone = 'dark' } = {}) {
  if (!topoBolo) return '';
  const sectionClass = ' section-topo';
  const titulo = compact ? 'Topo personalizado' : 'Topo de bolo personalizado';
  const status = compact ? 'À parte' : 'Cobrado à parte';
  const nota = compact
    ? `${topoBolo.preco} · conforme modelo e tema.`
    : `${topoBolo.preco}, conforme o modelo e o tema.`;
  return `
    <section class="py-5 ${surface(tone)}${sectionClass}" aria-labelledby="topo-bolo-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="topo-bolo-title" class="section-badge-title">Topo de bolo</h2>
        </div>
        <div class="topo-bolo-destaque" role="note" aria-label="Topo de bolo cobrado à parte">
          <div class="topo-bolo-destaque-icon"><i class="fa-solid fa-cake-candles" aria-hidden="true"></i></div>
          <div class="topo-bolo-destaque-content">
            <h3>${titulo}</h3>
            <p class="topo-bolo-destaque-status">${status}</p>
            <p class="topo-bolo-destaque-note">${esc(nota)}</p>
          </div>
        </div>
      </div>
    </section>`;
}

function policiesSection({ tone = 'dark' } = {}) {
  const p = site.politicas;
  const items = [
    { icon: 'fa-calendar-check', titulo: 'Antecedência', texto: p.antecedencia },
    { icon: 'fa-circle-check', titulo: 'Confirmação', texto: p.confirmacao },
    { icon: 'fa-money-bill-wave', titulo: 'Pagamento', texto: p.pagamento },
    { icon: 'fa-bag-shopping', titulo: 'Retirada', texto: p.retirada }
  ];
  return `
    <section class="py-5 ${surface(tone)} section-policies" aria-labelledby="info-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="info-title" class="section-badge-title">Informações importantes</h2>
        </div>
        <div class="row g-4">
          ${items.map((it) => `
          <div class="col-md-6 col-lg-3">
            <div class="info-card">
              <i class="fa-solid ${it.icon}" aria-hidden="true"></i>
              <h3>${esc(it.titulo)}</h3>
              <p>${esc(it.texto)}</p>
            </div>
          </div>`).join('')}
        </div>
        <p class="text-center mt-4 mb-0 info-address">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          Retiradas em <strong>${esc(site.endereco.rua)} - ${esc(site.endereco.bairro)}, ${esc(site.endereco.cidade)}/${esc(site.endereco.uf)}</strong>, com horário marcado · ${esc(site.horario)}
        </p>
      </div>
     </section>`;
}

function faqSection(faq, { tone = 'light' } = {}) {
  if (!faq || !faq.length) return '';
  return `
    <section class="py-5 ${surface(tone)} section-faq" aria-labelledby="faq-title">
      <div class="container faq-container">
        <div class="section-header text-center mb-4">
          <h2 id="faq-title" class="section-badge-title">Perguntas frequentes</h2>
        </div>
        <div class="faq-list">
          ${faq.map((f) => `
          <details class="faq-item">
            <summary>${esc(f.q)}</summary>
            <p>${esc(f.a)}</p>
          </details>`).join('')}
        </div>
      </div>
    </section>`;
}

function relatedSection(currentSlug, { tone = 'dark' } = {}) {
  const outros = (recomendacoes[currentSlug] || [])
    .map((slug) => produtoPorSlug.get(slug))
    .filter((p) => p && p.slug !== currentSlug)
    .slice(0, 4);
  const listaId = `lista-relacionados-${currentSlug}`;
  const relacionadosIniciais = outros.slice(0, 3);
  const relacionadosRestantes = outros.slice(3);
  const compactCards = currentSlug !== 'bolos';
  return `
    <section class="py-5 ${surface(tone)} section-related" aria-labelledby="rel-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="rel-title" class="section-badge-title">Você também vai gostar</h2>
        </div>
        <div id="${esc(listaId)}" class="prod-grid" data-lista-relacionados>
          ${relacionadosIniciais.map((p) => prodCard(p, { compact: compactCards })).join('\n          ')}
          ${relacionadosRestantes.map((p) => prodCard(p, { extra: true, compact: compactCards })).join('\n          ')}
        </div>
        <div class="text-center mt-4">
          <a href="/#produtos" class="btn btn-lg page-hero-btn-secondary">Ver mais produtos <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
        </div>
      </div>
    </section>`;
}

function prodCard(p, { extra = false, compact = false } = {}) {
  const descricao = compact ? (p.descricaoCurta || p.descricao) : p.descricao;
  return `<a class="prod-card${extra ? ' produto-extra' : ''}"${extra ? ' data-produto-extra hidden' : ''} href="/${esc(p.url)}">
            <div class="prod-card-image" style="--media-image:url(/${esc(p.imagem)})">
              <img src="/${esc(p.imagem)}" alt="${esc(p.titulo)} em Santo André - ${esc(site.nome)}" loading="lazy" decoding="async" width="400" height="300">
            </div>
            <div class="prod-card-body">
              <h3>${esc(p.titulo)}</h3>
              <p class="prod-card-desc">${esc(descricao)}</p>
              <p class="prod-card-price">${esc(p.precoDestaque)}</p>
              <span class="prod-card-link">Ver detalhes e preços <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
            </div>
          </a>`;
}

// ---------- JSON-LD ----------
function localBusinessLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    '@id': `${site.url}/#organization`,
    name: site.nome,
    alternateName: 'Basilio Bolos Confeitaria',
    url: `${site.url}/`,
    logo: { '@type': 'ImageObject', url: `${site.url}/assets/images/brand/logo.jpeg` },
    image: [`${site.url}/assets/images/hero/hero.jpeg`],
    description: site.descricao,
    telephone: `+${site.whatsappNumero}`,
    contactPoint: [{
      '@type': 'ContactPoint',
      telephone: `+${site.whatsappNumero}`,
      contactType: 'customer service',
      availableLanguage: ['Portuguese']
    }],
    priceRange: '$$',
    paymentAccepted: 'Dinheiro, Pix, Cartão de débito e crédito',
    currenciesAccepted: 'BRL',
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.endereco.rua,
      addressLocality: site.endereco.cidade,
      addressRegion: site.endereco.uf,
      postalCode: site.endereco.cep,
      addressCountry: 'BR',
      addressNeighborhood: site.endereco.bairro
    },
    ...(GEO ? { geo: { '@type': 'GeoCoordinates', latitude: GEO.lat, longitude: GEO.lng } } : {}),
    ...((site.horariosEspeciais || []).length ? { specialOpeningHoursSpecification: site.horariosEspeciais.map(h => ({ '@type': 'OpeningHoursSpecification', validFrom: h.data, validThrough: h.data, ...(h.fechado ? {} : { opens: h.abre, closes: h.fecha }) })) } : {}),
    areaServed: [
      { '@type': 'City', name: 'Santo André' },
      ...site.bairrosAtendidos.map((b) => ({ '@type': 'Neighborhood', name: b, containedIn: 'Santo André, SP' }))
    ],
    openingHoursSpecification: site.horarioSchema.map((periodo) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: periodo.dayOfWeek,
      opens: periodo.opens,
      closes: periodo.closes
    })),
    hasMap: site.endereco.mapsUrl,
    sameAs: [site.social.instagram, site.social.facebook, site.social.tiktok],
    servesCuisine: 'Confeitaria'
  };
}

function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: `${site.url}/`,
    name: site.nome,
    description: site.descricao,
    inLanguage: 'pt-BR',
    publisher: { '@id': `${site.url}/#organization` }
  };
}

function faqLd(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };
}

function breadcrumbLd(pageTitle, pageUrl) {
  const items = Array.isArray(pageTitle) ? pageTitle : [{ nome: 'Início', url: '/' }, { nome: pageTitle, url: pageUrl }];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.nome, item: new URL(it.url, `${site.url}/`).href }))
  };
}

function productLd(data, url, lowPrice, highPrice, extra = {}) {
  const productUrl = `${site.url}/${url}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${productUrl}#webpage`,
    name: `${data.tituloCompleto} | ${site.nome}`,
    description: data.subtitulo,
    url: productUrl,
    image: [`${site.url}/${data.imagem}`],
    isPartOf: { '@id': `${site.url}/#website` },
    about: { '@id': `${site.url}/#organization` }
  };
}

// ---------- Página inicial ----------
function natalGiftIcon(size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${require('./lucide-icons').gift}</svg>`;
}
function chamadaNatal(titulo = 'Veja outros itens de Natal') {
  const info = natal.divulgacao;
  const cards = (info.destaques || []).map(ref => {
    const item = colecao.itensPrincipais.find(({ produto, variante }) => produto.id === ref.produtoId && variante.id === ref.varianteId);
    if (!item) return '';
    const { produto: p, variante: v } = item;
    const url = `/natal/#${natalCatalogo.ancoraVersao(p, v)}`;
    const foto = v.galeria?.find(extra => extra.imagem && extra.imagem === ref.imagem) || v;
    const media = foto.imagem
      ? `<img src="${esc(foto.imagem)}" alt="${esc(foto.alt || v.referencia)}" width="${Number(foto.largura) || 800}" height="${Number(foto.altura) || 800}" loading="lazy" decoding="async">`
      : `<span class="natal-feature-placeholder">${natalGiftIcon(40)}<span>Foto em breve</span></span>`;
    return `<a class="natal-feature" href="${esc(url)}" data-feature-product="${esc(p.id)}" data-feature-variant="${esc(v.id)}"><div class="natal-feature-media">${media}${p.esgotado ? seloEsgotado : ''}</div><div class="natal-feature-copy"><h3>${esc(ref.titulo || v.referencia)}</h3><span class="natal-feature-action" aria-hidden="true">→</span></div></a>`;
  }).join('');
  return `<section class="natal-callout" id="natal-em-destaque" data-natal-promotion data-natal-until="${esc(info.fimExclusivo)}" aria-labelledby="natal-callout-title">
    <div class="container"><div class="natal-callout-card">
      <div class="natal-callout-copy"><div><p class="natal-callout-eyebrow">${esc(info.eyebrow)}</p>
        <h2 id="natal-callout-title">${esc(titulo)}</h2><p class="natal-callout-description">${esc(info.descricao)}</p></div>
        <a class="natal-callout-button" href="/natal/">${esc(info.botao)} <span aria-hidden="true">→</span></a>
      </div><div class="natal-feature-grid">${cards}</div>
    </div></div>
  </section>`;
}
function renderHome() {
  const faqHome = [
    { q: 'Onde fica a Basilio Bolos e quais bairros de Santo André vocês atendem?', a: `A ${site.nome} fica na ${site.endereco.rua} - ${site.endereco.bairro}, ${site.endereco.cidade}/${site.endereco.uf}. Atendemos principalmente ${site.bairrosAtendidos.join(', ')} e toda a região do ABC.` },
    { q: 'Como encomendar um bolo ou doce em Santo André?', a: `Peça pelo WhatsApp informando o produto, a quantidade ou o tamanho e a data do evento. Trabalhamos sob encomenda com pelo menos 3 dias úteis de antecedência; enviamos o orçamento e confirmamos a disponibilidade.` },
    { q: 'Vocês fazem bolos, doces e lembrancinhas personalizados para festas?', a: 'Sim. A Basilio Bolos personaliza bolos, doces, biscoitos, cupcakes, pipoca gourmet e kits conforme o tema. Envie a referência, a quantidade e a data pelo WhatsApp para receber uma proposta.' },
    { q: 'A Basilio Bolos tem loja física ou faz entrega em Santo André?', a: `Não temos loja aberta ao público nem fazemos entregas próprias. A retirada é feita na ${site.endereco.rua} - ${site.endereco.bairro}, ${site.endereco.cidade}/${site.endereco.uf}, com horário marcado. Horários de retirada: ${site.horario.toLowerCase()}. Também é possível enviar Uber/99 por conta e responsabilidade do cliente.` },
    { q: 'Quanto custa um bolo de aniversário na Basilio Bolos?', a: faqPrecoBolos(true) }
  ];

  const campanhaAtiva = campanha && campanha.ativo && Array.isArray(campanha.produtos) && campanha.produtos.length;

  const campanhaSection = campanhaAtiva ? `
    <section id="campanhas" class="py-5 ${surface('light')} section-campaign" aria-labelledby="campanha-title">
      <div class="container">
        <div class="section-header">
          <p class="section-eyebrow">Campanha em destaque</p>
          <h2 id="campanha-title" class="mb-3">${esc(campanha.campanha)}</h2>
          <p class="mb-4 section-support">${esc(campanha.descricao)}</p>
        </div>
        <div class="carousel-container">
          <div class="swiper-button-prev"></div>
          <div class="carousel-wrapper">
            <div class="swiper campSwiper">
              <div class="swiper-wrapper">
                ${campanha.produtos.map((prod) => `
                <div class="swiper-slide">
                  <article class="flip-card">
                    <div class="flip-inner">
                      <div class="flip-front">
                        <div class="card-image-wrapper" style="--media-image:url(/${esc(prod.imagem)})">
                          <img src="/${esc(prod.imagem)}" alt="${esc(prod.titulo)}" loading="lazy" decoding="async" width="400" height="240">
                        </div>
                        <div class="card-content">
                          <h3 class="h5">${esc(prod.titulo)}</h3>
                          <p class="card-description">${esc(prod.descricao)}</p>
                          <p class="price">${esc(prod.valor)}</p>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>`).join('')}
              </div>
            </div>
          </div>
          <div class="swiper-button-next"></div>
          <div class="swiper-pagination"></div>
        </div>
      </div>
    </section>` : '';

  const body = `
    <header id="hero" class="hero-surface">
      <div class="container">
        <div class="row align-items-center g-4">
          <div class="col-lg-6 hero-copy">
            ${divulgarNatal ? `<p class="hero-natal-eyebrow" data-natal-promotion data-natal-until="${esc(natal.divulgacao.fimExclusivo)}">${natalGiftIcon(18)} ${esc(natal.divulgacao.heroEyebrow)}</p>` : ''}
            <h1 class="display-4 fw-bold hero-title">${esc(site.nome)}</h1>
            <p class="hero-subtitle">${esc(site.slogan)} · Bolos de aniversário e confeitaria artesanal em Santo André/SP</p>
            <div class="hero-cta-stack">
              <a href="${waHref()}" class="btn btn-lg hero-cta-primary" target="_blank" rel="noopener" data-track="hero">
                ${waIcon} Fazer Pedido
              </a>
              <a href="#produtos" class="btn btn-lg hero-cta-secondary">Ver Produtos</a>
              ${divulgarNatal ? `<a href="/natal/" class="btn btn-lg hero-natal-cta" data-natal-promotion data-natal-until="${esc(natal.divulgacao.fimExclusivo)}"><svg class="lucide lucide-tree-pine" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${require('./lucide-icons').tree}</svg> ${esc(natal.divulgacao.botaoHero)}</a>` : ''}
            </div>
          </div>
          <div class="col-lg-6 hero-visual-wrapper">
            <div class="hero-visual" aria-hidden="true">
              ${divulgarNatal ? `<img class="hero-natal-logo" data-natal-promotion data-natal-until="${esc(natal.divulgacao.fimExclusivo)}" src="${esc(natal.divulgacao.logo.imagem)}" alt="" loading="eager" fetchpriority="high" decoding="async" width="${natal.divulgacao.logo.largura}" height="${natal.divulgacao.logo.altura}">` : ''}
              <img class="hero-default-logo" src="/assets/images/hero/hero-circle.png" alt="" loading="${divulgarNatal ? 'lazy' : 'eager'}"${divulgarNatal ? '' : ' fetchpriority="high"'} decoding="async" width="502" height="497">
            </div>
          </div>
        </div>
      </div>
      <div class="hero-decoration"></div>
    </header>
${divulgarNatal ? chamadaNatal(natal.divulgacao.titulo) : ''}
${campanhaSection}
    <section id="produtos" class="py-5 ${surface(campanhaAtiva ? 'dark' : 'light')}">
      <div class="container">
        <div class="section-header text-center mb-5">
          <h2 class="section-badge-title">Nossos Produtos</h2>
          <p class="mb-4 lead mx-auto section-support">
            Escolha um produto para consultar opções, preços e condições de encomenda.
          </p>
        </div>
        <div id="lista-produtos" class="prod-grid prod-grid-home">
          ${produtos.map((p) => prodCard(p, { compact: true })).join('\n          ')}
        </div>
      </div>
    </section>

    <section id="sobre" class="py-5 ${surface(campanhaAtiva ? 'light' : 'dark')}">
      <div class="container sobre-container">
        <div class="section-header text-center mb-5">
          <h2 class="section-badge-title">Nossa História</h2>
        </div>
        <div class="row align-items-center g-5 sobre-grid">
          <div class="col-lg-5 text-center sobre-image">
            <div class="image-frame">
              <img src="/assets/images/sobre/fundadoras.jpeg" class="img-fluid" alt="Fundadoras da ${esc(site.nome)}, confeitaria artesanal de Santo André" width="1024" height="1024" loading="lazy" decoding="async">
            </div>
          </div>
          <div class="col-lg-7 sobre-text">
            <p class="lead">
              A <strong>${esc(site.nome)}</strong> nasceu há <strong>10 anos</strong>, em Santo André, com o propósito de transformar momentos em doces memórias.
              Com paixão, estudo e dedicação, hoje oferecemos uma confeitaria artesanal especializada, com produtos altamente
              personalizáveis, feitos com carinho e atenção aos detalhes.
            </p>
            <p>
              Nosso prazer é fazer parte dos melhores momentos das pessoas, mesmo que nos bastidores: alegrar e adoçar histórias,
              uma encomenda por vez.
            </p>
            <div class="sobre-features mt-4">
              <div class="feature-item">
                <i class="fa-solid fa-heart" aria-hidden="true"></i>
                <div>
                  <strong>100% Artesanal</strong>
                  <span>Feito com amor e ingredientes selecionados</span>
                </div>
              </div>
              <div class="feature-item">
                <i class="fa-solid fa-star" aria-hidden="true"></i>
                <div>
                  <strong>10 Anos de Tradição</strong>
                  <span>Experiência e dedicação em cada receita</span>
                </div>
              </div>
              <div class="feature-item">
                <i class="fa-solid fa-cake-candles" aria-hidden="true"></i>
                <div>
                  <strong>Personalização Total</strong>
                  <span>Seu pedido exatamente como você imaginou</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
${faqSection(faqHome, { tone: campanhaAtiva ? 'dark' : 'light' })}

    <section id="contato" class="py-5 section-cta-contact" aria-labelledby="contato-title">
      <div class="container">
        <div class="section-header text-center mb-5">
          <h2 id="contato-title" class="section-badge-title-dark">Fale com a gente</h2>
          <p class="lead text-center mx-auto section-support">
            Escolha um canal para tirar dúvidas ou fazer sua encomenda.
          </p>
        </div>

        <div class="row g-4 justify-content-center mb-5">
          <div class="col-md-4">
            <a href="${waHref()}" class="contact-card" target="_blank" rel="noopener" data-track="contato">
              <div class="contact-icon"><i class="fa-brands fa-whatsapp"></i></div>
              <h3 class="h4">WhatsApp</h3>
              <p>${esc(site.telefoneDisplay)}</p>
              <span class="contact-arrow">→</span>
            </a>
          </div>
          <div class="col-md-4">
            <a href="${safeUrl(site.social.instagram)}" class="contact-card" target="_blank" rel="noopener">
              <div class="contact-icon"><i class="fa-brands fa-instagram"></i></div>
              <h3 class="h4">Instagram</h3>
              <p>@basiliobolos</p>
              <span class="contact-arrow">→</span>
            </a>
          </div>
          <div class="col-md-4">
            <a href="${safeUrl(site.endereco.mapsUrl)}" class="contact-card" target="_blank" rel="noopener">
              <div class="contact-icon"><i class="fa-solid fa-location-dot"></i></div>
              <h3 class="h4">Localização</h3>
              <p>Ver no mapa</p>
              <span class="contact-arrow">→</span>
            </a>
          </div>
        </div>

        <div class="text-center">
          <address class="contact-address-modern" aria-label="Endereço físico">
             <h3 class="h5 contact-address-title">
               <i class="fa-solid fa-map-marker-alt" aria-hidden="true"></i> Nosso Endereço
             </h3>
             <p class="contact-address-text">
               ${esc(site.endereco.rua)} <span class="d-none d-md-inline">·</span><br class="d-md-none"> ${esc(site.endereco.bairro)}<br>
               ${esc(site.endereco.cidade)}/${esc(site.endereco.uf)} · CEP ${esc(site.endereco.cep)}
             </p>
             <p class="contact-address-hours">
               <i class="fa-regular fa-clock" aria-hidden="true"></i> Retiradas: ${esc(site.horario)}
            </p>
          </address>
        </div>
      </div>
    </section>`;

  const jsonLd = [
    localBusinessLd(),
    websiteLd(),
    faqLd(faqHome),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Produtos da Basilio Bolos',
      itemListElement: produtos.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.titulo,
        url: `${site.url}/${p.url}`
      }))
    }
  ];

  return layout({ seo: SEO.home, canonical: '/', active: 'home', jsonLd, body, usaSwiper: campanhaAtiva });
}

// ---------- Página unificada de Bolos ----------
function renderBolos(initialFormat = 'redondo') {
  const formatoInicial = formatosBolo.some((formato) => formato.id === initialFormat) ? initialFormat : 'redondo';
  const url = 'bolos/';

  const renderFormatoPanel = (formato) => {
    const linhasRecheios = bolos.recheios.map((r) => {
      const celulas = formato.tamanhos.map((t) => `<td data-label="${esc(t.id === 'coracao' ? 'Coração' : t.nome)}">${money(precoTamanhoCalculado(formato.data, r, t))}</td>`).join('');
      return `
              <tr>
                <th scope="row">
                  <span class="recheio-nome">${esc(r.nome)}</span>
                  <span class="recheio-desc">${esc(r.descricao)}</span>
                </th>
                ${celulas}
              </tr>`;
    }).join('');

    const tabelaTamanhos = `            <div class="table-responsive">
              <table class="price-table price-table-sizes">
                <caption class="sr-only">Tamanhos de bolo por ${esc(formato.colunaMedida.toLowerCase())} e quantidade de fatias</caption>
                <thead>
                  <tr>
                    <th scope="col">Tamanho</th>
                    <th scope="col">${esc(formato.colunaMedida)}</th>
                    <th scope="col">Fatias</th>
                  </tr>
                </thead>
                <tbody>
                  ${formato.tamanhos.map((t) => `                  <tr>
                    <th scope="row">${nomeTamanhoHtml(t)}${t.obs ? `<span class="recheio-desc">${esc(t.obs)}</span>` : ''}</th>
                    <td data-label="${esc(formato.colunaMedida)}">${esc(t.diametro)}</td>
                    <td data-label="Fatias">${esc(t.fatias)}</td>
                  </tr>`).join('\n')}
                </tbody>
              </table>
            </div>`;

    const coberturas = formato.data.coberturas || bolos.coberturas;
    const ganache = coberturas.find((c) => c.nome === 'Ganache');
    const ganacheTiers = Object.entries(ganache?.acrescimoPorTamanho || {})
      .filter(([tam]) => formato.tamanhos.some((t) => t.id === tam))
      .map(([tam, valor]) => {
        const tamanho = formato.tamanhos.find((t) => t.id === tam);
        const nomeTamanho = formato.id === 'redondo'
          ? tamanho.nome
          : tamanho.id === 'coracao' ? 'Coração' : tamanho.diametro;
        return `<span class="tier-badge"><span class="tier-size">${esc(nomeTamanho)}</span><span class="tier-price">+ ${money(valor)}</span></span>`;
      }).join('\n                    ');

    const coberturaSection = `          <div class="bolo-panel-section bolo-panel-section--coverage">
            <div class="bolo-panel-section-heading">
              <h4>Coberturas</h4>
              <p>Chantilly sem acréscimo; ganache com acréscimo.</p>
            </div>
            <div class="coberturas-list">
              <div class="cobertura-row cobertura-row--free">
                <div class="cobertura-info">
                  <span class="cobertura-nome">Chantilly</span>
                  <span class="cobertura-tag cobertura-tag--free">sem acréscimo</span>
                </div>
              </div>
              <div class="cobertura-row cobertura-row--paid">
                <div class="cobertura-info">
                  <span class="cobertura-nome">Ganache</span>
                  <span class="cobertura-tag cobertura-tag--paid">com acréscimo</span>
                </div>
                <div class="ganache-tiers">
                  ${ganacheTiers}
                </div>
              </div>
            </div>
          </div>`;

    return `<div id="painel-formato-${esc(formato.id)}" class="bolo-formato-panel" role="tabpanel" aria-labelledby="botao-formato-${esc(formato.id)}" data-formato-panel="${esc(formato.id)}" aria-hidden="${formato.id !== formatoInicial}"${formato.id !== formatoInicial ? ' hidden' : ''}>
          <div class="bolo-formato-panel-head">
            <h3 class="bolo-formato-panel-title">
              <span class="bolo-formato-panel-icon bolo-formato-panel-icon--${esc(formato.id)}" aria-hidden="true"><i class="fa-solid ${esc(formato.icone)}"></i></span>
              <span>Bolo ${esc(formato.titulo.toLowerCase())}</span>
            </h3>
          </div>

           <div class="bolo-panel-section">
             <div class="bolo-panel-section-heading">
               <h4>Tamanhos e fatias</h4>
               <p>${esc(formato.notaTamanhos)}</p>
             </div>
             ${tabelaTamanhos}
           </div>

           <div id="precos-${esc(formato.id)}" class="bolo-panel-section bolo-panel-section--prices" data-bolo-price-format="${esc(formato.id)}">
            <div class="bolo-panel-section-heading">
              <h4>Sabores e preços</h4>
              <p>O valor varia conforme o tamanho e o recheio.</p>
            </div>
            <div class="table-responsive">
              <table class="price-table price-table-matrix" style="--price-count:${formato.tamanhos.length};">
                <caption class="sr-only">Preço de cada sabor de recheio para bolo ${esc(formato.titulo.toLowerCase())}</caption>
                <thead>
                  <tr>
                    <th scope="col">Recheio</th>
                    ${formato.tamanhos.map((t) => `<th scope="col">${nomeTamanhoHtml(t)} <span class="th-sub">${esc(t.diametro)}</span></th>`).join('\n                    ')}
                  </tr>
                </thead>
                <tbody>${linhasRecheios}
                </tbody>
              </table>
            </div>
          </div>
          ${coberturaSection}
         </div>`;
  };

  const formatoInicialData = formatosBolo.find((formato) => formato.id === formatoInicial) || formatosBolo[0];
  const formatoInicialNome = formatoInicialData.titulo;
  const formatCards = formatosBolo.map((formato) => {
    const selecionado = formato.id === formatoInicial;
    const preco = money(precoMinimoFormato(formato));
    const label = `${formato.titulo}, ${formato.fatiasResumo}, a partir de ${preco}`;
    return `          <button id="botao-formato-${esc(formato.id)}" class="bolo-formato-card${selecionado ? ' is-selected' : ''}" type="button" role="tab" aria-controls="painel-formato-${esc(formato.id)}" aria-selected="${selecionado}" tabindex="${selecionado ? '0' : '-1'}" data-bolo-format="${esc(formato.id)}" data-bolo-format-image="/${esc(formato.imagem)}" data-bolo-format-image-alt="${esc(formato.imagemAlt)}" aria-label="${esc(label)}">
             <span class="bolo-formato-shape bolo-formato-shape--${esc(formato.id)}" aria-hidden="true"><i class="fa-solid ${esc(formato.icone)}"></i></span>
             <span class="bolo-formato-card-copy">
               <strong>${esc(formato.titulo)}</strong>
               <span>${esc(formato.fatiasResumo)}</span>
             </span>
             <span class="bolo-formato-card-price"><span class="bolo-formato-card-price-prefix">A partir de </span>${preco}</span>
           </button>`;
  }).join('\n');

  const faqBolos = [
    { q: 'Quanto custa um bolo personalizado em Santo André?', a: faqPrecoBolos(false) },
    { q: 'Quais formatos e tamanhos de bolo personalizado estão disponíveis?', a: faqFormatosBolos() },
    ...bolos.faq.filter((f) => !/quanto custa/i.test(f.q))
  ];

  const body = `
${pageHero(boloUnificado, SEO.bolos)}

    <section id="formatos" class="py-5 ${surface('light')} section-format-selector" aria-labelledby="formatos-title" data-bolo-format-selector data-initial-format="${esc(formatoInicial)}">
      <div class="container">
        <div class="section-header text-center mb-3">
          <h2 id="formatos-title" class="section-badge-title">Escolha o formato</h2>
          <p class="mx-auto">Compare rendimento e preço.</p>
        </div>
        <div class="bolo-formato-tabs" role="tablist" aria-label="Escolha o formato do bolo">
          ${formatCards}
        </div>
         <aside class="bolo-formato-selection-note" data-bolo-format-status role="status" aria-live="polite">
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
            <span><strong>Formato:</strong> <span data-bolo-format-status-name>${esc(formatoInicialNome)}</span></span>
         </aside>
          <figure class="bolo-formato-preview" data-bolo-format-preview style="--format-media-image:url('/${esc(formatoInicialData.imagem)}')">
            <img src="/${esc(formatoInicialData.imagem)}" alt="${esc(formatoInicialData.imagemAlt)}" width="1200" height="720" loading="lazy" decoding="async" data-bolo-format-preview-image>
            <figcaption class="sr-only">Foto do formato de bolo selecionado.</figcaption>
         </figure>
       </div>
    </section>

    <section id="precos" class="py-5 ${surface('dark')} section-bolo-prices" aria-labelledby="precos-title">
      <div class="container">
        <div class="section-header text-center mb-3">
          <h2 id="precos-title" class="section-badge-title">Tamanhos e preços</h2>
          <p class="mx-auto">O preço varia conforme o recheio.</p>
        </div>
        <div class="bolo-formato-panels">
          ${formatosBolo.map(renderFormatoPanel).join('\n')}
        </div>
      </div>
    </section>

    <section class="py-5 ${surface('light')} section-massas" aria-labelledby="massas-title">
      <div class="container">
        <div class="section-header text-center mb-3">
          <h2 id="massas-title" class="section-badge-title">Escolha a massa</h2>
        </div>
        <div class="massas-coberturas-grid massas-only-grid">
          <div class="mc-card mc-card--compact">
            <div class="massas-pills">
              ${bolos.massas.map((m) => {
                const cls = m.toLowerCase() === 'branca' ? 'massa-pill massa-branca' : 'massa-pill massa-chocolate';
                return `<span class="${cls}">${esc(m)}</span>`;
              }).join('\n              ')}
            </div>
          </div>
        </div>
      </div>
    </section>

${topoBoloSection({ compact: true, tone: 'dark' })}

    <section class="py-5 ${surface('light')} section-addons" aria-labelledby="acrescimos-title">
      <div class="container">
        <div class="section-header text-center mb-3">
          <h2 id="acrescimos-title" class="section-badge-title">Acréscimos e decoração</h2>
          <p class="mx-auto section-support">${esc(bolos.notaAcrescimos)}</p>
        </div>
        <div class="row g-3 justify-content-center">
          ${outrosAcrescimos.map((a) => `
          <div class="col-6 col-md-4 col-lg-3">
            <div class="addon-card">
              <h3>${esc(a.nome)}</h3>
${a.obs ? `              <p class="addon-card-observation">${esc(a.obs)}</p>` : ''}
              <p class="addon-card-price">${esc(a.preco)}</p>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>
${policiesSection({ tone: 'dark' })}
${faqSection(faqBolos, { tone: 'light' })}
${ctaBand(boloUnificado)}
${relatedSection('bolos', { tone: 'dark' })}`;

  const jsonLd = [
    localBusinessLd(),
    productLd(boloUnificado, url, minBolosPersonalizados, maxBolosPersonalizados, {
      offerCount: bolos.recheios.length * formatosBolo.length,
      props: { category: 'Bolos personalizados' }
    }),
    faqLd(faqBolos),
    breadcrumbLd(boloUnificado.titulo, url)
  ];

  return layout({ seo: SEO.bolos, canonical: `/${url}`, active: 'bolos', jsonLd, body, ...metadadosImagemSocial('bolos') });
}

// ---------- Página de Bentô Cake ----------
function renderBentoCake() {
  const bento = bolos.tamanhos.find((t) => t.id === 'bento');
  const saboresBento = bolos.recheiosBento;
  const kitsBento = bolos.kitsBento;
  const minBento = Math.min(...saboresBento.map((s) => s.preco));
  const maxBento = Math.max(...saboresBento.map((s) => s.preco));

  const data = {
    slug: 'bento-cake',
    titulo: 'Bentô Cake',
    tituloVisivel: 'Bentô Cake',
    tituloCompleto: 'Bentô Cake em Santo André',
    subtitulo: 'Bolo individual de 10cm, com recheio e decoração personalizados.',
    imagem: imagemProduto('bento-cake'),
    precoDestaque: `A partir de ${money(minBento)}`,
    mensagemWhatsApp: 'Olá! Quero encomendar um bentô cake. Podem me passar as opções?'
  };

  const faqBento = [
    { q: 'Quanto custa um bentô cake em Santo André?', a: `O bentô cake de ${bento.diametro} custa de ${money(minBento)} a ${money(maxBento)}, conforme o recheio. Massa branca ou de chocolate e cobertura de chantilly estão incluídas; decoração e adicionais podem ser cobrados à parte.` },
    { q: 'Quantas pessoas serve um bentô cake e qual é o tamanho?', a: `O bentô cake tem ${bento.diametro} de diâmetro e serve de ${bento.fatias} pessoas. É um bolo individual, indicado para presentes e comemorações pequenas.` }
  ];

  const linhasSabores = saboresBento.map((s) => `
               <tr>
                 <th scope="row">
                   <span class="recheio-nome">${esc(s.nome)}</span>
                   <span class="recheio-desc">${esc(s.descricao)}</span>
                 </th>
                 <td data-label="Valor" class="price-cell">${money(s.preco)}</td>
               </tr>`).join('');

  const body = `
${pageHero(data, SEO['bento-cake'])}

    <section id="detalhes-bento" class="py-5 ${surface('light')}" aria-labelledby="como-funciona-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="como-funciona-title" class="section-badge-title">Como é o bentô cake</h2>
        </div>
        <div class="row g-4 justify-content-center">
          <div class="col-md-5">
            <div class="info-card">
              <i class="fa-solid fa-ruler-combined" aria-hidden="true"></i>
              <h3>Tamanho</h3>
              <p>${esc(bento.diametro)} de diâmetro; marmitinha com colher.</p>
            </div>
          </div>
          <div class="col-md-5">
            <div class="info-card">
              <i class="fa-solid fa-utensils" aria-hidden="true"></i>
              <h3>Porções</h3>
              <p>Serve de ${esc(bento.fatias)} pessoas.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="precos" class="py-5 ${surface('dark')}" aria-labelledby="sabores-bento-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="sabores-bento-title" class="section-badge-title">Sabores e preços</h2>
          <p class="mx-auto section-support">Escolha o recheio.</p>
        </div>
        <div class="table-responsive">
          <table class="price-table">
            <caption class="sr-only">Sabores de recheio do bentô cake e respectivos valores</caption>
            <thead>
              <tr>
                <th scope="col">Sabor</th>
                <th scope="col">Valor</th>
              </tr>
            </thead>
            <tbody>${linhasSabores}
            </tbody>
          </table>
        </div>
        <div class="bento-kit-offer" aria-labelledby="kits-bento-title">
          <div class="bento-kit-offer-heading">
            <span class="bento-kit-eyebrow"><i class="fa-solid fa-gift" aria-hidden="true"></i> Kit presenteável</span>
            <h3 id="kits-bento-title">Transforme em um Presente</h3>
          </div>
          <div class="bento-kit-grid">
${kitsBento.opcoes.map((kit) => `
            <article class="bento-kit-card">
              <div class="bento-kit-card-media" style="--media-image:url(/${esc(kit.imagem)})">
                <img src="/${esc(kit.imagem)}" alt="Imagem ilustrativa do kit ${esc(kit.nome.toLowerCase())}" loading="lazy" decoding="async" width="800" height="800">
              </div>
              <div class="bento-kit-card-body">
                <div class="bento-kit-card-head">
                  <div>
                    <span class="bento-kit-card-kicker">Kit de doces</span>
                    <h4>${esc(kit.nome)}</h4>
                  </div>
                  <span class="bento-kit-price">${esc(kit.preco)}</span>
                </div>
                <p class="bento-kit-card-description">${esc(kit.descricao)}</p>
                <div class="bento-kit-flavors">
                  <span class="bento-kit-flavors-title">Doces disponíveis</span>
                  <ul>
                    ${kitsBento.sabores.map((sabor) => `<li>${esc(sabor)}</li>`).join('\n                    ')}
                  </ul>
                </div>
              </div>
            </article>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="py-5 ${surface('light')}" aria-labelledby="massas-bento-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="massas-bento-title" class="section-badge-title">Massas e coberturas</h2>
        </div>
        <div class="massas-coberturas-grid">
          <div class="mc-card">
            <div class="mc-card-icon"><i class="fa-solid fa-bread-slice"></i></div>
            <h3 class="mc-card-title">Massas</h3>
            <p class="mc-card-sub">Escolha uma opção</p>
            <div class="massas-pills">
              ${bolos.massas.map((m) => {
                const cls = m.toLowerCase() === 'branca' ? 'massa-pill massa-branca' : 'massa-pill massa-chocolate';
                return `<span class="${cls}">${esc(m)}</span>`;
              }).join('\n              ')}
            </div>
          </div>
          <div class="mc-card">
            <div class="mc-card-icon"><i class="fa-solid fa-ice-cream"></i></div>
            <h3 class="mc-card-title">Cobertura</h3>
            <p class="mc-card-sub">Incluída no preço</p>
            <div class="coberturas-list">
              <div class="cobertura-row cobertura-row--free">
                <div class="cobertura-info">
                  <span class="cobertura-nome">Chantilly</span>
                  <span class="cobertura-tag cobertura-tag--free">sem acréscimo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

${topoBoloSection({ tone: 'dark' })}

    <section class="py-5 ${surface('light')}" aria-labelledby="decor-bento-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="decor-bento-title" class="section-badge-title">Decoração e adicionais</h2>
          <p class="mx-auto section-support">Frases, desenhos e tema; adicionais sob consulta.</p>
        </div>
        <div class="row g-3 justify-content-center">
          ${outrosAcrescimosBento.map((a) => `
          <div class="col-6 col-md-4 col-lg-3">
            <div class="addon-card">
              <h3>${esc(a.nome)}</h3>
              <p class="addon-card-price">A consultar</p>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </section>
${policiesSection({ tone: 'dark' })}
${faqSection(faqBento, { tone: 'light' })}
${ctaBand(data)}
${relatedSection('bento-cake', { tone: 'dark' })}`;

  const jsonLd = [
    localBusinessLd(),
    productLd(data, 'bento-cake/', minBento, maxBento, { offerCount: saboresBento.length }),
    faqLd(faqBento),
    breadcrumbLd('Bentô Cake', 'bento-cake/')
  ];

  return layout({ seo: SEO['bento-cake'], canonical: '/bento-cake/', active: 'bento-cake', jsonLd, body, ...metadadosImagemSocial('bento-cake') });
}

// ---------- Página de Doces ----------
function renderDoces() {
  const minCento = Math.min(...doces.centos.map((d) => d.precoCento));
  const maxCento = Math.max(...doces.centos.map((d) => d.precoCento));
  const minUn = Math.min(...doces.premium.map((d) => d.precoUnidade));

  const menuItem = (d, precoHtml) => `
          <li class="menu-item menu-item-com-img">
            <div class="menu-item-media" style="--media-image:url(/${esc(d.imagem)})">
              <img class="menu-item-img" src="/${esc(d.imagem)}" alt="${esc(d.nome)} - ${esc(site.nome)}" loading="lazy" decoding="async" width="72" height="72" onerror="this.closest('.menu-item-media').style.display='none'">
            </div>
            <div class="menu-item-body">
              <div class="menu-item-head">
                <h3 class="menu-item-name">${esc(d.nome)}</h3>
                <span class="menu-item-dots" aria-hidden="true"></span>
                <span class="menu-item-price">${precoHtml}</span>
              </div>
              <p class="menu-item-desc">${esc(d.descricao)}</p>
            </div>
          </li>`;

  const body = `
${pageHero(doces, SEO.doces)}

    <section id="precos" class="py-5 section-surface-desserts" aria-labelledby="centos-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="centos-title" class="section-badge-title">Doces por cento</h2>
          <p class="mx-auto section-support">${esc(doces.notaCentos)}</p>
        </div>
        <ul class="menu-list">${doces.centos.map((d) => menuItem(d, `${money(d.precoCento)} <small>o cento</small>`)).join('')}
        </ul>
      </div>
    </section>

    <section id="precos-premium" class="py-5 section-surface-desserts" aria-labelledby="premium-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="premium-title" class="section-badge-title">Doces premium (por unidade)</h2>
          <p class="mx-auto section-support">${esc(doces.notaPremium)}</p>
        </div>
        <ul class="menu-list">${doces.premium.map((d) => menuItem(d, `${moneyCents(d.precoUnidade)} <small>a unidade</small>`)).join('')}
        </ul>
      </div>
    </section>
${policiesSection({ tone: 'dark' })}
${faqSection(doces.faq, { tone: 'light' })}
${ctaBand(doces)}
${relatedSection('doces', { tone: 'dark' })}`;

  const jsonLd = [
    localBusinessLd(),
    productLd(doces, 'doces/', minUn, maxCento, { offerCount: doces.centos.length + doces.premium.length }),
    faqLd(doces.faq),
    breadcrumbLd(doces.titulo, 'doces/')
  ];

  return layout({ seo: SEO.doces, canonical: '/doces/', active: 'doces', jsonLd, body, ...metadadosImagemSocial('doces') });
}

// ---------- Páginas simples (biscoitos, cupcakes, brownies, pipoca) ----------
function renderSimples(data) {
  const precos = data.opcoes.map((o) => primeiroNumero(o.preco)).filter((n) => n != null);
  const low = primeiroNumero(data.precoDestaque) || Math.min(...precos);
  const high = Math.max(...precos);

  const saboresBlock = data.sabores ? `
        <div class="flavor-chips" aria-label="Sabores disponíveis">
          ${data.sabores.map((s) => `<span class="flavor-chip">${esc(s)}</span>`).join('\n          ')}
        </div>` : '';

  const coberturasBlock = data.coberturas ? `
        <div class="section-header text-center mt-5 mb-3">
          <h3 class="section-badge-title">Coberturas</h3>
          <p class="mx-auto section-support">${esc(data.notaCoberturas || '')}</p>
        </div>
        <div class="row justify-content-center">
          <div class="col-lg-8">
            <div class="coberturas-list">
              ${data.coberturas.map((c) => {
                const paid = Boolean(c.acrescimo);
                const tone = paid ? 'paid' : 'free';
                return `
              <div class="cobertura-row cobertura-row--${tone}">
                <div class="cobertura-info">
                  <span class="cobertura-nome">${esc(c.nome)}</span>
                  <span class="cobertura-tag cobertura-tag--${tone}">${paid ? 'com acréscimo' : 'sem acréscimo'}</span>
                </div>
              </div>`;
              }).join('\n')}
            </div>
          </div>
        </div>` : '';

  const body = `
${pageHero(data, SEO[data.slug])}

    <section id="precos" class="py-5 ${surface('light')}" aria-labelledby="opcoes-title">
      <div class="container">
        <div class="section-header text-center mb-4">
          <h2 id="opcoes-title" class="section-badge-title">Opções e preços</h2>
        </div>
        ${saboresBlock}
        <div class="row g-3 justify-content-center">
          ${data.opcoes.map((o) => `
          <div class="col-md-6 col-lg-5">
            <div class="option-card">
              <div class="option-card-head">
                <h3>${esc(o.nome)}</h3>
                <span class="option-price">${esc(o.preco)}</span>
              </div>
              <p>${esc(o.descricao)}</p>
            </div>
          </div>`).join('')}
        </div>
        ${coberturasBlock}
        <p class="table-note text-center mt-4">${esc(data.nota)}</p>
      </div>
    </section>
${policiesSection({ tone: 'dark' })}
${faqSection(data.faq, { tone: 'light' })}
${ctaBand(data)}
${relatedSection(data.slug, { tone: 'dark' })}`;

  const jsonLd = [
    localBusinessLd(),
    productLd(data, `${data.slug}/`, low, high, { offerCount: data.opcoes.length }),
    faqLd(data.faq),
    breadcrumbLd(data.titulo, `${data.slug}/`)
  ];

  return layout({ seo: SEO[data.slug], canonical: `/${data.slug}/`, active: data.slug, jsonLd, body, ...metadadosImagemSocial(data.slug) });
}

// ---------- Sitemap e llms.txt ----------
function horariosNatal() {
  const especiais = site.horariosEspeciais || [];
  if (!especiais.length) return [site.horariosEspeciaisNota].filter(Boolean);
  return especiais.map(h => `${h.data}: ${h.fechado ? 'Fechado para retirada.' : `${h.abre} às ${h.fecha} · retirada agendada.`}`);
}

function natalIcon(name) {
  const paths = require('./lucide-icons');
  if (!paths[name]) throw new Error(`Ícone Lucide desconhecido: ${name}`);
  return `<svg class="icon lucide lucide-${name}" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}

const mensagemPedidoNatal = referencia => `Olá! Quero pedir para o Natal:\n${referencia}.\nPodemos combinar a quantidade e a retirada?`;
const mensagemOrcamentoNatal = referencia => `Olá! Quero um orçamento para minha empresa:\n${referencia}.\nPodemos combinar quantidade desejada, data e personalização?`;

const scriptsNatalLd = itens => itens.map(value => `<script type="application/ld+json">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`).join('');

function criarSnippetsNatal() {
  const snippets = new Map();
  const { disponiveisAte, ids = [] } = natal.snippetsProdutos || {};
  if (!colecao?.publico || colecao.encerrada || !ids.length) return snippets;

  const fim = new Date(`${disponiveisAte}T23:59:59.999-03:00`);
  if (!natalCatalogo.dataValida(disponiveisAte, fim) || !disponiveisAte.startsWith(`${natal.ano}-`)) {
    throw new Error('snippetsProdutos.disponiveisAte: informe uma data válida no ano da coleção');
  }
  if (new Date() > fim) return snippets;

  for (const produto of produtosComPagina.filter(p => ids.includes(p.id))) {
    const { preco, unidade } = produto.variantes[0];
    const escolhas = produto.variantes.flatMap(modelo => [modelo, ...(produto.sabores || [])
      .filter(sabor => !sabor.varianteId || sabor.varianteId === modelo.id)
      .map(sabor => ({ ...modelo, ...sabor }))]);
    if (!Number.isFinite(preco) || preco <= 0 || !escolhas.every(escolha =>
      escolha.precoStatus === 'confirmado' && escolha.preco === preco && escolha.unidade === unidade)) continue;

    const capa = produto.fotoGeral || produto.variantes[0];
    const imagem = !capa.imagemProvisoria && natalCatalogo.fotoLocal(capa.imagem);
    if (!imagem) continue;

    const rota = rotasDeProduto.get(produto.id);
    const url = `${site.url}${rota}`;
    const dados = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': `${url}#produto`,
      url,
      name: produto.nome,
      description: produto.descricao,
      image: `${site.url}${imagem.url}`,
      offers: {
        '@type': 'Offer',
        url,
        price: preco,
        priceCurrency: 'BRL',
        availability: produto.esgotado ? 'https://schema.org/OutOfStock' : 'https://schema.org/LimitedAvailability',
        availableDeliveryMethod: 'https://schema.org/OnSitePickup',
        seller: { '@id': `${site.url}/#organization` }
      }
    };
    snippets.set(produto.id, { rota, imagem: imagem.url, dados });
  }
  return snippets;
}

const snippetsNatal = criarSnippetsNatal();

function paginaProdutoNatal(ctx, produto, {
  css, classe = 'natal-product-shell',
  conteudo = '<main id="conteudoPrincipal" tabindex="-1"></main>'
} = {}) {
  const cssVersion = css
    ? require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'css', css))).digest('hex').slice(0, 12)
    : '';
  const snippet = snippetsNatal.get(produto.id)?.dados;
  const titulo = snippet ? `${produto.nome} em ${site.endereco.cidade} | ${site.nome}`
    : `${produto.nome} | Natal ${natal.ano} · ${site.nome}`;
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${esc(titulo)}</title>
    <meta name="description" content="${esc(snippet?.description || produto.descricao)}">
    <meta name="robots" content="${snippet ? 'index, follow' : 'noindex, nofollow'}"><meta name="theme-color" content="#173e32">${snippet ? `
    <link rel="canonical" href="${esc(snippet.url)}">
    ${scriptsNatalLd([localBusinessLd(), snippet])}` : ''}
    <link rel="icon" href="/favicon-v2.svg">
    <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,400,20,1;9..144,500,20,1&family=Nunito+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer">
    <link rel="stylesheet" href="/css/natal.css?v=${natalAssetsVersion}">${css ? `
    <link rel="stylesheet" href="/css/${css}?v=${cssVersion}">` : ''}
    <script src="/js/app.js" defer></script><script src="/js/natal.js?v=${natalAssetsVersion}" defer></script>
  </head>
  <body class="natal ${classe}">
    <a class="skip-link" href="#conteudoPrincipal">Pular para o conteúdo principal</a>
    ${navbar(null, { icon: natalIcon, nativeDropdown: true, closed: ctx.encerrada })}
    ${conteudo}
    ${footer({ pinIcon: natalIcon('pin') })}
    ${privacyBanner()}
  </body>
</html>`;
}

const natalPrecoExato = variacao => variacao.precoStatus === 'confirmado' && Number.isFinite(variacao.preco)
  ? moneyCents(variacao.preco)
  : 'Sob consulta';

function natalValorTexto(value) {
  if (value == null) return '';
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  if (Array.isArray(value)) return value.map(natalValorTexto).join(', ');
  if (typeof value !== 'object') return String(value);
  if (value.texto || value.mensagem) return value.texto || value.mensagem;
  if (Number.isFinite(value.dias)) return `${value.dias} dias; ${value.marcoInicial || 'marco inicial sob consulta'}`;
  const labels = { nome: '', tipo: '', quantidade: 'Quantidade', item: '', massa: 'Massa', recheio: 'Recheio', formato: 'Formato', formatoBiscoitos: 'Formato', embalagem: 'Embalagem', opcoes: 'Opções', logo: 'Logo', tecnica: 'Técnica', condicoes: 'Condições', dimensoesInformadas: 'Medidas informadas', rotuloPersonalizado: 'Rótulo personalizado' };
  return Object.entries(value).filter(([key]) => !['estado', 'refrigeracao', 'segueRecheio'].includes(key)).map(([key, field]) => `${labels[key] === '' ? '' : `${labels[key] || key}: `}${natalValorTexto(field)}`).join('; ');
}

function natalConsumoSugerido(variacao) {
  const consumo = variacao.consumoSugerido;
  if (consumo) return consumo.texto || (consumo.marcoInicial ? natalValorTexto(consumo) : consumo.dias + ' dias');
  return variacao.validade?.tipo === 'consumo-sugerido' ? natalValorTexto(variacao.validade) : '';
}

function natalDetalhesConsumo(produto, classe = 'cookie-extra') {
  const consumo = natalConsumoSugerido(produto);
  if (!consumo) return '';
  return `<details class="${classe}">
          <summary>${natalIcon('list')} Detalhes ${natalIcon('chevron')}</summary>
          <p><strong>Consumo sugerido:</strong> ${esc(consumo)}</p>
        </details>`;
}

function natalCondicoes(produto, variacao, corporativo) {
  const fields = [['Embalagem', variacao.embalagem], ['Conteúdo', variacao.conteudoEmbalagem], ['Opções', variacao.opcoes], ['Cobertura', variacao.cobertura], ['Personalização', variacao.personalizacao], ['Mínimo', variacao.minimo || (corporativo ? { mensagem: 'Quantidade mínima sob consulta.' } : null)], ['Prazo', variacao.prazo || (corporativo ? { mensagem: 'Prazo de produção sob consulta.' } : null)], ['Conservação', variacao.conservacao], ['Validade', variacao.validade?.tipo === 'consumo-sugerido' ? null : variacao.validade], ['Consumo sugerido', natalConsumoSugerido(variacao)], ['Alérgenos', variacao.alergenicos]];
  const composition = (produto.componentes || []).map(c => `${c.quantidade == null ? 'Quantidade sob consulta' : c.quantidade} ${c.unidade}: ${c.nome || natal.produtos.find(other => other.id === c.produtoId)?.nome || c.produtoId}`);
  return (composition.length ? `<p><strong>Composição:</strong> ${composition.map(esc).join('; ')}.</p>` : '') + fields.filter(([, value]) => value).map(([label, value]) => `<p><strong>${label}:</strong> ${esc(natalValorTexto(value))}</p>`).join('');
}

function renderKitCanecaBiscoitos(ctx, produto) {
  const semPedido = ctx.encerrada || produto.esgotado;
  const icon = natalIcon;
  const { variantes } = produto;
  const compararSacola = variantes.every(variante => variante.galeria?.[0]?.imagem && variante.imagem);
  const preco = natalPrecoExato;
  const precoUnico = variantes.every(variante => preco(variante) === preco(variantes[0]));
  const kitFoto = (foto, vista, prioridade = false) => {
    if (!foto.imagem) return '<span class="kit-photo">Foto em breve</span>';
    return `<a class="kit-photo" data-kit-photo="${vista}" href="${esc(foto.imagem)}" aria-label="Ampliar foto: ${esc(foto.alt)}">
      <img src="${esc(foto.imagem)}" alt="${esc(foto.alt)}" width="${Number(foto.largura) || 800}" height="${Number(foto.altura) || 800}" decoding="async"${prioridade ? ' fetchpriority="high"' : vista === 'na-sacola' ? ' loading="lazy"' : ''}>
      <span class="kit-zoom">${icon('search')}</span>
    </a>`;
  };
  const modelos = variantes.map((variante, i) => {
    const nome = variante.nome.replace(/^Caneca \d+ · /u, '');
    const value = semPedido ? variante.id : mensagemPedidoNatal(variante.referencia);
    return `<div class="kit-model">
      <div class="kit-model-media">${kitFoto(compararSacola ? variante.galeria[0] : variante, 'fora-da-sacola', i === 0)}${compararSacola ? kitFoto(variante, 'na-sacola') : ''}</div>
      <label class="kit-model-label">
        <input class="sr-only" type="radio" name="${semPedido ? 'modelo' : 'text'}" data-kit-model="${esc(variante.id)}" value="${esc(value)}"${i === 0 ? ' checked' : ''}>
        <span class="kit-radio" aria-hidden="true"></span>
        <span>${esc(nome)}${precoUnico ? '' : `<small>${esc(preco(variante))}</small>`}</span>
      </label>
    </div>`;
  }).join('\n');
  const compra = produto.esgotado && !ctx.encerrada ? botaoEsgotado('kit-buy') : ctx.encerrada
    ? `<a class="kit-buy" href="${esc(waHref())}" target="_blank" rel="noopener">${waIcon} Contato geral</a>`
    : `<button class="kit-buy" type="submit">${waIcon} Pedir pelo WhatsApp</button>`;
  const checkoutTag = semPedido ? 'div' : 'form';
  const checkoutAttrs = semPedido ? '' : ` action="${esc(waHref().split('?')[0])}" method="get" target="_blank" rel="noopener"`;
  const capa = compararSacola ? variantes[0].galeria[0] : variantes[0];
  const conteudo = `<main class="kit-preview" data-product-page="${esc(produto.id)}" id="conteudoPrincipal" tabindex="-1">
      <a class="kit-back" href="/natal/#${natalCatalogo.ancoraProduto(produto)}">${icon('arrow')} Voltar ao catálogo de Natal</a>
      <div class="kit-layout">
        <header class="kit-intro">
          <p class="kit-season">${icon('tree')} Natal ${natal.ano}</p>
          ${produto.esgotado ? seloEsgotado : ''}<h1>${esc(produto.nome)}</h1>
          <p class="kit-description">${esc(produto.detalhes)}</p>
        </header>
        <section class="kit-showcase" aria-labelledby="kit-choose-title">
          <div class="kit-showcase-top">
            <h2 id="kit-choose-title">Escolha sua caneca</h2>
            ${compararSacola ? `<fieldset class="kit-view">
              <legend class="sr-only">Como mostrar as fotos</legend>
              <label><input class="sr-only" type="radio" name="vista" checked><span>Fora da sacola</span></label>
              <label><input class="sr-only" id="kit-view-packed" type="radio" name="vista"><span>Na sacola</span></label>
            </fieldset>` : ''}
          </div>
          <${checkoutTag}${checkoutAttrs}>
            <fieldset class="kit-models">
              <legend class="sr-only">Modelo da caneca</legend>
              ${modelos}
            </fieldset>
            <div class="kit-order">
              ${precoUnico ? `<p class="kit-price"><strong>${esc(preco(variantes[0]))}</strong>${preco(variantes[0]) !== 'Sob consulta' ? '<small>por kit</small>' : ''}</p>` : ''}
              ${compra}
            </div>
          </${checkoutTag}>
        </section>
        <div class="kit-info">
          ${natalDetalhesConsumo(produto, 'kit-pickup')}
          <details class="kit-pickup">
            <summary>${icon('pin')} Retirada em ${esc(site.endereco.cidade)} ${icon('chevron')}</summary>
            <p>${esc(site.politicas.retirada)}</p>
          </details>
        </div>
      </div>
      ${capa.imagem ? `<dialog class="kit-lightbox" id="kit-lightbox" aria-label="Foto do kit">
        <form method="dialog"><button class="icon-button dialog-close" aria-label="Fechar foto" autofocus>${icon('close')}</button></form>
        <img src="${esc(capa.imagem)}" alt="" width="800" height="800" loading="lazy" decoding="async">
      </dialog>` : ''}
    </main>`;
  return paginaProdutoNatal(ctx, produto, { css: 'natal-caneca-globo-biscoitos.css', classe: 'natal-kit-pilot', conteudo });
}

function renderBiscoitoSaquinhoPiloto(ctx, produto) {
  const semPedido = ctx.encerrada || produto.esgotado;
  const noelPequeno = produto.variantes.find(variante => variante.id === 'papai-noel-pequeno');
  const variantes = produto.variantes.filter(variante => variante !== noelPequeno).map(variante => {
    if (variante.id !== 'decorado' || !noelPequeno) return variante;
    return {
      ...variante,
      galeria: [...(variante.galeria || []), noelPequeno],
      detalhes: `${variante.detalhes} Inclui o modelo ${noelPequeno.nome}.`
    };
  });
  const preco = natalPrecoExato;
  const fotos = variante => {
    const vistos = new Set();
    return [variante, ...(variante.galeria || [])].filter(foto => {
      if (!foto.imagem || vistos.has(foto.imagem)) return false;
      vistos.add(foto.imagem);
      return true;
    });
  };
  const fotoMarkup = (foto, index, variante) => `<a class="cookie-photo" href="${esc(foto.imagem)}" data-natal-lightbox data-cookie-photo-for="${esc(variante.id)}"${foto === noelPequeno ? ` data-cookie-legacy-model="${esc(foto.id)}"` : ''} aria-label="Escolher ${esc(variante.nome)} e ampliar foto: ${esc(foto.alt || foto.foto || produto.nome)}">
    <img src="${esc(foto.imagem)}" alt="${esc(foto.alt || foto.foto || produto.nome)}" width="${Number(foto.largura) || 800}" height="${Number(foto.altura) || 800}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    <span class="cookie-zoom" aria-hidden="true">${natalIcon('search')}</span>
  </a>`;
  const fotosDoProduto = variantes.flatMap(variante => fotos(variante).map(foto => ({ foto, variante })));
  const galerias = fotosDoProduto.map(({ foto, variante }, index) => fotoMarkup(foto, index, variante)).join('\n');
  const pontos = fotosDoProduto.map(({ variante }, index) =>
    `<button type="button" aria-label="Ver foto ${index + 1}: ${esc(variante.nome)}"></button>`
  ).join('');
  const opcoes = variantes.map((variante, index) => {
    const imagem = fotos(variante)[0];
    const message = semPedido ? variante.id : mensagemPedidoNatal(variante.referencia);
    return `<label class="cookie-option">
      <input class="sr-only" type="radio" name="${semPedido ? 'modelo' : 'text'}" value="${esc(message)}" data-cookie-option="${esc(variante.id)}" data-cookie-name="${esc(variante.nome)}" data-cookie-price="${esc(preco(variante))}" data-cookie-details="${esc(variante.detalhes || produto.detalhes)}"${index === 0 ? ' checked' : ''}>
      <span class="cookie-option-card">
        <img src="${esc(imagem.imagem)}" alt="" width="72" height="72" loading="lazy" decoding="async">
        <span class="cookie-option-copy"><strong>${esc(variante.nome)}</strong><small>${esc(preco(variante))} por unidade</small></span>
        <span class="cookie-option-mark" aria-hidden="true"></span>
      </span>
    </label>`;
  }).join('\n');
  const formTag = semPedido ? 'div' : 'form';
  const formAttrs = semPedido ? '' : ` action="${esc(waHref().split('?')[0])}" method="get" target="_blank" rel="noopener"`;
  const order = produto.esgotado && !ctx.encerrada ? botaoEsgotado('cookie-order-button') : ctx.encerrada
    ? `<a class="n-button cookie-order-button" href="${esc(waHref())}" target="_blank" rel="noopener">${waIcon}<span>Contato geral</span></a>`
    : `<button class="n-button cookie-order-button" type="submit">${waIcon}<span>Pedir pelo WhatsApp</span></button>`;
  const primeira = variantes[0];
  const minimo = produto.minimo?.estado === 'confirmado' ? produto.minimo.mensagem : '';
  const conteudo = `<main class="cookie-page" data-cookie-pilot id="conteudoPrincipal" tabindex="-1">
    <a class="cookie-back" href="/natal/#${natalCatalogo.ancoraProduto(produto)}">${natalIcon('arrow')} Voltar ao catálogo</a>
    <div class="cookie-layout">
      <section class="cookie-gallery" aria-label="Fotos do produto">
        <div class="cookie-gallery-stage">
          <div class="cookie-photos" data-cookie-track>${galerias}</div>
          <span class="cookie-gallery-counter" data-cookie-counter aria-hidden="true" hidden></span>
          <div class="gallery-arrows cookie-gallery-arrows" role="group" aria-label="Navegar pelas fotos" hidden>
            <button class="icon-button gallery-prev" type="button" data-cookie-step="-1" aria-label="Foto anterior">${natalIcon('chevron')}</button>
            <button class="icon-button gallery-next" type="button" data-cookie-step="1" aria-label="Próxima foto">${natalIcon('chevron')}</button>
          </div>
        </div>
        <div class="cookie-dots" data-cookie-dots role="group" aria-label="Escolher foto" hidden>${pontos}</div>
        <p class="cookie-gallery-note">Deslize para ver cada detalhe</p>
      </section>
      <section class="cookie-info">
        <header class="cookie-heading">
          <p class="cookie-eyebrow">${natalIcon('tree')} Natal ${natal.ano} <span>·</span> Biscoitos</p>
          ${produto.esgotado ? seloEsgotado : ''}<h1>${esc(produto.nome)}</h1>
          <p class="cookie-description">${esc(produto.descricao)}</p>
          <p class="cookie-gift-note">${natalIcon('gift')} ${esc(produto.detalhes)}</p>
        </header>
        <${formTag} class="cookie-form"${formAttrs}>
          <fieldset class="cookie-options">
            <legend>Escolha o modelo</legend>
            <div class="cookie-option-list">${opcoes}</div>
          </fieldset>
          <div class="cookie-selected">
            <span>Seu modelo</span>
            <h2 data-cookie-current-name>${esc(primeira.nome)}</h2>
            <p data-cookie-current-details>${esc(primeira.detalhes || produto.detalhes)}</p>
          </div>
          <div class="cookie-order">
            <span class="cookie-order-price"><small>Por unidade</small><strong data-cookie-current-price>${esc(preco(primeira))}</strong></span>
            ${order}
          </div>
          ${minimo ? `<p class="fee-note">${esc(minimo)}</p>` : ''}
        </${formTag}>
        ${natalDetalhesConsumo(produto)}
        <details class="cookie-extra">
          <summary>${natalIcon('pin')} Retirada em ${esc(site.endereco.cidade)} ${natalIcon('chevron')}</summary>
          <p>${esc(site.politicas.retirada)}</p>
        </details>
      </section>
    </div>
    ${primeira.imagem ? `<dialog class="cookie-lightbox" id="natal-photo-lightbox" aria-label="Foto do produto">
      <form method="dialog"><button class="icon-button dialog-close" aria-label="Fechar foto" autofocus>${natalIcon('close')}</button></form>
      <img src="${esc(primeira.imagem)}" alt="" width="800" height="800" loading="lazy" decoding="async">
    </dialog>` : ''}
  </main>`;
  return paginaProdutoNatal(ctx, produto, { css: 'natal-biscoito-saquinho-decorado.css', classe: 'natal-cookie-pilot', conteudo });
}

function renderNatal(ctx, paginasProduto) {
  const page = ctx.pagina;
  const comDestaques = divulgarNatal
    && ['biscoitos', 'corporativo', 'chocotones', 'kits', 'pao-de-mel'].includes(page.id)
    && (ctx.publico || (natalPreview && page.publicada === true));
  const hero = ctx.hero;
  const selected = ctx.produtos;
  const mainSelected = ctx.produtosPrincipais;
  const canonical = `${site.url}${page.rota}`;
  const corporate = page.id === 'corporativo';
  const crumbs = [{ nome: 'Início', url: '/' }, ...ctx.trail, { nome: page.nome || page.h1, url: page.rota }];
  const itemUrl = (p, v) => {
    const related = ctx.itensRelacionados.some(item => item.produto.id === p.id && item.variante.id === v.id);
    const destination = related ? natalRegistro.find(other => other.pagina.id !== page.id && other.pagina.tipo !== 'colecao' && (!ctx.publico || other.publico) && other.produtosPrincipais.some(product => product.id === p.id)) : null;
    return `${destination?.pagina.rota || '/natal/'}#${natalCatalogo.ancoraVersao(p, v)}`;
  };
  const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const icon = natalIcon;
  const opcoesLabel = `${icon('list')} Ver opções`;
  const imageUrl = (label, color, size = '800') => `https://placehold.co/${size}/${color}/25392e?text=${encodeURIComponent(label)}&font=roboto`;
  const photo = (label, color = 'eee7d9', eager = false, image = null, width = 800, height = 800) => `<div class="photo-frame" style="background-color:#${esc(color)}"><img src="${esc(image || imageUrl(label, color))}" alt="${esc(image ? label : `Foto em breve: ${label}`)}" width="${Number(width) || 800}" height="${Number(height) || 800}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>${image ? '' : `<span class="photo-label">${icon('image')} Foto em breve</span>`}</div>`;
  const comImagemMenor = hero.imagemMenor !== null;
  const heroArt = `<div class="hero-art${comImagemMenor ? '' : ' hero-art--single'}">
    <div class="hero-main">${photo(hero.alt || hero.foto, 'dee7da', true, hero.imagem, hero.largura, hero.altura)}</div>${comImagemMenor ? `
    <div class="hero-small">${photo(hero.altMenor || hero.fotoMenor, 'eee7d9', false, hero.imagemMenor, hero.larguraMenor, hero.alturaMenor)}</div>
    <span class="hero-seal">${icon('star')} ${esc(hero.selo)}</span>` : ''}
  </div>`;
  const whatsapp = text => `https://wa.me/${site.whatsappNumero}?text=${encodeURIComponent(text)}`;
  const defaultWa = whatsapp(ctx.encerrada ? site.mensagemPadrao : corporate ? 'Olá! Quero um orçamento para minha empresa. Podemos combinar produto, quantidade desejada e data?' : 'Olá! Quero saber mais sobre a coleção de Natal da Basilio Bolos.');
  const pedidos = {};
  const references = new Set();
  const registerReference = name => {
    const key = typeof name === 'string' ? name.trim().normalize('NFC').toLocaleLowerCase('pt-BR') : '';
    if (!key || references.has(key)) throw new Error(`Nome de Natal inválido ou repetido: ${name}`);
    references.add(key);
  };
  const flavorsFor = (p, v) => (p.sabores || []).filter(s => !s.varianteId || s.varianteId === v.id);
  const priceFor = option => {
    if (option.precoStatus === 'sob-consulta' || !Number.isFinite(option.preco)) return { prefix: '', value: 'Sob consulta' };
    const unit = option.unidade;
    const prefix = unit && unit !== 'unidade' ? `${unit[0].toUpperCase()}${unit.slice(1)} a partir de` : 'A partir de';
    return { prefix, value: money(option.preco) };
  };
  const prices = new Map(selected.map(p => {
    const disponiveis = p.esgotado ? p.variantes : p.variantes.filter(v => !v.esgotado);
    const options = disponiveis.filter(v => v.precoStatus !== 'sob-consulta' && Number.isFinite(v.preco));
    const varies = new Set(options.map(v => v.preco)).size > 1;
    const lowest = options.reduce((min, v) => !min || v.preco < min.preco ? v : min, null);
    const option = varies || p.fotoGeral ? lowest || disponiveis[0] : disponiveis[0];
    return [p.id, priceFor(option)];
  }));
  const priceMarkup = ({ prefix, value }) => `<small${prefix ? '' : ' hidden'}>${esc(prefix)}</small> <strong>${esc(value)}</strong>`;
  const registerOrder = (bloqueado, reference) => {
    registerReference(reference);
    if (bloqueado) return;
    const message = corporate ? mensagemOrcamentoNatal(reference) : mensagemPedidoNatal(reference);
    if (!ctx.encerrada) pedidos[reference] = whatsapp(message);
  };
  for (const p of selected) {
    for (const v of p.variantes) {
      const bloqueado = p.esgotado || v.esgotado;
      registerOrder(bloqueado, v.referencia);
      for (const flavor of flavorsFor(p, v)) registerOrder(bloqueado, flavor.referencia);
    }
  }
  const fullOrderLabel = ctx.encerrada ? 'Contato geral' : corporate ? 'Pedir orçamento' : 'Pedir pelo WhatsApp';
  const orderLink = (p, v, flavor = null) => {
    const reference = flavor?.referencia || v.referencia;
    if (ctx.encerrada) return `<a class="text-link" href="${esc(defaultWa)}" target="_blank" rel="noopener">${waIcon} Contato geral</a>`;
    if (p.esgotado || v.esgotado) return seloEsgotado;
    const label = flavor?.nome || fullOrderLabel;
    return `<a class="text-link" href="${esc(pedidos[reference])}" target="_blank" rel="noopener" data-order-reference="${esc(reference)}" data-product-id="${esc(p.id)}" data-variant-id="${esc(v.id)}"${flavor ? ` data-flavor-id="${esc(flavor.id)}"` : ''} data-placement="${corporate ? 'empresas' : 'detalhes'}" aria-label="${corporate ? 'Orçar' : 'Pedir'} ${esc(reference)} no WhatsApp">${waIcon} ${esc(label)}</a>`;
  };
  const cardIdFor = (p, index) => natalCatalogo.ancoraVersao(p, p.variantes[index]);
  const priceNotes = p => [
    p.taxaArte ? '+ ' + money(p.taxaArte) + ' ' + (p.taxaArteDescricao || 'por arte') + '.' : '',
    p.minimo?.estado === 'confirmado' ? p.minimo.mensagem : ''
  ].filter(Boolean).map(note => '<p class="fee-note">' + esc(note) + '</p>').join('');
  const detalhesVersao = (p, option) => `${!ctx.publico && p.statusCatalogo === 'rascunho' ? '<p class="fee-note">Em preparação · dados em revisão.</p>' : ''}<p>${esc(option.detalhes || p.detalhes || p.descricao || '')}</p>${natalCondicoes(p, option, corporate)}`;
  const product = p => {
    const v = p.variantes[0];
    const cardId = cardIdFor(p, 0);
    const cover = p.fotoGeral || v;
    const price = prices.get(p.id);
    const total = p.variantes.length;
    const disponiveis = p.variantes.filter(v => !v.esgotado).length;
    const media = `<div class="product-media">
      <div class="product-photo-stage">${p.esgotado ? seloEsgotado : ''}
        <div class="product-photos" tabindex="-1">${photo(cover.alt || v.foto || v.referencia, cover.cor || p.cor, false, cover.imagem, cover.largura, cover.altura)}</div>
        <span class="photo-counter" aria-hidden="true" hidden></span>
        <div class="product-photo-controls" role="group" aria-label="Fotos de ${esc(p.nome)}" hidden>
          <button class="product-photo-arrow product-photo-prev" type="button" aria-label="Foto anterior">${icon('chevron')}</button>
          <button class="product-photo-arrow product-photo-next" type="button" aria-label="Próxima foto">${icon('chevron')}</button>
        </div>
      </div>
      <div class="product-photo-navigation">
        <div class="product-photo-dots" role="img" hidden></div>
      </div>
    </div>`;
    const anchors = p.variantes.flatMap((option, index) => [
      ...(index === 0 ? [] : [cardIdFor(p, index)]), ...(option.ancorasLegadas || [])
    ].map(anchor => `<span class="catalog-anchor" id="${esc(anchor)}" data-anchor-variant="${esc(option.id)}"></span>`)).join('');
    const details = p.variantes.map(option => `<details class="product-details"><summary>${p.variantes.length === 1 ? 'Detalhes' : `Detalhes · ${esc(option.nome)}`}</summary><div class="details-body">${detalhesVersao(p, option)}<p class="fallback-order">${priceMarkup(priceFor(option))} ${orderLink(p, option)}</p>${p.sabores ? `<ul class="flavor-links">${flavorsFor(p, option).map(flavor => `<li>${ctx.encerrada || p.esgotado || option.esgotado ? esc(flavor.nome) : orderLink(p, option, flavor)}</li>`).join('')}</ul>` : ''}</div></details>`).join('');
    const linkFicha = ctx.publico && snippetsNatal.has(p.id) ? `<p><a class="text-link" href="${esc(paginasProduto.get(p.id))}">Ver ficha de ${esc(p.nome)}</a></p>` : '';
    return `<article class="product-card" id="${cardId}" data-product="${p.id}" data-variant-id="${v.id}" data-families="${p.familias.join(' ')}">
      <span class="catalog-anchor" id="${natalCatalogo.ancoraProduto(p)}"></span>${anchors}${media}
      <div class="product-content">
      <h4 class="product-title" title="${esc(p.nome)}">${esc(p.nome)}</h4>
      <div class="product-pricing">
      ${!p.esgotado && disponiveis < total ? `<p class="stock-partial">${disponiveis} de ${total} modelos disponíveis</p>` : ''}
      ${priceNotes(p)}
      <div class="product-price">${priceMarkup(price)}</div>
      </div>
      <button class="n-button product-open js-only" type="button" data-open-product="${p.id}" data-variant-id="${v.id}" aria-label="Ver opções de ${esc(p.nome)}${p.esgotado ? ' · Esgotado' : ''}" aria-haspopup="dialog" aria-controls="product-dialog">${opcoesLabel}</button>
      <details class="product-fallback"><summary class="n-button product-fallback-action" aria-label="Ver opções de ${esc(p.nome)}${p.esgotado ? ' · Esgotado' : ''}">${opcoesLabel}</summary>${details}${linkFicha}</details>
      </div></article>`;
  };
  const cardCount = ctx.produtosPrincipais.length;
  const data = { produtos: selected.map(p => ({ ...natalCatalogo.produtoPublico(p), cardPrice: prices.get(p.id), paginaProduto: paginasProduto.get(p.id) || null })), pedidos, pagina: page.id, ano: natal.ano, encerrada: ctx.encerrada, corporativo: corporate, contatoGeral: defaultWa };
  const retiradaEPagamento = [
    site.politicas.retirada,
    site.politicas.antecedencia,
    !ctx.encerrada && natal.agenda.avisoAntecedencia,
    site.politicas.confirmacao,
    site.politicas.pagamento
  ].filter(Boolean).join(' ');
  const faq = [...ctx.faq.filter(f => f.id !== 'previa').filter(f => !ctx.encerrada || !['agenda', 'como-pedir'].includes(f.id)), {
    pergunta: natal.seo.faqLocal.pergunta,
    resposta: `${natal.seo.faqLocal.resposta} Endereço: ${site.endereco.rua}, ${site.endereco.bairro}, ${site.endereco.cidade}/${site.endereco.uf}. Atendemos ${site.bairrosAtendidos.join(', ')}. ${site.politicas.retirada}`
  }, { pergunta: 'Como funcionam retirada e pagamento?', resposta: retiradaEPagamento }];
  const catalogueItems = selected.flatMap(p => p.variantes.map(v => {
    const url = `${site.url}/natal/#${natalCatalogo.ancoraVersao(p, v)}`;
    const image = ctx.publico && natalCatalogo.fotoLocal(v.imagem);
    return { '@type': 'Thing', '@id': url, url, name: v.referencia, ...(image ? { image: `${site.url}${image.url}` } : {}) };
  }));
  const jsonLd = [localBusinessLd(), websiteLd(), breadcrumbLd(crumbs), {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: page.seo.title,
    description: page.seo.description,
    inLanguage: 'pt-BR',
    isPartOf: { '@id': `${site.url}/#website` },
    about: { '@id': `${site.url}/#organization` },
    publisher: { '@id': `${site.url}/#organization` },
    mainEntity: {
      '@type': 'ItemList', '@id': `${canonical}#catalogo`,
      numberOfItems: catalogueItems.length,
      itemListElement: catalogueItems.map((item, index) => ({ '@type': 'ListItem', position: index + 1, item }))
    }
  }];
  const agendaNota = ctx.encerrada
    ? `<p class="agenda-note" role="status">Agenda de Natal encerrada. ${esc(natal.agenda.mensagem)}</p>`
    : '';
  const social = natalCatalogo.fotoLocal(page.seo.imagemSocial);
  const visualGroupId = p => p.publicos.includes('corporativo') ? 'empresas' : p.categoria || p.tipoProduto;
  const visualGroups = page.id === 'colecao' || corporate ? [...new Set(mainSelected.map(visualGroupId))].map(id => ({ id, titulo: corporate ? ctx.grupos.find(g => g.id === id)?.titulo || natal.empresas.titulo : id === 'empresas' ? natal.empresas.titulo : natal.categorias.find(c => c.id === id)?.titulo || natal.categorias.find(c => c.id === id)?.nome || id, icone: natal.categorias.find(c => c.id === id)?.icone || 'gift', funcao: 'principal', produtos: mainSelected.filter(p => visualGroupId(p) === id) })) : ctx.grupos.filter(g => g.funcao === 'principal');
  const groupAliases = group => page.id === 'colecao' || corporate ? [...new Set(group.produtos.map(p => p.categoria))].filter(id => id && id !== group.id && !visualGroups.some(g => g.id === id)).map(id => `<span class="catalog-anchor" id="grupo-${esc(id)}"></span>`).join('') : '';
  const linkedCategories = new Map(natalRegistro
    .filter(({ pagina, publico }) => page.linksIds?.includes(pagina.id) && pagina.tipo === 'categoria' && (!ctx.publico || publico))
    .map(({ pagina }) => [pagina.id, pagina.rota]));
  const renderGroup = group => {
    const url = linkedCategories.get(group.id);
    const titulo = esc(group.titulo);
    const heading = url ? `<a href="${esc(url)}">${titulo}</a>` : titulo;
    return `<section class="${group.id === 'empresas' ? 'company-section' : 'catalog-group'}" id="${group.id === 'empresas' ? 'empresas' : `grupo-${esc(group.id)}`}" data-group="${esc(group.id)}" data-group-role="${group.funcao}" aria-labelledby="heading-${esc(group.id)}">${groupAliases(group)}<div class="n-wrap"><div class="group-heading"><span class="group-symbol">${icon(group.icone || 'gift')}</span><h3 id="heading-${esc(group.id)}">${heading}</h3></div><div class="${group.id === 'empresas' ? 'company-grid' : 'product-grid'}">${group.produtos.map(product).join('')}</div></div></section>`;
  };
  const filterCategories = [...new Set(mainSelected.flatMap(p => p.familias))].map(id => natal.categorias.find(c => c.id === id) || { id, nome: id, icone: 'gift' });
  const renderRelated = () => ctx.itensRelacionados.length ? `<section class="related-section" aria-labelledby="related-title"><div class="n-wrap"><h2 id="related-title">Ver também</h2><div class="related-grid">${ctx.itensRelacionados.filter(({ produto, variante }) => variante === produto.variantes[0]).map(({ produto: p, variante: v }) => `<a class="related-card" id="${natalCatalogo.ancoraVersao(p, v)}" data-related-product="${esc(p.id)}" data-related-variant="${esc(v.id)}" href="${esc(itemUrl(p, v))}" data-open-product="${esc(p.id)}" data-variant-id="${esc(v.id)}" aria-label="Ver opções de ${esc(p.nome)}${p.esgotado ? ' · Esgotado' : ''}">
      ${p.variantes.slice(1).map(option => `<span class="catalog-anchor" id="${natalCatalogo.ancoraVersao(p, option)}"></span>`).join('')}
      ${photo(v.alt || v.foto || v.referencia, v.cor || p.cor, false, v.imagem, v.largura, v.altura)}
      <div class="related-copy">${p.esgotado ? seloEsgotado : ''}<h3>${esc(v.referencia)}</h3><p class="product-price">${priceMarkup(priceFor(v))}</p>${priceNotes(p)}<span class="related-action">${opcoesLabel}</span></div>
    </a>`).join('')}</div></div></section>` : '';
  return `<!doctype html><html lang="pt-BR"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${esc(page.seo.title)}</title><meta name="description" content="${esc(page.seo.description)}">
    <meta name="robots" content="${ctx.publico && !natalPreview ? 'index, follow' : 'noindex, nofollow'}">
    <link rel="canonical" href="${canonical}"><meta name="theme-color" content="#173e32">
    <meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${esc(page.seo.title)}"><meta property="og:description" content="${esc(page.seo.description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${site.url}${social?.url || '/assets/images/brand/logo.jpeg'}"><meta property="og:image:alt" content="${esc(social ? page.seo.imagemSocialAlt : 'Logo Basilio Bolos')}">
    <meta property="og:site_name" content="${esc(site.nome)}"><meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/favicon-v2.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,400,20,1;9..144,500,20,1&family=Nunito+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer">
    <link rel="stylesheet" href="/css/natal.css?v=${natalAssetsVersion}">${comDestaques ? estilosDestaquesNatal : ''}<script src="/js/app.js" defer></script><script src="/js/natal.js?v=${natalAssetsVersion}" defer></script>
    ${scriptsNatalLd(jsonLd)}
    <script id="natal-data" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
    </head><body class="natal" data-catalog-page="${page.id}" data-campaign-year="${natal.ano}">
    <a href="#catalogo" class="skip-link">Pular para o catálogo</a>
    ${navbar('natal', { icon, nativeDropdown: true, message: ctx.encerrada ? site.mensagemPadrao : corporate ? 'Olá! Quero um orçamento para minha empresa.' : 'Olá! Quero fazer uma encomenda da coleção de Natal.', closed: ctx.encerrada })}
    <main>${breadcrumb(crumbs.map((c, i) => i === crumbs.length - 1 ? { nome: c.nome } : c))}<section class="hero"><div class="n-wrap hero-grid"><div class="hero-copy"><p class="eyebrow">${icon('star')} ${esc(hero.eyebrow)}</p><h1 class="hero-title">${esc(page.h1)}</h1><p class="hero-description">${esc(page.introducao)}</p>${agendaNota}<div class="hero-actions"><a class="n-button" href="#catalogo">Ver presentes ${icon('arrow')}</a></div><p class="hero-note">${icon('pin')} ${esc(hero.nota)}</p></div>${heroArt}</div></section>
    <section class="catalog-section" id="catalogo" aria-labelledby="catalog-title"><div class="n-wrap"><div class="section-heading"><h2 id="catalog-title">${esc(natal.catalogo.titulo)}</h2></div>
    <div class="catalog-tools js-only"><nav class="category-nav" aria-label="Filtrar por tipo de produto"><button type="button" class="category-button" data-category="todos" aria-pressed="true">${icon('gift')} Ver tudo</button>${filterCategories.map(c => `<button type="button" class="category-button" data-category="${esc(c.id)}" aria-pressed="false">${icon(c.icone)} ${esc(c.nome)}</button>`).join('')}</nav><div class="filter-row"><div class="search-field"><label class="sr-only" for="product-search">Buscar por produto ou presente</label>${icon('search')}<input type="search" id="product-search" placeholder="O que você procura?" autocomplete="off"></div></div><p class="catalog-status" id="catalog-status" role="status" aria-live="polite">${cardCount} presentes para descobrir</p></div>
    <p class="no-js-note">Abra as opções do produto para pedir pelo WhatsApp.</p>
    <div id="empty-state" class="empty-state" hidden><h3>Nenhum presente por aqui.</h3><p>Tente outro nome ou veja todos os produtos.</p><button type="button" class="n-button secondary" id="clear-filters">Ver todos os produtos</button></div>
    </div>
    ${visualGroups.filter(g => g.id !== 'empresas').map(renderGroup).join('')}
    </section>
    ${visualGroups.filter(g => g.id === 'empresas').map(renderGroup).join('')}
    <section class="faq-section"><div class="n-wrap faq-grid"><div class="section-heading"><h2>Dúvidas frequentes</h2></div><div class="faq-list">${faq.map(f => `<details><summary>${esc(f.pergunta)}</summary><p>${esc(f.resposta)}</p></details>`).join('')}</div></div></section>
    <section class="visit-section" id="retirada"><div class="n-wrap visit-grid"><div><h2>Retirada em Santo André</h2><p>${esc(site.endereco.rua)}<br>${esc(site.endereco.bairro)} · ${esc(site.endereco.cidade)}/${esc(site.endereco.uf)}</p><a class="n-button" href="${esc(site.endereco.mapsUrl)}" target="_blank" rel="noopener">${icon('pin')} Ver no mapa</a></div><div><h3>Horários de retirada</h3><p>${esc(site.horario)}.</p>${horariosNatal().map(texto => `<p>${esc(texto)}</p>`).join('')}<details class="product-details"><summary>Retirada e pagamento</summary><div class="details-body"><p>${esc(retiradaEPagamento)}</p></div></details></div></div></section>${renderRelated()}${comDestaques ? chamadaNatal() : ''}</main>
    ${footer({ pinIcon: icon('pin') })}
    ${waFloat(ctx.encerrada ? site.mensagemPadrao : corporate ? 'Olá! Quero um orçamento para minha empresa.' : 'Olá! Quero saber mais sobre os presentes de Natal.')}
    ${privacyBanner()}
    <dialog class="product-dialog" id="product-dialog" aria-labelledby="dialog-title">
      <button class="icon-button dialog-close" type="button" data-close-dialog aria-label="Fechar detalhes" autofocus>${icon('close')}</button>
      <div class="dialog-grid"><div class="dialog-image" id="dialog-image" role="group" aria-label="Fotos deste produto"><div class="gallery-frame"><div id="dialog-photo"><button class="cookie-zoom" id="gallery-zoom" type="button" aria-label="Ampliar foto" aria-haspopup="dialog" aria-controls="natal-photo-lightbox" hidden>${icon('search')}</button></div><div class="gallery-arrows" id="gallery-arrows" hidden><button class="icon-button gallery-prev" type="button" aria-label="Foto anterior">${icon('chevron')}</button><button class="icon-button gallery-next" type="button" aria-label="Próxima foto">${icon('chevron')}</button></div></div><div class="gallery-dots" id="gallery-dots" hidden></div><p class="gallery-status" id="gallery-status" aria-live="polite" hidden></p></div><div id="product-options"><h2 id="dialog-title"></h2><p class="dialog-description" id="dialog-description"></p><div class="field-group" id="variant-field"><label for="variant-select">Versão</label><select id="variant-select"></select></div><div class="field-group" id="flavor-field" hidden><label for="flavor-select">Sabor</label><select id="flavor-select"></select></div><div class="dialog-price" id="dialog-price" aria-live="polite"><p class="product-price"><small></small> <strong></strong></p><p class="dialog-disclaimer" id="dialog-disclaimer"></p><p class="dialog-disclaimer" id="dialog-minimum" hidden></p></div><div class="dialog-actions"><button class="n-button stock-disabled" type="button" id="dialog-sold-out" disabled hidden>Esgotado</button><a class="n-button" id="dialog-order" href="${defaultWa}" target="_blank" rel="noopener">${waIcon}<span>${fullOrderLabel}</span></a><a class="text-link" id="dialog-product-page" hidden>Ver detalhes ${icon('arrow')}</a></div></div></div></dialog>
    <dialog class="cookie-lightbox" id="natal-photo-lightbox" aria-label="Foto do produto">
      <form method="dialog"><button class="icon-button dialog-close" aria-label="Fechar foto" autofocus>${icon('close')}</button></form>
      <img alt="" width="800" height="800">
    </dialog>
    </body></html>`;
}

function renderSitemap() {
  const urls = [
    ...natalPublico.map(ctx => ({ loc: ctx.pagina.rota, updatedAt: ctx.pagina.updatedAt, priority: '0.9', changefreq: 'weekly', images: [{ loc: natalCatalogo.fotoLocal(ctx.pagina.seo.imagemSocial).url, title: ctx.pagina.seo.imagemSocialAlt }] })),
    ...Array.from(snippetsNatal.values(), ({ rota, imagem, dados }) => ({
      loc: rota, priority: '0.8', changefreq: 'weekly', images: [{ loc: imagem, title: dados.name }]
    })),
    {
      loc: '/', priority: '1.0', changefreq: 'weekly',
      images: [
        { loc: '/assets/images/hero/hero.jpeg', title: 'Basilio Bolos - Confeitaria Artesanal' },
        { loc: '/assets/images/brand/logo.jpeg', title: 'Logo Basilio Bolos' }
      ]
    },
    ...produtosNoSitemap.map((p) => ({
      loc: `/${p.url}`, priority: '0.9', changefreq: 'weekly',
      images: [{ loc: `/${p.imagem}`, title: `${p.titulo} - ${site.nome}` }]
    }))
  ];
  const imageTags = (u) => (u.images || []).map((img) => `
    <image:image>
      <image:loc>${site.url}${img.loc}</image:loc>
      <image:title>${esc(img.title)}</image:title>
    </image:image>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url>
    <loc>${site.url}${u.loc}</loc>
    ${natalCatalogo.dataValida(u.updatedAt || seoPages[u.loc]?.updatedAt) ? `<lastmod>${u.updatedAt || seoPages[u.loc].updatedAt}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${imageTags(u)}
  </url>`).join('\n')}
</urlset>
`;
}

// ---------- Página 404 ----------
function render404() {
  const body = `
    <section class="not-found-page section-surface-light" aria-labelledby="not-found-title">
      <div class="container text-center">
        <span class="not-found-code" aria-hidden="true">404</span>
        <h1 id="not-found-title" class="not-found-title">Esta página não existe</h1>
        <p class="not-found-text">O endereço que você tentou acessar não foi encontrado.</p>
        <a href="/" class="btn btn-lg not-found-button"><i class="fa-solid fa-house" aria-hidden="true"></i> Ir para a página principal</a>
        ${divulgarNatal ? `<div class="not-found-natal" data-natal-promotion data-natal-until="${esc(natal.divulgacao.fimExclusivo)}"><a href="/natal/" class="natal-callout-button">${natalGiftIcon()} ${esc(natal.divulgacao.link404)}</a></div>` : ''}
      </div>
    </section>`;
  return layout({
    seo: {
      title: `Página não encontrada | ${site.nome}`,
      description: 'A página que você procurou não existe. Volte ao início e confira nossos bolos, doces e sobremesas artesanais em Santo André/SP.'
    },
    canonical: '/404.html',
    active: null,
    jsonLd: [],
    body,
    ogType: 'website',
    robots: 'noindex, nofollow',
    minimal: true
  });
}

// ---------- Política de privacidade e cookies ----------
function renderPrivacy() {
  const contactUrl = waHref('Olá! Gostaria de exercer meus direitos previstos na LGPD ou tirar dúvidas sobre privacidade.');
  const googlePrivacyUrl = 'https://policies.google.com/privacy';
  const body = `
    <header class="page-hero">
      <div class="container text-center">
        <h1 class="page-hero-title">Privacidade e cookies</h1>
        <p class="page-hero-subtitle mx-auto">Como usamos o Google Analytics 4 e seus cookies de métricas.</p>
      </div>
    </header>
    <section class="py-5 ${surface('light')}">
      <article class="container privacy-content">
        <p class="privacy-lead"><strong>Última atualização:</strong> ${esc(new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${site.privacidade.atualizadaEm}T12:00:00Z`)))}.</p>
        <p>Esta página descreve exatamente o uso de cookies e métricas no site Basilio Bolos. O único serviço de medição utilizado é o Google Analytics 4, identificado pela propriedade <code>G-C07W6E0102</code>.</p>

        <h2>1. Quem administra o tratamento</h2>
        <p>O site é operado sob o nome comercial <strong>${esc(site.nome)}</strong>. Dúvidas sobre esta política ou solicitações relacionadas aos seus dados podem ser enviadas pelo WhatsApp <a href="${contactUrl}" target="_blank" rel="noopener">${esc(site.telefoneDisplay)}</a>.</p>

        <h2>2. O que o Google Analytics mede</h2>
        <p>O Google Analytics é carregado somente depois que você clica em <strong>Aceitar cookies</strong>. Com o consentimento, o site envia:</p>
        <ul>
          <li><strong>Visualização de página:</strong> o caminho da página visitada, como <code>/bolos/</code>.</li>
          <li><strong>Evento <code>whatsapp_click</code>:</strong> o clique em um botão de WhatsApp, um rótulo técnico da posição do link, como <code>nav</code>, <code>hero</code>, <code>contato</code>, <code>cta-band</code> ou <code>float</code>, e o caminho da página onde ocorreu o clique. ${esc(site.privacidade.eventosNatal)}</li>
          <li><strong>Dados técnicos do serviço:</strong> o Google pode receber informações técnicas necessárias ao funcionamento do Analytics, como navegador, dispositivo e identificadores dos cookies.</li>
        </ul>
        <p>O código do site não envia ao Analytics nome, telefone, endereço, mensagem pré-preenchida do WhatsApp, conteúdo do pedido, CPF, e-mail, User-ID ou dados de pagamento. Também não usamos Google Signals, personalização de anúncios, Meta Pixel, TikTok Pixel, Hotjar, Clarity ou outro serviço de rastreamento.</p>

        <h2>3. Cookies utilizados</h2>
        <ul>
          <li><strong><code>_ga</code> e <code>_ga_*</code>:</strong> cookies do Google Analytics, criados somente após o aceite, para distinguir a navegação e medir visualizações e cliques. O código configura validade local de até um ano.</li>
          <li><strong><code>basilio_privacy_consent</code>:</strong> registro no armazenamento local do navegador, e não um cookie, usado para lembrar se você aceitou ou recusou as métricas.</li>
        </ul>
        <p>Não usamos cookies próprios de publicidade, remarketing ou venda de dados. A retenção dos dados dentro da propriedade do Google Analytics é configurada no painel do Google e deve ser revisada pelo administrador da conta.</p>

        <h2>4. Outros recursos do site</h2>
        <p>O site carrega Google Fonts, Bootstrap pelo jsDelivr e Font Awesome pelo cdnjs apenas para fontes, estilos e componentes visuais. Esses recursos não recebem os eventos de cliques descritos acima e não são usados pelo site como ferramentas de métricas. Os botões de WhatsApp, Google Maps, Instagram, Facebook e TikTok são links; o tratamento feito por esses serviços começa quando você decide acessá-los.</p>
        <p>O Google Analytics é fornecido pelo Google LLC e pode realizar tratamento internacional conforme a <a href="${googlePrivacyUrl}" target="_blank" rel="noopener noreferrer">Política de privacidade do Google</a>.</p>

        <h2>5. Consentimento e revogação</h2>
        <p>As métricas são baseadas no seu consentimento. Sem o aceite, o script do Google Analytics não é carregado, nenhum evento é enviado e os cookies de Analytics são removidos quando possível. Você pode mudar sua escolha a qualquer momento em <button type="button" class="link-button" data-privacy-settings>Preferências de cookies</button>, no rodapé de qualquer página.</p>
        <p>O site é estático e não possui formulário, banco de dados ou sistema próprio para armazenar pedidos. As mensagens enviadas ao WhatsApp não passam pelo Analytics.</p>

        <h2>6. Seus direitos</h2>
        <p>Você pode solicitar informações sobre este tratamento, confirmar a existência de dados associados a você, pedir correção ou eliminação quando aplicável e revogar o consentimento. Envie a solicitação pelo <a href="${contactUrl}" target="_blank" rel="noopener">canal de WhatsApp</a>. Também é possível peticionar à ANPD nas hipóteses previstas na LGPD.</p>

        <h2>7. Atualizações</h2>
        <p>Esta política será atualizada se o identificador, a finalidade, os eventos ou os serviços de métricas forem alterados. A data da última atualização aparece no início desta página.</p>
      </article>
    </section>`;

  return layout({
    seo: {
      title: `Privacidade e cookies | ${site.nome}`,
      description: `Uso do Google Analytics 4 e cookies de métricas no site ${site.nome}.`
    },
    canonical: '/privacidade/',
    active: null,
    jsonLd: [],
    body,
    ogType: 'article',
    robots: 'noindex, follow'
  });
}

function renderLlms() {
  const linhas = produtos.map((p) => `- [${p.titulo}](${site.url}/${p.url}): ${p.descricao} ${p.precoDestaque}.`);
  if (natalPublico.length) {
    linhas.push('', `## Natal ${natal.ano}`, '', natal.agenda.mensagem, ...horariosNatal(), '');
  }
  for (const ctx of natalPublico) {
    linhas.push(`- [${ctx.pagina.seo.title}](${site.url}${ctx.pagina.rota}): ${ctx.pagina.seo.description}${ctx.encerrada ? ' Agenda de Natal encerrada; contato geral.' : ''}`);
    for (const { produto: p, variante: v } of ctx.itens) linhas.push(`  - ${v.referencia}:${p.esgotado || v.esgotado ? ' Esgotado.' : ''} ${v.precoStatus === 'sob-consulta' ? 'sob consulta' : `${moneyCents(v.preco)} por ${v.unidade}`}.${p.taxaArte ? ` Taxa adicional de ${moneyCents(p.taxaArte)} ${p.taxaArteDescricao || 'por arte'}.` : ''}${v.minimo?.mensagem ? ` ${v.minimo.mensagem}` : ''}${v.prazo?.mensagem ? ` ${v.prazo.mensagem}` : ''}`);
  }
  return `# ${site.nome}

> ${site.descricao}

Confeitaria artesanal que trabalha sob encomenda em Santo André/SP (Brasil), há 10 anos.
Endereço de retirada: ${site.endereco.rua} - ${site.endereco.bairro}, ${site.endereco.cidade}/${site.endereco.uf} - CEP ${site.endereco.cep}.
Retiradas com horário marcado: ${site.horario}. Pedidos pelo WhatsApp ${site.telefoneDisplay}.
Bairros atendidos: ${site.bairrosAtendidos.join(', ')}.
${site.politicas.antecedencia} ${site.politicas.confirmacao} ${site.politicas.retirada}

## Produtos

${linhas.join('\n')}

## Links

- [Site](${site.url}/)
- [Instagram](${site.social.instagram})
- [Facebook](${site.social.facebook})
- [TikTok](${site.social.tiktok})
- [Google Maps](${site.endereco.mapsUrl})
`;
}

// ---------- Escrita dos arquivos ----------
const paginasGeradas = [];
function writeFile(relPath, content) {
  const full = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  if (relPath.endsWith('.html')) paginasGeradas.push('/' + relPath.replace(/index\.html$/, ''));
  console.log('✔', relPath);
}

prepareDist();
for (const relPath of PUBLIC_DIRECTORIES) copyPublicDirectory(relPath);
for (const relPath of PUBLIC_FILES) copyPublicFile(relPath);

writeFile('index.html', renderHome());
const rotasDeProdutoComConteudo = new Map([...rotasDeProduto].filter(([id]) =>
  !natalProductLayouts.size || natalProductLayouts.has('legacy') || natalProductLayouts.has(id)
));
const layoutLegado = natalProductLayouts.has('legacy');
const renderDetalhesProduto = layoutLegado ? renderProdutoNatal : renderProdutoNatalDetalhado;
for (const ctx of natalRegistro) writeFile(`${ctx.pagina.rota.slice(1)}index.html`, renderNatal(ctx, rotasDeProdutoComConteudo));
for (const produto of produtosComPagina) {
  const rota = rotasDeProduto.get(produto.id);
  if (!rotasDeProdutoComConteudo.has(produto.id)) {
    writeFile(`${rota.slice(1)}index.html`, paginaProdutoNatal(colecao, produto));
    continue;
  }
  const parcial = !produto.esgotado && produto.variantes.some(v => v.esgotado);
  const conteudo = !parcial && layoutLegado && produto.id === 'caneca-globo-biscoitos'
    ? renderKitCanecaBiscoitos(colecao, produto)
    : !parcial && produto.id === 'biscoito-saquinho-decorado'
      ? renderBiscoitoSaquinhoPiloto(colecao, produto)
      : !parcial && produto.id === 'biscoito-saquinho'
        ? paginaProdutoNatal(colecao, produto, {
            css: 'natal-biscoito-saquinho-decorado.css',
            classe: 'natal-cookie-pilot',
            conteudo: renderBiscoitoCarimbado(produto, {
              esc, site, waHref, waIcon, encerrada: colecao.encerrada,
              icon: natalIcon, preco: natalPrecoExato,
              ancora: natalCatalogo.ancoraProduto(produto), pedido: mensagemPedidoNatal, ano: natal.ano,
              detalhesConsumo: natalDetalhesConsumo
            })
          })
        : paginaProdutoNatal(colecao, produto, {
            css: layoutLegado ? 'natal-produto.css' : 'natal-biscoito-saquinho-decorado.css',
            classe: layoutLegado ? 'natal-produto' : 'natal-cookie-pilot',
            conteudo: renderDetalhesProduto(produto, {
              esc, site, waHref, waIcon, encerrada: colecao.encerrada,
              icon: natalIcon, preco: natalPrecoExato, moeda: moneyCents, ano: natal.ano,
              condicoes: natalCondicoes, ancora: natalCatalogo.ancoraProduto(produto),
              pedido: mensagemPedidoNatal, orcamento: mensagemOrcamentoNatal
            })
          });
  writeFile(`${rota.slice(1)}index.html`, conteudo);
}
writeFile('bolos/index.html', renderBolos('redondo'));
writeFile('bento-cake/index.html', renderBentoCake());
writeFile('doces/index.html', renderDoces());
for (const data of paginasSimples) {
  writeFile(`${data.slug}/index.html`, renderSimples(data));
}
writeFile('sitemap.xml', renderSitemap());
writeFile('llms.txt', renderLlms());
writeFile('404.html', render404());
writeFile('privacidade/index.html', renderPrivacy());

console.log('\nSite gerado com sucesso! Páginas: ' + paginasGeradas.join(', '));
