const { test, expect } = require('../../fixtures/test');
const { env } = require('../../utils/env');
const { dataFactory } = require('../../utils/dataFactory');
const { LOGIN_RESPONSE } = require('../../api/schemas');
const { assertStatus, assertSchema, assertNoStackTrace } = require('../../api/assertions');

test.describe('API: authentication', () => {
  test('POST /users/login returns a bearer token @smoke', async ({ api }) => {
    const response = await api.login(env.customer.email, env.customer.password);
    await assertStatus(response, 200);

    const body = await response.json();
    assertSchema(body, LOGIN_RESPONSE, 'login response');
    expect(body.token_type).toMatch(/bearer/i);
  });

  test('POST /users/login with a wrong password returns 401 @regression', async ({ api }) => {
    const { password } = dataFactory.invalidCredentials();
    const response = await api.login(env.customer.email, password);
    await assertStatus(response, 401);
    await assertNoStackTrace(response);
  });

  test('GET /users/me returns the logged-in customer @regression', async ({ authApi }) => {
    const response = await authApi.me();
    await assertStatus(response, 200);
    expect((await response.json()).email).toBe(env.customer.email);
  });
});
