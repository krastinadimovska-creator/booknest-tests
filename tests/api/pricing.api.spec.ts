import { test, expect } from "../../fixtures/test";
import { PromoApi } from "../../api/clients/PromoApi";
import type { Cart } from "../../api/types";
import { API_ERRORS } from "../../test-data/messages";
import { pricingCases } from "../../test-data/pricing-cases";

test.describe("D2, D3, D4: shipping, promo codes and rounding", () => {
  for (const { title, price, quantity, promo, expected } of pricingCases) {
    test(title, async ({ customer, books }) => {
      const book = await books.create({ price });
      await customer.api.cart.addItem(book.id, quantity);

      const response = await customer.api.cart.get(promo);

      expect(response.status()).toBe(200);
      const { subtotal, discountPercent, discount, shipping, total } =
        (await response.json()) as Cart;
      expect({ subtotal, discountPercent, discount, shipping, total }).toEqual(
        expected,
      );
    });
  }
});

test.describe("D3, G3, G4: an unknown promo code is rejected", () => {
  test("BOOKWORM90 is not found and cannot be used in the cart", async ({
    request,
    customer,
    books,
  }) => {
    const book = await books.create({ price: 25 });
    await customer.api.cart.addItem(book.id, 2);

    const lookup = await new PromoApi(request).check("BOOKWORM90");
    expect(lookup.status()).toBe(404);
    expect(await lookup.json()).toEqual({ error: API_ERRORS.invalidPromo });

    const cart = await customer.api.cart.get("BOOKWORM90");
    expect(cart.status()).toBe(400);
    expect(await cart.json()).toEqual({ error: API_ERRORS.invalidPromo });
  });
});
