const { expect } = require('@playwright/test');
const { logger } = require('./logger');

/**
 * Safe actions: wait until an element is visible AND enabled before acting.
 * If it never becomes ready, fail with a readable name instead of a raw locator timeout,
 * so a missing control is reported as a clear failure, never a silent pass.
 */
async function waitUntilReady(locator, timeout) {
  await expect(locator, 'element should be visible').toBeVisible({ timeout });
  await expect(locator, 'element should be enabled').toBeEnabled({ timeout });
}

async function safeClick(locator, name, { timeout = 10_000 } = {}) {
  try {
    await waitUntilReady(locator, timeout);
  } catch {
    throw new Error(`"${name}" was not visible/enabled within ${timeout} ms`);
  }
  await locator.click();
  logger.debug(`Clicked ${name}`);
}

async function safeFill(locator, name, value, { timeout = 10_000, secret = false } = {}) {
  try {
    await waitUntilReady(locator, timeout);
  } catch {
    throw new Error(`"${name}" was not visible/enabled within ${timeout} ms`);
  }
  await locator.fill(value);
  logger.debug(`Filled ${name}: ${secret ? '******' : value}`);
}

module.exports = { safeClick, safeFill };
