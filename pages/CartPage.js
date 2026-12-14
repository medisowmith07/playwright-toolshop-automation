const { BasePage } = require('./BasePage');

class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.rows = page.locator('table tbody tr');
    this.productTitles = page.getByTestId('product-title');
    this.lineQuantities = page.getByTestId('product-quantity');
    this.cartTotal = page.getByTestId('cart-total');
    this.proceed = page.getByTestId('proceed-1');
  }

  async goto() {
    await this.open('/checkout');
  }

  async getProductTitles() {
    await this.productTitles.first().waitFor();
    return (await this.productTitles.allInnerTexts()).map((t) => t.trim());
  }

  async getTotal() {
    return Number((await this.cartTotal.innerText()).replace(/[^0-9.]/g, ''));
  }
}

module.exports = { CartPage };
