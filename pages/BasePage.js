const { logger } = require('../utils/logger');
const { env } = require('../utils/env');

/** Shared behaviour for every page object: navigation, header links and logging. */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.navSignIn = page.getByTestId('nav-sign-in');
    this.navCart = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.navUserMenu = page.getByTestId('nav-menu');
  }

  /**
   * Opens an app route. Handles both URL styles:
   * path routing (/auth/login) and hash routing (/#/auth/login).
   */
  async open(path = '/') {
    const route = env.hashRouting && path !== '/' ? `/#${path}` : path;
    logger.info(`Navigating to ${route}`);
    const response = await this.page.goto(route);

    // Safety net: if a path route returns 404, the app probably uses hash routing
    if (response && response.status() === 404 && !route.startsWith('/#')) {
      logger.warn(`${route} returned 404, retrying as /#${path}`);
      await this.page.goto(`/#${path}`);
    }
  }

  async openCart() {
    await this.navCart.click();
  }
}

module.exports = { BasePage };
