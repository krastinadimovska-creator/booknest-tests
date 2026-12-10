import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import { buildBook } from "../../test-data/factories";
import { API_ERRORS } from "../../test-data/messages";

test.describe("G2, F5: only admins can manage books", () => {
  test("a guest gets 401 when trying to add a book", async ({ guestApi }) => {
    const response = await guestApi.books.create(buildBook());

    expect(await expectStatus(response, 401)).toEqual({
      error: API_ERRORS.authRequired,
    });
  });

  test("a customer gets 403 when trying to add a book", async ({
    customer,
  }) => {
    const response = await customer.api.books.create(buildBook());

    expect(await expectStatus(response, 403)).toEqual({
      error: API_ERRORS.adminRequired,
    });
  });
});
