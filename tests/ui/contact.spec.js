const { test, expect } = require('../../fixtures/test');
const { dataFactory } = require('../../utils/dataFactory');

test.describe('Contact form', () => {
  test('logged-in customer can send a message @regression', async ({ loggedInPage }) => {
    const { contactPage } = loggedInPage;
    await contactPage.goto();
    // Logged-in users have name/email pre-filled, so only fill subject + message
    const data = dataFactory.contactMessage();
    await contactPage.subject.selectOption(data.subject);
    await contactPage.message.fill(data.message);
    await contactPage.submit.click();

    await expect(contactPage.successAlert).toContainText(/thanks for your message/i);
  });

  test('rejects a message shorter than 50 characters @regression', async ({ poManager }) => {
    const { contactPage } = poManager;
    await contactPage.goto();
    await contactPage.fillAndSubmit(dataFactory.contactMessage({ message: 'Too short' }));

    await expect(contactPage.messageError).toBeVisible();
  });
});
