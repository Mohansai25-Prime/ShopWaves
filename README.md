# ShopWaves

[![ShopWaves checks](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml/badge.svg?branch=main)](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml)

A fashion storefront built with HTML, CSS and vanilla JavaScript. Browse 12 products, choose a shirt size and style, and come back to a cart that remembers your picks after a refresh.

**[Live demo](https://mohansai25-prime.github.io/ShopWaves/)** · [Storefront HTML](ShopWaves_Pro/index.html) · [Product catalogue](ShopWaves_Pro/product.html) · [Cart logic](ShopWaves_Pro/cart.js) · [Checkout](ShopWaves_Pro/checkout.html)

[![ShopWaves desktop preview](storefront.png)](https://mohansai25-prime.github.io/ShopWaves/)

<details>
<summary>View the mobile layout</summary>

<img src="mobile-store.png" width="310" alt="ShopWaves phone preview">

</details>

## Run locally

From a terminal with Git and Python 3 installed, run

```bash
git clone https://github.com/Mohansai25-Prime/ShopWaves.git
cd ShopWaves/ShopWaves_Pro
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the storefront](http://127.0.0.1:8000) in your browser. The checkout is a simulation. Use sample details only. No payment is taken or order sent to a server.

## Try the cart

1. Open the [red T-shirt](https://mohansai25-prime.github.io/ShopWaves/product-details.html?id=1) and add two in size L, style B. Add one in size M.
2. Open the cart. The sizes occupy separate rows. Refresh the page, then remove just the medium shirt.
3. Continue to checkout. Standard delivery gives a total of **₹2,609** for the two remaining shirts. Switching to fast delivery changes it to **₹2,659**.

The catalogue supplies the price. The cart groups items by product ID and selected options, stores the basket in IndexedDB and recalculates totals whenever quantities change. Both the cart and checkout use the same calculation.

### Shopping in multiple tabs

Each update reads and saves the basket in one IndexedDB transaction. On first use, the store imports any existing basket from `localStorage`. If another tab changes the order during checkout, choose **Review updated cart** and check the new total before placing the demo order. Items added after confirmation stay in the basket for the next order. Allow site storage to save changes.

Enter a whole quantity from 1 to 9,999. Setting it to zero removes the row. Negative or fractional values leave the previous quantity in place.

## Browser checks

[The Chrome test](storefront.cjs) sorts products, adds every catalogue item, verifies separate sizes and prices, checks the two delivery fees and completes a simulated order. It also tests 100 additions across two tabs, simultaneous checkout, changes during confirmation, migration of duplicate saved rows, storage failures, guest sessions, image loading and horizontal overflow across the six mobile pages.

GitHub Pages publishes the tested storefront after the checks pass on `main`. [View the latest run](https://github.com/Mohansai25-Prime/ShopWaves/actions/workflows/storefront.yml).

## Project notes

I led a team of four on this storefront. The main implementation is in [ShopWaves_Pro](ShopWaves_Pro/). The guest account screen keeps a display name in the current tab. It never asks for a password. The project includes [image credits](ShopWaves_Pro/images/img-credit.txt).
