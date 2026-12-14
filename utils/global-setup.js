const fs = require('fs');
const path = require('path');
const { env } = require('./env');
const { logger } = require('./logger');

/** Runs once before all tests: prepares the Allure results folder. */
module.exports = async () => {
  const resultsDir = path.join(__dirname, '..', 'allure-results');
  fs.mkdirSync(resultsDir, { recursive: true });

  // Failure categories (UI vs API vs timeout vs assertion) for faster triage in Allure
  fs.copyFileSync(path.join(__dirname, '..', 'test-data', 'categories.json'), path.join(resultsDir, 'categories.json'));

  // Environment widget in the Allure report
  const props = [
    `Environment=${env.name}`,
    `Base.URL=${env.baseUrl}`,
    `API.URL=${env.apiUrl}`,
    `Node=${process.version}`,
    `CI=${process.env.CI ? 'true' : 'false'}`,
  ].join('\n');
  fs.writeFileSync(path.join(resultsDir, 'environment.properties'), props);

  logger.info(`Global setup done. ENV: ${env.name} | UI: ${env.baseUrl} | API: ${env.apiUrl}`);
};
