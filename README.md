# Playwright Toolshop Automation Framework

![Tests](https://github.com/medisowmith07/playwright-toolshop-automation/actions/workflows/tests.yml/badge.svg)

End-to-end **UI, API and security** test automation framework in **JavaScript** with **Playwright**, built against the public [Practice Software Testing](https://practicesoftwaretesting.com) "Toolshop" demo app.

It's built the way I build frameworks at work: Page Object Model, custom fixtures, multi-environment config, data-driven tests from Excel and JSON, Allure reporting with failure categories, Docker, and a GitHub Actions CI pipeline.

## What's covered

| Suite | Tests | What it checks |
|---|---|---|
| **UI** (Chromium, Firefox, WebKit, mobile) | Login, search, sort, cart, contact form | Core customer flows, validation errors, cart maths |
| **API** | Auth, products, brands, categories | Status codes, schemas, pagination, response-time SLA, error handling |
| **Hybrid API + UI** | Product details, search | UI shows exactly what the API returns |
| **Security** (passive) | Headers, CORS, auth | HSTS/nosniff/clickjacking headers, origin reflection, tampered JWT rejected |

Tests are tagged `@smoke`, `@regression`, `@security` and `@mobile`.

## Framework design

```
├── api/
│   ├── ApiClient.js        # API wrapper with request logging and timing
│   ├── assertions.js       # Reusable checks: status, schema, SLA, pagination, no stack trace
│   └── schemas.js          # Response contracts
├── config/environments.js  # Environment profiles (prod, with-bugs)
├── fixtures/test.js        # Custom fixtures: poManager, loggedInPage, api, authApi
├── pages/                  # Page Object Model + PoManager
├── scripts/
│   ├── summary-report.js   # One-page HTML summary from Allure results
│   └── build-test-data.js  # Generates the Excel test data
├── test-data/              # Excel, JSON and Allure failure categories
├── tests/
│   ├── ui/  api/  e2e/  security/
├── utils/
│   ├── actions.js          # Safe click/fill: wait until visible + enabled, clear failure messages
│   ├── dataFactory.js      # Random test data with Faker
│   ├── excelReader.js      # Excel-driven test cases
│   ├── env.js  logger.js  global-setup.js
├── Dockerfile
└── .github/workflows/tests.yml
```

**Key decisions**

- **Page Object Model + PoManager fixture:** tests ask for `poManager` and get every page object. No `new LoginPage(page)` in tests.
- **`data-test` locators:** `getByTestId` is mapped to the app's `data-test` attributes, so tests don't depend on CSS or layout.
- **Multi-environment:** `ENV=with-bugs` runs the same suite against a version of the app with seeded defects. The suite *should* fail there, which proves the tests catch real bugs.
- **Data-driven:** negative login cases live in `test-data/login-cases.xlsx`, so anyone can add a case without touching code. Search terms live in JSON.
- **Failure triage:** Allure groups failures into UI/locator, API contract, timeout and assertion categories, which separates automation issues from likely product defects. Screenshots, videos and traces are kept for every failure.
- **No secrets in code:** URLs and credentials come from `config/` and `.env` (only the public demo account is used).

## Run it

```bash
npm ci
npx playwright install

npm test                  # everything
npm run test:smoke        # @smoke only
npm run test:api          # API tests (no browser)
npm run test:security     # passive security checks
npm run test:chromium     # one browser
npm run test:with-bugs    # run against the buggy version of the app

npm run report:html       # Playwright HTML report
npm run report:allure     # Allure report (needs Java)
npm run report:summary    # one-page summary in reports/summary.html
```

### Docker

```bash
npm run docker:build
npm run docker:test
```

## CI/CD (GitHub Actions)

- **Pull requests:** API + security tests and the `@smoke` UI suite on Chromium, Firefox and WebKit in parallel.
- **Push to main, nightly at 07:00 IST and manual runs:** full regression. Manual runs can choose the environment.
- Every job runs inside the official Playwright Docker image.
- A final job merges all Allure results into one report, builds the summary page, adds the pass rate to the run page and uploads everything as artifacts.

## Author

**Medi Sowmith**, QA Automation Engineer (SDET). [LinkedIn](https://linkedin.com/in/sowmithmedi)
