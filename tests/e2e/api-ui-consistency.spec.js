const { test, expect } = require('../../fixtures/test');

/**
 * Hybrid tests: use the API to get trusted data, then check the UI shows the same thing.
 * Catches front-end bugs (wrong price, wrong name) that UI-only or API-only tests miss.
 */
test.describe('API and UI consistency', () => {
  test('product page shows the same name and price as the API @smoke', async ({ api, poManager }) => {
    const { data } = await (await api.getProducts()).json();
    const product = data[0];

    await poManager.productPage.gotoById(product.id);

    expect(await poManager.productPage.getName()).toBe(product.name);
    expect(await poManager.productPage.getPrice()).toBeCloseTo(product.price, 2);
  });

  test('UI search results match API search results @regression', async ({ api, poManager }) => {
    const term = 'pliers';
    const apiBody = await (await api.searchProducts(term)).json();
    const apiNames = apiBody.data.map((p) => p.name).sort();

    await poManager.homePage.goto();
    await poManager.homePage.search(term);
    const uiNames = (await poManager.homePage.getProductNames()).sort();

    // The UI shows one page of results; every UI result must exist in the API response
    for (const name of uiNames) expect(apiNames).toContain(name);
  });
});
