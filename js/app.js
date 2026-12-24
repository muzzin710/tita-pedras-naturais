import { PRODUCTS } from './data/products.js';
import { STONES } from './data/stones.js';

// Application State
const state = {
  products: PRODUCTS,
  filteredProducts: PRODUCTS,
  activeFilter: 'all',
  activeSort: 'featured',
  searchQuery: '',
  cart: [],
  appliedCoupon: null,
  activeProductModal: null,
  selectedSize: 'M (18-19 cm)',
  isCartOpen: false,
  isCheckoutOpen: false,
  isSizeGuideOpen: false,
  isEditorialModalOpen: false,
  checkoutStep: 1, // 1: Dados, 2: Entrega, 3: Pagamento
  paymentMethod: 'pix' // pix, card, boleto
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  renderStoneHighlights();
  renderProducts();
  renderEditorial();
  initEventListeners();
  initHeroSlider();
  updateCartUI();
});

// Hero Carousel Slider
function initHeroSlider() {
  const slides = [
    {
      tag: 'HEMATITA',
      title: 'Força, foco e equilíbrio no seu pulso.',
      subtitle: 'Nosso carro-chefe: pulseiras artesanais feitas principalmente em Hematita natural, com brilho metálico e presença marcante.',
      img: 'images/pedra-hematita-studio.jpg',
      alt: 'Pedra natural Hematita'
    },
    {
      tag: 'PEDRA NATURAL — OLHO DE TIGRE',
      title: 'Brilho dourado que chama atenção.',
      subtitle: 'Esferas selecionadas de Olho de Tigre com reflexo sedoso natural para compor seu estilo no dia a dia.',
      img: 'images/pedra-olho-de-tigre-studio.jpg',
      alt: 'Pedra natural Olho de Tigre'
    },
    {
      tag: 'PEDRA NATURAL — AMETISTA',
      title: 'Sobriedade e profundidade mineral.',
      subtitle: 'Pulseiras artesanais em Ametista natural com acabamento refinado e tons violetas únicos.',
      img: 'images/pedra-ametista-studio.jpg',
      alt: 'Pedra natural Ametista'
    }
  ];

  let current = 0;
  const tagEl = document.getElementById('heroTag');
  const titleEl = document.getElementById('heroTitle');
  const subEl = document.getElementById('heroSubtitle');
  const imgEl = document.getElementById('heroImg');
  const dots = document.querySelectorAll('.hero-dot');

  function showSlide(index) {
    current = index;
    const s = slides[current];
    if (tagEl) tagEl.textContent = s.tag;
    if (titleEl) titleEl.textContent = s.title;
    if (subEl) subEl.textContent = s.subtitle;
    if (imgEl) { imgEl.src = s.img; imgEl.alt = s.alt; }
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => showSlide(Number(dot.getAttribute('data-slide'))));
  });

  if (dots.length) {
    setInterval(() => showSlide((current + 1) % slides.length), 6000);
  }
}

// Header scroll effect
function initHeader() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

// Render "Escolha sua pedra" Highlights
function renderStoneHighlights() {
  const container = document.getElementById('stoneHighlightsGrid');
  if (!container) return;

  container.innerHTML = STONES.map(stone => `
    <div class="stone-highlight-card" data-stone="${stone.key}">
      <div class="stone-img-container">
        <img src="${stone.image}" alt="${stone.name}" loading="lazy">
      </div>
      <h3 class="stone-card-name">${stone.name}</h3>
      <p class="stone-card-desc">${stone.tagline}</p>
      <span class="stone-card-btn">Ver Coleção</span>
    </div>
  `).join('');

  // Add click listeners to stone cards
  container.querySelectorAll('.stone-highlight-card').forEach(card => {
    card.addEventListener('click', () => {
      const stoneKey = card.getAttribute('data-stone');
      filterProductsByStone(stoneKey);
      document.getElementById('produtos').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// Filter Products
function filterProductsByStone(stoneKey) {
  state.activeFilter = stoneKey;
  
  // Update UI Pills
  document.querySelectorAll('.filter-pill').forEach(pill => {
    if (pill.getAttribute('data-filter') === stoneKey) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });

  applyFilters();
}

function applyFilters() {
  let list = [...state.products];

  // Stone Filter
  if (state.activeFilter !== 'all') {
    list = list.filter(p => p.stoneKey === state.activeFilter);
  }

  // Search Query
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.stone.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  // Sort
  if (state.activeSort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (state.activeSort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  }

  state.filteredProducts = list;
  renderProducts();
}

// Render Products Grid
function renderProducts() {
  const container = document.getElementById('productsGrid');
  if (!container) return;

  if (state.filteredProducts.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem;">
        <p style="font-size: 1.125rem; color: var(--color-text-muted);">Nenhuma pulseira encontrada para essa seleção.</p>
        <button id="resetFilterBtn" class="btn-secondary" style="margin-top: 1rem;">Ver Todos os Produtos</button>
      </div>
    `;
    document.getElementById('resetFilterBtn')?.addEventListener('click', () => {
      filterProductsByStone('all');
    });
    return;
  }

  container.innerHTML = state.filteredProducts.map(product => `
    <article class="product-card">
      <div class="product-card-media" onclick="window.openProductModal('${product.id}')">
        <span class="product-badge">${product.badge}</span>
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <button class="product-quick-view">Visualização Rápida</button>
      </div>
      <div class="product-card-body">
        <span class="product-stone-type">${product.stone}</span>
        <h3 class="product-title" onclick="window.openProductModal('${product.id}')">${product.name}</h3>
        <div class="product-prices">
          <div class="price-main">R$ ${product.price.toFixed(2).replace('.', ',')}</div>
          <div class="price-installments">${product.installments}</div>
        </div>
        <button class="btn-primary product-card-action" onclick="window.openProductModal('${product.id}')">
          Comprar
        </button>
      </div>
    </article>
  `).join('');
}

// Render Editorial Section
function renderEditorial() {
  const container = document.getElementById('editorialGrid');
  if (!container) return;

  container.innerHTML = STONES.map(stone => `
    <div class="editorial-card">
      <div class="editorial-card-media">
        <img src="${stone.image}" alt="${stone.name}" loading="lazy">
      </div>
      <div class="editorial-card-content">
        <span class="editorial-origin">${stone.origin}</span>
        <h3 class="editorial-title">${stone.name}</h3>
        <p class="editorial-text">${stone.symbolism}</p>
      </div>
    </div>
  `).join('');
}

// Global function to open Product Modal
window.openProductModal = function(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  state.activeProductModal = product;
  state.selectedSize = product.sizes[1] || product.sizes[0];

  const modalContainer = document.getElementById('productModalOverlay');
  if (!modalContainer) return;

  const whatsappMessage = encodeURIComponent(`Olá! Tenho uma dúvida sobre a ${product.name} (Pedra: ${product.stone}).`);
  const whatsappUrl = `https://wa.me/5531975237467?text=${whatsappMessage}`;

  modalContainer.innerHTML = `
    <div class="product-modal-card">
      <button class="modal-close-btn" onclick="window.closeProductModal()">✕</button>

      <div class="modal-gallery">
        <img id="mainModalImg" class="main-modal-img" src="${product.image}" alt="${product.name}">
        <div style="display: flex; gap: 0.5rem;">
          ${product.images.map((img, i) => `
            <img src="${img}" style="width: 60px; height: 60px; border-radius: 4px; object-fit: cover; cursor: pointer; border: 1px solid var(--color-border);" onclick="document.getElementById('mainModalImg').src='${img}'">
          `).join('')}
        </div>
      </div>

      <div class="modal-details">
        <div class="modal-stock-tag">
          <span class="modal-stock-dot"></span> ${product.stockStatus}
        </div>

        <h2 class="modal-product-title">${product.name}</h2>
        <div class="modal-product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</div>
        <div class="modal-installments">${product.installments} ou 5% OFF no Pix</div>

        <p class="modal-desc">${product.description}</p>

        <!-- Size Selector -->
        <div class="size-selector-label">
          <span>Tamanho do Pulso</span>
          <span class="size-guide-trigger" onclick="window.openSizeGuide()">Guia de Tamanhos</span>
        </div>
        <div class="size-options">
          ${product.sizes.map(size => `
            <button class="size-btn ${size === state.selectedSize ? 'active' : ''}" onclick="window.selectSize('${size}')">${size}</button>
          `).join('')}
        </div>

        <!-- Action Buttons -->
        <div class="modal-actions">
          <button class="btn-primary" style="width: 100%;" onclick="window.buyNow('${product.id}')">
            Comprar Agora
          </button>
          <button class="btn-secondary" style="width: 100%;" onclick="window.addToCartFromModal('${product.id}')">
            Adicionar ao Carrinho
          </button>
          <a href="${whatsappUrl}" target="_blank" class="whatsapp-ask-btn">
            <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-0.999 3.648 3.742-.981z"/></svg>
            Tenho uma dúvida sobre esta peça
          </a>
        </div>

        <!-- Stone Info -->
        <div class="stone-info-box">
          <h4 class="stone-info-title">Sobre esta pedra (${product.stone})</h4>
          <p class="stone-info-content">${product.stoneInfo.characteristics}</p>
          <p class="stone-info-content" style="margin-top: 0.5rem;"><strong>Tradição & Simbolismo:</strong> ${product.stoneInfo.symbolism}</p>
          <p class="stone-disclaimer">* ${product.stoneInfo.disclaimer}</p>
        </div>
      </div>
    </div>
  `;

  modalContainer.classList.add('active');
};

window.closeProductModal = function() {
  document.getElementById('productModalOverlay')?.classList.remove('active');
};

window.selectSize = function(size) {
  state.selectedSize = size;
  document.querySelectorAll('.size-btn').forEach(btn => {
    if (btn.textContent === size) btn.classList.add('active');
    else btn.classList.remove('active');
  });
};

window.addToCartFromModal = function(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const cartItem = {
    ...product,
    size: state.selectedSize,
    cartId: `${product.id}-${state.selectedSize}`,
    quantity: 1
  };

  const existing = state.cart.find(item => item.cartId === cartItem.cartId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push(cartItem);
  }

  updateCartUI();
  window.closeProductModal();
  window.toggleCartDrawer(true);
  showToast(`Pulseira ${product.name} adicionada ao carrinho.`);
};

window.buyNow = function(productId) {
  window.addToCartFromModal(productId);
  window.toggleCartDrawer(false);
  window.openCheckout();
};

// Cart UI
window.toggleCartDrawer = function(open) {
  state.isCartOpen = open;
  const drawer = document.getElementById('cartDrawerBackdrop');
  if (!drawer) return;

  if (open) {
    drawer.classList.add('active');
  } else {
    drawer.classList.remove('active');
  }
};

function updateCartUI() {
  // Count
  const totalCount = state.cart.reduce((acc, item) => acc + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach(el => el.textContent = totalCount);

  const container = document.getElementById('cartItemsList');
  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 4rem 1rem;">
        <p style="color: var(--color-text-muted);">Seu carrinho está vazio.</p>
        <button class="btn-secondary" style="margin-top: 1rem;" onclick="window.toggleCartDrawer(false)">Explorar Pulseiras</button>
      </div>
    `;
    document.getElementById('cartSubtotal').textContent = 'R$ 0,00';
    document.getElementById('cartTotal').textContent = 'R$ 0,00';
    return;
  }

  container.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" class="cart-item-img" alt="${item.name}">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-size">Tamanho: ${item.size}</div>
        <div class="cart-item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="window.updateQty('${item.cartId}', -1)">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn" onclick="window.updateQty('${item.cartId}', 1)">+</button>
        </div>
      </div>
      <button style="color: var(--color-text-light);" onclick="window.removeCartItem('${item.cartId}')">✕</button>
    </div>
  `).join('');

  // Subtotal
  const subtotal = state.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  let discount = 0;
  if (state.appliedCoupon === 'TITA10') {
    discount = subtotal * 0.10;
  }

  const total = subtotal - discount;

  document.getElementById('cartSubtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
  document.getElementById('cartTotal').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

  // Free shipping bar (Free above R$ 300)
  const freeThreshold = 300;
  const progressPercent = Math.min(100, (subtotal / freeThreshold) * 100);
  const barText = document.getElementById('freeShippingText');
  const barFill = document.getElementById('freeShippingProgress');

  if (barText && barFill) {
    if (subtotal >= freeThreshold) {
      barText.textContent = '🎉 Parabéns! Você ganhou FRETE GRÁTIS!';
    } else {
      const remaining = freeThreshold - subtotal;
      barText.textContent = `Faltam R$ ${remaining.toFixed(2).replace('.', ',')} para FRETE GRÁTIS!`;
    }
    barFill.style.width = `${progressPercent}%`;
  }
}

window.updateQty = function(cartId, change) {
  const item = state.cart.find(i => i.cartId === cartId);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter(i => i.cartId !== cartId);
  }
  updateCartUI();
};

window.removeCartItem = function(cartId) {
  state.cart = state.cart.filter(i => i.cartId !== cartId);
  updateCartUI();
};

// Size Guide Modal
window.openSizeGuide = function() {
  const modal = document.getElementById('sizeGuideOverlay');
  if (modal) modal.classList.add('active');
};

window.closeSizeGuide = function() {
  document.getElementById('sizeGuideOverlay')?.classList.remove('active');
};

// Checkout via WhatsApp
window.openCheckout = function() {
  if (state.cart.length === 0) {
    showToast('Adicione pelo menos um produto ao carrinho.');
    return;
  }

  const subtotal = state.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const discount = state.appliedCoupon === 'TITA10' ? subtotal * 0.10 : 0;
  const total = subtotal - discount;

  const lines = state.cart.map(item =>
    `• ${item.quantity}x ${item.name} (${item.size}) — R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}`
  );

  let message = `Olá! Gostaria de finalizar meu pedido na Tita Pedras Naturais:\n\n${lines.join('\n')}`;
  if (discount > 0) {
    message += `\n\nCupom aplicado: ${state.appliedCoupon} (-10%)`;
  }
  message += `\n*Total: R$ ${total.toFixed(2).replace('.', ',')}*\n\nComo posso efetuar o pagamento?`;

  const whatsappUrl = `https://wa.me/5531975237467?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
  showToast('Abrindo seu pedido no WhatsApp...');
};

window.closeCheckout = function() {
  document.getElementById('checkoutOverlay')?.classList.remove('active');
};

function renderCheckoutStep() {
  const container = document.getElementById('checkoutContent');
  if (!container) return;

  const subtotal = state.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const pixTotal = subtotal * 0.95; // 5% OFF

  container.innerHTML = `
    <div style="padding: 2rem;">
      <h3 class="font-heading" style="font-size: 1.5rem; margin-bottom: 1rem;">Finalizar Compra — Tita Pedras Naturais</h3>
      
      <div style="margin-bottom: 1.5rem; border-bottom: 1px solid var(--color-border); padding-bottom: 1rem;">
        <div style="font-weight: 700;">Resumo da Ordem:</div>
        ${state.cart.map(item => `
          <div style="display: flex; justify-content: space-between; font-size: 0.875rem; margin-top: 0.25rem;">
            <span>${item.quantity}x ${item.name} (${item.size})</span>
            <span>R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
          </div>
        `).join('')}
      </div>

      <div style="margin-bottom: 1.5rem;">
        <label style="display: block; font-weight: 700; font-size: 0.875rem; margin-bottom: 0.5rem;">Selecione a forma de pagamento:</label>
        
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
          <button class="btn-secondary ${state.paymentMethod === 'pix' ? 'active' : ''}" style="flex: 1;" onclick="window.setPayment('pix')">
            ⚡ Pix (5% OFF)
          </button>
          <button class="btn-secondary ${state.paymentMethod === 'card' ? 'active' : ''}" style="flex: 1;" onclick="window.setPayment('card')">
            💳 Cartão (até 6x)
          </button>
        </div>

        ${state.paymentMethod === 'pix' ? `
          <div style="background-color: var(--bg-sand); padding: 1.25rem; border-radius: 8px; text-align: center;">
            <div style="font-weight: 800; font-size: 1.25rem; color: var(--color-accent-pix);">Total no Pix: R$ ${pixTotal.toFixed(2).replace('.', ',')}</div>
            <p style="font-size: 0.8125rem; color: var(--color-text-muted); margin-top: 0.5rem;">Chave Pix Copia e Cola gerada para aprovação instantânea.</p>
            <div style="background: #FFF; padding: 0.75rem; border-radius: 4px; margin: 1rem 0; font-family: monospace; font-size: 0.75rem; word-break: break-all;">
              00020126580014br.gov.bcb.pix0136tita-pedras-checkout-889988775204000053039865405${pixTotal.toFixed(2)}5802BR5913TITA PEDRAS6009SAO PAULO62070503***6304D1B9
            </div>
            <button class="btn-primary" onclick="window.finishOrder('Pix')">Copiar Código Pix & Finalizar</button>
          </div>
        ` : `
          <div style="background-color: var(--bg-sand); padding: 1.25rem; border-radius: 8px;">
            <input type="text" placeholder="Número do Cartão" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: 4px; margin-bottom: 0.5rem;">
            <div style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem;">
              <input type="text" placeholder="MM/AA" style="flex: 1; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: 4px;">
              <input type="text" placeholder="CVV" style="flex: 1; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: 4px;">
            </div>
            <select style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: 4px; margin-bottom: 1rem;">
              <option>1x de R$ ${subtotal.toFixed(2)} sem juros</option>
              <option>2x de R$ ${(subtotal/2).toFixed(2)} sem juros</option>
              <option>3x de R$ ${(subtotal/3).toFixed(2)} sem juros</option>
            </select>
            <button class="btn-primary" style="width: 100%;" onclick="window.finishOrder('Cartão de Crédito Mercado Pago')">Pagar com Mercado Pago</button>
          </div>
        `}
      </div>
    </div>
  `;
}

window.setPayment = function(method) {
  state.paymentMethod = method;
  renderCheckoutStep();
};

window.finishOrder = function(methodName) {
  state.cart = [];
  updateCartUI();
  window.closeCheckout();
  showToast(`✅ Pedido realizado com sucesso via ${methodName}! Obrigado por comprar na Tita Pedras Naturais.`);
};

// Toast notification handler
function showToast(msg) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 4000);
}

// Event Listeners Initialization
function initEventListeners() {
  // Filter Pills
  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const stoneKey = pill.getAttribute('data-filter');
      filterProductsByStone(stoneKey);
    });
  });

  // Hematita feature button
  document.getElementById('btnFilterHematita')?.addEventListener('click', () => {
    filterProductsByStone('hematita');
  });

  // Header dropdown stone links
  document.querySelectorAll('[data-stone-nav]').forEach(link => {
    link.addEventListener('click', () => {
      const stoneKey = link.getAttribute('data-stone-nav');
      filterProductsByStone(stoneKey);
    });
  });

  // Intention cards jump to stone filter
  document.querySelectorAll('[data-stone-jump]').forEach(card => {
    card.addEventListener('click', () => {
      const stoneKey = card.getAttribute('data-stone-jump');
      filterProductsByStone(stoneKey);
      document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Sort Selector
  document.getElementById('sortSelect')?.addEventListener('change', (e) => {
    state.activeSort = e.target.value;
    applyFilters();
  });

  // Cart Drawer Trigger
  document.getElementById('cartTriggerBtn')?.addEventListener('click', () => {
    window.toggleCartDrawer(true);
  });

  document.getElementById('cartCloseBtn')?.addEventListener('click', () => {
    window.toggleCartDrawer(false);
  });

  // Coupon apply
  document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
    const input = document.getElementById('couponInput');
    if (!input) return;

    if (input.value.trim().toUpperCase() === 'TITA10') {
      state.appliedCoupon = 'TITA10';
      updateCartUI();
      showToast('Cupom TITA10 (10% OFF) aplicado com sucesso!');
    } else {
      showToast('Cupom inválido. Tente TITA10.');
    }
  });

  // Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobileNavToggle');
  const navMenu = document.querySelector('.nav-menu');
  mobileToggle?.addEventListener('click', () => {
    if (navMenu.style.display === 'flex') {
      navMenu.style.display = 'none';
    } else {
      navMenu.style.display = 'flex';
      navMenu.style.flexDirection = 'column';
      navMenu.style.position = 'absolute';
      navMenu.style.top = 'var(--header-height)';
      navMenu.style.left = '0';
      navMenu.style.right = '0';
      navMenu.style.background = 'var(--bg-surface)';
      navMenu.style.padding = '2rem';
      navMenu.style.boxShadow = 'var(--shadow-medium)';
    }
  });
}
