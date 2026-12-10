import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import type { Order } from "../../api/types";
import { buildAddress } from "../../test-data/factories";
import { API_ERRORS } from "../../test-data/messages";

test.describe("D5, G3: an order needs a postcode of exactly 4 digits", () => {
  // One digit too few, one too many, and letters instead of digits.
  for (const postcode of ["123", "12345", "12a4"]) {
    test(`postcode "${postcode}" is rejected and no order is created`, async ({
      customer,
      books,
    }) => {
      const book = await books.create();
      await customer.api.cart.addItem(book.id, 1);

      const response = await customer.api.orders.create({
        shipping: buildAddress({ postcode }),
      });

      expect(await expectStatus(response, 400)).toEqual({
        error: API_ERRORS.invalidPostcode,
      });
      const orders = await expectStatus<Order[]>(
        await customer.api.orders.list(),
        200,
      );
      expect(orders).toEqual([]);
    });
  }
});

test.describe("B6, C4: an out-of-stock book cannot be bought", () => {
  test("a book with stock 0 cannot be added to the cart", async ({
    customer,
    books,
  }) => {
    const book = await books.create({ stock: 0 });

    const response = await customer.api.cart.addItem(book.id, 1);

    expect(await expectStatus(response, 409)).toEqual({
      error: API_ERRORS.outOfStock(book.title),
    });
  });

  test("an order is refused when the last copy sells out while it is in the cart", async ({
    customer,
    adminApi,
    books,
  }) => {
    const book = await books.create({ stock: 1 });
    await customer.api.cart.addItem(book.id, 1);
    // Meanwhile the admin sets the stock to 0 (as if another customer bought the last copy).
    await adminApi.books.update(book.id, { stock: 0 });

    const response = await customer.api.orders.create({
      shipping: buildAddress(),
    });

    expect(await expectStatus(response, 409)).toEqual({
      error: API_ERRORS.outOfStock(book.title),
    });
    const orders = await expectStatus<Order[]>(
      await customer.api.orders.list(),
      200,
    );
    expect(orders).toEqual([]);
  });
});
