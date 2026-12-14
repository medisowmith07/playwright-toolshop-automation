const path = require('path');
const { test, expect } = require('../../fixtures/test');
const { env } = require('../../utils/env');
const { readSheet } = require('../../utils/excelReader');

test.describe('Login', () => {
  test('customer can log in with valid credentials @smoke @mobile', async ({ poManager }) => {
    const { loginPage } = poManager;
    await loginPage.goto();
    await loginPage.login(env.customer.email, env.customer.password);

    await expect(loginPage.page).toHaveURL(/\/account/);
    await expect(loginPage.navUserMenu).toBeVisible();
  });

  // Data-driven from Excel: add a row to test-data/login-cases.xlsx to add a case
  test('negative login cases from Excel @regression', async ({ poManager }) => {
    const cases = await readSheet(path.join(__dirname, '../../test-data/login-cases.xlsx'), 'LoginCases');
    expect(cases.length).toBeGreaterThan(0);
    const { loginPage } = poManager;

    for (const c of cases) {
      await test.step(`${c.caseId}: ${c.description}`, async () => {
        await loginPage.goto();
        await loginPage.login(String(c.email || ''), String(c.password || ''));

        const errorByField = {
          form: loginPage.error,
          email: loginPage.emailError,
          password: loginPage.passwordError,
        };
        const errorLocator = errorByField[c.expectedErrorField];
        await expect(errorLocator).toBeVisible();
        if (c.expectedMessage) await expect(errorLocator).toContainText(new RegExp(c.expectedMessage, 'i'));
        await expect(loginPage.page).toHaveURL(/\/auth\/login/);
      });
    }
  });
});
