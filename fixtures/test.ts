// Custom fixtures for BookNest. A test asks for what it needs by name, Playwright prepares it
// before the test and cleans it up afterwards. Tests import `test` and `expect` from here.
//
//   adminApi      API clients that act as the demo admin
//   customer      a brand-new customer (unique email), registered and logged in through the API
//   customerPage  the browser page, already logged in as that customer
//   books         creates books through the admin API and deletes them after the test
//   header, loginPage, registerPage, catalogPage,
//   cartPage, checkoutPage, orderPage            page objects, ready to use
//
// Everything is prepared through the API, so no test spends time clicking through login.
import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
  type PlaywrightWorkerArgs,
} from "@playwright/test";
import { AuthApi } from "../api/clients/AuthApi";
import { BooksApi } from "../api/clients/BooksApi";
import { CartApi } from "../api/clients/CartApi";
import { OrdersApi } from "../api/clients/OrdersApi";
import type {
  Book,
  CreateBookInput,
  Credentials,
  LoginResponse,
  RegisterInput,
  User,
} from "../api/types";
import { CartPage } from "../pages/CartPage";
import { CatalogPage } from "../pages/CatalogPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { HeaderComponent } from "../pages/HeaderComponent";
import { LoginPage } from "../pages/LoginPage";
import { OrderPage } from "../pages/OrderPage";
import { RegisterPage } from "../pages/RegisterPage";
import { buildBook, buildUser } from "../test-data/factories";
import { ADMIN } from "../test-data/users";

// Where the app keeps the session in the browser (see app/public/app.js).
const SESSION_KEYS = { token: "booknest.token", user: "booknest.user" };

// All API clients, acting as one logged-in user.
export interface ApiClients {
  auth: AuthApi;
  books: BooksApi;
  cart: CartApi;
  orders: OrdersApi;
}

export interface Customer {
  credentials: RegisterInput; // what was sent at registration (includes the password)
  user: User; // what the server returned
  token: string;
  api: ApiClients;
}

export interface BooksData {
  // Creates a valid book (any field can be overridden) and deletes it after the test.
  create(overrides?: Partial<CreateBookInput>): Promise<Book>;
}

type Fixtures = {
  adminApi: ApiClients;
  customer: Customer;
  customerPage: Page;
  books: BooksData;
  header: HeaderComponent;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  catalogPage: CatalogPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  orderPage: OrderPage;
};

type Playwright = PlaywrightWorkerArgs["playwright"];

// Logs in through a short-lived context and returns the token and the user.
async function logIn(
  playwright: Playwright,
  baseURL: string | undefined,
  credentials: Credentials,
): Promise<LoginResponse> {
  const context = await playwright.request.newContext({ baseURL });
  const response = await new AuthApi(context).login(credentials);
  expect(response.status(), `login as ${credentials.email}`).toBe(200);
  const body = (await response.json()) as LoginResponse;
  await context.dispose();
  return body;
}

// A request context that sends the token with every call, and the clients built on it.
async function authorizedClients(
  playwright: Playwright,
  baseURL: string | undefined,
  token: string,
): Promise<{ context: APIRequestContext; api: ApiClients }> {
  const context = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { Authorization: `Bearer ${token}` },
  });
  const api = {
    auth: new AuthApi(context),
    books: new BooksApi(context),
    cart: new CartApi(context),
    orders: new OrdersApi(context),
  };
  return { context, api };
}

export const test = base.extend<Fixtures>({
  adminApi: async ({ playwright, baseURL }, use) => {
    const { token } = await logIn(playwright, baseURL, ADMIN);
    const { context, api } = await authorizedClients(
      playwright,
      baseURL,
      token,
    );
    await use(api);
    await context.dispose();
  },

  // A new customer for every test, so carts and orders never mix between tests.
  // The API cannot delete accounts, so they stay until the server restarts (README, "Cleanup").
  customer: async ({ playwright, baseURL }, use) => {
    const credentials = buildUser();
    const registerContext = await playwright.request.newContext({ baseURL });
    const registered = await new AuthApi(registerContext).register(credentials);
    expect(registered.status(), "register a test customer").toBe(201);
    await registerContext.dispose();

    const { token, user } = await logIn(playwright, baseURL, credentials);
    const { context, api } = await authorizedClients(
      playwright,
      baseURL,
      token,
    );
    await use({ credentials, user, token, api });
    await context.dispose();
  },

  customerPage: async ({ page, customer }, use) => {
    // localStorage belongs to the site, so the site is opened once before the session is saved.
    await page.goto("/");
    await page.evaluate(
      ({ keys, token, user }) => {
        localStorage.setItem(keys.token, token);
        localStorage.setItem(keys.user, JSON.stringify(user));
      },
      { keys: SESSION_KEYS, token: customer.token, user: customer.user },
    );
    await use(page);
  },

  books: async ({ adminApi }, use) => {
    const createdIds: number[] = [];
    await use({
      async create(overrides = {}) {
        const response = await adminApi.books.create(buildBook(overrides));
        expect(response.status(), "create a test book").toBe(201);
        const book = (await response.json()) as Book;
        createdIds.push(book.id);
        return book;
      },
    });
    // Cleanup. Deleting a book also removes it from every cart.
    for (const id of createdIds) await adminApi.books.delete(id);
  },
  // Page objects. They use the same `page` as customerPage, so after customerPage they act
  // as the logged-in customer.
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  orderPage: async ({ page }, use) => {
    await use(new OrderPage(page));
  },
});

export { expect };
