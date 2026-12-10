# BookNest — Playwright + TypeScript test framework

[![Playwright tests](https://github.com/krastinadimovska-creator/booknest-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/krastinadimovska-creator/booknest-tests/actions/workflows/playwright.yml)

Automated UI and API tests for **BookNest**, a demo online bookstore. Final project of the Skillo QA Automation course (Module 2: Playwright + TypeScript).

The application under test is in `app/`. It is an **unchanged copy** of the course version (2 December 2026). The tests start it themselves, so there is nothing to run by hand.

## Installation

Requires Node.js 18 or newer.

```bash
npm ci                          # install the exact package versions from package-lock.json
npx playwright install chromium firefox
```

## Running the tests

| What                                        | Command                                       |
| ------------------------------------------- | --------------------------------------------- |
| Everything (API + UI in Chrome and Firefox) | `npm run test:final`                          |
| UI tests in Chrome only                     | `npm run test:chrome`                         |
| UI tests in Firefox only                    | `npm run test:firefox`                        |
| API tests only                              | `npm run test:api`                            |
| Smoke tests only (the main path)            | `npm run test:smoke`                          |
| First / second half (sharding)              | `npm run test:shard1` / `npm run test:shard2` |
| With a visible browser                      | `npm run test:chrome -- --headed`             |
| Interactive UI mode                         | `npx playwright test --ui`                    |
| Step by step with the Inspector             | `npx playwright test --debug`                 |
| HTML report of the last run                 | `npm run report`                              |
| Type check                                  | `npm run typecheck`                           |

`npm run test:final -- --workers=4 --repeat-each=3` runs everything three times in parallel — the tests do not depend on each other or on the order in which they run.

To run against another server, set `BASE_URL` (for example `BASE_URL=https://staging.example.com npm run test:final`). The local server is then not started.

## Continuous integration

GitHub Actions (`.github/workflows/playwright.yml`) runs the whole suite on every push and pull request to `main`. The tests are split into 2 shards that run at the same time; their results are merged into one HTML report, attached to the run as the `html-report` artifact (Actions tab → the run → Artifacts). On CI, failed tests are retried up to 2 times and a forgotten `test.only` fails the run.

## Project structure

```
app/                  BookNest itself (not modified)
api/
  types.ts            request and response types of the API
  expectStatus.ts     checks the status code and returns the typed body
  clients/            typed API clients: AuthApi, BooksApi, CartApi, OrdersApi, PromoApi
pages/                page objects: Catalog, Login, Register, Cart, Checkout, Order + HeaderComponent
fixtures/test.ts      custom fixtures (test.extend); every test imports `test` and `expect` from here
test-data/
  users.ts            demo accounts
  factories.ts        unique test data: buildUser, buildBook, buildAddress
  messages.ts         every text the tests expect from the app, in one place
  business-rules.ts   shipping fee, free-shipping threshold, quantity limits, promo percentages
  *-cases.ts          cases for the data-driven tests
tests/
  api/                API tests (run once, in the "api" project)
  ui/                 UI tests (run in the "chrome" and "firefox" projects)
playwright.config.ts
.github/workflows/    CI: the suite in 2 parallel shards + a merged HTML report
```

## Design decisions

- **Page Object Model.** Each page is a class with its locators and business actions (`logIn(user)`, `placeOrder(address)`). The header is a separate component reused on every page. Page objects contain no assertions — checking the result is the job of the test.
- **Stable locators.** `getByRole`, `getByLabel`, `getByTestId` and ids. No XPath and no positional selectors.
- **Typed API clients.** All API calls go through the clients in `api/clients`. They return the raw response, so a test can check the status code and the error body as well as the data.
- **Fixtures instead of set-up code in tests.** A test asks for what it needs by name:
  - `customer` — a brand-new customer, registered and logged in through the API;
  - `customerPage` — the browser, already logged in as that customer (no clicking through the login form);
  - `guestApi` — API clients without a login (public endpoints, 401 checks);
  - `adminApi` — API clients acting as the admin;
  - `books` — creates books through the admin API and deletes them after the test;
  - every page object (`catalogPage`, `cartPage`, …).
- **Fast and reliable set-up.** Everything that is not the subject of a test (account, login, books, cart contents) is prepared through the API. The UI is used only for what the test checks.
- **Isolated test data.** Every test creates its own customer and its own books with unique names (`randomUUID`), so tests run in parallel without affecting each other. Tests never rely on the seeded books or their stock.
- **Exact expected values.** Expected prices, totals and counts come from the data the test created and from the business rules in the course README — never from values read on the page first.
- **No magic numbers.** A number that stands for a business rule (the shipping fee, the quantity limit) has a name in `test-data/business-rules.ts`. Expected totals are still written out by hand from the rules, so the tests do not repeat the app's own calculation and a wrong calculation in the app is caught.
- **Boundary values.** Both sides of every limit that is tested: €49.99 / €50.00 for free shipping, 7 / 8 characters for the password, 3 / 4 / 5 digits for the postcode, 0 / 10 / 11 copies in the cart.
- **Naming.** `describe` = business case code + rule ("D5, G3: an order needs a postcode of exactly 4 digits"); `test` = subject + expected result ("postcode "123" is rejected and no order is created"). The report reads as a list of business rules.
- **Tags.** One test per main step (log in, register, search, cart, order) is tagged `@smoke`. `npm run test:smoke` runs only these and shows in seconds whether the app works at all — for example right after a deploy. The tag does not depend on the folders: each test stays in the file of its area.
- **No hard-coded texts in tests.** Every message the app shows is in `test-data/messages.ts`. If the app changes a message, it is changed there only.
- **Cleanup.** Test books are deleted after each test (this also removes them from every cart). The API cannot delete accounts or orders, so every test that changes data uses its own new customer instead.
- **Configuration.** Separate `api`, `chrome` and `firefox` projects; `fullyParallel`; the app is started by `webServer` and checked through `/api/health`; screenshot, video and trace are kept for failed tests; retries and `forbidOnly` only on CI.
- **Fast diagnosis of failures.** Failed tests keep a screenshot, a video and a trace (each step with before/after snapshots, DOM, console and network). Long UI tests are split into named `test.step`s, so the report shows in which step a test failed. API status codes are checked with `expectStatus`, which puts the server's answer in the failure message (`…/api/orders answered 400: {"error":"Postcode must be exactly 4 digits"}`), not only the numbers.
- **Credentials.** The demo accounts in `test-data/users.ts` are the public demo accounts of the course. In a real project they would come from environment variables (for example a `.env` file that is not committed), never from the code.

## Covered business cases

Codes from section 4 of the course README.

| Area                    | Case                                                                                                  | Test                                                            | Type |
| ----------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---- |
| A. Accounts             | A1 register and log in                                                                                | `tests/ui/accounts.spec.ts`                                     | UI   |
|                         | A2 invalid registration data (4 cases, data-driven); shortest valid name and password (API)           | `tests/ui/accounts.spec.ts`                                     | UI   |
|                         | A3 an email can be registered only once (any letter case)                                             | `tests/ui/accounts.spec.ts`                                     | UI   |
|                         | A6 guest is asked to log in and returns to the page                                                   | `tests/ui/accounts.spec.ts`                                     | UI   |
| B. Catalog              | B1, B2 search and genre filter                                                                        | `tests/ui/catalog.spec.ts`                                      | UI   |
|                         | B6 an out-of-stock book cannot be added to the cart                                                   | `tests/api/orders.api.spec.ts`                                  | API  |
| C. Cart                 | C1, C2 quantity change updates line, totals and badge                                                 | `tests/ui/cart.spec.ts`                                         | UI   |
|                         | C4 1–10 copies per book (0 and 11 rejected, 10 accepted); the order is refused when the book sold out | `tests/api/cart.api.spec.ts`, `tests/api/orders.api.spec.ts`    | API  |
| D. Checkout and pricing | D1, D3, D6 order with a promo code; cart emptied, stock reduced                                       | `tests/ui/checkout.spec.ts`                                     | UI   |
|                         | D2, D3, D4 shipping threshold, promo codes, rounding (5 cases, data-driven)                           | `tests/api/pricing.api.spec.ts`                                 | API  |
|                         | D3 unknown promo code is rejected                                                                     | `tests/api/pricing.api.spec.ts`                                 | API  |
|                         | D5 postcode must be exactly 4 digits (3 digits, 5 digits, letters)                                    | `tests/api/orders.api.spec.ts`                                  | API  |
| F. Administration       | F5 guests and customers cannot add books                                                              | `tests/api/permissions.api.spec.ts`                             | API  |
| G. API contract         | G1, G5 register and login responses, no password returned                                             | `tests/api/register.api.spec.ts`, `tests/api/auth.api.spec.ts`  | API  |
|                         | G2 401 without a token, 403 for the wrong role                                                        | `tests/api/permissions.api.spec.ts`                             | API  |
|                         | G3, G4 400 for invalid data, 404 for an unknown promo code, 409 for conflicts                         | `tests/api/pricing.api.spec.ts`, `tests/api/orders.api.spec.ts` | API  |

In total: 10 UI tests (run in two browsers) and 19 API tests.
