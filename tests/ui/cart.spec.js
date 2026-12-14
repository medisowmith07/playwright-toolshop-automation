const { test, expect } = require('../../fixtures/test');

test.describe('Cart', () => {
  test('adding a product updates the cart badge and cart page @smoke', async ({ poManager }) => {
    const { homePage, productPage, cartPage } = poManager;

    await homePage.goto();
    await homePage.openProduct(0);
    const productName = await productPage.getName();

    await productPage.addToCart();
    await expect(productPage.toast).toContainText(/added to shopping cart/i);
    await expect(productPage.cartQuantity).toHaveText('1');

    await productPage.openCart();
    await expect(cartPage.productTitles.first()).toBeVisible();
    expect(await cartPage.getProductTitles()).toContain(productName);
  });

  test('cart total equals unit price x quantity @regression', async ({ poManager }) => {
    const { homePage, productPage, cartPage } = poManager;

    await homePage.goto();
    await homePage.openProduct(0);
    const unitPrice = await productPage.getPrice();

    await productPage.setQuantity(3);
    await productPage.addToCart();
    await expect(productPage.cartQuantity).toHaveText('3');

    await productPage.openCart();
    await expect(cartPage.cartTotal).toBeVisible();
    expect(await cartPage.getTotal()).toBeCloseTo(unitPrice * 3, 2);
  });
});
