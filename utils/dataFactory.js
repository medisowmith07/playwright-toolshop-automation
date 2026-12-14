const { faker } = require('@faker-js/faker');

/** Generates fresh, realistic test data on every run so tests never depend on fixed values. */
const dataFactory = {
  contactMessage(overrides = {}) {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email().toLowerCase(),
      subject: 'customer-service',
      // The contact form requires at least 50 characters
      message: faker.lorem.sentences(4).padEnd(60, '.'),
      ...overrides,
    };
  },

  invalidCredentials() {
    return {
      email: faker.internet.email().toLowerCase(),
      password: faker.internet.password({ length: 12 }),
    };
  },
};

module.exports = { dataFactory };
