const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function checkStore() {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 1360, height: 780 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("dialog", dialog => dialog.accept());
  page.setDefaultTimeout(10000);
  const go = name => page.goto("http://127.0.0.1:8432/" + name + ".html");
  const cart = () => page.evaluate(() => JSON.parse(localStorage.getItem("cart") || "[]"));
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
    await go("cart");
    await page.locator(".remove-item").nth(1).click();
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
    await page.click(".place-order-btn");
    await page.waitForURL("**/index.html");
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
    for (const name of ["index", "product", "product-details", "checkout", "acount", "cart"]) {
      await go(name);
      await checkWidth();
      assert.ok(await page.evaluate(() => [...document.images].every(i => i.naturalWidth > 0)), name);
    }
    assert.equal(await rupees("#grand-total"), 919);
    await page.click(".remove-item");
    assert.ok(await page.locator("#empty-cart").isVisible());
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
