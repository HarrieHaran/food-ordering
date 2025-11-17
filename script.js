// ------------ Utilities
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmt = n => '₹' + Number(n).toFixed(2);

// ------------ State (persisted)
let cart = JSON.parse(localStorage.getItem('cart')) || []; // [{id,name,price,image,qty}]

// ------------ Elements
const cartBadge   = $('#cartBadge');
const cartBody    = $('#cartBody');
const cartTotalEl = $('#cartTotal');
const cartDrawer  = $('#cartDrawer');
const cartOverlay = $('#cartOverlay');

// ------------ Drawer open/close
const openCart  = () => {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  cartOverlay.setAttribute('aria-hidden', 'false');
};
const closeCart = () => {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartOverlay.setAttribute('aria-hidden', 'true');
};

$('#cartToggle')?.addEventListener('click', openCart);
$('#cartClose')?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCart(); });

// ------------ Persistence
function save() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// ------------ Render cart
function render() {
  if (!cartBody) return;

  cartBody.innerHTML = '';
  let total = 0;
  let count = 0;

  cart.forEach((item, idx) => {
    const sub = item.price * item.qty;
    total += sub;
    count += item.qty;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="text-align:left">
        <div style="display:flex;align-items:center;gap:10px">
          <img src="${item.image}" alt="" style="width:46px;height:46px;border-radius:10px;object-fit:cover;border:1px solid var(--border)">
          <div><div style="font-weight:700">${item.name}</div></div>
        </div>
      </td>
      <td>
        <input type="number" min="1" step="1" class="qty-input" value="${item.qty}" data-index="${idx}" aria-label="Quantity for ${item.name}">
      </td>
      <td>${fmt(item.price)}</td>
      <td>${fmt(sub)}</td>
      <td><button class="remove" data-index="${idx}" aria-label="Remove ${item.name}">Remove</button></td>
    `;
    cartBody.appendChild(tr);
  });

  if (cartTotalEl) cartTotalEl.textContent = fmt(total);
  if (cartBadge)   cartBadge.textContent = count;

  save();
}

// ------------ Cart ops
function addToCart({ id, name, price, image }, qty = 1) {
  price = Number(price);
  qty   = Math.max(1, Number(qty) || 1);

  const found = cart.find(i => i.id === id);
  if (found) found.qty += qty;
  else cart.push({ id, name, price, image, qty });

  render();
}

function removeAt(index) {
  cart.splice(index, 1);
  render();
}

function setQty(index, qty) {
  qty = Math.max(1, Number(qty) || 1);
  if (!cart[index]) return;
  cart[index].qty = qty;
  render();
}

function clearCart() {
  cart = [];
  render();
}

// ------------ Events: product cards (increment / add)
document.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;

  // increment/decrement preview
  if (e.target.classList.contains('inc') || e.target.classList.contains('dec')) {
    const id = card.querySelector('.qty')?.dataset.id;
    const qtyEl = id ? card.querySelector(`.qty[data-id="${id}"]`) : null;

    if (qtyEl) {
      let q = Number(qtyEl.textContent) || 1;
      q = e.target.classList.contains('inc') ? q + 1 : Math.max(1, q - 1);
      qtyEl.textContent = q;
    }
  }

  // add to cart
  const addBtn = e.target.closest('.add');
  if (addBtn) {
    const id    = addBtn.dataset.id;
    const name  = addBtn.dataset.name;
    const price = parseFloat(addBtn.dataset.price);
    const image = addBtn.dataset.image;
    const qtyEl = card.querySelector(`.qty[data-id="${id}"]`);
    const qty   = qtyEl ? Number(qtyEl.textContent) || 1 : 1;

    addToCart({ id, name, price, image }, qty);
    openCart();
  }
});

// ------------ Events: cart table
cartBody?.addEventListener('click', (e) => {
  const rm = e.target.closest('.remove');
  if (rm) removeAt(Number(rm.dataset.index));
});

cartBody?.addEventListener('input', (e) => {
  if (e.target.classList.contains('qty-input')) {
    setQty(Number(e.target.dataset.index), e.target.value);
  }
});

// ------------ Buttons
$('#clearCart')?.addEventListener('click', () => {
  if (confirm('Clear the entire cart?')) clearCart();
});
document.addEventListener("click", (e) => {
  if (e.target.id === "checkoutBtn") {
    window.location.href = "checkout.html";
  }
});


// ------------ Back to top + footer year
const backBtn = $('#backToTop');
window.addEventListener('scroll', () => {
  if (!backBtn) return;
  backBtn.style.display = window.scrollY > 200 ? 'inline-flex' : 'none';
});
backBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

$('#year') && ($('#year').textContent = new Date().getFullYear());

// Initial render from localStorage
render();
// inside custom.js

document.getElementById("loginBtn").addEventListener("click", function () {
  window.location.href = "login.html"; // change to your login page path
});
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search");

  document.querySelector(".searchbar").addEventListener("submit", function (e) {
    e.preventDefault(); // stop form reload
    const term = searchInput.value.toLowerCase();

    document.querySelectorAll(".card").forEach(card => {
      const name = card.dataset.name.toLowerCase();
      card.style.display = name.includes(term) ? "block" : "none";
    });
  });

  // live search
  searchInput.addEventListener("input", function () {
    const term = this.value.toLowerCase();
    document.querySelectorAll(".card").forEach(card => {
      const name = card.dataset.name.toLowerCase();
      card.style.display = name.includes(term) ? "block" : "none";
    });
  });
});

