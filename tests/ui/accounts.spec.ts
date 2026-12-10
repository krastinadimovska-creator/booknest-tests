import { test, expect } from "../../fixtures/test";
import { buildUser } from "../../test-data/factories";
import { REGISTRATION_ERRORS, UI_TEXTS } from "../../test-data/messages";
import { invalidRegistrations } from "../../test-data/registration-cases";

test.describe("A1: a visitor creates an account and logs in", () => {
  test(
    "a new visitor registers, is sent to the login page and logs in with the new account",
    { tag: "@smoke" },
    async ({ page, registerPage, loginPage, header }) => {
      const newUser = buildUser();

      await test.step("Register a new account", async () => {
        await registerPage.open();
        await registerPage.register(newUser);

        await expect(page).toHaveURL(/\/login\?registered=1$/);
        await expect(loginPage.message).toHaveText(UI_TEXTS.accountCreated);
      });

      await test.step("Log in with the new account", async () => {
        await loginPage.logIn(newUser);

        // The catalog adds its filters to the address (?search=&genre=...), so only the path is checked.
        await expect(page).toHaveURL((url) => url.pathname === "/");
        await expect(header.currentUser).toHaveText(
          UI_TEXTS.greeting(newUser.name),
        );
      });
    },
  );
});

test.describe("A2: registration rejects invalid data and says why", () => {
  for (const { title, data, error } of invalidRegistrations) {
    test(`${title} is rejected`, async ({ page, registerPage }) => {
      await registerPage.open();
      await registerPage.register(buildUser(data));

      await expect(registerPage.message).toBeVisible();
      await expect(registerPage.message).toHaveText(error);
      await expect(page).toHaveURL(/\/register$/);
    });
  }
});

test.describe("A3: an email can be registered only once", () => {
  test("a second registration with the same email in capitals is rejected", async ({
    customer,
    registerPage,
  }) => {
    // `customer` is already registered through the API; the email is the same, only in capitals.
    await registerPage.open();
    await registerPage.register(
      buildUser({ email: customer.credentials.email.toUpperCase() }),
    );

    await expect(registerPage.message).toBeVisible();
    await expect(registerPage.message).toHaveText(
      REGISTRATION_ERRORS.emailTaken,
    );
  });
});

test.describe("A6: a guest who opens a protected page logs in and returns to it", () => {
  test("a guest who opens the cart is asked to log in and then sees the cart", async ({
    page,
    customer,
    cartPage,
    loginPage,
    header,
  }) => {
    // `customer` exists, but this browser is not logged in yet.
    await test.step("Open the cart as a guest", async () => {
      await cartPage.open();

      await expect(page).toHaveURL(/\/login\?returnTo=%2Fcart$/);
    });

    await test.step("Log in and return to the cart", async () => {
      await loginPage.logIn(customer.credentials);

      await expect(page).toHaveURL(/\/cart$/);
      await expect(cartPage.heading).toHaveText(UI_TEXTS.cartHeading);
      await expect(header.currentUser).toHaveText(
        UI_TEXTS.greeting(customer.user.name),
      );
    });
  });
});
