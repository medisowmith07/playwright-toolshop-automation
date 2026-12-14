/**
 * Environment profiles. Pick one with ENV=<name> (default: prod).
 *   prod      - the stable public demo
 *   with-bugs - same app with seeded defects; the suite should FAIL here,
 *               which proves the tests actually catch real bugs
 */
const environments = {
  prod: {
    baseUrl: 'https://practicesoftwaretesting.com',
    apiUrl: 'https://api.practicesoftwaretesting.com',
    hashRouting: false,
  },
  'with-bugs': {
    baseUrl: 'https://with-bugs.practicesoftwaretesting.com',
    apiUrl: 'https://api-with-bugs.practicesoftwaretesting.com',
    // This version uses Angular hash URLs: /#/auth/login instead of /auth/login
    hashRouting: true,
  },
};

module.exports = { environments };
