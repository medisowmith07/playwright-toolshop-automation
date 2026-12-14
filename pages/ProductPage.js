const { BasePage } = require('./BasePage');

class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.name = page.getByTestId('product-name');
    this.price = page.getByTestId('unit-price');
    this.quantity = page.getByTestId('quantity');
    this.increaseQuantity = page.getByTestId('increase-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.toast = page.getByRole('alert');
  }

  async gotoById(productId) {
    await this.open(`/product/${productId}`);
    await this.name.waitFor();
  }

  async getName() {
    return (await this.name.innerText()).trim();
  }

  async getPrice() {
    return Number((await this.price.innerText()).replace(/[^0-9.]/g, ''));
  }

  async setQuantity(qty) {
    await this.quantity.fill(String(qty));
  }

  async addToCart() {
    await this.addToCartButton.click();
  }
}

module.exports = { ProductPage };
