import { test, expect } from "../../fixtures/test";
import { BooksApi } from "../../api/clients/BooksApi";
import { buildBook } from "../../test-data/factories";
import { API_ERRORS } from "../../test-data/messages";

test.describe("G2, F5: only admins can manage books", () => {
  test("a guest gets 401 when trying to add a book", async ({ request }) => {
    const response = await new BooksApi(request).create(buildBook());

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: API_ERRORS.authRequired });
  });

  test("a customer gets 403 when trying to add a book", async ({
    customer,
  }) => {
    const response = await customer.api.books.create(buildBook());

    expect(response.status()).toBe(403);
    expect(await response.json()).toEqual({ error: API_ERRORS.adminRequired });
  });
});
