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
  { id: 11, name: "Skechers Female Walking Shoes", price: 4500, image: "images/product-11.jpg", rating: 4 },
  { id: 12, name: "Rabbit Tracks", price: 850, image: "images/product-12.jpg", rating: 4 }
];

// Only the ID, variant and quantity come from storage. Prices come from the catalogue.
function cartLine({id, quantity, size, style}) {
    const product = PRODUCTS.find(p => p.id === Number(id));
    if (!product || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 9999) return null;
    const variant = product.id === 1 && ["S", "M", "L", "XL", "XXL"].includes(size)
        && ["A", "B", "C", "D"].includes(style);
    const key = variant ? product.id + "-" + size + "-" + style : String(product.id);
    const name = variant ? product.name + " (Size: " + size + ", Style: " + style + ")" : product.name;
    return { ...product, key, name, quantity, ...(variant ? {size, style} : {}) };
}

function getCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("cart") || "[]");
        return Array.isArray(saved) ? saved.filter(Boolean).map(cartLine).filter(Boolean) : [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartBadge();
}

function addToCart(id, quantity = 1, size, style) {
    const line = cartLine({id, quantity, size, style});
    if (!line) return false;
    const cart = getCart();
    const existing = cart.find(item => item.key === line.key);
    if (existing) {
        if (existing.quantity + quantity > 9999) return false;
        existing.quantity += quantity;
    } else {
        cart.push(line);
    }
    saveCart(cart);
    return true;
}

function removeFromCart(key) {
    saveCart(getCart().filter(item => item.key !== String(key)));
}

function updateQty(key, value) {
    const quantity = Number(value);
    if (value === "" || !Number.isSafeInteger(quantity) || quantity > 9999) return;
    if (quantity <= 0) return removeFromCart(key);
    const cart = getCart();
    const item = cart.find(item => item.key === String(key));
    if (!item) return;
    item.quantity = quantity;
    saveCart(cart);
}

// Catalogue cards always add one item. Only the main shirt has configurable options.
function bindProductButtons() {
    document.querySelectorAll(".add-cart").forEach(button => {
        const original = button.innerHTML;
        let timer;
        button.addEventListener("click", () => {
            const detail = button.closest(".single-product");
            const qty = detail?.querySelector("#qtySelect");
            if (qty && !qty.reportValidity()) return;
            const added = addToCart(button.dataset.id, qty ? qty.valueAsNumber : 1,
                detail?.querySelector("#sizeSelect")?.value,
                detail?.querySelector("#styleSelect")?.value);
            button.textContent = added ? "Added ✓" : "Check quantity";
            clearTimeout(timer);
            timer = setTimeout(() => { button.innerHTML = original; }, 900);
        });
    });
}

/* ---- CART BADGE ---- */
function updateCartBadge() {
    const el = document.getElementById("cart-count");
    if (!el) return;

    const total = getCart().reduce((s, i) => s + i.quantity, 0);
    el.textContent = total;
}

/* ---- CALCULATE TOTAL ---- */
function getTotals(deliveryFee = 49) {
    const cart = getCart();
    const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const tax = Math.round(subtotal * 0.024);
    const delivery = cart.length > 0 ? deliveryFee : 0;
    const total = subtotal + tax + delivery;

    return { subtotal, tax, delivery, total };
}

/* ---- RENDER CART.HTML ---- */
function renderCartPage() {
    const tbody = document.getElementById("cart-body");
    const emptyMsg = document.getElementById("empty-cart");
    const cart = getCart();

    if (!tbody) return;
    const checkout = document.querySelector(".checkout-btn");
    if (checkout) checkout.style.display = cart.length ? "" : "none";

    if (cart.length === 0) {
        tbody.innerHTML = "";
        if (emptyMsg) emptyMsg.style.display = "block";
        updateTotalsUI();
        return;
    }

    if (emptyMsg) emptyMsg.style.display = "none";

    tbody.innerHTML = cart.map(i => `
        <tr data-id="${i.key}">
            <td>
                <div class="cart-info">
                    <img src="${i.image}" alt="">
                    <div>
                        <p>${i.name}</p>
                        <a href="#" class="remove-item" data-id="${i.key}">Remove</a>
                    </div>
                </div>
            </td>

            <td>
                <input type="number" class="qty-input" value="${i.quantity}" min="1" max="9999" aria-label="Quantity for ${i.name}" data-id="${i.key}">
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
function refreshCartViews() {
    updateCartBadge();
    renderCartPage();
    if (typeof updateSummary === "function") updateSummary();
}
window.addEventListener("pageshow", refreshCartViews);
window.addEventListener("storage", refreshCartViews);

const menuButton = document.querySelector(".menu-icon");
const links = document.getElementById("MenuItems");
menuButton.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && links.classList.contains("open")) {
        menuButton.click();
        menuButton.focus();
    }
});
