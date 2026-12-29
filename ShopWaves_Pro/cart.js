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
    if (typeof id !== "number" && typeof id !== "string") return null;
    const product = PRODUCTS.find(p => p.id === Number(id));
    if (!product || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 9999) return null;
    const variant = product.id === 1 && ["S", "M", "L", "XL", "XXL"].includes(size)
        && ["A", "B", "C", "D"].includes(style);
    const key = variant ? product.id + "-" + size + "-" + style : String(product.id);
    const name = variant ? product.name + " (Size: " + size + ", Style: " + style + ")" : product.name;
    return { ...product, key, name, quantity, ...(variant ? {size, style} : {}) };
}

function cartNotice(message) {
    let notice = document.getElementById("cart-notice");
    if (!notice) {
        notice = document.createElement("p");
        notice.id = "cart-notice";
        notice.className = "demo-note";
        notice.setAttribute("role", "alert");
        document.querySelector(".navbar").after(notice);
    }
    notice.textContent = message;
    notice.hidden = !message;
}

function normaliseCart(saved) {
    if (!Array.isArray(saved)) return [];
    const lines = new Map();
    for (const raw of saved) {
        const line = raw && cartLine(raw);
        if (!line) continue;
        // Older saves can contain multiple rows for one product and variant.
        const existing = lines.get(line.key);
        if (existing) existing.quantity = Math.min(9999, existing.quantity + line.quantity);
        else lines.set(line.key, line);
    }
    return [...lines.values()];
}

// The displayed cart is a snapshot. Always read the latest committed basket before editing it.
let displayedCart = [];
let database;
let cartUpdates;

function getCart() {
    return displayedCart;
}

function openCartDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("shopwaves", 1);
        request.onupgradeneeded = () => {
            const store = request.result.createObjectStore("baskets");
            let legacy = [];
            try {
                legacy = JSON.parse(localStorage.getItem("cart") || "[]");
            } catch {
                // A blocked or malformed legacy basket must not prevent a fresh start.
            }
            store.put(normaliseCart(legacy), "cart");
        };
        request.onsuccess = () => {
            const db = request.result;
            db.onversionchange = () => {
                db.close();
                database = null;
            };
            resolve(db);
        };
        request.onerror = () => {
            database = null;
            reject(request.error);
        };
    });
}

// IndexedDB serialises read/write transactions on the same store across browser tabs.
async function changeCart(change) {
    try {
        database ??= openCartDatabase();
        const db = await database;
        const changed = await new Promise((resolve, reject) => {
            const tx = db.transaction("baskets", change ? "readwrite" : "readonly");
            const store = tx.objectStore("baskets");
            const read = store.get("cart");
            let cart;
            let saved = false;
            read.onsuccess = () => {
                try {
                    cart = normaliseCart(read.result);
                    if (change && change(cart)) {
                        store.put(cart, "cart");
                        saved = true;
                    }
                } catch {
                    tx.abort();
                }
            };
            tx.onabort = () => reject(tx.error);
            tx.oncomplete = () => {
                displayedCart = cart;
                resolve(saved);
            };
        });
        if (changed) {
            const notice = document.getElementById("cart-notice");
            if (notice) notice.hidden = true;
            cartUpdates?.postMessage("refresh");
        }
        return changed;
    } catch {
        cartNotice(change ? "Could not save the cart. Allow site storage and try again."
            : "Could not load the cart. Allow site storage and refresh this page.");
        return false;
    } finally {
        refreshCartViews();
    }
}

function addToCart(id, quantity = 1, size, style) {
    const line = cartLine({id, quantity, size, style});
    if (!line) return false;
    return changeCart(cart => {
        const existing = cart.find(item => item.key === line.key);
        if (!existing) cart.push(line);
        else if (existing.quantity + quantity <= 9999) existing.quantity += quantity;
        else {
            cartNotice("Choose no more than 9,999 of one item.");
            return false;
        }
        return true;
    });
}

function updateQty(key, value, expected) {
    const quantity = Number(value);
    if (value === "" || !Number.isSafeInteger(quantity) || quantity < 0 || quantity > 9999) {
        cartNotice("Use a whole quantity from 1 to 9,999, or zero to remove an item.");
        renderCartPage();
        return;
    }
    return changeCart(cart => {
        const index = cart.findIndex(item => item.key === key);
        if (index < 0 || cart[index].quantity !== expected) {
            cartNotice("The cart changed in another tab. Review the new quantity and try again.");
            return false;
        }
        if (quantity === 0) cart.splice(index, 1);
        else cart[index].quantity = quantity;
        return true;
    });
}

// Catalogue cards always add one item. Only the main shirt has configurable options.
function bindProductButtons() {
    document.querySelectorAll(".add-cart").forEach(button => {
        const original = button.innerHTML;
        let timer;
        button.addEventListener("click", async () => {
            const detail = button.closest(".single-product");
            const qty = detail?.querySelector("#qtySelect");
            if (qty && !qty.reportValidity()) return;
            const added = await addToCart(button.dataset.id, qty ? qty.valueAsNumber : 1,
                detail?.querySelector("#sizeSelect")?.value,
                detail?.querySelector("#styleSelect")?.value);
            button.textContent = added ? "Added ✓" : "Not added";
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
function getTotals(deliveryFee = 49, cart = getCart()) {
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
    if (!tbody) return;
    const cart = getCart();
    const checkout = document.querySelector(".checkout-btn");
    if (checkout) checkout.style.display = cart.length ? "" : "none";

    if (cart.length === 0) {
        tbody.innerHTML = "";
        if (emptyMsg) emptyMsg.style.display = "block";
        updateTotalsUI(cart);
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
                <input type="number" class="qty-input" value="${i.quantity}" min="0" max="9999" aria-label="Quantity for ${i.name}" data-id="${i.key}">
            </td>

            <td>₹${(i.price * i.quantity).toLocaleString()}</td>
        </tr>
    `).join("");

    /* attach events */
    tbody.querySelectorAll(".qty-input").forEach(inp => {
        inp.addEventListener("change", () => {
            updateQty(inp.dataset.id, inp.value, Number(inp.defaultValue));
        });
    });

    tbody.querySelectorAll(".remove-item").forEach(link => {
        link.addEventListener("click", e => {
            e.preventDefault();
            const expected = link.closest("tr").querySelector(".qty-input").defaultValue;
            updateQty(link.dataset.id, 0, Number(expected));
        });
    });

    updateTotalsUI(cart);
}

/* ---- UPDATE TOTAL ROW ---- */
function updateTotalsUI(cart) {
    const t = getTotals(49, cart);

    const sub = document.getElementById("subtotal");
    const tax = document.getElementById("tax");
    const del = document.getElementById("delivery");
    const tot = document.getElementById("grand-total");

    if (sub) sub.textContent = "₹" + t.subtotal.toLocaleString();
    if (tax) tax.textContent = "₹" + t.tax.toLocaleString();
    if (del) del.textContent = "₹" + t.delivery.toLocaleString();
    if (tot) tot.textContent = "₹" + t.total.toLocaleString();
}

function refreshCartViews() {
    updateCartBadge();
    renderCartPage();
    if (typeof updateSummary === "function") updateSummary();
}
const cartReady = new Promise(resolve => {
    document.addEventListener("DOMContentLoaded", () => {
        if ("BroadcastChannel" in window) {
            cartUpdates = new BroadcastChannel("shopwaves-cart");
            cartUpdates.onmessage = () => changeCart();
        }
        resolve(changeCart());
    }, {once: true});
});
window.addEventListener("pageshow", event => {
    if (event.persisted) changeCart();
});
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) changeCart();
});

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
