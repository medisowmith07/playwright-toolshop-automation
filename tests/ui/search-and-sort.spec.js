const { test, expect } = require('../../fixtures/test');
const searchData = require('../../test-data/search.json');

test.describe('Product search', () => {
  // Data-driven: one test per row in test-data/search.json
  for (const { term, expectInName } of searchData.validSearches) {
    test(`search for "${term}" returns only matching products @regression`, async ({ poManager }) => {
      const { homePage } = poManager;
      await homePage.goto();
      await homePage.search(term);

      await expect(homePage.searchCaption).toContainText(term);
      const names = await homePage.getProductNames();
      expect(names.length).toBeGreaterThan(0);
      for (const name of names) {
        expect(name.toLowerCase()).toContain(expectInName);
      }
    });
  }

  test('search with no matches shows an empty state @regression', async ({ poManager }) => {
    const { homePage } = poManager;
    await homePage.goto();
    await homePage.search(searchData.noResultsTerm);

    await expect(homePage.noResults).toBeVisible();
  });
});

test.describe('Product sorting', () => {
  test('sort by name A-Z orders products alphabetically @smoke', async ({ poManager }) => {
    const { homePage } = poManager;
    await homePage.goto();
    await homePage.sortBy('name,asc');

    // Poll: the grid re-renders shortly after the API responds, faster in some browsers than others
    await expect
      .poll(async () => {
        const names = await homePage.getProductNames();
        return names.join('|') === [...names].sort((a, b) => a.localeCompare(b)).join('|');
      }, { message: 'products should be sorted A-Z' })
      .toBe(true);
  });

  test('sort by price low-high orders products by price @regression', async ({ poManager }) => {
    const { homePage } = poManager;
    await homePage.goto();
    await homePage.sortBy('price,asc');

    await expect
      .poll(async () => {
        const prices = await homePage.getProductPrices();
        return prices.every((p, i) => i === 0 || prices[i - 1] <= p);
      }, { message: 'products should be sorted by price, low to high' })
      .toBe(true);
  });
});
