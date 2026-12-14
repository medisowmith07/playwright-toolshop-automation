const base = require('@playwright/test');
const { PoManager } = require('../pages/PoManager');
const { ApiClient } = require('../api/ApiClient');
const { env } = require('../utils/env');

/**
 * Custom fixtures:
 *  - poManager      : all page objects for the current page
 *  - loggedInPage   : poManager after a UI login as the demo customer
 *  - api            : unauthenticated API client (works in UI and API projects)
 *  - authApi        : API client with a bearer token for the demo customer
 */
const test = base.test.extend({
  poManager: async ({ page }, use) => {
    await use(new PoManager(page));
  },

  loggedInPage: async ({ page }, use) => {
    const po = new PoManager(page);
    await po.loginPage.goto();
    await po.loginPage.login(env.customer.email, env.customer.password);
    await base.expect(po.loginPage.navUserMenu).toBeVisible();
    await use(po);
  },

  apiContext: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: env.apiUrl });
    await use(context);
    await context.dispose();
  },

  api: async ({ apiContext }, use) => {
    await use(new ApiClient(apiContext));
  },

  authApi: async ({ apiContext }, use) => {
    const token = await new ApiClient(apiContext).getToken(env.customer.email, env.customer.password);
    await use(new ApiClient(apiContext, token));
  },
});

module.exports = { test, expect: base.expect };
