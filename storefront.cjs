const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function checkStore() {
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 1360, height: 780 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  let dialogs = 0;
  let addDuringConfirmation;
  page.on("dialog", async dialog => {
    dialogs++;
    try {
      if (addDuringConfirmation) await addDuringConfirmation();
    } finally {
      await dialog.accept();
    }
  });
  page.setDefaultTimeout(10000);
  const go = name => page.goto("http://127.0.0.1:8432/" + name + ".html");
  // A click may have queued a write behind an update in another tab.
  const settled = () => page.evaluate(() => navigator.locks.request("shopwaves-cart", () => {}));
  const cart = async () => {
    await settled();
    return page.evaluate(() => JSON.parse(localStorage.getItem("cart") || "[]"));
  };
  const rupees = async selector => Number((await page.innerText(selector)).replace(/[^0-9]/g, ""));
  const clear = () => page.evaluate(() => localStorage.clear());
  const checkWidth = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, page.url() + " exceeds the viewport by " + overflow);
  };
  try {
    await go("index");
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".header").screenshot({ path: "storefront.png" });
    await page.locator(".add-cart").first().click();
    assert.equal((await cart())[0].quantity, 1);
    await clear();
    await go("product");
    const buttons = page.locator(".add-cart");
    assert.equal(await buttons.count(), 12);
    await page.selectOption("#sort", "low");
    assert.equal(await buttons.first().getAttribute("data-id"), "7");
    await page.selectOption("#sort", "id");
    for (let i = 0; i < 12; i++) {
      const button = buttons.nth(i);
      await button.click();
      const items = await cart();
      assert.equal(items.length, i + 1);
      assert.equal(items[i].id, i + 1);
      assert.equal(items[i].quantity, 1);
      assert.equal(items[i].price, Number(await button.getAttribute("data-price")));
    }
    await page.click('a[href="product-details.html?id=11"]');
    await page.waitForSelector(".single-product [data-id='11']");
    await page.click(".single-product .add-cart");
    assert.equal((await cart())[10].quantity, 2);
    await settled();
    await go("cart");
    await page.reload();
    assert.equal(await page.locator("#cart-body tr").count(), 12);
    await page.locator(".qty-input").first().fill("0");
    await page.locator(".qty-input").first().press("Tab");
    assert.equal((await cart()).length, 11);
    await clear();
    await go("product-details");
    await page.selectOption("#sizeSelect", "L");
    await page.selectOption("#styleSelect", "B");
    await page.fill("#qtySelect", "2");
    await buttons.first().click();
    await page.selectOption("#sizeSelect", "M");
    await page.fill("#qtySelect", "1");
    await buttons.first().click();
    await settled();
    await go("cart");
    await page.locator(".remove-item").nth(1).click();
    await settled();
    assert.equal(await rupees("#grand-total"), 2609);
    await page.click(".checkout-btn");
    assert.equal(await rupees("#sum-total"), 2609);
    await page.check('[name=delivery][value="99"]');
    assert.equal(await rupees("#sum-total"), 2659);
    await page.click(".place-order-btn");
    assert.equal((await cart()).length, 1, "Empty billing fields must block checkout");
    for (const [input, value] of [
      ["Full Name", "Sample Reader"], ["Phone Number", "0000000000"],
      ["Email Address", "reader@example.test"], ["Pincode", "000000"],
      ["Full Address", "Demo address"]
    ]) await page.getByPlaceholder(input).fill(value);
    await page.getByPlaceholder("Full Address").fill("   ");
    await page.click(".place-order-btn");
    assert.equal(dialogs, 0, "Whitespace cannot be a billing address");
    await page.getByPlaceholder("Full Address").fill("Demo address");

    const other = await context.newPage();
    other.on("pageerror", error => errors.push(error.message));
    await other.goto("http://127.0.0.1:8432/product.html");
    await other.evaluate(() => addToCart(4));
    await page.getByRole("button", { name: "Review updated cart" }).click();
    assert.equal(dialogs, 0);
    assert.equal((await cart()).length, 2);
    addDuringConfirmation = () => other.evaluate(() => addToCart(3));
    await page.click(".place-order-btn");
    await page.waitForURL("**/index.html");
    assert.equal(dialogs, 1);
    assert.deepEqual((await cart()).map(i => i.id), [3], "Keep items added after checkout");
    addDuringConfirmation = null;
    await clear();
    await Promise.all([page, other].map(tab => tab.evaluate(async () => {
      for (let i = 0; i < 50; i++) await addToCart(2);
    })));
    assert.equal((await cart())[0].quantity, 100);
    await other.close();
    await page.evaluate(() => localStorage.setItem("cart", JSON.stringify([
      {id: 2, price: 1, quantity: 2}, {id: 2, quantity: 3}, null, {id: 99, quantity: 1}
    ])));
    await go("cart");
    assert.equal(await page.locator(".qty-input").count(), 1);
    assert.equal(await rupees("#subtotal"), 17500);
    await page.fill(".qty-input", "-1");
    await page.locator(".qty-input").press("Tab");
    assert.equal(await page.inputValue(".qty-input"), "5");
    await page.click(".remove-item");
    assert.deepEqual(await cart(), []);
    await go("checkout");
    assert.ok(await page.isDisabled(".place-order-btn"));
    assert.equal(await rupees("#sum-total"), 0);
    await page.setViewportSize({ width: 390, height: 844 });
    await go("index");
    await page.click(".menu-icon");
    await page.locator("nav a[href='product.html']").click();
    await page.waitForSelector("#sort");
    await page.screenshot({path:"mobile-store.png"});
    await buttons.nth(11).click();
    await settled();
    for (const name of ["index", "product", "product-details", "checkout", "acount", "cart"]) {
      await go(name);
      await checkWidth();
      assert.ok(await page.evaluate(() => [...document.images].every(i => i.naturalWidth > 0)), name);
    }
    assert.equal(await rupees("#grand-total"), 919);
    await page.click(".remove-item");
    await page.locator("#empty-cart").waitFor();
    await go("acount");
    await page.fill("#nickname", "  ");
    await page.click("#guest-form button");
    assert.equal(await page.locator("#nickname").evaluate(input => input.validity.valid), false);
    await page.fill("#nickname", "Guest");
    await page.click("#guest-form button");
    await page.reload();
    await page.getByText("Welcome, Guest").waitFor();
    await page.click(".end-visit");
    await page.locator("#guest-form").waitFor();
    // A failed storage write must never display a successful addition.
    await go("product");
    await page.evaluate(() => {
      Storage.prototype.setItem = () => { throw new DOMException("Storage full", "QuotaExceededError"); };
    });
    await buttons.first().click();
    await page.getByRole("alert").filter({ hasText: "Could not save" }).waitFor();
    assert.deepEqual(await cart(), []);
    assert.deepEqual(errors, []);
    console.log("Passed catalogue, variants, totals, checkout and six mobile page checks.");
  } catch (error) {
    await page.screenshot({ path: "failure.png" });
    console.error(errors);
    throw error;
  } finally {
    await browser.close();
  }
}

checkStore().catch(error => { console.error(error); process.exitCode = 1; });
