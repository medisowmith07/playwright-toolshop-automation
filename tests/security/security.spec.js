const { test, expect } = require('../../fixtures/test');
const { ApiClient } = require('../../api/ApiClient');
const { env } = require('../../utils/env');

/**
 * Passive security checks: read-only requests, no attack payloads.
 * Missing headers use expect.soft() so they are reported as findings
 * without stopping the rest of the suite.
 */
test.describe('Security: HTTP headers', () => {
  test('web app sends recommended security headers @security', async ({ apiContext }) => {
    const response = await apiContext.get(env.baseUrl);
    const h = response.headers();

    expect.soft(h['strict-transport-security'], 'HSTS header').toBeTruthy();
    expect.soft(h['x-content-type-options'], 'X-Content-Type-Options').toBe('nosniff');
    expect.soft(
      h['x-frame-options'] || /frame-ancestors/.test(h['content-security-policy'] || ''),
      'Clickjacking protection (X-Frame-Options or CSP frame-ancestors)',
    ).toBeTruthy();
    expect.soft(h['server'] || '', 'Server header should not expose a version').not.toMatch(/\d+\.\d+/);
    expect.soft(h['x-powered-by'], 'X-Powered-By should not be sent').toBeFalsy();
  });
});

test.describe('Security: CORS', () => {
  test('API does not reflect an untrusted origin with credentials @security', async ({ apiContext }) => {
    const response = await apiContext.get('/products', { headers: { Origin: 'https://evil.example' } });
    const allowOrigin = response.headers()['access-control-allow-origin'];
    const allowCreds = response.headers()['access-control-allow-credentials'];

    // Reflecting any origin together with credentials would let another site read user data
    const reflectedWithCreds = allowOrigin === 'https://evil.example' && allowCreds === 'true';
    expect(reflectedWithCreds, 'Untrusted origin reflected with credentials').toBeFalsy();
  });
});

test.describe('Security: authorisation', () => {
  test('protected endpoint rejects a missing token @security', async ({ api }) => {
    expect((await api.me()).status()).toBe(401);
  });

  test('protected endpoint rejects a tampered token @security', async ({ apiContext }) => {
    const token = await new ApiClient(apiContext).getToken(env.customer.email, env.customer.password);
    const [header, payload] = token.split('.');
    const tampered = `${header}.${payload}.invalidsignature`;

    const response = await new ApiClient(apiContext, tampered).me();
    expect(response.status()).toBe(401);
  });

  test('login response does not leak the password @security', async ({ api }) => {
    const response = await api.login(env.customer.email, env.customer.password);
    expect(await response.text()).not.toContain(env.customer.password);
  });
});
