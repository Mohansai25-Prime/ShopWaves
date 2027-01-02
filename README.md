<h1 align="center"><img src="banner.webp" width="100%" alt="ShopWaves"></h1>

<p align="center">
  <a href="https://mohansai25-prime.github.io/ShopWaves/"><img src="live-demo.svg" width="146" height="42" alt="Live demo"></a>
  <a href="ShopWaves_Pro/cart.js"><img src="cart-code.svg" width="146" height="42" alt="Cart code"></a>
  <a href="https://github.com/Mohansai25-Prime/ShopWaves/archive/refs/heads/main.zip"><img src="download.svg" width="146" height="42" alt="Download ZIP"></a>
</p>

**ShopWaves** is a responsive sportswear store built with HTML, CSS and vanilla JavaScript. Browse 12 products, choose a shirt size and see how delivery changes the total. The cart remembers your selections across visits.

I led a four-person team and connected the catalogue, product pages and checkout. I used **IndexedDB** to prevent one tab from overwriting another tab’s cart updates.

<p align="center">
  <a href="#storefront-tour">Gallery</a> ·
  <a href="#try-the-cart">Try the cart</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#code-and-browser-checks">Tests</a>
</p>

[![ShopWaves home page on desktop beside the two-column product catalogue on a phone.](tour.webp)](https://mohansai25-prime.github.io/ShopWaves/)

## Storefront tour

| **01 · Browse the catalogue** | **02 · Choose a variant** |
|:---|:---|
| [![Featured sportswear, prices, ratings and Add buttons.](catalogue.webp)](catalogue.webp) | [![The red T-shirt with size L, style B and quantity two selected.](options.webp)](options.webp) |
| Sort by price or name. Add an item directly from a card, or open its photo for details. | The red T-shirt has four photos, five sizes and four styles. Choose a combination before adding it. |
| **03 · Review the basket** | **04 · Compare delivery** |
| [![Two large shirts and one medium shirt in separate cart rows.](basket.webp)](basket.webp) | [![Checkout after removing the medium shirt, with fast delivery and a total of ₹2,659.](checkout.webp)](checkout.webp) |
| Change the number of large shirts without changing the medium one. | Remove the medium shirt and switch to fast delivery. The summary updates immediately. |

<details>
<summary><strong>View the desktop homepage and mobile catalogue at full size</strong></summary>

[![ShopWaves home page with the sportswear collection and Explore Now button.](storefront.png)](storefront.png)

<p align="center"><a href="mobile-store.png"><img src="mobile-store.png" width="310" alt="Mobile catalogue with the sort control and a two-column product grid."></a></p>

</details>

## Try the cart

Start with an empty basket. You can try the entire flow without an account. **Checkout is a simulation.** Use fictional billing details. The store collects no payment and sends no order to a server.

1. Open the [red T-shirt](https://mohansai25-prime.github.io/ShopWaves/product-details.html?id=1). Select size **L**, style **B** and quantity **2**, then choose **Add To Cart**.
2. Change the size to **M**, keep style **B** and set **Qty** to **1**. Add it and [open the cart](https://mohansai25-prime.github.io/ShopWaves/cart.html). The badge shows three items across two rows.
3. Refresh the page. Both rows remain. Remove the medium shirt and select **Proceed to Checkout**.
4. Switch between **Standard Delivery** and **Fast Delivery**. The two shirts cost ₹2,500 and the demo adds ₹60 in tax at 2.4%. Only the delivery fee changes.

| Delivery | Fee | Order total |
|---|---:|---:|
| Standard · 3–5 days | ₹49 | **₹2,609** |
| Fast · 1–2 days | ₹99 | **₹2,659** |

## How the cart works

The [cart engine](ShopWaves_Pro/cart.js) uses the product ID, size and style to decide which quantities belong together. Adding a second **L / B** shirt increases the existing quantity. Adding **M / B** creates a new row. Prices always come from the catalogue.

### Shopping in multiple tabs

Open checkout in one tab and add a product in another. The first tab asks you to **Review updated cart** before you can place the demo order.

- **Saving a change.** Each IndexedDB transaction reads the latest basket and writes the updated items together. A stale quantity edit cannot overwrite a newer one.
- **Keeping tabs in sync.** When available, `BroadcastChannel` tells other tabs to reload the basket. Returning to a tab also refreshes its contents.
- **Confirming an order.** [Checkout](ShopWaves_Pro/checkout.html) compares the basket with the items you reviewed before clearing it. Two tabs cannot confirm the same basket twice. Products added while the confirmation is open stay in the next basket.

<details>
<summary><strong>Quantity limits, guest sessions and browser storage</strong></summary>

- Enter a whole quantity from 1 to 9,999. Zero removes a row. A negative or fractional value leaves the previous quantity in place.
- The first time the database opens, the app imports any older basket from `localStorage`. If storage is blocked, it reports the failed save.
- The optional [guest display name](ShopWaves_Pro/acount.html) lasts for the current tab. The basket persists in that browser until checkout, removal or clearing site data.

</details>

## Run locally

Use Git and Python 3. The storefront needs no build step.

```bash
git clone https://github.com/Mohansai25-Prime/ShopWaves.git
cd ShopWaves/ShopWaves_Pro
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` and allow site storage. To repeat the walkthrough locally, open the first shirt from **Products**. The local store and public demo keep separate carts.

## Code and browser checks

[![ShopWaves checks](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml/badge.svg?branch=main)](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml)

[Home](ShopWaves_Pro/index.html) · [Catalogue](ShopWaves_Pro/product.html) · [Product details](ShopWaves_Pro/product-details.html) · [Cart](ShopWaves_Pro/cart.html) · [Checkout](ShopWaves_Pro/checkout.html) · [Image credits](ShopWaves_Pro/images/img-credit.txt)

The [Playwright suite](storefront.cjs) exercises all 12 products, sorting, variant quantities, totals and checkout. It also checks 100 additions across two tabs, simultaneous orders, failed writes, guest sessions and all six pages at a mobile width.

[GitHub Actions](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml) runs the checks on pull requests and pushes to `main`. A passing build on `main` publishes the tested storefront to GitHub Pages.

<p align="center"><a href="https://mohansai25-prime.github.io/ShopWaves/product.html"><strong>Explore the catalogue</strong></a> · <a href="#storefront-tour">Back to screenshots</a></p>
