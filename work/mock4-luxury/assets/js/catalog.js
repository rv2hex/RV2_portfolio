/* ============================================================================
   MAISON VERDANT — catalog interactions
   Filterable product grid, product detail modal, request drawer.
   ============================================================================ */

(() => {
  'use strict';

  const APPAREL_SIZES = ['IT 38', 'IT 40', 'IT 42', 'IT 44', 'IT 46'];

  const PRODUCTS = [
    {
      id: 'verdant-suit',
      name: 'The Verdant Suit',
      category: 'Tailoring',
      price: '€ 4,800',
      icon: 'g-suit',
      badge: 'Made to order',
      colourName: 'Forest',
      colours: { a: '#1c3524', b: '#527f45', c: '#d6c39a' },
      composition: '68% wool, 32% silk · cupro lining',
      sizes: APPAREL_SIZES,
      desc: 'A single-breasted jacket and wide-leg trouser in silk-wool twill. The shoulder is padded by hand, the lapel is rolled rather than pressed, and the lining is cut from cupro so the piece moves like a second skin.'
    },
    {
      id: 'meadow-dress',
      name: 'The Meadow Letters Dress',
      category: 'Evening',
      price: '€ 5,600',
      icon: 'g-gown',
      badge: 'Made to order',
      colourName: 'Olive silk',
      colours: { a: '#254630', b: '#7aab63', c: '#efe7d8' },
      composition: '100% mulberry silk',
      sizes: APPAREL_SIZES,
      desc: 'A bias-cut silk column with a low back and a hem that catches the grass. Cut on the true bias so it follows the body without a single dart; finished with a hand-rolled edge.'
    },
    {
      id: 'rooftop-gown',
      name: 'The Rooftop Gown',
      category: 'Evening',
      price: '€ 7,200',
      icon: 'g-gown',
      badge: 'Made to order',
      colourName: 'Vermilion',
      colours: { a: '#5c1220', b: '#b33a3a', c: '#e5b08a' },
      composition: '100% duchesse silk satin',
      sizes: APPAREL_SIZES,
      desc: 'Duchesse satin with a corseted bodice and a train that catches the wind. The colour is dyed in three passes so it shifts from wine to flame as the light moves across it.'
    },
    {
      id: 'rooftop-cape',
      name: 'The Rooftop Cape',
      category: 'Evening',
      price: '€ 3,900',
      icon: 'g-cape',
      badge: 'Made to order',
      colourName: 'Wine satin',
      colours: { a: '#6b1626', b: '#d96a5e', c: '#2a0d12' },
      composition: '100% silk satin · gold clasp',
      sizes: ['One size'],
      desc: 'A cropped satin cape that closes at the throat with a cast-gold clasp. Cut wide enough to move over a gown, short enough to keep the hands free.'
    },
    {
      id: 'indigo-cape',
      name: 'The Indigo Cape',
      category: 'Denim',
      price: '€ 2,600',
      icon: 'g-cape',
      badge: 'Made to order',
      colourName: 'Raw indigo',
      colours: { a: '#1b2f4a', b: '#4f7396', c: '#c8c2b4' },
      composition: '100% raw cotton denim',
      sizes: ['One size'],
      desc: 'Raw denim, washed once at the atelier and left to age with the wearer. The edge is hand-frayed and bound in a single line of indigo thread.'
    },
    {
      id: 'sail-shirt',
      name: 'The Sail Shirt',
      category: 'Denim',
      price: '€ 890',
      icon: 'g-shirt',
      badge: 'Ready to ship',
      colourName: 'Salt blue',
      colours: { a: '#33506b', b: '#8fb0c4', c: '#f2efe6' },
      composition: '72% cotton, 28% silk',
      sizes: APPAREL_SIZES,
      desc: 'An oversized shirt in cotton-silk, cut long at the back and short at the sleeve. The collar is soft enough to stand open; the buttons are carved from shell.'
    },
    {
      id: 'velvet-tuxedo',
      name: 'The Velvet Hour Tuxedo',
      category: 'Tailoring',
      price: '€ 6,400',
      icon: 'g-suit',
      badge: 'Made to order',
      colourName: 'Noir velvet',
      colours: { a: '#0d0a0d', b: '#2a2026', c: '#c8a46a' },
      composition: '82% cotton velvet, 18% silk · satin lapel',
      sizes: APPAREL_SIZES,
      desc: 'A dinner jacket in silk-backed velvet with a satin shawl lapel and a single gold button. Cut close through the waist, easy through the shoulder, and lined in black cupro.'
    },
    {
      id: 'chandelier-gown',
      name: 'The Chandelier Gown',
      category: 'Evening',
      price: '€ 9,800',
      icon: 'g-gown',
      badge: '1 of 3',
      colourName: 'Noir / gold',
      colours: { a: '#100b0e', b: '#3a2a20', c: '#e3c692' },
      composition: 'Silk velvet · hand-set glass beads',
      sizes: APPAREL_SIZES,
      desc: 'A hand-beaded velvet column, built over four fittings. Each bead is set in the atelier; the light moves through the skirt like the chandeliers it is named for.'
    },
    {
      id: 'chapel-veil',
      name: 'The Chapel Veil',
      category: 'Lace',
      price: 'On request',
      icon: 'g-veil',
      badge: '1 of 9',
      colourName: 'Ivory',
      colours: { a: '#d8d2c4', b: '#f6f2e8', c: '#b9ae97' },
      composition: '100% silk Chantilly lace',
      sizes: ['One size'],
      desc: 'Chantilly lace, hand-embroidered over nine weeks and numbered at the edge. A single veil is made each season; the pattern is then retired.'
    },
    {
      id: 'lace-column-dress',
      name: 'The Lace Column Dress',
      category: 'Lace',
      price: '€ 7,600',
      icon: 'g-gown',
      badge: 'Made to order',
      colourName: 'Pearl',
      colours: { a: '#cfc7b7', b: '#efe9dc', c: '#a79c86' },
      composition: 'Silk Chantilly over silk crepe',
      sizes: APPAREL_SIZES,
      desc: 'A narrow column of Chantilly lace over a silk crepe slip, cut to the ankle and closed with a hidden row of silk-covered buttons.'
    },
    {
      id: 'gold-thread-belt',
      name: 'The Gold Thread Belt',
      category: 'Accessories',
      price: '€ 640',
      icon: 'g-belt',
      badge: 'Ready to ship',
      colourName: 'Gold',
      colours: { a: '#2a2118', b: '#c8a46a', c: '#6b5334' },
      composition: 'Calf leather · gold thread',
      sizes: ['One size'],
      desc: 'A narrow belt braided with gold thread and finished with a solid brass buckle. Worn at the waist of a suit or over a gown, it does the same quiet work.'
    }
  ];

  const money = (p) => p.price;

  const state = {
    filter: 'All',
    request: [],
    current: null,
    currentSize: null
  };

  const grid = document.getElementById('product-grid');
  const countEl = document.getElementById('collection-count');
  const filterBar = document.getElementById('cat-filters');
  const modal = document.getElementById('product-modal');
  const modalVisual = document.getElementById('modal-visual');
  const modalIcon = document.getElementById('modal-icon');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalPrice = document.getElementById('modal-price');
  const modalDesc = document.getElementById('modal-desc');
  const modalComposition = document.getElementById('modal-composition');
  const modalColour = document.getElementById('modal-colour');
  const modalSizes = document.getElementById('modal-sizes');
  const modalAdd = document.getElementById('modal-add');
  const drawer = document.getElementById('request-drawer');
  const scrim = document.getElementById('cat-scrim');
  const requestItems = document.getElementById('request-items');
  const requestSend = document.getElementById('request-send');
  const bagCount = document.getElementById('bag-count');
  const toast = document.getElementById('toast');
  const bagToggle = document.getElementById('bag-toggle');

  let toastTimer = null;
  let lastFocused = null;

  /* ------------------------------- rendering ------------------------------ */

  function cardHTML(product) {
    const { a, b, c } = product.colours;
    return `
      <button class="product" type="button" data-id="${product.id}"
        style="--fab-a:${a};--fab-b:${b};--fab-c:${c}">
        <span class="product-visual">
          <span class="product-fabric"></span>
          <span class="product-sheen"></span>
          <svg class="product-garment" viewBox="0 0 200 260" aria-hidden="true"><use href="#${product.icon}"></use></svg>
          <span class="product-badge">${product.badge}</span>
          <span class="product-view">View piece</span>
        </span>
        <span class="product-meta">
          <span class="product-line">
            <span class="product-name">${product.name}</span>
            <span class="product-price">${money(product)}</span>
          </span>
          <span class="product-sub">${product.category} · ${product.colourName}</span>
          <span class="product-swatches">
            <i style="background:${a}"></i>
            <i style="background:${b}"></i>
            <i style="background:${c}"></i>
          </span>
        </span>
      </button>
    `;
  }

  function renderGrid() {
    if (!grid) return;
    const items = state.filter === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === state.filter);

    grid.innerHTML = items.map(cardHTML).join('');
    if (countEl) countEl.textContent = `${items.length} ${items.length === 1 ? 'piece' : 'pieces'}`;

    grid.querySelectorAll('.product').forEach((button) => {
      button.addEventListener('click', () => openProduct(button.dataset.id));
    });
  }

  function renderSizes(product) {
    modalSizes.innerHTML = product.sizes.map((size) => `
      <button class="size-btn${size === state.currentSize ? ' is-selected' : ''}" type="button" data-size="${size}">
        ${size}
      </button>
    `).join('');

    modalSizes.querySelectorAll('.size-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currentSize = btn.dataset.size;
        modalSizes.querySelectorAll('.size-btn').forEach((b) => {
          b.classList.toggle('is-selected', b === btn);
        });
      });
    });
  }

  function openProduct(id) {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product || !modal) return;

    state.current = product;
    state.currentSize = product.sizes[0];

    modalCategory.textContent = product.category;
    modalTitle.textContent = product.name;
    modalPrice.textContent = money(product);
    modalDesc.textContent = product.desc;
    modalComposition.textContent = product.composition;
    modalColour.textContent = product.colourName;
    modalIcon.setAttribute('href', `#${product.icon}`);

    const { a, b, c } = product.colours;
    modalVisual.style.setProperty('--fab-a', a);
    modalVisual.style.setProperty('--fab-b', b);
    modalVisual.style.setProperty('--fab-c', c);

    renderSizes(product);

    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    modal.inert = false;
    syncLock();

    const closeBtn = modal.querySelector('.cat-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modal.inert = true;
    state.current = null;
    syncLock();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  }

  /* -------------------------------- request -------------------------------- */

  function addToRequest() {
    if (!state.current || !state.currentSize) return;

    const key = `${state.current.id}|${state.currentSize}`;
    if (state.request.some((item) => item.key === key)) {
      showToast('That piece is already in your request list.');
      return;
    }

    state.request.push({
      key,
      id: state.current.id,
      size: state.currentSize
    });

    updateBag();
    renderRequest();
    closeModal();
    openDrawer();
    showToast('Added to your request list.');
  }

  function renderRequest() {
    if (!requestItems) return;

    if (!state.request.length) {
      requestItems.innerHTML = '<p class="request-empty">Your list is empty. Add a piece from the collection to begin.</p>';
    } else {
      requestItems.innerHTML = state.request.map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.id);
        if (!product) return '';
        return `
          <article class="request-item">
            <div>
              <h3>${product.name}</h3>
              <p>${product.category} · Size ${item.size}</p>
              <p class="request-price">${money(product)}</p>
            </div>
            <button class="request-remove" type="button" data-key="${item.key}" aria-label="Remove ${product.name}">×</button>
          </article>
        `;
      }).join('');
    }

    requestItems.querySelectorAll('.request-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.request = state.request.filter((item) => item.key !== btn.dataset.key);
        updateBag();
        renderRequest();
      });
    });

    updateSend();
    updateBag();
  }

  function updateBag() {
    if (bagCount) bagCount.textContent = String(state.request.length);
  }

  function updateSend() {
    if (!requestSend) return;
    const empty = state.request.length === 0;
    requestSend.classList.toggle('is-disabled', empty);
    requestSend.setAttribute('aria-disabled', String(empty));

    if (empty) {
      requestSend.setAttribute('href', 'mailto:atelier@maisonverdant.com');
      return;
    }

    const lines = state.request.map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      return product ? `• ${product.name} — size ${item.size} — ${money(product)}` : '';
    }).filter(Boolean);

    const body = [
      'I would like to request the following pieces from the Spring / Summer 26 collection:',
      '',
      ...lines,
      '',
      'Name:',
      'City:',
      'Preferred fitting date:',
      '',
      'Thank you,'
    ].join('\n');

    requestSend.setAttribute('href', `mailto:atelier@maisonverdant.com?subject=${encodeURIComponent('Request list — Maison Verdant')}&body=${encodeURIComponent(body)}`);
  }

  /* -------------------------------- drawers -------------------------------- */

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.inert = false;
    if (scrim) scrim.hidden = false;
    syncLock();
    const closeBtn = document.getElementById('request-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
    if (scrim) scrim.hidden = true;
    syncLock();
    if (bagToggle) bagToggle.focus({ preventScroll: true });
  }

  function syncLock() {
    const locked = Boolean(
      (modal && modal.classList.contains('is-open')) ||
      (drawer && drawer.classList.contains('is-open'))
    );
    document.body.classList.toggle('locked', locked);
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3800);
  }

  /* --------------------------------- events -------------------------------- */

  function bindEvents() {
    if (filterBar) {
      filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.filter = btn.dataset.filter;
          filterBar.querySelectorAll('.filter-btn').forEach((b) => {
            b.classList.toggle('is-active', b === btn);
          });
          renderGrid();
        });
      });
    }

    if (modal) {
      modal.querySelectorAll('[data-close]').forEach((el) => {
        el.addEventListener('click', closeModal);
      });
    }

    if (modalAdd) modalAdd.addEventListener('click', addToRequest);

    if (bagToggle) bagToggle.addEventListener('click', openDrawer);

    const requestClose = document.getElementById('request-close');
    if (requestClose) requestClose.addEventListener('click', closeDrawer);

    if (scrim) scrim.addEventListener('click', closeDrawer);

    if (requestSend) {
      requestSend.addEventListener('click', (e) => {
        if (!state.request.length) {
          e.preventDefault();
          showToast('Add a piece before sending your request.');
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (modal && modal.classList.contains('is-open')) closeModal();
      else if (drawer && drawer.classList.contains('is-open')) closeDrawer();
    });
  }

  /* --------------------------------- init ---------------------------------- */

  function init() {
    if (modal) {
      modal.inert = true;
      modal.setAttribute('aria-hidden', 'true');
    }
    if (drawer) {
      drawer.inert = true;
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (scrim) scrim.hidden = true;

    renderGrid();
    renderRequest();
    bindEvents();

    // deep link from the story, e.g. catalog.html?piece=verdant-suit
    const piece = new URLSearchParams(window.location.search).get('piece');
    if (piece) {
      const product = PRODUCTS.find((p) => p.id === piece);
      if (product && filterBar) {
        state.filter = product.category;
        filterBar.querySelectorAll('.filter-btn').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.filter === product.category);
        });
        renderGrid();
      }
      if (product) openProduct(piece);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
