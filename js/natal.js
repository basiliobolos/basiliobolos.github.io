(() => {
  'use strict';
  // Menu nativo compartilhado pelas páginas de Natal.
  const dropdown = document.querySelector('[data-natal-dropdown]');
  const dropdownLinks = document.getElementById('product-links');
  const setDropdown = open => {
    dropdown.setAttribute('aria-expanded', String(open));
    dropdownLinks.classList.toggle('show', open);
  };
  dropdown.addEventListener('click', () => setDropdown(dropdown.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!dropdown.closest('.dropdown').contains(event.target)) setDropdown(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dropdown.getAttribute('aria-expanded') === 'true') {
      setDropdown(false); dropdown.focus(); event.stopImmediatePropagation();
    }
    if (event.key === 'Tab' && document.body.classList.contains('menu-open')) {
      const controls = [...document.querySelectorAll('#mainNav a, #mainNav button')].filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
      const first = controls[0]; const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  dropdownLinks.addEventListener('click', () => setDropdown(false));

  const mobilePhotos = window.matchMedia('(max-width: 759px)');
  const photoDotWindow = 5;
  const cardPhotoIndex = track => track.clientWidth
    ? Math.max(0, Math.min(Math.round(track.scrollLeft / track.clientWidth), track.children.length - 1))
    : 0;

  function indicatePhoto(dots, counter, index) {
    const total = dots.children.length;
    if (total < 2) return;
    const lastFirst = Math.max(0, total - photoDotWindow);
    const storedFirst = Number(dots.dataset.firstNormal);
    let first = Number.isInteger(storedFirst)
      ? Math.max(0, Math.min(storedFirst, lastFirst))
      : 0;
    if (index < first) first = index;
    else if (index >= first + photoDotWindow) first = index - photoDotWindow + 1;
    first = Math.max(0, Math.min(first, lastFirst));
    dots.dataset.firstNormal = String(first);
    const end = Math.min(first + photoDotWindow, total);
    counter.textContent = `${index + 1}/${total}`;
    dots.setAttribute('aria-label', `Foto ${index + 1} de ${total}`);
    for (const [i, dot] of [...dots.children].entries()) {
      const active = i === index;
      const normal = i >= first && i < end;
      const small = i === first - 1 || i === end;
      dot.hidden = !normal && !small;
      dot.classList.toggle('is-active', active);
      dot.classList.toggle('is-small', small);
      if (dot.matches('button')) dot.setAttribute('aria-pressed', String(active));
    }
  }

  function observePhotoStrip(track, dots, counter) {
    const refresh = () => {
      const show = mobilePhotos.matches && track.children.length > 1;
      dots.hidden = counter.hidden = !show;
      if (show) indicatePhoto(dots, counter, cardPhotoIndex(track));
    };
    track.addEventListener('scroll', refresh, { passive: true });
    mobilePhotos.addEventListener('change', refresh);
    refresh();
  }

  function setupCookiePilot(root, selection) {
    const options = [...root.querySelectorAll('[data-cookie-option]')];
    const photos = [...root.querySelectorAll('[data-cookie-photo-for]')];
    const track = root.querySelector('[data-cookie-track]');
    const dots = root.querySelector('[data-cookie-dots]');
    const counter = root.querySelector('[data-cookie-counter]');
    const arrows = root.querySelector('.cookie-gallery-arrows');
    const currentName = root.querySelector('[data-cookie-current-name]');
    const currentDetails = root.querySelector('[data-cookie-current-details]');
    const currentPrice = root.querySelector('[data-cookie-current-price]');
    const product = root.hasAttribute('data-cookie-product');
    const flavorGroups = [...root.querySelectorAll('[data-cookie-flavors-for]')];
    const conditions = [...root.querySelectorAll('[data-cookie-conditions-for]')];
    const currentUnit = root.querySelector('[data-cookie-current-unit]');
    const order = root.querySelector('[data-cookie-order-link]');
    const note = root.querySelector('[data-cookie-model-note]');
    if (!options.length) return;
    const photoModels = new Map(photos.map(photo => [photo, photo.dataset.cookiePhotoFor.split(' ')]));
    let activeModel;
    let activeFlavor;
    let scrollTarget;

    const showPhoto = (activePhoto, scroll) => {
      const index = photos.indexOf(activePhoto);
      if (index < 0) return;
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      if (scroll && (index !== cardPhotoIndex(track) || scrollTarget)) {
        scrollTarget = activePhoto;
        track.scrollTo({ left: index * track.clientWidth, behavior });
      }
      indicatePhoto(dots, counter, index);
      for (const photo of photos) {
        const active = photo === activePhoto;
        photo.classList.toggle('is-selected', active);
        if (product) photo.tabIndex = active ? 0 : -1;
        if (active) photo.setAttribute('aria-current', 'true');
        else photo.removeAttribute('aria-current');
      }
    };

    const select = (option, selectedPhoto, scroll = true) => {
      const model = option.dataset.cookieOption;
      const linkedPhotos = photos.filter(photo => photoModels.get(photo).includes(model));
      const firstPhoto = linkedPhotos.find(photo => photoModels.get(photo)[0] === model) || linkedPhotos[0];
      let price = option.dataset.cookiePrice;
      if (product) {
        const details = option.dataset.cookieDetails;
        currentDetails.hidden = !details;
        currentDetails.closest('.cookie-selected').hidden = options.length === 1 && !details;
        let flavor;
        for (const group of flavorGroups) {
          const field = group.querySelector('select');
          const visible = group.dataset.cookieFlavorsFor === model;
          group.hidden = field.disabled = !visible;
          if (!visible) continue;
          const choices = [...field.options];
          const preferred = !activeModel
            ? choices.find(choice => choice.value === selection.get('sabor'))
            : activeModel !== model && choices.find(choice => choice.dataset.cookieFlavorKey === activeFlavor?.dataset.cookieFlavorKey);
          const photoFlavors = selectedPhoto?.dataset.cookiePhotoFlavors?.split(' ') || [];
          const fromPhoto = photoFlavors.includes((preferred || field.selectedOptions[0])?.value)
            ? null : choices.find(choice => photoFlavors.includes(choice.value));
          if (fromPhoto || preferred) field.value = (fromPhoto || preferred).value;
          flavor = field.selectedOptions[0];
        }
        const choice = (flavor || option).dataset;
        price = choice.cookiePrice;
        currentUnit.textContent = choice.cookieUnit;
        currentUnit.hidden = !choice.cookieUnit;
        if (order) {
          const unavailable = !choice.cookieOrder;
          order.hidden = unavailable;
          const soldOut = root.querySelector('.cookie-order .stock-disabled');
          if (soldOut) soldOut.hidden = !unavailable;
          if (unavailable) order.removeAttribute('href');
          else order.href = choice.cookieOrder;
        }
        for (const panel of conditions) panel.hidden = panel.dataset.cookieConditionsFor !== model;
        const text = conditions.find(panel => !panel.hidden)?.dataset.cookieNote || '';
        note.textContent = text;
        note.hidden = !text;
        const flavorChanged = activeModel === model && flavor !== activeFlavor;
        const directFlavor = !activeModel && flavor?.value === selection.get('sabor');
        if (!selectedPhoto && (flavorChanged || directFlavor)) {
          selectedPhoto = linkedPhotos.find(photo => photo.getAttribute('href') === flavor?.dataset.cookieImage)
            || (activeModel === model ? linkedPhotos.find(photo => photo.classList.contains('is-selected')) : undefined);
        }
        activeModel = model;
        activeFlavor = flavor;
      }
      currentName.textContent = option.dataset.cookieName;
      currentDetails.textContent = option.dataset.cookieDetails;
      currentPrice.textContent = price;
      showPhoto(linkedPhotos.includes(selectedPhoto) ? selectedPhoto : firstPhoto, scroll);
    };

    const navigate = (photo, scroll) => {
      const models = photoModels.get(photo);
      const option = options.find(item => item.checked && models.includes(item.dataset.cookieOption))
        || options.find(item => item.dataset.cookieOption === models[0]);
      if (!option) return;
      option.checked = true;
      select(option, photo, scroll);
    };

    for (const option of options) {
      option.addEventListener('change', () => {
        if (option.checked) select(option);
      });
    }
    for (const group of flavorGroups) {
      group.querySelector('select').addEventListener('change', () => select(options.find(option => option.checked)));
    }
    const modelo = selection.get('modelo');
    const legacyPhoto = photos.find(photo => photo.dataset.cookieLegacyModel === modelo);
    const requestedModel = legacyPhoto?.dataset.cookiePhotoFor || modelo;
    const requested = options.find(option => option.dataset.cookieOption === requestedModel);
    const selected = requested || options.find(option => option.checked) || options[0];
    selected.checked = true;
    select(selected, legacyPhoto);
    if (!photos.length) return;

    for (const photo of photos) {
      photo.addEventListener('click', () => navigate(photo, false));
    }
    for (const [index, button] of [...dots.children].entries()) {
      button.addEventListener('click', () => navigate(photos[index], true));
    }
    for (const button of arrows.querySelectorAll('[data-cookie-step]')) {
      button.addEventListener('click', () => {
        const index = (cardPhotoIndex(track) + Number(button.dataset.cookieStep) + photos.length) % photos.length;
        navigate(photos[index], true);
      });
    }
    let scrollTimer;
    track.addEventListener('scroll', () => {
      const index = cardPhotoIndex(track);
      indicatePhoto(dots, counter, index);
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        const target = photos[cardPhotoIndex(track)];
        const fromSelection = target === scrollTarget;
        scrollTarget = undefined;
        if (fromSelection) showPhoto(target, false);
        else navigate(target, false);
      }, 120);
    }, { passive: true });

    if (photos.length < 2) {
      arrows.hidden = true;
      dots.hidden = counter.hidden = true;
    } else {
      arrows.hidden = dots.hidden = counter.hidden = false;
      indicatePhoto(dots, counter, cardPhotoIndex(track));
    }
  }


  function setupPhotoLightbox(lightbox) {
    if (typeof lightbox?.showModal !== 'function') return null;
    const enlarged = lightbox.querySelector('img');
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) lightbox.close();
    });
    return (source, alt) => {
      enlarged.src = source;
      enlarged.alt = alt;
      lightbox.showModal();
    };
  }

  const catalog = document.getElementById('natal-data');
  const openPhotoLightbox = setupPhotoLightbox(document.getElementById('natal-photo-lightbox') || document.getElementById('kit-lightbox'));
  if (!catalog) {
    const selection = new URLSearchParams(window.location.search);
    const modelo = selection.get('modelo');
    const radio = [...document.querySelectorAll('[data-kit-model]')].find(input => input.dataset.kitModel === modelo);
    if (radio) radio.checked = true;
    const cookiePilot = document.querySelector('[data-cookie-pilot]');
    if (cookiePilot) setupCookiePilot(cookiePilot, selection);
    const modelos = [...document.querySelectorAll('[data-page-model]')];
    const selected = modelos.find(option => option.dataset.pageModel === modelo);
    if (selected) {
      selected.classList.add('is-selected');
      for (const option of modelos.filter(option => option.matches('details'))) option.open = option === selected;
      const sabor = [...selected.querySelectorAll('[data-page-flavor]')].find(input => input.dataset.pageFlavor === selection.get('sabor'));
      if (sabor) sabor.checked = true;
    }
    for (const strip of document.querySelectorAll('[data-natal-strip]')) {
      const track = strip.querySelector('[data-natal-track]');
      const dots = strip.querySelector('[data-natal-dots]');
      const counter = strip.querySelector('[data-natal-counter]');
      dots.replaceChildren(...Array.from(track.children, () => document.createElement('span')));
      observePhotoStrip(track, dots, counter);
    }
    if (openPhotoLightbox) {
      for (const link of document.querySelectorAll('[data-natal-lightbox], [data-kit-photo]')) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          openPhotoLightbox(link.href, link.querySelector('img').alt);
        });
      }
    }
    document.body.classList.add('js-ready');
    return;
  }

  const data = JSON.parse(catalog.textContent);
  const products = new Map(data.produtos.map(product => [product.id, product]));
  const cards = [...document.querySelectorAll('[data-product]')];
  const search = document.getElementById('product-search');
  const dialog = document.getElementById('product-dialog');
  const productPageLink = document.getElementById('dialog-product-page');
  const variant = document.getElementById('variant-select');
  const flavor = document.getElementById('flavor-select');
  const gallery = document.getElementById('dialog-image');
  const galleryPhoto = document.getElementById('dialog-photo');
  const galleryZoom = document.getElementById('gallery-zoom');
  const galleryDots = document.getElementById('gallery-dots');
  const galleryArrows = document.getElementById('gallery-arrows');
  const galleryStatus = document.getElementById('gallery-status');
  const galleryTrack = document.createElement('div');
  galleryTrack.className = 'gallery-track';
  const galleryCounter = document.createElement('span');
  galleryCounter.className = 'photo-counter';
  galleryCounter.hidden = true;
  galleryCounter.setAttribute('aria-hidden', 'true');
  const galleryBadge = document.createElement('span');
  galleryBadge.className = 'stock-badge';
  galleryBadge.textContent = 'Esgotado';
  galleryBadge.hidden = true;
  galleryPhoto.prepend(galleryTrack, galleryCounter, galleryBadge);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cardGalleries = new WeakMap();
  const money = value => value == null ? 'Sob consulta' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let category = 'todos';
  let current;
  let lastTrigger;
  let slides = [];
  let activeSlide = 0;
  let activeFrame;
  let slideFrames = new Map();
  let galleryAnimation;
  let touchStart;
  let anchoredCard;
  const flavorsFor = (option, product = current) => (product.sabores || []).filter(s => !s.varianteId || s.varianteId === option.id);

  function filter() {
    const terms = normalize(search.value.trim()).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    let count = 0;
    for (const card of cards) {
      const p = products.get(card.dataset.product);
      const searchableOptions = [...p.variantes, ...(p.sabores || [])].flatMap(option =>
        [option.nome, option.referencia, ...Object.values(option.opcoes || {}).flat()]);
      const haystack = normalize([p.nome, p.detalhes, p.tipoProduto, ...p.publicos, ...p.familias, ...searchableOptions].join(' '));
      const words = haystack.split(/[^\p{L}\p{N}]+/u);
      const match = (category === 'todos' || p.familias.includes(category)) && terms.every(term => words.some(word => word === term || (term.length >= 3 && word.startsWith(term))));
      card.hidden = !match;
      if (match) count++;
    }
    document.querySelectorAll('[data-group]').forEach(group => {
      group.hidden = !group.querySelector('[data-product]:not([hidden])');
    });
    document.getElementById('empty-state').hidden = count !== 0;
    document.getElementById('catalog-status').textContent = `${count} ${count === 1 ? 'presente encontrado' : 'presentes encontrados'}`;
  }
  function resetFilters() {
    category = 'todos'; search.value = '';
    document.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
    filter();
  }
  document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
    category = button.dataset.category;
    document.querySelectorAll('[data-category]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    filter();
  }));
  search.addEventListener('input', filter);
  document.getElementById('clear-filters').addEventListener('click', resetFilters);
  document.querySelectorAll('[data-company-link]').forEach(link => link.addEventListener('click', resetFilters));

  function imageFallback(image) {
    image.addEventListener('error', () => {
      image.style.visibility = 'hidden';
      const frame = image.closest('.photo-frame');
      if (!frame || frame.querySelector('.photo-fallback')) return;
      const label = document.createElement('span');
      label.className = 'photo-fallback';
      label.textContent = image.alt.replace('Foto em breve: ', '');
      frame.append(label);
    }, { once: true });
    if (image.complete && !image.naturalWidth) image.dispatchEvent(new Event('error'));
  }
  document.querySelectorAll('img[src]').forEach(imageFallback);

  function renderCardGallery(card) {
    const track = card.querySelector('.product-photos');
    const dots = card.querySelector('.product-photo-dots');
    const counter = card.querySelector('.photo-counter');
    const controls = card.querySelector('.product-photo-controls');
    const cover = track.firstElementChild;
    track.replaceChildren(cover);
    track.scrollLeft = 0;
    dots.replaceChildren();
    dots.dataset.firstNormal = "0";
    dots.hidden = counter.hidden = true;
    if (controls) controls.hidden = true;
    cardGalleries.delete(track);

    const product = products.get(card.dataset.product);
    const seen = new Set([cover.querySelector('img').getAttribute('src')]);
    const photos = [];
    for (const slide of buildSlides(product)) {
      if (!slide.photo.imagem || seen.has(slide.photo.imagem)) continue;
      seen.add(slide.photo.imagem);
      photos.push(slide);
    }
    if (!photos.length) return;
    track.append(...photos.map(({ photo, option }) => makePhotoFrame(photo, product, option, true)));
    dots.replaceChildren(...Array.from(track.children, () => document.createElement('span')));
    cardGalleries.set(track, photos);
    indicatePhoto(dots, counter, 0);
    dots.hidden = counter.hidden = false;
    if (controls) controls.hidden = false;
  }

  function updateCard(card, option) {
    const product = products.get(card.dataset.product);
    const photo = option || product.fotoGeral || product.variantes[0];
    const frame = card.querySelector('.photo-frame');
    const initialImage = frame.querySelector('img');
    if (photo.imagem && initialImage.getAttribute('src') !== photo.imagem) {
      const image = initialImage.cloneNode(false);
      frame.querySelector('.photo-fallback')?.remove();
      image.style.visibility = '';
      image.src = photo.imagem;
      image.alt = photo.alt || photo.referencia;
      image.width = photo.largura || 800;
      image.height = photo.altura || 800;
      initialImage.replaceWith(image);
      imageFallback(image);
    }
    setPrice(card.querySelector('.product-price'), option ? variantPrice(option) : product.cardPrice);
    renderCardGallery(card);
  }

  function syncAnchoredCard() {
    const anchor = document.getElementById(window.location.hash.slice(1));
    const card = anchor?.closest('.product-card');
    if (anchoredCard && anchoredCard !== card) updateCard(anchoredCard, null);
    anchoredCard = card;
    if (!card) return;
    const options = products.get(card.dataset.product).variantes;
    updateCard(card, options.find(option => option.id === anchor.dataset.anchorVariant || (anchor === card && option.id === card.dataset.variantId)));
  }

  function selectOption(option, flavorIds) {
    const previousFlavor = current.sabores?.find(s => s.id === flavor.value);
    const availableFlavors = flavorsFor(option);
    const candidates = availableFlavors.filter(s => !flavorIds || flavorIds.has(s.id));
    const selectedFlavor = candidates.find(s => s.id === previousFlavor?.id)
      || candidates.find(s => s.saborId && s.saborId === previousFlavor?.saborId)
      || candidates[0];
    const variantKey = `${current.id}:${option.id}`;
    variant.value = option.id;
    if (flavor.dataset.variantKey !== variantKey) {
      flavor.replaceChildren(...availableFlavors.map(s => new Option(s.nome, s.id)));
      flavor.dataset.variantKey = variantKey;
    }
    flavor.value = selectedFlavor?.id || '';
    document.getElementById('flavor-field').hidden = !availableFlavors.length;
    return selectedFlavor;
  }

  const priceLabel = option => option.precoStatus === 'sob-consulta' || !Number.isFinite(option.preco) ? 'Sob consulta' : money(option.preco);
  const variantPrice = option => {
    const value = priceLabel(option);
    if (value === 'Sob consulta') return { prefix: '', value };
    const unit = option.unidade;
    const prefix = unit && unit !== 'unidade' ? `${unit[0].toUpperCase()}${unit.slice(1)} a partir de` : 'A partir de';
    return { prefix, value };
  };
  function setOptionalText(element, text) {
    element.textContent = text;
    element.hidden = !text;
  }
  function setPrice(element, { prefix, value }) {
    setOptionalText(element.querySelector('small'), prefix);
    element.querySelector('strong').textContent = value;
  }

  function updateModalSelection(option, selectedFlavor) {
    const reference = selectedFlavor?.referencia || option?.referencia;
    const price = document.getElementById('dialog-price');
    setPrice(price.querySelector('.product-price'), option ? variantPrice(option) : current.cardPrice);
    const minimum = option ? option.minimo : current.minimo;
    setOptionalText(document.getElementById('dialog-minimum'), minimum?.estado === 'confirmado' ? minimum.mensagem : '');

    const order = document.getElementById('dialog-order');
    const unavailable = Boolean(current.esgotado || option?.esgotado);
    galleryBadge.hidden = !unavailable;
    const soldOut = unavailable && !data.encerrada;
    order.hidden = soldOut;
    document.getElementById('dialog-sold-out').hidden = !soldOut;
    const disabled = soldOut || (!data.encerrada && !option);
    if (disabled) {
      order.removeAttribute('href');
      order.setAttribute('aria-disabled', 'true');
    } else {
      order.href = data.encerrada ? data.contatoGeral : data.pedidos[reference];
      order.removeAttribute('aria-disabled');
    }
    order.dataset.placement = 'modal';
    if (data.encerrada || disabled) {
      for (const key of ['orderReference', 'productId', 'variantId', 'flavorId']) delete order.dataset[key];
    } else {
      order.dataset.orderReference = reference;
      order.dataset.productId = current.id;
      order.dataset.variantId = option.id;
      if (selectedFlavor) order.dataset.flavorId = selectedFlavor.id; else delete order.dataset.flavorId;
    }
    const orderLabel = data.encerrada ? 'Contato geral no WhatsApp' : disabled
      ? 'Selecione uma versão para pedir no WhatsApp'
      : `${data.corporativo ? 'Orçar' : 'Pedir'} ${reference} no WhatsApp`;
    order.setAttribute('aria-label', orderLabel);
    if (current.paginaProduto) {
      const selection = new URLSearchParams();
      if (option) selection.set('modelo', option.id);
      if (selectedFlavor) selection.set('sabor', selectedFlavor.id);
      const query = selection.toString();
      productPageLink.href = current.paginaProduto + (query ? `?${query}` : '');
    }
  }

  function buildSlides(product) {
    const versionSlides = product.variantes.flatMap(option => {
      const photos = new Map();
      const availableFlavors = flavorsFor(option, product);
      const addPhoto = (photo, flavorId) => {
        const key = photo.imagem || photo.foto || option.referencia;
        if (!photos.has(key)) photos.set(key, { option, photo, flavorIds: new Set() });
        photos.get(key).flavorIds.add(flavorId);
      };
      const sharedFlavorIds = availableFlavors.length ? availableFlavors.map(s => s.id) : [''];
      for (const flavorId of sharedFlavorIds) addPhoto(option, flavorId);
      for (const flavor of availableFlavors) {
        if (flavor.imagem) addPhoto(flavor, flavor.id);
        for (const extra of flavor.galeria || []) addPhoto(extra, flavor.id);
      }
      for (const extra of option.galeria || []) {
        for (const flavorId of sharedFlavorIds) addPhoto(extra, flavorId);
      }
      return [...photos.values()];
    });
    return product.fotoGeral ? [{ photo: product.fotoGeral }, ...versionSlides] : versionSlides;
  }

  const slideIndex = index => (index + slides.length) % slides.length;
  const slideOffset = distance => `translateX(${distance}px)`;

  function makePhotoFrame(photo, product, option, lazy = false) {
    const color = photo.cor || option?.cor || product.cor || 'eee7d9';
    const label = photo.alt || photo.foto || photo.referencia || option?.referencia || product.nome;
    const image = document.createElement('img');
    image.src = photo.imagem || `https://placehold.co/800/${color}/25392e?text=${encodeURIComponent(label)}&font=roboto`;
    image.alt = photo.imagem ? label : `Foto em breve: ${label}`;
    image.width = photo.largura || 800;
    image.height = photo.altura || 800;
    image.decoding = 'async';
    if (lazy) image.loading = 'lazy';
    const frame = document.createElement('div');
    frame.className = 'photo-frame';
    frame.style.backgroundColor = `#${color}`;
    frame.append(image);
    if (!photo.imagem) {
      const badge = document.createElement('span');
      badge.className = 'photo-label';
      badge.textContent = 'Foto em breve';
      frame.append(badge);
    }
    imageFallback(image);
    return frame;
  }

  function getSlideFrame(index) {
    if (slideFrames.has(index)) return slideFrames.get(index);
    const { option, photo } = slides[index];
    const frame = makePhotoFrame(photo, current, option);
    slideFrames.set(index, frame);
    return frame;
  }

  function settleGallery() {
    if (galleryAnimation) {
      galleryAnimation.cancel();
      galleryAnimation = null;
    }
    galleryTrack.style.transform = '';
    if (activeFrame) {
      activeFrame.style.left = '';
      for (const frame of [...galleryTrack.children]) {
        if (frame !== activeFrame) frame.remove();
      }
      if (activeFrame.parentElement !== galleryTrack) galleryTrack.append(activeFrame);
    }
  }

  function placeNeighbor(index, direction) {
    const frame = getSlideFrame(index);
    frame.style.left = `${direction * 100}%`;
    frame.setAttribute('aria-hidden', 'true');
    for (const child of [...galleryTrack.children]) {
      if (child !== activeFrame && child !== frame) child.remove();
    }
    if (frame.parentElement !== galleryTrack) galleryTrack.append(frame);
    return frame;
  }

  function animateGallery(from, to) {
    galleryAnimation = galleryTrack.animate(
      [{ transform: slideOffset(from) }, { transform: to }],
      { duration: 220, easing: 'cubic-bezier(.2, .75, .25, 1)' }
    );
    galleryAnimation.onfinish = settleGallery;
  }

  function showSlide(index, dragOffset = 0) {
    const next = slideIndex(index);
    const direction = Math.sign(index - activeSlide);
    const shouldSlide = dialog.open && activeFrame && next !== activeSlide && !reducedMotion.matches;
    settleGallery();
    touchStart = null;
    activeSlide = next;
    const { option, photo, flavorIds } = slides[activeSlide];
    galleryZoom.hidden = !openPhotoLightbox || !photo.imagem;
    const selectedFlavor = option ? selectOption(option, flavorIds) : null;
    if (!option) {
      variant.value = '';
      flavor.value = '';
      document.getElementById('flavor-field').hidden = true;
    }
    updateModalSelection(option, selectedFlavor);

    if (shouldSlide) {
      const incoming = placeNeighbor(activeSlide, direction);
      activeFrame.setAttribute('aria-hidden', 'true');
      activeFrame = incoming;
      animateGallery(dragOffset, `translateX(${-direction * 100}%)`);
    } else {
      activeFrame = getSlideFrame(activeSlide);
      settleGallery();
    }
    activeFrame.removeAttribute('aria-hidden');
    if (slides.length > 1 && !reducedMotion.matches) {
      const previous = slideIndex(activeSlide - 1);
      const following = slideIndex(activeSlide + 1);
      slideFrames = new Map([
        [activeSlide, activeFrame],
        [previous, getSlideFrame(previous)],
        [following, getSlideFrame(following)]
      ]);
    }
    indicatePhoto(galleryDots, galleryCounter, activeSlide);
    galleryStatus.textContent = `Foto ${activeSlide + 1} de ${slides.length}`;
  }

  function showSelection(event) {
    const option = current.variantes.find(v => v.id === variant.value);
    if (!option) return showSlide(0);
    const selectedFlavor = selectOption(option);
    const matchesSelection = slide => slide.option === option && slide.flavorIds.has(selectedFlavor?.id || '');
    const photoIndex = event?.target === flavor && selectedFlavor?.imagem
      ? slides.findIndex(slide => matchesSelection(slide) && slide.photo.imagem === selectedFlavor.imagem)
      : -1;
    showSlide(photoIndex >= 0 ? photoIndex : slides.findIndex(matchesSelection));
  }

  function openProduct(id, trigger, chosenId) {
    current = products.get(id);
    lastTrigger = trigger;
    slideFrames.clear();
    productPageLink.hidden = !current.paginaProduto;
    productPageLink.removeAttribute('href');
    document.getElementById('dialog-title').textContent = current.esgotado ? current.nome + ' · Esgotado' : current.nome;
    document.getElementById('dialog-description').textContent = current.descricao || '';
    document.getElementById('dialog-disclaimer').textContent = current.taxaArte ? `+ ${money(current.taxaArte)} ${current.taxaArteDescricao || 'por arte'}.` : '';
    const options = current.variantes.map(v => new Option(`${v.nome} · ${v.esgotado && !current.esgotado ? 'Esgotado' : priceLabel(v)}`, v.id));
    if (current.fotoGeral) options.unshift(new Option('Selecione...', ''));
    variant.replaceChildren(...options);
    document.getElementById('variant-field').hidden = options.length < 2;
    const card = trigger.closest('.product-card');
    const anchor = document.getElementById(window.location.hash.slice(1));
    const anchoredId = card && anchor?.closest('.product-card') === card
      ? anchor.dataset.anchorVariant || (anchor === card && card.dataset.variantId)
      : null;
    const initial = current.variantes.find(v => v.id === chosenId);
    const available = initial?.esgotado ? current.variantes.find(v => !v.esgotado) : initial;
    variant.value = anchoredId || (current.fotoGeral ? '' : available?.id || chosenId);
    flavor.replaceChildren();
    delete flavor.dataset.variantKey;
    slides = buildSlides(current);
    const multiplePhotos = slides.length > 1;
    galleryArrows.hidden = galleryDots.hidden = galleryStatus.hidden = galleryCounter.hidden = !multiplePhotos;
    galleryDots.dataset.firstNormal = "0";
    galleryDots.replaceChildren(...(multiplePhotos ? slides : []).map(({ option }, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `Ver foto ${index + 1} de ${slides.length}${option ? (current.variantes.length > 1 ? ` · ${option.nome}` : '') : ' · Todos os modelos'}`);
      button.addEventListener('click', () => showSlide(index));
      return button;
    }));
    const track = card?.querySelector('.product-photos');
    const cardSlide = track && cardGalleries.get(track)?.[cardPhotoIndex(track) - 1];
    const photoIndex = cardSlide ? slides.findIndex(slide => slide.photo === cardSlide.photo && slide.option === cardSlide.option) : -1;
    if (photoIndex >= 0) showSlide(photoIndex);
    else showSelection();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  for (const trigger of document.querySelectorAll('[data-open-product]')) {
    const link = trigger.matches('a');
    if (link) {
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', 'product-dialog');
    }
    trigger.addEventListener('click', event => {
      if (link && (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)) return;
      if (link) event.preventDefault();
      openProduct(trigger.dataset.openProduct, trigger, trigger.dataset.variantId);
    });
  }
  for (const card of cards) {
    const trigger = card.querySelector('.product-open');
    const track = card.querySelector('.product-photos');
    const dots = card.querySelector('.product-photo-dots');
    const counter = card.querySelector('.photo-counter');
    track.addEventListener('scroll', () => {
      if (!dots.hidden) indicatePhoto(dots, counter, cardPhotoIndex(track));
    }, { passive: true });
    const changeCardPhoto = direction => {
      const count = track.childElementCount;
      const index = (cardPhotoIndex(track) + direction + count) % count;
      track.scrollLeft = index * track.clientWidth;
    };
    card.querySelector('.product-photo-prev')?.addEventListener('click', () => changeCardPhoto(-1));
    card.querySelector('.product-photo-next')?.addEventListener('click', () => changeCardPhoto(1));
    card.addEventListener('click', event => {
      if (!event.target.closest('a, button, input, select, summary')) trigger.click();
    });
    renderCardGallery(card);
  }
  variant.addEventListener('change', showSelection);
  flavor.addEventListener('change', showSelection);
  galleryArrows.querySelector('.gallery-prev').addEventListener('click', () => showSlide(activeSlide - 1));
  galleryArrows.querySelector('.gallery-next').addEventListener('click', () => showSlide(activeSlide + 1));
  gallery.addEventListener('keydown', event => {
    if (slides.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showSlide(activeSlide + (event.key === 'ArrowRight' ? 1 : -1));
    if (galleryDots.contains(event.target)) galleryDots.children[activeSlide].focus();
  });
  galleryPhoto.addEventListener('click', event => {
    if (galleryZoom.hidden || (!activeFrame?.contains(event.target) && !galleryZoom.contains(event.target))) return;
    const image = activeFrame.querySelector('img');
    if (image.style.visibility === 'hidden') return;
    galleryZoom.focus({ preventScroll: true });
    openPhotoLightbox(image.currentSrc || image.src, image.alt);
  });
  galleryPhoto.addEventListener('touchstart', event => {
    settleGallery();
    touchStart = null;
    if (slides.length < 2 || event.touches.length !== 1) return;
    const { clientX, clientY } = event.touches[0];
    touchStart = { clientX, clientY, axis: null, offset: 0 };
  }, { passive: true });
  galleryPhoto.addEventListener('touchmove', event => {
    if (!touchStart || event.touches.length !== 1 || reducedMotion.matches) return;
    const dx = event.touches[0].clientX - touchStart.clientX;
    const dy = event.touches[0].clientY - touchStart.clientY;
    if (!touchStart.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      touchStart.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (touchStart.axis !== 'x') return;
    const width = galleryPhoto.clientWidth;
    const direction = dx < 0 ? 1 : -1;
    placeNeighbor(slideIndex(activeSlide + direction), direction);
    touchStart.offset = Math.max(-width, Math.min(width, dx));
    galleryTrack.style.transform = slideOffset(touchStart.offset);
  }, { passive: true });
  function returnGallery() {
    const offset = touchStart?.offset;
    touchStart = null;
    if (offset && !reducedMotion.matches) animateGallery(offset, slideOffset(0));
    else settleGallery();
  }
  galleryPhoto.addEventListener('touchend', event => {
    if (!touchStart || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    if (touchStart.axis !== 'y' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      const offset = Math.sign(dx) === Math.sign(touchStart.offset) ? touchStart.offset : 0;
      showSlide(activeSlide + (dx < 0 ? 1 : -1), offset);
    } else {
      returnGallery();
    }
  }, { passive: true });
  galleryPhoto.addEventListener('touchcancel', returnGallery);
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  [dialog].forEach(modal => {
    modal.addEventListener('click', event => {
      const rect = modal.getBoundingClientRect();
      if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
    });
  });
  dialog.addEventListener('close', () => {
    touchStart = null;
    settleGallery();
    lastTrigger?.focus();
  });

  window.addEventListener('hashchange', syncAnchoredCard);
  syncAnchoredCard();
  document.body.classList.add('js-ready');
  filter();
})();
