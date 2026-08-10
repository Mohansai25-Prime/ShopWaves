/* ============================
   ShopWaves Cart Engine (2025)
=============================*/

/* ---- PRODUCT CATALOG ---- */
const PRODUCTS = [
  { id: 1, name: "Red Printed T-Shirt", price: 1250, image: "images/product-1.jpg", rating: 4 },
  { id: 2, name: "Black HRX Shoes", price: 3500, image: "images/product-2.jpg", rating: 4 },
  { id: 3, name: "Roadster Track", price: 1050, image: "images/product-3.jpg", rating: 4 },
  { id: 4, name: "Blue PUMA Printed T-Shirt", price: 1750, image: "images/product-4.jpg", rating: 4 },
  { id: 5, name: "Gray Shoes", price: 950, image: "images/product-5.jpg", rating: 4 },
  { id: 6, name: "Black PUMA Printed T-Shirt", price: 1450, image: "images/product-6.jpg", rating: 4 },
  { id: 7, name: "HRX Socks Unisex", price: 250, image: "images/product-7.jpg", rating: 4 },
  { id: 8, name: "Fossil Metal Strap Watch", price: 5550, image: "images/product-8.jpg", rating: 4 },
  { id: 9, name: "Roadster Rubber Strap Watch", price: 950, image: "images/product-9.jpg", rating: 4 },
  { id: 10, name: "Black HRX Shoes", price: 5500, image: "images/product-10.jpg", rating: 4 },
  { id: 11, name: "Skechers Female Walking Shoes", price: 1550, image: "images/product-11.jpg", rating: 4 },
  { id: 12, name: "Rabbit Tracks", price: 850, image: "images/product-12.jpg", rating: 4 }
];

/* ---- BASIC HELPERS ---- */
function getCart() { return JSON.parse(localStorage.getItem("cart") || "[]"); }
function saveCart(c) { localStorage.setItem("cart", JSON.stringify(c)); }
function findProduct(id) { return PRODUCTS.find(p => p.id === Number(id)); }

/* ---- ADD ---- */
function addToCart(id, qty = 1) {
    let cart = getCart();
    id = Number(id);

    const existing = cart.find(i => i.id === id);

    if (existing) {
        existing.quantity += qty;
    } else {
        const p = findProduct(id);
        if (!p) return;

        cart.push({
            id: p.id,
            name: p.name,
            price: p.price,
            image: p.image,
            quantity: qty
        });
    }

    saveCart(cart);
    updateCartBadge();
}

/* ---- REMOVE ---- */
function removeFromCart(id) {
    id = Number(id);
    let cart = getCart();
    cart = cart.filter(i => i.id !== id);
    saveCart(cart);
    updateCartBadge();
}

/* ---- UPDATE QTY ---- */
function updateQty(id, qty) {
    let cart = getCart();
    const item = cart.find(i => i.id === Number(id));
    if (!item) return;

    item.quantity = Number(qty);
    if (item.quantity <= 0) removeFromCart(id);

    saveCart(cart);
    updateCartBadge();
}

/* ---- CART BADGE ---- */
function updateCartBadge() {
    const el = document.getElementById("cart-count");
    if (!el) return;

    const total = getCart().reduce((s, i) => s + i.quantity, 0);
    el.textContent = total;
}

/* ---- CALCULATE TOTAL ---- */
function getTotals() {
    const cart = getCart();
    const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const tax = Math.round(subtotal * 0.024);
    const delivery = cart.length > 0 ? 49 : 0;
    const total = subtotal + tax + delivery;

    return { subtotal, tax, delivery, total };
}

/* ---- RENDER CART.HTML ---- */
function renderCartPage() {
    const tbody = document.getElementById("cart-body");
    const emptyMsg = document.getElementById("empty-cart");
    const cart = getCart();

    if (!tbody) return;

    if (cart.length === 0) {
        tbody.innerHTML = "";
        if (emptyMsg) emptyMsg.style.display = "block";
        updateTotalsUI();
        return;
    }

    if (emptyMsg) emptyMsg.style.display = "none";

    tbody.innerHTML = cart.map(i => `
        <tr data-id="${i.id}">
            <td>
                <div class="cart-info">
                    <img src="${i.image}">
                    <div>
                        <p>${i.name}</p>
                        <a href="#" class="remove-item" data-id="${i.id}">Remove</a>
                    </div>
                </div>
            </td>

            <td>
                <input type="number" class="qty-input" value="${i.quantity}" min="1" data-id="${i.id}">
            </td>

            <td>₹${(i.price * i.quantity).toLocaleString()}</td>
        </tr>
    `).join("");

    /* attach events */
    tbody.querySelectorAll(".qty-input").forEach(inp => {
        inp.addEventListener("change", () => {
            updateQty(inp.dataset.id, inp.value);
            renderCartPage();
        });
    });

    tbody.querySelectorAll(".remove-item").forEach(link => {
        link.addEventListener("click", e => {
            e.preventDefault();
            removeFromCart(link.dataset.id);
            renderCartPage();
        });
    });

    updateTotalsUI();
}

/* ---- UPDATE TOTAL ROW ---- */
function updateTotalsUI() {
    const t = getTotals();

    const sub = document.getElementById("subtotal");
    const tax = document.getElementById("tax");
    const del = document.getElementById("delivery");
    const tot = document.getElementById("grand-total");

    if (sub) sub.textContent = "₹" + t.subtotal.toLocaleString();
    if (tax) tax.textContent = "₹" + t.tax.toLocaleString();
    if (del) del.textContent = "₹" + t.delivery.toLocaleString();
    if (tot) tot.textContent = "₹" + t.total.toLocaleString();
}

/* INIT BADGE */
document.addEventListener("DOMContentLoaded", updateCartBadge);
