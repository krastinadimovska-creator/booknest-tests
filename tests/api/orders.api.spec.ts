import { test, expect } from "../../fixtures/test";
import type { Order } from "../../api/types";
import { buildAddress } from "../../test-data/factories";
import { API_ERRORS } from "../../test-data/messages";

test.describe("D5, G3: an order needs a postcode of exactly 4 digits", () => {
  for (const postcode of ["123", "12345"]) {
    test(`postcode "${postcode}" is rejected and no order is created`, async ({
      customer,
      books,
    }) => {
      const book = await books.create();
      await customer.api.cart.addItem(book.id, 1);

      const response = await customer.api.orders.create({
        shipping: buildAddress({ postcode }),
      });

      expect(response.status()).toBe(400);
      expect(await response.json()).toEqual({
        error: API_ERRORS.invalidPostcode,
      });
      const orders = (await (
        await customer.api.orders.list()
      ).json()) as Order[];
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

    expect(response.status()).toBe(409);
    expect(await response.json()).toEqual({
      error: API_ERRORS.outOfStock(book.title),
    });
  });

  test("the last copy sells out while it is in the cart: the order is refused", async ({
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

    expect(response.status()).toBe(409);
    expect(await response.json()).toEqual({
      error: API_ERRORS.outOfStock(book.title),
    });
    const orders = (await (await customer.api.orders.list()).json()) as Order[];
    expect(orders).toEqual([]);
  });
});
