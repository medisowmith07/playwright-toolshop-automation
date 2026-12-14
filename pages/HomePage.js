const { BasePage } = require('./BasePage');

/** Product overview page: search, sort and product grid. */
class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchCaption = page.getByTestId('search-caption');
    this.sortSelect = page.getByTestId('sort');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
    this.noResults = page.getByTestId('no-results');
  }

  async goto() {
    await this.open('/');
    await this.productNames.first().waitFor();
  }

  /** Searches and waits for the search API call, so the grid shows results, not the old list. */
  async search(term) {
    await this.searchInput.fill(term);
    const responsePromise = this.page.waitForResponse((r) => r.url().includes('/products/search'));
    await this.searchSubmit.click();
    await responsePromise;
    await this.searchCaption.waitFor();
  }

  /** Waits for the grid to re-render after a filter/sort, then returns the product names. */
  async getProductNames() {
    await this.productNames.first().waitFor();
    return (await this.productNames.allInnerTexts()).map((n) => n.trim());
  }

  async getProductPrices() {
    await this.productPrices.first().waitFor();
    const raw = await this.productPrices.allInnerTexts();
    return raw.map((p) => Number(p.replace(/[^0-9.]/g, '')));
  }

  /** @param {'name,asc'|'name,desc'|'price,asc'|'price,desc'} option */
  async sortBy(option) {
    const responsePromise = this.page.waitForResponse((r) => r.url().includes('/products') && r.ok());
    await this.sortSelect.selectOption(option);
    await responsePromise;
  }

  async openProduct(index = 0) {
    await this.productNames.nth(index).click();
  }
}

module.exports = { HomePage };
