// ── Placeholder image generator using picsum.photos (deterministic by seed)
function placeholderImg(id, w = 400, h = 300) {
  // Using different picsum seeds for each drink so they look distinct
  const seeds = {
    'brown-sugar': 'cf1.png',
    'matcha-cream': 'cf2.png',
    'taro-velvet': 'cf3.png',
    'oolong-jasmine': 'cf4.png',
    'peach-sparkle': 'cf5.png',
    'earl-grey-cream': 'cf6.png',
  };
  return seeds[id] || `https://picsum.photos/seed/${id}/400/300`;
}

// Thumb versions (smaller)
function thumbImg(id) {
  const seeds = {
    'brown-sugar': 'cf1.png',
    'matcha-cream': 'cf2.png',
    'taro-velvet': 'cf3.png',
    'oolong-jasmine': 'cf4.png',
    'peach-sparkle': 'cf5.png',
    'earl-grey-cream': 'cf6.png',
  };
  return seeds[id] || `https://picsum.photos/seed/${id}/120/120`;
}

const products = [
  {
    id: 'brown-sugar',
    name: 'Brown Sugar Boba',
    description: 'Sweet brown sugar milk tea with chewy tapioca pearls.',
    price: 325,
    category: 'Classic Milk Tea',
    badge: 'Bestseller',
    rating: 4.8,
    reviews: 120,
  },
  {
    id: 'matcha-cream',
    name: 'Matcha Cream',
    description: 'Creamy matcha latte with a smooth milk tea finish.',
    price: 365,
    category: 'Matcha Series',
    badge: null,
    rating: 4.6,
    reviews: 85,
  },
  {
    id: 'taro-velvet',
    name: 'Taro Velvet',
    description: 'Silky taro milk tea with floral purple notes.',
    price: 340,
    category: 'Classic Milk Tea',
    badge: null,
    rating: 4.4,
    reviews: 42,
  },
  {
    id: 'oolong-jasmine',
    name: 'Oolong Jasmine',
    description: 'Light oolong blended with jasmine and milk.',
    price: 275,
    category: 'Fruit Infusions',
    badge: null,
    rating: 4.2,
    reviews: 67,
  },
  {
    id: 'peach-sparkle',
    name: 'Peach Sparkle',
    description: 'Fruity peach infusion with creamy milk tea.',
    price: 375,
    category: 'Fruit Infusions',
    badge: 'New',
    rating: 4.7,
    reviews: 33,
  },
  {
    id: 'earl-grey-cream',
    name: 'Earl Grey Cream',
    description: 'Earl grey tea with cream and a touch of bergamot.',
    price: 315,
    category: 'Cheese Foam',
    badge: null,
    rating: 4.5,
    reviews: 91,
  },
];

const categoryList = [
  { label: 'All Drinks', icon: '🧋' },
  { label: 'Classic Milk Tea', icon: '🥛' },
  { label: 'Fruit Infusions', icon: '🍑' },
  { label: 'Cheese Foam', icon: '☕' },
  { label: 'Matcha Series', icon: '🍵' },
];

// DOM refs
const productGrid = document.getElementById('product-grid');
const cartItemsEl = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const cartStatusEl = document.getElementById('cart-status');
const cartTotalEl = document.getElementById('cart-total');
const topCartBadge = document.getElementById('top-cart-badge');
const checkoutBtn = document.getElementById('checkout-btn');
const clearCartBtn = document.getElementById('clear-cart');
const categoryListEl = document.getElementById('category-list');
const priceRangeInput = document.getElementById('price-range');
const priceMaxLabel = document.getElementById('price-max');
const resetFiltersBtn = document.getElementById('reset-filters');
const searchInput = document.getElementById('global-search');
const filterPanel = document.getElementById('filter-panel');
const cartPanel = document.getElementById('cart-panel');
const mobileOverlay = document.getElementById('mobile-overlay');
const filterToggleBtn = document.getElementById('filter-toggle-btn');
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const closeFilterBtn = document.getElementById('close-filter-btn');
const closeCartBtn = document.getElementById('close-cart-btn');

let cart = JSON.parse(localStorage.getItem('milkTeaCartPH') || '{}');
let activeCategory = 'All Drinks';
let maxPrice = Number(priceRangeInput.value);
let searchTerm = '';

// ── Helpers ──
function saveCart() {
  localStorage.setItem('milkTeaCartPH', JSON.stringify(cart));
}

function formatCurrency(amount) {
  return `₱${amount.toFixed(2)}`;
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function getFilteredProducts() {
  return products.filter((p) => {
    const matchCat = activeCategory === 'All Drinks' || p.category === activeCategory;
    const matchPrice = p.price <= maxPrice;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchCat && matchPrice && matchSearch;
  });
}

// ── Render ──
function renderCategories() {
  categoryListEl.innerHTML = categoryList
    .map(({ label, icon }) => `
      <button class="category-button ${label === activeCategory ? 'active' : ''}" type="button" data-category="${label}">
        <span class="category-icon">${icon}</span> ${label}
      </button>`)
    .join('');
}

function renderProducts() {
  const filtered = getFilteredProducts();
  if (!filtered.length) {
    productGrid.innerHTML = '<p class="empty-message">No drinks found. Try another search or adjust the price range.</p>';
    return;
  }

  productGrid.innerHTML = filtered.map((p) => {
    const inCart = !!cart[p.id];
    return `
      <article class="product-card">
        <div class="product-media">
          <img src="${placeholderImg(p.id)}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'">
          ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        </div>
        <div class="product-title-row">
          <h2 class="product-name">${p.name}</h2>
          <span class="product-price">${formatCurrency(p.price)}</span>
        </div>
        <div class="product-stars">
          <span class="stars">${renderStars(p.rating)}</span>
          <span>(${p.reviews})</span>
        </div>
        <p class="product-description">${p.description}</p>
        <div class="product-actions">
          <button class="btn ${inCart ? 'btn-outline' : 'btn-primary'}" data-id="${p.id}" ${inCart ? 'disabled' : ''}>
            ${inCart ? '✓ Already in Cart' : 'Add to Cart'}
          </button>
        </div>
      </article>`;
  }).join('');
}

function renderCart() {
  const items = Object.values(cart);
  if (!items.length) {
    cartItemsEl.innerHTML = '<p class="empty-message">Your cart is empty. Add a drink to begin.</p>';
    return;
  }
  cartItemsEl.innerHTML = items.map((item) => `
    <div class="cart-item">
      <div class="cart-item-top">
        <div class="cart-item-thumb">
          <img src="${thumbImg(item.id)}" alt="${item.name}" loading="lazy" onerror="this.style.display='none'">
        </div>
        <div>
          <h3 class="cart-item-title">${item.name}</h3>
          <p class="cart-item-price">${formatCurrency(item.price)} each</p>
        </div>
      </div>
      <div class="item-controls">
        <div class="quantity-controls">
          <button type="button" class="quantity-btn" data-action="decrease" data-id="${item.id}">–</button>
          <span>${item.quantity}</span>
          <button type="button" class="quantity-btn" data-action="increase" data-id="${item.id}">+</button>
        </div>
        <span class="subtotal-label">${formatCurrency(item.price * item.quantity)}</span>
        <button type="button" class="remove-item" data-action="remove" data-id="${item.id}">Remove</button>
      </div>
    </div>`).join('');
}

function updateCartInfo() {
  const items = Object.values(cart);
  const totalCount = items.reduce((s, i) => s + i.quantity, 0);
  const totalCost = items.reduce((s, i) => s + i.quantity * i.price, 0);
  cartCountEl.textContent = totalCount;
  topCartBadge.textContent = totalCount;
  cartTotalEl.textContent = formatCurrency(totalCost);
  cartStatusEl.textContent = totalCount === 0 ? 'Cart is empty' : `${totalCount} item${totalCount !== 1 ? 's' : ''} ready`;
}

// ── Cart ops ──
function addToCart(id) {
  const p = products.find((x) => x.id === id);
  if (!p || cart[id]) return;
  cart[id] = { ...p, quantity: 1 };
  saveCart();
  renderProducts();
  renderCart();
  updateCartInfo();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderProducts();
  renderCart();
  updateCartInfo();
}

function changeQuantity(id, delta) {
  if (!cart[id]) return;
  cart[id].quantity = Math.max(1, cart[id].quantity + delta);
  saveCart();
  renderCart();
  updateCartInfo();
}

// ── Event delegation ──
productGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (btn && !btn.disabled) addToCart(btn.dataset.id);
});

cartItemsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === 'remove') removeFromCart(id);
  else if (action === 'increase') changeQuantity(id, 1);
  else if (action === 'decrease') changeQuantity(id, -1);
});

categoryListEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-category]');
  if (!btn) return;
  activeCategory = btn.dataset.category;
  renderCategories();
  renderProducts();
});

priceRangeInput.addEventListener('input', () => {
  maxPrice = Number(priceRangeInput.value);
  priceMaxLabel.textContent = formatCurrency(maxPrice);
  renderProducts();
});

searchInput.addEventListener('input', (e) => {
  searchTerm = e.target.value;
  renderProducts();
});

resetFiltersBtn.addEventListener('click', () => {
  activeCategory = 'All Drinks';
  maxPrice = 600;
  searchTerm = '';
  priceRangeInput.value = 600;
  priceMaxLabel.textContent = formatCurrency(600);
  searchInput.value = '';
  renderCategories();
  renderProducts();
});

clearCartBtn.addEventListener('click', () => {
  cart = {};
  saveCart();
  renderProducts();
  renderCart();
  updateCartInfo();
});

checkoutBtn.addEventListener('click', () => {
  const items = Object.values(cart);
  if (!items.length) { alert('Your cart is empty. Add drinks to checkout.'); return; }
  const total = formatCurrency(items.reduce((s, i) => s + i.quantity * i.price, 0));
  alert(`Thank you for ordering ${items.length} drink${items.length === 1 ? '' : 's'}! Total: ${total}`);
});

// ── Mobile drawer logic ──
function openPanel(panel) {
  panel.classList.add('open');
  mobileOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeAllPanels() {
  filterPanel.classList.remove('open');
  cartPanel.classList.remove('open');
  mobileOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

filterToggleBtn.addEventListener('click', () => openPanel(filterPanel));
cartToggleBtn.addEventListener('click', () => {
  if (window.innerWidth <= 960) openPanel(cartPanel);
});
closeFilterBtn.addEventListener('click', closeAllPanels);
closeCartBtn.addEventListener('click', closeAllPanels);
mobileOverlay.addEventListener('click', closeAllPanels);

// Close panels on resize to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 960) closeAllPanels();
});

// ── Init ──
renderCategories();
renderProducts();
renderCart();
updateCartInfo();