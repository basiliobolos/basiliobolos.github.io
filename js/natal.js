(() => {
  'use strict';
  const data = JSON.parse(document.getElementById('natal-data').textContent);
  const products = new Map(data.produtos.map(product => [product.id, product]));
  const cards = [...document.querySelectorAll('[data-product]')];
  const search = document.getElementById('product-search');
  const dialog = document.getElementById('product-dialog');
  const variant = document.getElementById('variant-select');
  const flavor = document.getElementById('flavor-select');
  const money = value => value == null ? 'Sob consulta' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let category = 'todos';
  let current;
  let lastTrigger;

  function filter() {
    const terms = normalize(search.value.trim()).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    let count = 0;
    for (const card of cards) {
      const p = products.get(card.dataset.product);
      const v = p.variantes.find(v => v.id === card.dataset.variantId);
      const haystack = normalize([p.nome, p.detalhes, p.tipoProduto, ...p.publicos, ...p.familias, v.nome, v.referencia, ...Object.values(v.opcoes || {}).flat(), ...(p.sabores || []).flatMap(s => [s.nome, s.referencia])].join(' '));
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

  // Keep the shared navigation without loading Bootstrap on the Christmas page.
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
  document.querySelectorAll('img').forEach(imageFallback);

  function updateProduct() {
    const option = current.variantes.find(v => v.id === variant.value);
    const availableFlavors = (current.sabores || []).filter(s => !s.varianteId || s.varianteId === option.id);
    const variantKey = `${current.id}:${option.id}`;
    if (flavor.dataset.variantKey !== variantKey) {
      const previousFlavor = current.sabores?.find(s => s.id === flavor.value);
      flavor.replaceChildren(...availableFlavors.map(s => new Option(s.nome, s.id)));
      flavor.value = availableFlavors.find(s => s.id === previousFlavor?.id || (s.saborId && s.saborId === previousFlavor?.saborId))?.id || availableFlavors[0]?.id || '';
      flavor.dataset.variantKey = variantKey;
    }
    document.getElementById('flavor-field').hidden = !availableFlavors.length;
    const choicesKey = JSON.stringify([current.id, option.id]);
    if (document.getElementById('dialog-variant-photos').dataset.choicesKey !== choicesKey) {
      const choices = availableFlavors.length ? availableFlavors : current.variantes;
      const thumbnails = document.getElementById('dialog-variant-photos');
      thumbnails.replaceChildren();
      thumbnails.hidden = choices.length < 2;
      choices.forEach((choice, index) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'thumb-option';
        button.dataset.choice = choice.id;
        button.setAttribute('aria-label', `Ver e escolher ${choice.nome}`);
        const image = document.createElement('img');
        image.src = choice.imagem || `https://placehold.co/160/${choice.cor || current.cor || 'eee7d9'}/25392e?text=${encodeURIComponent(choice.foto || choice.referencia || choice.nome)}&font=roboto`;
        image.alt = ''; image.width = 80; image.height = 80;
        const name = document.createElement('span'); name.textContent = choice.nome;
        button.append(image, name);
        button.addEventListener('click', () => {
          if (availableFlavors.length) flavor.value = choice.id; else variant.value = choice.id;
          updateProduct();
        });
        thumbnails.append(button); imageFallback(image);
      });
      thumbnails.dataset.choicesKey = choicesKey;
    }
    const selectedFlavor = availableFlavors.find(s => s.id === flavor.value);
    const reference = selectedFlavor ? selectedFlavor.referencia : option.referencia;
    const count = option.conteudoEmbalagem?.quantidade;
    const unitPrice = current.tipoProduto === 'cupcakes' && Number.isFinite(count) && count > 0 && Number.isFinite(option.preco) && option.precoStatus !== 'sob-consulta' ? ` · ${money(option.preco / count)} por cupcake` : '';
    document.getElementById('dialog-price').textContent = `${option.precoStatus === 'sob-consulta' ? 'Sob consulta' : money(option.preco)} · ${option.unidade || option.nome}${unitPrice}`;
    document.getElementById('dialog-title').textContent = reference;
    const order = document.getElementById('dialog-order');
    order.href = data.encerrada ? data.contatoGeral : data.pedidos[reference];
    order.dataset.placement = 'modal';
    order.textContent = data.encerrada ? 'Contato geral' : data.corporativo ? 'Pedir orçamento' : 'Pedir no WhatsApp';
    if (data.encerrada) {
      for (const key of ['orderReference', 'productId', 'variantId', 'flavorId']) delete order.dataset[key];
    } else {
      order.dataset.orderReference = reference;
      order.dataset.productId = current.id;
      order.dataset.variantId = option.id;
      if (selectedFlavor) order.dataset.flavorId = selectedFlavor.id; else delete order.dataset.flavorId;
    }
    order.setAttribute('aria-label', data.encerrada ? 'Contato geral no WhatsApp' : `${data.corporativo ? 'Orçar' : 'Pedir'} ${reference} no WhatsApp`);
    document.getElementById('dialog-disclaimer').textContent = current.taxaArte ? `+ ${money(current.taxaArte)} ${current.taxaArteDescricao || 'por arte'}.` : '';
    document.getElementById('dialog-description').textContent = current.descricao || '';
    const detailSource = cards.find(card => card.dataset.product === current.id && card.dataset.variantId === option.id)?.querySelector('.details-body');
    const detailBody = document.getElementById('dialog-details-body');
    const copy = detailSource?.cloneNode(true);
    copy?.querySelector('.flavor-links')?.remove();
    detailBody.replaceChildren(...(copy ? [...copy.childNodes] : []));
    document.getElementById('dialog-details').hidden = !copy;
    const visual = selectedFlavor || option;
    const imageKey = JSON.stringify([current.id, variant.value, flavor.value]);
    document.querySelectorAll('#dialog-variant-photos .thumb-option').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === (selectedFlavor ? flavor.value : variant.value))));
    const container = document.getElementById('dialog-photo');
    if (container.dataset.imageKey === imageKey) return;
    container.dataset.imageKey = imageKey;
    const photos = [visual, ...(visual.galeria || option.galeria || [])];
    const gallery = document.createElement('div');
    gallery.className = 'variant-thumbnails';
    gallery.setAttribute('role', 'group');
    gallery.setAttribute('aria-label', 'Fotos deste produto');
    gallery.hidden = photos.length < 2;
    const status = document.createElement('p');
    status.className = 'gallery-status';
    status.setAttribute('aria-live', 'polite');
    status.hidden = photos.length < 2;
    function showPhoto(index) {
      const photo = photos[index];
      const image = document.createElement('img');
      image.src = photo.imagem || `https://placehold.co/800/${photo.cor || current.cor || 'eee7d9'}/25392e?text=${encodeURIComponent(photo.foto || reference)}&font=roboto`;
      image.alt = photo.imagem ? photo.alt || photo.foto || reference : `Foto em breve: ${photo.foto || reference}`;
      image.width = photo.largura || 800; image.height = photo.altura || 800;
      const frame = document.createElement('div'); frame.className = 'photo-frame'; frame.style.backgroundColor = `#${photo.cor || current.cor || 'eee7d9'}`; frame.append(image);
      if (!photo.imagem || photo.imagemProvisoria) {
        const label = document.createElement('span'); label.className = 'photo-label';
        label.textContent = photo.imagemProvisoria ? 'Imagem ilustrativa' : 'Foto em breve'; frame.append(label);
      }
      [...gallery.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      status.textContent = `Foto ${index + 1} de ${photos.length}`;
      container.replaceChildren(frame, gallery, status);
      imageFallback(image);
    }
    (photos.length > 1 ? photos : []).forEach((photo, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'thumb-option gallery-option';
      button.setAttribute('aria-label', `Ver foto ${index + 1} de ${photos.length}`);
      const image = document.createElement('img'); image.src = photo.imagem; image.alt = ''; image.width = 80; image.height = 80;
      const name = document.createElement('span'); name.textContent = `Foto ${index + 1}`;
      button.append(image, name); button.addEventListener('click', () => showPhoto(index)); gallery.append(button);
    });
    showPhoto(0);
  }
  function openProduct(id, trigger, chosenId) {
    current = products.get(id);
    delete document.getElementById('dialog-photo').dataset.imageKey;
    lastTrigger = trigger;
    document.getElementById('dialog-details').open = false;
    document.getElementById('dialog-title').textContent = current.nome;
    document.getElementById('dialog-description').textContent = current.detalhes;
    variant.replaceChildren(...current.variantes.map(v => new Option(`${v.nome} · ${money(v.preco)}`, v.id)));
    variant.value = chosenId || current.variantes[0].id;
    flavor.replaceChildren();
    delete flavor.dataset.variantKey;
    delete document.getElementById('dialog-variant-photos').dataset.choicesKey;
    updateProduct(); dialog.showModal();
  }
  document.querySelectorAll('[data-open-product]').forEach(button => button.addEventListener('click', () => openProduct(button.dataset.openProduct, button, button.dataset.variantId)));
  variant.addEventListener('change', updateProduct);
  flavor.addEventListener('change', updateProduct);
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  [dialog].forEach(modal => {
    modal.addEventListener('click', event => {
      const rect = modal.getBoundingClientRect();
      if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
    });
  });
  dialog.addEventListener('close', () => lastTrigger?.focus());

  document.body.classList.add('js-ready');
  filter();
})();
