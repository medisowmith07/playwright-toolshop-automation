const { logger } = require('../utils/logger');

/**
 * Thin wrapper over Playwright's APIRequestContext.
 * Keeps endpoints in one place and logs every call, so failures are easy to triage.
 */
class ApiClient {
  /** @param {import('@playwright/test').APIRequestContext} request */
  constructor(request, token) {
    this.request = request;
    this.token = token;
  }

  headers() {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  async call(method, url, options = {}) {
    const started = Date.now();
    const response = await this.request[method](url, { ...options, headers: { ...this.headers(), ...options.headers } });
    logger.info(`API ${method.toUpperCase()} ${url} -> ${response.status()} (${Date.now() - started} ms)`);
    return response;
  }

  // ---- Auth ----
  async login(email, password) {
    return this.call('post', '/users/login', { data: { email, password } });
  }

  async getToken(email, password) {
    const response = await this.login(email, password);
    if (!response.ok()) throw new Error(`Login failed with status ${response.status()}`);
    const body = await response.json();
    return body.access_token;
  }

  async me() {
    return this.call('get', '/users/me');
  }

  // ---- Catalogue ----
  async getProducts(params = {}) {
    return this.call('get', '/products', { params });
  }

  async getProduct(id) {
    return this.call('get', `/products/${id}`);
  }

  async searchProducts(q) {
    return this.call('get', '/products/search', { params: { q } });
  }

  async getBrands() {
    return this.call('get', '/brands');
  }

  async getCategories() {
    return this.call('get', '/categories');
  }
}

module.exports = { ApiClient };
