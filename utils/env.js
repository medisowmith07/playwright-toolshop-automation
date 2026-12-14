require('dotenv').config({ quiet: true });
const { environments } = require('../config/environments');

const name = process.env.ENV || 'prod';
const profile = environments[name];
if (!profile) {
  throw new Error(`Unknown ENV "${name}". Use one of: ${Object.keys(environments).join(', ')}`);
}

/** Central config: every URL and credential comes from here, never hard-coded in tests. */
const env = {
  name,
  baseUrl: process.env.BASE_URL || profile.baseUrl,
  apiUrl: process.env.API_URL || profile.apiUrl,
  hashRouting: Boolean(profile.hashRouting),
  customer: {
    email: process.env.CUSTOMER_EMAIL || 'customer@practicesoftwaretesting.com',
    password: process.env.CUSTOMER_PASSWORD || 'welcome01',
  },
  logLevel: process.env.LOG_LEVEL || 'info',
};

module.exports = { env };
