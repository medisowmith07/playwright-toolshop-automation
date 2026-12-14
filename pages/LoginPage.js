const { BasePage } = require('./BasePage');
const { safeClick, safeFill } = require('../utils/actions');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.submit = page.getByTestId('login-submit');
    this.error = page.getByTestId('login-error');
    this.emailError = page.getByTestId('email-error');
    this.passwordError = page.getByTestId('password-error');
  }

  async goto() {
    await this.open('/auth/login');
  }

  async login(email, password) {
    if (email) await safeFill(this.email, 'Email field', email);
    if (password) await safeFill(this.password, 'Password field', password, { secret: true });
    await safeClick(this.submit, 'Login button');
  }
}

module.exports = { LoginPage };
