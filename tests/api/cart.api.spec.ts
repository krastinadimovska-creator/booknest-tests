import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import type { Cart } from "../../api/types";
import { MAX_QUANTITY, MIN_QUANTITY } from "../../test-data/business-rules";
import { API_ERRORS } from "../../test-data/messages";

test.describe("C4: the cart takes 1 to 10 copies of one book", () => {
  // The book has more copies than the limit, so only the quantity rule is tested, not the stock.
  const stock = MAX_QUANTITY + 5;

  for (const quantity of [MIN_QUANTITY - 1, MAX_QUANTITY + 1]) {
    test(`${quantity} copies are rejected`, async ({ customer, books }) => {
      const book = await books.create({ stock });

      const response = await customer.api.cart.addItem(book.id, quantity);

      expect(await expectStatus(response, 400)).toEqual({
        error: API_ERRORS.invalidQuantity,
      });
    });
  }

  test(`${MAX_QUANTITY} copies (the maximum) are accepted`, async ({
    customer,
    books,
  }) => {
    const book = await books.create({ stock });

    const response = await customer.api.cart.addItem(book.id, MAX_QUANTITY);

    const cart = await expectStatus<Cart>(response, 201);
    expect(cart.itemCount).toBe(MAX_QUANTITY);
  });
});
