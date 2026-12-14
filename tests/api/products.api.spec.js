const { test, expect } = require('../../fixtures/test');
const { assertProductSchema, NAMED_ITEM } = require('../../api/schemas');
const {
  SLA_MS, assertStatus, assertJsonContentType, assertResponseTime, assertSchema, assertPagination, assertNoStackTrace,
} = require('../../api/assertions');

test.describe('API: products', () => {
  test('GET /products returns a valid paginated list @smoke', async ({ api }) => {
    const started = Date.now();
    const response = await api.getProducts({ page: 1 });
    await assertStatus(response, 200);
    assertJsonContentType(response);
    assertResponseTime(started, SLA_MS.normal);

    const body = await response.json();
    assertPagination(body);
    expect(body.current_page).toBe(1);
    expect(body.data.length).toBeGreaterThan(0);
    body.data.forEach(assertProductSchema);
    body.data.forEach((p) => expect(p.price).toBeGreaterThan(0));
  });

  test('page 2 returns different products from page 1 @regression', async ({ api }) => {
    const page1 = await (await api.getProducts({ page: 1 })).json();
    const page2 = await (await api.getProducts({ page: 2 })).json();
    const ids1 = new Set(page1.data.map((p) => p.id));
    expect(page2.data.some((p) => ids1.has(p.id)), 'pages overlap').toBeFalsy();
  });

  test('GET /products/{id} matches the list entry @regression', async ({ api }) => {
    const first = (await (await api.getProducts()).json()).data[0];

    const response = await api.getProduct(first.id);
    await assertStatus(response, 200);
    const product = await response.json();
    expect(product).toMatchObject({ id: first.id, name: first.name, price: first.price });
  });

  test('GET /products/{id} with an unknown id returns 404 without leaking internals @regression', async ({ api }) => {
    const response = await api.getProduct('does-not-exist-000');
    await assertStatus(response, 404);
    await assertNoStackTrace(response);
  });

  test('GET /products/search filters by name @regression', async ({ api }) => {
    const response = await api.searchProducts('hammer');
    await assertStatus(response, 200);
    const body = await response.json();
    expect(body.data.length).toBeGreaterThan(0);
    for (const p of body.data) expect(p.name.toLowerCase()).toContain('hammer');
  });

  test('GET /brands and /categories return valid lists @regression', async ({ api }) => {
    for (const response of [await api.getBrands(), await api.getCategories()]) {
      await assertStatus(response, 200);
      const items = await response.json();
      expect(items.length).toBeGreaterThan(0);
      items.forEach((item) => assertSchema(item, NAMED_ITEM, 'item'));
    }
  });
});
