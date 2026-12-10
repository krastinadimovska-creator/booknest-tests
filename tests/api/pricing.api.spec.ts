import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import type { Cart } from "../../api/types";
import { API_ERRORS } from "../../test-data/messages";
import { pricingCases } from "../../test-data/pricing-cases";

test.describe("D2, D3, D4: shipping, promo codes and rounding", () => {
  for (const { title, price, quantity, promo, expected } of pricingCases) {
    test(title, async ({ customer, books }) => {
      const book = await books.create({ price });
      await customer.api.cart.addItem(book.id, quantity);

      const response = await customer.api.cart.get(promo);

      const { subtotal, discountPercent, discount, shipping, total } =
        await expectStatus<Cart>(response, 200);
      expect({ subtotal, discountPercent, discount, shipping, total }).toEqual(
        expected,
      );
    });
  }
});

test.describe("D3, G3, G4: an unknown promo code is rejected", () => {
  test("BOOKWORM90 is not found and cannot be used in the cart", async ({
    guestApi,
    customer,
    books,
  }) => {
    const book = await books.create({ price: 25 });
    await customer.api.cart.addItem(book.id, 2);

    const lookup = await guestApi.promo.check("BOOKWORM90");
    expect(await expectStatus(lookup, 404)).toEqual({
      error: API_ERRORS.invalidPromo,
    });

    const cart = await customer.api.cart.get("BOOKWORM90");
    expect(await expectStatus(cart, 400)).toEqual({
      error: API_ERRORS.invalidPromo,
    });
  });
});
