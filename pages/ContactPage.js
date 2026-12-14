const { BasePage } = require('./BasePage');

class ContactPage extends BasePage {
  constructor(page) {
    super(page);
    this.firstName = page.getByTestId('first-name');
    this.lastName = page.getByTestId('last-name');
    this.email = page.getByTestId('email');
    this.subject = page.getByTestId('subject');
    this.message = page.getByTestId('message');
    this.submit = page.getByTestId('contact-submit');
    this.successAlert = page.getByRole('alert');
    this.messageError = page.getByTestId('message-error');
  }

  async goto() {
    await this.open('/contact');
  }

  /** @param {{firstName:string,lastName:string,email:string,subject:string,message:string}} data */
  async fillAndSubmit(data) {
    await this.firstName.fill(data.firstName);
    await this.lastName.fill(data.lastName);
    await this.email.fill(data.email);
    await this.subject.selectOption(data.subject);
    await this.message.fill(data.message);
    await this.submit.click();
  }
}

module.exports = { ContactPage };
