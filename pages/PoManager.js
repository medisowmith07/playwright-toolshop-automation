const { LoginPage } = require('./LoginPage');
const { HomePage } = require('./HomePage');
const { ProductPage } = require('./ProductPage');
const { CartPage } = require('./CartPage');
const { ContactPage } = require('./ContactPage');

/** Single entry point to every page object, injected into tests through a fixture. */
class PoManager {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.loginPage = new LoginPage(page);
    this.homePage = new HomePage(page);
    this.productPage = new ProductPage(page);
    this.cartPage = new CartPage(page);
    this.contactPage = new ContactPage(page);
  }
}

module.exports = { PoManager };
