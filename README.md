# ShopWaves

[![ShopWaves checks](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml/badge.svg?branch=main)](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml)

ShopWaves is a responsive sportswear storefront with 12 products, a persistent cart and a simulated checkout. I led a four-person team and connected the catalogue, product pages and checkout using HTML, CSS and vanilla JavaScript.

**[Live demo](https://mohansai25-prime.github.io/ShopWaves/)** · [Try the cart](#try-the-cart) · [Run locally](#run-locally) · [Cart code](ShopWaves_Pro/cart.js)

[![ShopWaves storefront with navigation to the catalogue and shopping cart](storefront.png)](https://mohansai25-prime.github.io/ShopWaves/)

<details>
<summary>Preview the mobile catalogue</summary>

<img src="mobile-store.png" width="310" alt="ShopWaves product catalogue on a phone">

</details>

## Try the cart

Start with an empty cart so the totals match the example. No account is required.

1. Open the [red T-shirt](https://mohansai25-prime.github.io/ShopWaves/product-details.html?id=1). Choose size **L**, style **B** and quantity **2**, then select **Add To Cart**.
2. Change the size to **M**, set **Qty** back to **1** and add it again. Open the cart. The two sizes appear on separate rows.
3. Refresh the page, remove the medium shirt and select **Proceed to Checkout**. Switch between the delivery options to compare the totals.

Two shirts at ₹1,250 each cost ₹2,500. The demo adds ₹60 in tax (2.4%) before delivery.

| Delivery | Fee | Order total |
| --- | ---: | ---: |
| Standard | ₹49 | **₹2,609** |
| Fast | ₹99 | **₹2,659** |

Use sample billing details if you select **Place demo order**. The site does not take payments or send orders to a server.

## How the cart works

- **Product options.** The cart groups identical selections by product ID, size and style. The red T-shirt has size and style selectors. The catalogue supplies the prices.
- **Quantities.** Enter a whole number from 1 to 9,999. Zero removes a row. A negative or fractional value leaves the previous quantity in place.
- **Storage.** The cart persists in IndexedDB in the current browser. The first time the database opens, it imports any earlier basket from `localStorage`. The optional [guest name](ShopWaves_Pro/acount.html) lasts only for the current tab.

### Shopping in multiple tabs

Each cart update reads and saves the basket in one IndexedDB transaction. If another tab changes the basket during checkout, select **Review updated cart** and check the revised total before placing the order. Two tabs cannot confirm the same basket twice. Items added while the confirmation is open stay in the cart for the next order.

## Run locally

With Git and Python 3 installed, run the following commands.

```bash
git clone https://github.com/Mohansai25-Prime/ShopWaves.git
cd ShopWaves/ShopWaves_Pro
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` in your browser and allow site storage. To follow the example locally, open the first product from the catalogue. The public demo and the local server have separate carts.

## Code and browser checks

[Home page](ShopWaves_Pro/index.html) · [Catalogue](ShopWaves_Pro/product.html) · [Product details](ShopWaves_Pro/product-details.html) · [Cart](ShopWaves_Pro/cart.html) · [Checkout](ShopWaves_Pro/checkout.html) · [Image credits](ShopWaves_Pro/images/img-credit.txt)

[The Playwright test](storefront.cjs) checks sorting, all 12 products, variant quantities, delivery totals and checkout in Chrome. It also tests 100 additions across two tabs, simultaneous orders, changes during confirmation, storage failures, guest sessions and the six mobile pages.

[GitHub Actions](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml) runs the checks on pull requests and pushes to `main`. A successful run on `main` publishes the storefront to GitHub Pages.
