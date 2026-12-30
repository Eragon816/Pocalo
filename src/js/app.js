// Pocalo — Pure Vanilla JavaScript Application (Zero Frameworks)

import {
  DEFAULT_CUSTOMIZATION,
  DEFAULT_SALAD_CUSTOMIZATION,
  FLAVORS,
  ICE_OPTIONS,
  INGREDIENT_ROW_ONE,
  INGREDIENT_ROW_TWO,
  MILK_OPTIONS,
  SALADS,
  SALAD_ADDON_OPTIONS,
  SALAD_DRESSING_OPTIONS,
  SALAD_PARTICLE_MAP,
  SALAD_SIZE_OPTIONS,
  SIZE_OPTIONS,
  STORY_STATS,
  TOPPING_OPTIONS,
} from './data.js';
import { escapeHtml, iconSvg, renderDrinkCapHtml, renderParticlesHtml } from './icons.js';
import {
  CART_STORAGE_KEY,
  ORDERS_STORAGE_KEY,
  addItemToCart,
  calculateCalories,
  calculateCartTotals,
  calculateSaladCalories,
  calculateSaladPrice,
  calculateUnitPrice,
  createCartItem,
  createOrderRecord,
  createSaladCartItem,
  formatCurrency,
  updateCartItemQuantity,
  wrapFlavorIndex,
} from './pricing.js';

const OLD_INGREDIENTS_OUT_DELAY_MS = 150;
const NEW_INGREDIENTS_IN_DELAY_MS = 260;
const THEME_SWAP_MS = 280;
const SETTLE_MS = 1040;

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

const state = {
  activeIndex: 0,
  visualIndex: 0,
  outgoingIndex: null,
  incomingIndex: null,
  stage: 'idle', // 'idle' | 'shaking' | 'transforming'
  sequenceId: 0,
  customization: {
    ...DEFAULT_CUSTOMIZATION,
    toppings: [...DEFAULT_CUSTOMIZATION.toppings],
  },
  cart: readStorage(CART_STORAGE_KEY, []),
  orders: readStorage(ORDERS_STORAGE_KEY, []),
  cartOpen: false,
  drawerTab: 'bag',
  latestOrder: null,
  mobileMenuOpen: false,
  scrolledPastHero: false,
  customerName: '',
  nameError: '',
  toastMessage: '',
  saladIndex: 0,
  saladOutgoingIndex: null,
  saladTransitioning: false,
  saladCustomization: {
    ...DEFAULT_SALAD_CUSTOMIZATION,
    addons: [...DEFAULT_SALAD_CUSTOMIZATION.addons],
  },
};

let swapTimers = [];
let saladTimer = null;
let toastTimer = null;
let pointerStartX = null;
let saladPointerStartX = null;

// Cache DOM elements
const els = {
  app: document.getElementById('app'),
  navbar: document.getElementById('navbar'),
  openBagBtn: document.getElementById('open-bag-btn'),
  cartCount: document.getElementById('cart-count'),
  mobileMenuBtn: document.getElementById('mobile-menu-btn'),
  mobileMenuIcon: document.getElementById('mobile-menu-icon'),
  mobileNav: document.getElementById('mobile-nav'),
  hero: document.getElementById('menu'),
  heroBgStack: document.getElementById('hero-bg-stack'),
  heroAura: document.getElementById('hero-aura'),
  heroCopyStack: document.getElementById('hero-copy-stack'),
  heroNotesStack: document.getElementById('hero-notes-stack'),
  heroPrice: document.getElementById('hero-price'),
  heroPrep: document.getElementById('hero-prep'),
  heroPrevBtn: document.getElementById('hero-prev-btn'),
  heroNextBtn: document.getElementById('hero-next-btn'),
  swipeRegion: document.getElementById('drink-swipe-region'),
  particlesOut: document.getElementById('particles-out'),
  particlesIn: document.getElementById('particles-in'),
  particlesIdle: document.getElementById('particles-idle'),
  rattleWrap: document.getElementById('rattle-wrap'),
  resetCustomBtn: document.getElementById('reset-custom-btn'),
  sizeOptions: document.getElementById('size-options'),
  iceOptions: document.getElementById('ice-options'),
  sweetnessSlider: document.getElementById('sweetness-slider'),
  sweetnessValue: document.getElementById('sweetness-value'),
  milkOptions: document.getElementById('milk-options'),
  toppingOptions: document.getElementById('topping-options'),
  panelPrice: document.getElementById('panel-price'),
  panelCalories: document.getElementById('panel-calories'),
  addToBagBtn: document.getElementById('add-to-bag-btn'),
  dockCaption: document.getElementById('dock-caption'),
  dockPrevBtn: document.getElementById('dock-prev-btn'),
  dockNextBtn: document.getElementById('dock-next-btn'),
  flavorTabs: document.getElementById('flavor-tabs'),
  showcaseGrid: document.getElementById('showcase-grid'),
  marqueeRows: document.getElementById('marquee-rows'),
  storyStats: document.getElementById('story-stats'),
  footerYear: document.getElementById('footer-year'),
  cartDrawer: document.getElementById('cart-drawer'),
  drawerBackdrop: document.getElementById('drawer-backdrop'),
  drawerCloseBtn: document.getElementById('drawer-close-btn'),
  drawerCupCount: document.getElementById('drawer-cup-count'),
  drawerTabsWrap: document.getElementById('drawer-tabs-wrap'),
  tabBagBtn: document.getElementById('tab-bag-btn'),
  tabOrdersBtn: document.getElementById('tab-orders-btn'),
  drawerBody: document.getElementById('drawer-body'),
  checkoutForm: document.getElementById('checkout-form'),
  pickupName: document.getElementById('pickup-name'),
  pickupError: document.getElementById('pickup-error'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  cartTax: document.getElementById('cart-tax'),
  cartTotal: document.getElementById('cart-total'),
  placeOrderBtn: document.getElementById('place-order-btn'),
  toast: document.getElementById('toast'),
  toastText: document.getElementById('toast-text'),
  toastViewBtn: document.getElementById('toast-view-btn'),
  saladsSection: document.getElementById('salads'),
  saladsBgStack: document.getElementById('salads-bg-stack'),
  saladsAura: document.getElementById('salads-aura'),
  saladCopyStack: document.getElementById('salad-copy-stack'),
  saladNotesStack: document.getElementById('salad-notes-stack'),
  saladHeroPrice: document.getElementById('salad-hero-price'),
  saladPrep: document.getElementById('salad-prep'),
  saladPrevBtn: document.getElementById('salad-prev-btn'),
  saladNextBtn: document.getElementById('salad-next-btn'),
  saladDockPrevBtn: document.getElementById('salad-dock-prev-btn'),
  saladDockNextBtn: document.getElementById('salad-dock-next-btn'),
  saladDockCaption: document.getElementById('salad-dock-caption'),
  saladTabs: document.getElementById('salad-tabs'),
  saladStageRegion: document.getElementById('salad-stage-region'),
  saladParticlesOut: document.getElementById('salad-particles-out'),
  saladParticlesIn: document.getElementById('salad-particles-in'),
  saladParticlesIdle: document.getElementById('salad-particles-idle'),
  saladBowlStack: document.getElementById('salad-bowl-stack'),
  resetSaladBtn: document.getElementById('reset-salad-btn'),
  saladSizeOptions: document.getElementById('salad-size-options'),
  saladDressingOptions: document.getElementById('salad-dressing-options'),
  saladAddonOptions: document.getElementById('salad-addon-options'),
  saladPanelPrice: document.getElementById('salad-panel-price'),
  saladPanelCalories: document.getElementById('salad-panel-calories'),
  addSaladBtn: document.getElementById('add-salad-btn'),
  saladsGrid: document.getElementById('salads-grid'),
};

function clearSwapTimers() {
  swapTimers.forEach((id) => window.clearTimeout(id));
  swapTimers = [];
}

function isDefaultCustomization() {
  const c = state.customization;
  return (
    c.size === DEFAULT_CUSTOMIZATION.size &&
    c.ice === DEFAULT_CUSTOMIZATION.ice &&
    c.sweetness === DEFAULT_CUSTOMIZATION.sweetness &&
    c.milk === DEFAULT_CUSTOMIZATION.milk &&
    c.toppings.length === 0
  );
}

function updateNavbarTint() {
  const themeFlavor = FLAVORS[state.visualIndex];
  const baseHex = state.scrolledPastHero ? '#1b0726' : themeFlavor.bgOuter;
  els.navbar.style.backgroundColor = `${baseHex}cc`;
}

function updateAccent() {
  const themeFlavor = FLAVORS[state.visualIndex];
  els.app.style.setProperty('--accent', themeFlavor.cardAccent);
  updateNavbarTint();
}

function updateCartBadge() {
  const totals = calculateCartTotals(state.cart);
  els.cartCount.textContent = String(totals.itemCount);
  els.cartCount.classList.toggle('has-items', totals.itemCount > 0);
  els.openBagBtn.setAttribute(
    'aria-label',
    `Open shopping bag, ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`
  );
}

function renderCopyBlock(flavor, extraClass = '', isHeading = false, isHidden = false) {
  const titleEl = isHeading
    ? `<h1 class="hero-title">${escapeHtml(flavor.name)}</h1>`
    : `<div class="hero-title">${escapeHtml(flavor.name)}</div>`;
  return `
    <div class="overlap-item ${extraClass}" ${isHidden ? 'aria-hidden="true"' : ''}>
      <div class="hero-meta">
        <span>${escapeHtml(flavor.category)}</span>
        <span aria-hidden="true">·</span>
        <span class="tabular-nums">${flavor.index} / 0${FLAVORS.length}</span>
      </div>
      ${titleEl}
      <p class="hero-description">${escapeHtml(flavor.description)}</p>
    </div>
  `;
}

function renderNotesRow(flavor, mode) {
  if (mode === 'out') {
    const items = flavor.notes
      .map((note, idx) => {
        const delay = OLD_INGREDIENTS_OUT_DELAY_MS + (flavor.notes.length - 1 - idx) * 55;
        const dot = idx > 0 ? '<span class="note-dot">·</span>' : '';
        return `<span class="note-item animate-note-sweep-out" style="animation-delay:${delay}ms;">${dot}<span>${escapeHtml(note)}</span></span>`;
      })
      .join('');
    return `<div class="notes-row" aria-hidden="true" style="pointer-events:none;">${items}</div>`;
  }

  if (mode === 'in') {
    const items = flavor.notes
      .map((note, idx) => {
        const delay = NEW_INGREDIENTS_IN_DELAY_MS + idx * 65;
        const dot = idx > 0 ? '<span class="note-dot" aria-hidden="true">·</span>' : '';
        return `<span class="note-item animate-note-sweep-in" style="animation-delay:${delay}ms;">${dot}<span>${escapeHtml(note)}</span></span>`;
      })
      .join('');
    return `<div class="notes-row">${items}</div>`;
  }

  const items = flavor.notes
    .map((note, idx) => {
      const dot = idx > 0 ? '<span class="note-dot" aria-hidden="true">·</span>' : '';
      return `<span class="note-item">${dot}<span>${escapeHtml(note)}</span></span>`;
    })
    .join('');
  return `<div class="notes-row">${items}</div>`;
}

function renderHeroStage() {
  const activeFlavor = FLAVORS[state.visualIndex];
  const outgoingFlavor = state.outgoingIndex !== null ? FLAVORS[state.outgoingIndex] : null;
  const incomingFlavor = state.incomingIndex !== null ? FLAVORS[state.incomingIndex] : null;
  const isTransforming = state.stage === 'transforming' && outgoingFlavor !== null;
  const isShaking = state.stage === 'shaking';

  els.hero.setAttribute('data-swap-stage', state.stage);
  els.swipeRegion.setAttribute(
    'aria-label',
    `${FLAVORS[state.activeIndex].name} preview. Swipe or use arrow keys to change flavor.`
  );

  // Background dual layer
  let bgHtml = '';
  if (isTransforming && outgoingFlavor) {
    bgHtml += `<div class="hero-bg-layer" aria-hidden="true" style="background:radial-gradient(circle at 46% 48%, ${outgoingFlavor.bgInner} 0%, ${outgoingFlavor.bgOuter} 62%, #070b0a 100%);"></div>`;
  }
  bgHtml += `<div class="hero-bg-layer ${isTransforming ? 'animate-bg-sweep-in' : ''}" aria-hidden="true" style="background:radial-gradient(circle at 46% 48%, ${activeFlavor.bgInner} 0%, ${activeFlavor.bgOuter} 62%, #070b0a 100%);"></div>`;
  els.heroBgStack.innerHTML = bgHtml;

  // Aura bloom
  els.heroAura.style.backgroundColor = activeFlavor.glowColor;
  els.heroAura.classList.remove('animate-aura-pulse');
  if (isTransforming) {
    void els.heroAura.offsetWidth;
    els.heroAura.classList.add('animate-aura-pulse');
  }

  // Copy stack
  let copyHtml = '';
  if (isTransforming && outgoingFlavor) {
    copyHtml += renderCopyBlock(outgoingFlavor, 'animate-copy-out', false, true);
  }
  copyHtml += renderCopyBlock(activeFlavor, isTransforming ? 'animate-copy-in' : '', true, false);
  els.heroCopyStack.innerHTML = copyHtml;

  // Notes stack (only rebuild when needed — idle or start of shaking/transforming)
  if (state.stage === 'idle') {
    els.heroNotesStack.innerHTML = renderNotesRow(activeFlavor, 'idle');
  } else if (state.stage === 'shaking') {
    let notesHtml = '';
    if (outgoingFlavor) notesHtml += renderNotesRow(outgoingFlavor, 'out');
    if (incomingFlavor) notesHtml += renderNotesRow(incomingFlavor, 'in');
    els.heroNotesStack.innerHTML = notesHtml;
  }

  // Particles (rebuild only on idle or new sequence start so ongoing sweeps aren't interrupted at 280ms!)
  if (state.stage === 'idle') {
    els.particlesOut.innerHTML = '';
    els.particlesIn.innerHTML = '';
    els.particlesIdle.innerHTML = renderParticlesHtml(activeFlavor.id, 'idle');
  } else if (state.stage === 'shaking') {
    els.particlesIdle.innerHTML = '';
    els.particlesOut.innerHTML = outgoingFlavor
      ? renderParticlesHtml(outgoingFlavor.id, 'exit', OLD_INGREDIENTS_OUT_DELAY_MS)
      : '';
    els.particlesIn.innerHTML = incomingFlavor
      ? renderParticlesHtml(incomingFlavor.id, 'enter', NEW_INGREDIENTS_IN_DELAY_MS)
      : '';
  }

  // Anchored drink cup + cap
  els.rattleWrap.className = `rattle-wrap ${isShaking ? 'animate-cup-rattle' : ''}`;
  let cupHtml = '';
  if (isTransforming && outgoingFlavor) {
    cupHtml += `
      <div class="cup-layer outgoing animate-cup-theme-exit" aria-hidden="true">
        ${renderDrinkCapHtml(outgoingFlavor.id, '', `out-${state.sequenceId}`)}
        <img src="${outgoingFlavor.image}" alt="${escapeHtml(outgoingFlavor.imageAlt)}" class="drink-stage-mask" draggable="false" />
      </div>
    `;
  }
  const activeCupClass = isTransforming
    ? 'animate-cup-theme-enter'
    : state.stage === 'idle'
      ? 'animate-float-cup'
      : '';
  const capPhaseClass = isShaking ? 'animate-cap-shake' : isTransforming ? 'animate-cap-theme-swap' : '';
  cupHtml += `
    <div class="cup-layer ${activeCupClass}">
      ${renderDrinkCapHtml(activeFlavor.id, capPhaseClass, `in-${state.sequenceId}`)}
      <img src="${activeFlavor.image}" alt="${escapeHtml(activeFlavor.imageAlt)}" class="drink-stage-mask" draggable="false" />
    </div>
  `;
  els.rattleWrap.innerHTML = cupHtml;

  // Caption & prep
  els.dockCaption.textContent = `${activeFlavor.index} / 0${FLAVORS.length} · ${activeFlavor.name}`;
  els.heroPrep.textContent = `${activeFlavor.prepMinutes} min prep`;

  updateAccent();
  updatePrices();
  updateFlavorTabs();
  updateShowcaseSelection();
}

function updatePrices() {
  const themeFlavor = FLAVORS[state.visualIndex];
  const price = calculateUnitPrice(themeFlavor, state.customization);
  const calories = calculateCalories(themeFlavor, state.customization);
  els.heroPrice.textContent = formatCurrency(price);
  els.panelPrice.textContent = formatCurrency(price);
  els.panelCalories.textContent = `${calories} kcal`;
  els.resetCustomBtn.classList.toggle('hidden', isDefaultCustomization());
}

function renderCustomizerControls() {
  const c = state.customization;

  els.sizeOptions.innerHTML = SIZE_OPTIONS.map((opt) => {
    const active = c.size === opt.id;
    const sub = opt.priceDelta === 0 ? `${opt.volumeOz} oz` : `+${formatCurrency(opt.priceDelta)}`;
    return `
      <button type="button" class="size-btn ${active ? 'active' : ''}" data-size="${opt.id}" aria-pressed="${active}">
        <span>${opt.label}</span>
        <span class="size-sub tabular-nums">${sub}</span>
      </button>
    `;
  }).join('');

  els.iceOptions.innerHTML = ICE_OPTIONS.map((opt) => {
    const active = c.ice === opt.id;
    return `
      <button type="button" class="ice-btn ${active ? 'active' : ''}" data-ice="${opt.id}" aria-pressed="${active}">
        ${opt.label}
      </button>
    `;
  }).join('');

  els.sweetnessSlider.value = String(c.sweetness);
  els.sweetnessValue.textContent = `${c.sweetness}%`;
  els.sweetnessSlider.style.background = `linear-gradient(to right, var(--accent, #d9ff3f) 0%, var(--accent, #d9ff3f) ${c.sweetness}%, rgba(255,255,255,0.16) ${c.sweetness}%, rgba(255,255,255,0.16) 100%)`;

  els.milkOptions.innerHTML = MILK_OPTIONS.map((opt) => {
    const active = c.milk === opt.id;
    const delta = opt.priceDelta === 0 ? 'Incl.' : `+${formatCurrency(opt.priceDelta)}`;
    return `
      <button type="button" class="milk-btn ${active ? 'active' : ''}" data-milk="${opt.id}" aria-pressed="${active}">
        <span>${opt.label}</span>
        <span class="milk-delta tabular-nums">${delta}</span>
      </button>
    `;
  }).join('');

  els.toppingOptions.innerHTML = TOPPING_OPTIONS.map((opt) => {
    const checked = c.toppings.includes(opt.id);
    return `
      <button type="button" role="checkbox" class="topping-btn ${checked ? 'checked' : ''}" data-topping="${opt.id}" aria-checked="${checked}">
        <span class="topping-left">
          <span class="topping-box" aria-hidden="true">${iconSvg('check', 12, 3)}</span>
          <span class="topping-name">${opt.label}</span>
        </span>
        <span class="topping-price tabular-nums">+${formatCurrency(opt.priceDelta)}</span>
      </button>
    `;
  }).join('');

  updatePrices();
}

function renderFlavorTabs() {
  els.flavorTabs.innerHTML = FLAVORS.map((flavor, idx) => {
    const isActive = idx === state.activeIndex;
    const shadow = isActive
      ? `0 0 0 2.5px ${flavor.ringColor}, 0 8px 20px ${flavor.glowColor}`
      : '0 0 0 1px rgba(255,255,255,0.18)';
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${isActive}"
        aria-label="Select ${escapeHtml(flavor.name)}"
        class="flavor-tab ${isActive ? 'active' : ''}"
        data-flavor-index="${idx}"
        style="box-shadow:${shadow};background-color:${flavor.bgOuter};"
      >
        <img src="${flavor.image}" alt="${escapeHtml(flavor.shortName)}" />
      </button>
    `;
  }).join('');
}

function updateFlavorTabs() {
  const buttons = els.flavorTabs.querySelectorAll('[data-flavor-index]');
  buttons.forEach((btn) => {
    const idx = Number(btn.getAttribute('data-flavor-index'));
    const flavor = FLAVORS[idx];
    const isActive = idx === state.activeIndex;
    btn.setAttribute('aria-selected', String(isActive));
    btn.classList.toggle('active', isActive);
    btn.style.boxShadow = isActive
      ? `0 0 0 2.5px ${flavor.ringColor}, 0 8px 20px ${flavor.glowColor}`
      : '0 0 0 1px rgba(255,255,255,0.18)';
  });
}

function renderShowcase() {
  els.showcaseGrid.innerHTML = FLAVORS.map((flavor, idx) => {
    const selected = idx === state.activeIndex;
    return `
      <button
        type="button"
        class="showcase-card ${selected ? 'selected' : ''}"
        data-showcase-index="${idx}"
        style="background:linear-gradient(180deg, ${flavor.cardBg} 0%, ${flavor.bgOuter} 100%);"
      >
        <div class="card-top">
          <span class="tabular-nums">${flavor.index}</span>
          <span class="card-arrow">${iconSvg('arrow-up-right', 16, 2)}</span>
        </div>
        <div class="card-img-wrap">
          <img src="${flavor.image}" alt="${escapeHtml(flavor.imageAlt)}" />
        </div>
        <div class="card-body">
          <h3 class="card-name">${escapeHtml(flavor.name)}</h3>
          <p class="card-tagline">${escapeHtml(flavor.tagline)}</p>
          <div class="card-footer">
            <span class="card-from">From</span>
            <span class="card-price tabular-nums">${formatCurrency(flavor.basePrice)}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');
}

function updateShowcaseSelection() {
  const cards = els.showcaseGrid.querySelectorAll('[data-showcase-index]');
  cards.forEach((card) => {
    const idx = Number(card.getAttribute('data-showcase-index'));
    card.classList.toggle('selected', idx === state.activeIndex);
  });
}

function isDefaultSaladCustomization() {
  const c = state.saladCustomization;
  return (
    c.size === DEFAULT_SALAD_CUSTOMIZATION.size &&
    c.dressing === DEFAULT_SALAD_CUSTOMIZATION.dressing &&
    c.addons.length === 0
  );
}

function renderSaladCopyBlock(salad, extraClass = '', isHidden = false) {
  return `
    <div class="overlap-item ${extraClass}" ${isHidden ? 'aria-hidden="true"' : ''}>
      <div class="hero-meta">
        <span>${escapeHtml(salad.category)}</span>
        <span aria-hidden="true">·</span>
        <span class="tabular-nums">${salad.index} / 0${SALADS.length}</span>
      </div>
      <div class="salad-copy-title">${escapeHtml(salad.name)}</div>
      <p class="hero-description">${escapeHtml(salad.description)}</p>
    </div>
  `;
}

function updateSaladPrices() {
  const salad = SALADS[state.saladIndex];
  const price = calculateSaladPrice(salad, state.saladCustomization);
  const calories = calculateSaladCalories(salad, state.saladCustomization);
  els.saladHeroPrice.textContent = formatCurrency(price);
  els.saladPanelPrice.textContent = formatCurrency(price);
  els.saladPanelCalories.textContent = `${calories} kcal`;
  els.resetSaladBtn.classList.toggle('hidden', isDefaultSaladCustomization());
}

function renderSaladControls() {
  const c = state.saladCustomization;

  els.saladSizeOptions.innerHTML = SALAD_SIZE_OPTIONS.map((opt) => {
    const active = c.size === opt.id;
    const sub = opt.priceDelta === 0 ? opt.weightLabel : `+${formatCurrency(opt.priceDelta)}`;
    return `
      <button type="button" class="size-btn ${active ? 'active' : ''}" data-salad-size="${opt.id}" aria-pressed="${active}">
        <span>${opt.label}</span>
        <span class="size-sub tabular-nums">${sub}</span>
      </button>
    `;
  }).join('');

  els.saladDressingOptions.innerHTML = SALAD_DRESSING_OPTIONS.map((opt) => {
    const active = c.dressing === opt.id;
    return `
      <button type="button" class="ice-btn ${active ? 'active' : ''}" data-salad-dressing="${opt.id}" aria-pressed="${active}">
        ${opt.label}
      </button>
    `;
  }).join('');

  els.saladAddonOptions.innerHTML = SALAD_ADDON_OPTIONS.map((opt) => {
    const checked = c.addons.includes(opt.id);
    return `
      <button type="button" role="checkbox" class="topping-btn ${checked ? 'checked' : ''}" data-salad-addon="${opt.id}" aria-checked="${checked}">
        <span class="topping-left">
          <span class="topping-box" aria-hidden="true">${iconSvg('check', 12, 3)}</span>
          <span class="topping-name">${escapeHtml(opt.label)}</span>
        </span>
        <span class="topping-price tabular-nums">+${formatCurrency(opt.priceDelta)}</span>
      </button>
    `;
  }).join('');

  updateSaladPrices();
}

function renderSaladTabs() {
  els.saladTabs.innerHTML = SALADS.map((salad, idx) => {
    const active = idx === state.saladIndex;
    const shadow = active
      ? `0 0 0 2.5px ${salad.ringColor}, 0 8px 20px ${salad.glowColor}`
      : '0 0 0 1px rgba(255,255,255,0.18)';
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${active}"
        aria-label="Select ${escapeHtml(salad.name)}"
        class="flavor-tab ${active ? 'active' : ''}"
        data-salad-index="${idx}"
        style="box-shadow:${shadow};background-color:${salad.bgOuter};"
      >
        <img src="${salad.image}" alt="${escapeHtml(salad.shortName)}" referrerpolicy="no-referrer" />
      </button>
    `;
  }).join('');
}

function updateSaladTabs() {
  els.saladTabs.querySelectorAll('[data-salad-index]').forEach((btn) => {
    const idx = Number(btn.getAttribute('data-salad-index'));
    const salad = SALADS[idx];
    const active = idx === state.saladIndex;
    btn.setAttribute('aria-selected', String(active));
    btn.classList.toggle('active', active);
    btn.style.boxShadow = active
      ? `0 0 0 2.5px ${salad.ringColor}, 0 8px 20px ${salad.glowColor}`
      : '0 0 0 1px rgba(255,255,255,0.18)';
  });
}

function renderSaladsGrid() {
  els.saladsGrid.innerHTML = SALADS.map((salad, idx) => {
    const selected = idx === state.saladIndex;
    return `
      <button
        type="button"
        class="salad-card ${selected ? 'selected' : ''}"
        data-salad-card-index="${idx}"
        style="background:linear-gradient(180deg, ${salad.cardBg} 0%, ${salad.bgOuter} 100%);"
      >
        <div class="card-top">
          <span class="tabular-nums">${salad.index}</span>
          <span class="card-arrow">${iconSvg('arrow-up-right', 16, 2)}</span>
        </div>
        <div class="salad-card-img-wrap">
          <img src="${salad.image}" alt="${escapeHtml(salad.imageAlt)}" referrerpolicy="no-referrer" />
        </div>
        <div class="card-body">
          <div class="salad-card-meta">${escapeHtml(salad.category)} · ${salad.caloriesBase} kcal</div>
          <h3 class="card-name">${escapeHtml(salad.name)}</h3>
          <p class="card-tagline">${escapeHtml(salad.tagline)}</p>
          <div class="card-footer">
            <span class="card-from">From</span>
            <span class="card-price tabular-nums">${formatCurrency(salad.basePrice)}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');
}

function updateSaladGridSelection() {
  els.saladsGrid.querySelectorAll('[data-salad-card-index]').forEach((card) => {
    const idx = Number(card.getAttribute('data-salad-card-index'));
    card.classList.toggle('selected', idx === state.saladIndex);
  });
}

function renderSaladStage() {
  const activeSalad = SALADS[state.saladIndex];
  const outgoingSalad = state.saladOutgoingIndex !== null ? SALADS[state.saladOutgoingIndex] : null;
  const swapping = state.saladTransitioning && outgoingSalad !== null;

  els.saladsSection.style.setProperty('--salad-accent', activeSalad.cardAccent);
  els.saladsSection.setAttribute('data-salad-stage', swapping ? 'transforming' : 'idle');
  els.saladStageRegion.setAttribute(
    'aria-label',
    `${activeSalad.name} bowl preview. Swipe or use arrows to change salad flavor.`
  );

  let bgHtml = '';
  if (swapping && outgoingSalad) {
    bgHtml += `<div class="hero-bg-layer" aria-hidden="true" style="background:radial-gradient(circle at 46% 48%, ${outgoingSalad.bgInner} 0%, ${outgoingSalad.bgOuter} 62%, #070b0a 100%);"></div>`;
  }
  bgHtml += `<div class="hero-bg-layer ${swapping ? 'animate-bg-sweep-in' : ''}" aria-hidden="true" style="background:radial-gradient(circle at 46% 48%, ${activeSalad.bgInner} 0%, ${activeSalad.bgOuter} 62%, #070b0a 100%);"></div>`;
  els.saladsBgStack.innerHTML = bgHtml;

  els.saladsAura.style.backgroundColor = activeSalad.glowColor;
  els.saladsAura.classList.remove('animate-aura-pulse');
  if (swapping) {
    void els.saladsAura.offsetWidth;
    els.saladsAura.classList.add('animate-aura-pulse');
  }

  let copyHtml = '';
  if (swapping && outgoingSalad) {
    copyHtml += renderSaladCopyBlock(outgoingSalad, 'animate-copy-out', true);
  }
  copyHtml += renderSaladCopyBlock(activeSalad, swapping ? 'animate-copy-in' : '', false);
  els.saladCopyStack.innerHTML = copyHtml;

  let notesHtml = '';
  if (swapping && outgoingSalad) {
    notesHtml += renderNotesRow(outgoingSalad, 'out');
    notesHtml += renderNotesRow(activeSalad, 'in');
  } else {
    notesHtml += renderNotesRow(activeSalad, 'idle');
  }
  els.saladNotesStack.innerHTML = notesHtml;

  if (swapping && outgoingSalad) {
    els.saladParticlesIdle.innerHTML = '';
    els.saladParticlesOut.innerHTML = renderParticlesHtml(outgoingSalad.id, 'exit', 0, SALAD_PARTICLE_MAP);
    els.saladParticlesIn.innerHTML = renderParticlesHtml(activeSalad.id, 'enter', 140, SALAD_PARTICLE_MAP);
  } else {
    els.saladParticlesOut.innerHTML = '';
    els.saladParticlesIn.innerHTML = '';
    els.saladParticlesIdle.innerHTML = renderParticlesHtml(activeSalad.id, 'idle', 0, SALAD_PARTICLE_MAP);
  }

  let bowlHtml = '';
  if (swapping && outgoingSalad) {
    bowlHtml += `
      <div class="salad-bowl-layer animate-salad-exit" aria-hidden="true">
        <img src="${outgoingSalad.image}" alt="${escapeHtml(outgoingSalad.imageAlt)}" referrerpolicy="no-referrer" draggable="false" />
      </div>
    `;
  }
  bowlHtml += `
    <div class="salad-bowl-layer ${swapping ? 'animate-salad-enter' : 'animate-salad-float'}">
      <img src="${activeSalad.image}" alt="${escapeHtml(activeSalad.imageAlt)}" referrerpolicy="no-referrer" draggable="false" />
    </div>
  `;
  els.saladBowlStack.innerHTML = bowlHtml;

  els.saladDockCaption.textContent = `${activeSalad.index} / 0${SALADS.length} · ${activeSalad.name}`;
  els.saladPrep.textContent = `${activeSalad.prepMinutes} min prep`;
  updateSaladPrices();
  updateSaladTabs();
  updateSaladGridSelection();
}

function selectSalad(nextIndex) {
  if (nextIndex === state.saladIndex && !state.saladTransitioning) return;
  if (saladTimer) window.clearTimeout(saladTimer);

  state.saladOutgoingIndex = state.saladIndex;
  state.saladIndex = nextIndex;
  state.saladTransitioning = true;
  renderSaladStage();

  saladTimer = window.setTimeout(() => {
    state.saladOutgoingIndex = null;
    state.saladTransitioning = false;
    renderSaladStage();
  }, 820);
}

function stepSalad(delta) {
  selectSalad(wrapFlavorIndex(state.saladIndex, delta, SALADS.length));
}

function renderMarquee() {
  const buildTrack = (items, dotClass, mutedClass) =>
    [...items, ...items]
      .map(
        (item) => `
          <span class="marquee-item ${mutedClass}">
            <span>${escapeHtml(item)}</span>
            <span aria-hidden="true" class="${dotClass}">·</span>
          </span>
        `
      )
      .join('');

  const r1 = buildTrack(INGREDIENT_ROW_ONE, 'marquee-dot-lime', '');
  const r2 = buildTrack(INGREDIENT_ROW_TWO, 'marquee-dot-pink', 'muted');

  els.marqueeRows.innerHTML = `
    <div class="marquee-viewport">
      <div class="marquee-track animate-marquee-left">${r1}</div>
      <div class="marquee-track animate-marquee-left" aria-hidden="true">${r1}</div>
    </div>
    <div class="marquee-viewport">
      <div class="marquee-track animate-marquee-right">${r2}</div>
      <div class="marquee-track animate-marquee-right" aria-hidden="true">${r2}</div>
    </div>
  `;
}

function renderStoryStats() {
  els.storyStats.innerHTML = STORY_STATS.map(
    (s) => `
      <div class="stat-item">
        <dt class="stat-label">${escapeHtml(s.label)}</dt>
        <dd class="stat-value tabular-nums">${escapeHtml(s.value)}</dd>
      </div>
    `
  ).join('');
}

function selectFlavor(nextIndex) {
  if (nextIndex === state.activeIndex && state.stage === 'idle') return;
  if (nextIndex === state.activeIndex && state.stage === 'transforming') return;

  clearSwapTimers();
  const prevIdx = state.visualIndex;
  state.activeIndex = nextIndex;
  state.outgoingIndex = prevIdx;
  state.incomingIndex = nextIndex;
  state.stage = 'shaking';
  state.sequenceId += 1;

  renderHeroStage();

  const swapTimer = window.setTimeout(() => {
    state.visualIndex = nextIndex;
    state.stage = 'transforming';
    renderHeroStage();
  }, THEME_SWAP_MS);

  const settleTimer = window.setTimeout(() => {
    state.outgoingIndex = null;
    state.incomingIndex = null;
    state.stage = 'idle';
    renderHeroStage();
  }, SETTLE_MS);

  swapTimers = [swapTimer, settleTimer];
}

function stepFlavor(delta) {
  selectFlavor(wrapFlavorIndex(state.activeIndex, delta, FLAVORS.length));
}

function showToast(message) {
  state.toastMessage = message;
  els.toastText.textContent = message;
  els.toast.classList.toggle('hidden', state.cartOpen || !message);
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    state.toastMessage = '';
    els.toast.classList.add('hidden');
  }, 2600);
}

function hideToast() {
  if (toastTimer) window.clearTimeout(toastTimer);
  state.toastMessage = '';
  els.toast.classList.add('hidden');
}

function openCart() {
  hideToast();
  state.cartOpen = true;
  renderCartDrawer();
  els.cartDrawer.classList.remove('hidden');
}

function closeCart() {
  state.cartOpen = false;
  els.cartDrawer.classList.add('hidden');
}

function renderCartDrawer() {
  const totals = calculateCartTotals(state.cart);
  els.drawerCupCount.textContent = `${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`;

  const showTabs = state.orders.length > 0 && !state.latestOrder;
  els.drawerTabsWrap.classList.toggle('hidden', !showTabs);
  if (showTabs) {
    els.tabBagBtn.textContent = `Bag (${totals.itemCount})`;
    els.tabOrdersBtn.textContent = `Orders (${state.orders.length})`;
    els.tabBagBtn.classList.toggle('active', state.drawerTab === 'bag');
    els.tabOrdersBtn.classList.toggle('active', state.drawerTab === 'orders');
  }

  const showCheckout = !state.latestOrder && state.drawerTab === 'bag' && state.cart.length > 0;
  els.checkoutForm.classList.toggle('hidden', !showCheckout);

  if (state.latestOrder) {
    const o = state.latestOrder;
    els.drawerBody.innerHTML = `
      <div class="order-confirm">
        <div class="confirm-icon-circle">${iconSvg('check-circle', 32, 2)}</div>
        <h3 class="confirm-title">Order confirmed</h3>
        <p class="confirm-sub">We're preparing your fresh order for ${escapeHtml(o.customerName)}.</p>
        <div class="order-card confirm-card">
          <div class="order-row bordered-bottom">
            <span style="color:rgba(247,244,236,0.65);">Order number</span>
            <span class="order-id">${escapeHtml(o.id)}</span>
          </div>
          <div class="order-row" style="padding-block:0.75rem;">
            <span style="display:inline-flex;align-items:center;gap:0.375rem;color:rgba(247,244,236,0.65);">
              ${iconSvg('clock', 16, 2)} Ready in about
            </span>
            <span class="tabular-nums" style="font-weight:600;">${o.prepMinutes} mins</span>
          </div>
          <ul class="order-items-list">
            ${o.items
              .map(
                (item) => `
                  <li class="order-item-row">
                    <span style="min-width:0;flex:1;">
                      <span style="font-weight:600;color:#f7f4ec;">${item.quantity}x ${escapeHtml(item.flavorName)}</span>
                      <span style="display:block;color:rgba(247,244,236,0.55);">${escapeHtml(item.summary)}</span>
                    </span>
                    <span class="tabular-nums" style="flex-shrink:0;font-weight:500;">${formatCurrency(item.unitPrice * item.quantity)}</span>
                  </li>
                `
              )
              .join('')}
          </ul>
          <div class="order-row bordered-top">
            <span>Total paid</span>
            <span class="tabular-nums totals-lime">${formatCurrency(o.total)}</span>
          </div>
        </div>
        <button type="button" id="continue-browsing-btn" class="btn-lime" style="margin-top:1.5rem;height:2.75rem;">
          Continue Browsing
        </button>
      </div>
    `;
    document.getElementById('continue-browsing-btn')?.addEventListener('click', () => {
      state.latestOrder = null;
      closeCart();
    });
    return;
  }

  if (state.drawerTab === 'orders' && state.orders.length > 0) {
    els.drawerBody.innerHTML = `
      <div class="orders-list">
        ${state.orders
          .map((o) => {
            const time = new Date(o.placedAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            return `
              <div class="order-card">
                <div class="order-row">
                  <span class="order-id" style="font-size:0.875rem;">${escapeHtml(o.id)}</span>
                  <span class="tabular-nums" style="font-size:0.75rem;color:rgba(247,244,236,0.55);">${escapeHtml(time)}</span>
                </div>
                <div style="margin-top:0.25rem;font-size:0.75rem;color:rgba(247,244,236,0.7);">
                  Pickup for ${escapeHtml(o.customerName)}
                </div>
                <ul class="order-items-list" style="margin-top:0.75rem;gap:0.375rem;">
                  ${o.items
                    .map(
                      (i) => `
                        <li class="order-item-row">
                          <span>${i.quantity}x ${escapeHtml(i.flavorName)}</span>
                          <span class="tabular-nums">${formatCurrency(i.unitPrice * i.quantity)}</span>
                        </li>
                      `
                    )
                    .join('')}
                </ul>
                <div class="order-row bordered-top" style="margin-top:0.625rem;padding-top:0.5rem;font-size:0.75rem;">
                  <span>Total</span>
                  <span class="tabular-nums">${formatCurrency(o.total)}</span>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
    return;
  }

  if (state.cart.length === 0) {
    els.drawerBody.innerHTML = `
      <div class="empty-bag">
        <div class="empty-icon-circle">${iconSvg('bag', 24, 2)}</div>
        <h3 class="empty-title">Your bag is empty</h3>
        <p class="empty-sub">Customize one of our chilled drinks or fresh salad bowls to get started.</p>
        <button type="button" id="empty-explore-btn" class="btn-ghost">Explore Menu</button>
      </div>
    `;
    document.getElementById('empty-explore-btn')?.addEventListener('click', closeCart);
    return;
  }

  els.drawerBody.innerHTML = `
    <ul class="cart-list">
      ${state.cart
        .map(
          (item) => `
            <li class="cart-item">
              <img src="${item.image}" alt="${escapeHtml(item.flavorName)}" class="cart-item-img" />
              <div class="cart-item-content">
                <div class="cart-item-head">
                  <h3 class="cart-item-name">${escapeHtml(item.flavorName)}</h3>
                  <span class="cart-item-price tabular-nums">${formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
                <p class="cart-item-summary">${escapeHtml(item.summary)}</p>
                <div class="cart-item-controls">
                  <div class="qty-stepper">
                    <button type="button" class="qty-btn" data-qty-key="${escapeHtml(item.key)}" data-qty-delta="-1" aria-label="Decrease quantity of ${escapeHtml(item.flavorName)}">
                      ${iconSvg('minus', 14, 2)}
                    </button>
                    <span class="qty-val tabular-nums" aria-label="Quantity ${item.quantity}">${item.quantity}</span>
                    <button type="button" class="qty-btn" data-qty-key="${escapeHtml(item.key)}" data-qty-delta="1" aria-label="Increase quantity of ${escapeHtml(item.flavorName)}">
                      ${iconSvg('plus', 14, 2)}
                    </button>
                  </div>
                  <button type="button" class="remove-btn" data-remove-key="${escapeHtml(item.key)}" aria-label="Remove ${escapeHtml(item.flavorName)} from bag">
                    ${iconSvg('trash', 14, 2)} Remove
                  </button>
                </div>
              </div>
            </li>
          `
        )
        .join('')}
    </ul>
  `;

  els.cartSubtotal.textContent = formatCurrency(totals.subtotal);
  els.cartTax.textContent = formatCurrency(totals.tax);
  els.cartTotal.textContent = formatCurrency(totals.total);
  els.placeOrderBtn.textContent = `Place Order · ${formatCurrency(totals.total)}`;
  els.pickupName.value = state.customerName;
  els.pickupName.setAttribute('aria-invalid', String(Boolean(state.nameError)));
  els.pickupError.textContent = state.nameError;
  els.pickupError.classList.toggle('hidden', !state.nameError);
}

function bindEvents() {
  // Navigation
  els.openBagBtn.addEventListener('click', openCart);
  els.toastViewBtn.addEventListener('click', openCart);
  els.drawerCloseBtn.addEventListener('click', closeCart);
  els.drawerBackdrop.addEventListener('click', closeCart);

  els.mobileMenuBtn.addEventListener('click', () => {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    els.mobileNav.classList.toggle('hidden', !state.mobileMenuOpen);
    els.mobileMenuBtn.setAttribute('aria-expanded', String(state.mobileMenuOpen));
    els.mobileMenuBtn.setAttribute(
      'aria-label',
      state.mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    els.mobileMenuIcon.innerHTML = state.mobileMenuOpen
      ? '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
      : '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>';
  });

  els.mobileNav.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      state.mobileMenuOpen = false;
      els.mobileNav.classList.add('hidden');
      els.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Flavor navigation
  els.heroPrevBtn.addEventListener('click', () => stepFlavor(-1));
  els.heroNextBtn.addEventListener('click', () => stepFlavor(1));
  els.dockPrevBtn.addEventListener('click', () => stepFlavor(-1));
  els.dockNextBtn.addEventListener('click', () => stepFlavor(1));

  els.flavorTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-flavor-index]');
    if (!btn) return;
    selectFlavor(Number(btn.getAttribute('data-flavor-index')));
  });

  els.showcaseGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-showcase-index]');
    if (!card) return;
    selectFlavor(Number(card.getAttribute('data-showcase-index')));
    els.hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Pointer swipe on cup stage
  els.swipeRegion.addEventListener('pointerdown', (e) => {
    pointerStartX = e.clientX;
  });
  els.swipeRegion.addEventListener('pointerup', (e) => {
    if (pointerStartX === null) return;
    const dx = e.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(dx) > 52) {
      stepFlavor(dx < 0 ? 1 : -1);
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (state.cartOpen) {
      if (e.key === 'Escape') closeCart();
      return;
    }
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') stepFlavor(1);
    if (e.key === 'ArrowLeft') stepFlavor(-1);
  });

  // Scroll-aware navbar tint
  const onScroll = () => {
    const past = window.scrollY > window.innerHeight * 0.72;
    if (past !== state.scrolledPastHero) {
      state.scrolledPastHero = past;
      updateNavbarTint();
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Customizer controls
  els.sizeOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-size]');
    if (!btn) return;
    state.customization.size = btn.getAttribute('data-size');
    renderCustomizerControls();
  });

  els.iceOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ice]');
    if (!btn) return;
    state.customization.ice = btn.getAttribute('data-ice');
    renderCustomizerControls();
  });

  els.sweetnessSlider.addEventListener('input', (e) => {
    state.customization.sweetness = Number(e.target.value);
    renderCustomizerControls();
  });

  els.milkOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-milk]');
    if (!btn) return;
    state.customization.milk = btn.getAttribute('data-milk');
    renderCustomizerControls();
  });

  els.toppingOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-topping]');
    if (!btn) return;
    const id = btn.getAttribute('data-topping');
    const exists = state.customization.toppings.includes(id);
    state.customization.toppings = exists
      ? state.customization.toppings.filter((t) => t !== id)
      : [...state.customization.toppings, id];
    renderCustomizerControls();
  });

  els.resetCustomBtn.addEventListener('click', () => {
    state.customization = {
      ...DEFAULT_CUSTOMIZATION,
      toppings: [...DEFAULT_CUSTOMIZATION.toppings],
    };
    renderCustomizerControls();
  });

  els.addToBagBtn.addEventListener('click', () => {
    const flavor = FLAVORS[state.activeIndex];
    const item = createCartItem(flavor, state.customization);
    state.cart = addItemToCart(state.cart, item);
    state.latestOrder = null;
    state.drawerTab = 'bag';
    writeStorage(CART_STORAGE_KEY, state.cart);
    updateCartBadge();
    showToast(`Added ${flavor.name} to your bag`);
  });

  // Salad controls & navigation
  els.saladPrevBtn.addEventListener('click', () => stepSalad(-1));
  els.saladNextBtn.addEventListener('click', () => stepSalad(1));
  els.saladDockPrevBtn.addEventListener('click', () => stepSalad(-1));
  els.saladDockNextBtn.addEventListener('click', () => stepSalad(1));

  els.saladStageRegion.addEventListener('pointerdown', (e) => {
    saladPointerStartX = e.clientX;
  });
  els.saladStageRegion.addEventListener('pointerup', (e) => {
    if (saladPointerStartX === null) return;
    const dx = e.clientX - saladPointerStartX;
    saladPointerStartX = null;
    if (Math.abs(dx) > 52) {
      stepSalad(dx < 0 ? 1 : -1);
    }
  });

  els.saladTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-salad-index]');
    if (!btn) return;
    selectSalad(Number(btn.getAttribute('data-salad-index')));
  });

  els.saladsGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-salad-card-index]');
    if (!card) return;
    selectSalad(Number(card.getAttribute('data-salad-card-index')));
    els.saladsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  els.saladSizeOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-salad-size]');
    if (!btn) return;
    state.saladCustomization.size = btn.getAttribute('data-salad-size');
    renderSaladControls();
  });

  els.saladDressingOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-salad-dressing]');
    if (!btn) return;
    state.saladCustomization.dressing = btn.getAttribute('data-salad-dressing');
    renderSaladControls();
  });

  els.saladAddonOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-salad-addon]');
    if (!btn) return;
    const id = btn.getAttribute('data-salad-addon');
    const exists = state.saladCustomization.addons.includes(id);
    state.saladCustomization.addons = exists
      ? state.saladCustomization.addons.filter((a) => a !== id)
      : [...state.saladCustomization.addons, id];
    renderSaladControls();
  });

  els.resetSaladBtn.addEventListener('click', () => {
    state.saladCustomization = {
      ...DEFAULT_SALAD_CUSTOMIZATION,
      addons: [...DEFAULT_SALAD_CUSTOMIZATION.addons],
    };
    renderSaladControls();
  });

  els.addSaladBtn.addEventListener('click', () => {
    const salad = SALADS[state.saladIndex];
    const item = createSaladCartItem(salad, state.saladCustomization);
    state.cart = addItemToCart(state.cart, item);
    state.latestOrder = null;
    state.drawerTab = 'bag';
    writeStorage(CART_STORAGE_KEY, state.cart);
    updateCartBadge();
    showToast(`Added ${salad.name} to your bag`);
  });

  // Cart drawer tabs & item actions
  els.tabBagBtn.addEventListener('click', () => {
    state.drawerTab = 'bag';
    renderCartDrawer();
  });
  els.tabOrdersBtn.addEventListener('click', () => {
    state.drawerTab = 'orders';
    renderCartDrawer();
  });

  els.drawerBody.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty-key]');
    if (qtyBtn) {
      const key = qtyBtn.getAttribute('data-qty-key');
      const delta = Number(qtyBtn.getAttribute('data-qty-delta'));
      state.cart = updateCartItemQuantity(state.cart, key, delta);
      writeStorage(CART_STORAGE_KEY, state.cart);
      updateCartBadge();
      renderCartDrawer();
      return;
    }

    const removeBtn = e.target.closest('[data-remove-key]');
    if (removeBtn) {
      const key = removeBtn.getAttribute('data-remove-key');
      state.cart = state.cart.filter((item) => item.key !== key);
      writeStorage(CART_STORAGE_KEY, state.cart);
      updateCartBadge();
      renderCartDrawer();
    }
  });

  els.pickupName.addEventListener('input', (e) => {
    state.customerName = e.target.value;
    if (state.nameError) {
      state.nameError = '';
      els.pickupName.setAttribute('aria-invalid', 'false');
      els.pickupError.classList.add('hidden');
    }
  });

  els.checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const trimmed = state.customerName.trim();
    if (!trimmed) {
      state.nameError = 'Enter a name for cup pickup.';
      els.pickupName.setAttribute('aria-invalid', 'true');
      els.pickupError.textContent = state.nameError;
      els.pickupError.classList.remove('hidden');
      return;
    }
    const order = createOrderRecord(state.cart, trimmed, state.orders.length);
    state.orders = [order, ...state.orders];
    state.cart = [];
    state.latestOrder = order;
    state.customerName = '';
    state.nameError = '';
    state.drawerTab = 'bag';
    writeStorage(CART_STORAGE_KEY, state.cart);
    writeStorage(ORDERS_STORAGE_KEY, state.orders);
    updateCartBadge();
    renderCartDrawer();
  });
}

function init() {
  // Preload all 7 drink and 5 salad photographs
  FLAVORS.forEach((f) => {
    const img = new Image();
    img.src = f.image;
  });
  SALADS.forEach((s) => {
    const img = new Image();
    img.src = s.image;
  });

  els.footerYear.textContent = String(new Date().getFullYear());
  renderFlavorTabs();
  renderShowcase();
  renderSaladTabs();
  renderSaladsGrid();
  renderSaladControls();
  renderSaladStage();
  renderMarquee();
  renderStoryStats();
  renderCustomizerControls();
  renderHeroStage();
  updateCartBadge();
  bindEvents();
}

init();
