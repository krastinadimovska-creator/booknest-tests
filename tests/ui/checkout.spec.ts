import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import type { Book, Cart } from "../../api/types";
import { PROMO_PERCENT } from "../../test-data/business-rules";
import { buildAddress } from "../../test-data/factories";
import { UI_TEXTS } from "../../test-data/messages";

test.describe("D1, D3, D6: a customer places an order with a promo code", () => {
  test(
    "an order of 2 copies of a €30.00 book with WELCOME10 totals €54.00, empties the cart and reduces the stock",
    { tag: "@smoke" },
    async ({
      page,
      customer,
      customerPage, // logs the browser in as `customer`
      books,
      checkoutPage,
      orderPage,
    }) => {
      // Prepared through the API: our own book (10 in stock), 2 copies in the cart.
      const initialStock = 10;
      const quantity = 2;
      const book = await books.create({ price: 30, stock: initialStock });
      await customer.api.cart.addItem(book.id, quantity);
      const address = buildAddress();

      await test.step("Apply the promo code WELCOME10", async () => {
        await checkoutPage.open();
        await checkoutPage.applyPromo("WELCOME10");

        // Expected values from the README rules: 2 x 30.00 = 60.00, 10% off = 6.00,
        // 54.00 is €50 or more -> free shipping.
        await expect(checkoutPage.message).toHaveText(
          UI_TEXTS.promoApplied("WELCOME10", PROMO_PERCENT.WELCOME10),
        );
        await expect(checkoutPage.discount).toHaveText(`-${UI_TEXTS.price(6)}`);
        await expect(checkoutPage.total).toHaveText(UI_TEXTS.price(54));
      });

      await test.step("Place the order and see the confirmation", async () => {
        await checkoutPage.placeOrder(address);

        await expect(page).toHaveURL(/\/orders\/\d+\?placed=1$/);
        await expect(orderPage.message).toHaveText(UI_TEXTS.orderPlaced);
        await expect(orderPage.status).toHaveText("placed");
        await expect(orderPage.items).toHaveCount(1);
        await expect(orderPage.items).toContainText(book.title);
        await expect(orderPage.shipping).toHaveText(UI_TEXTS.freeShipping);
        await expect(orderPage.total).toHaveText(UI_TEXTS.price(54));
        await expect(orderPage.shippingAddress).toContainText(address.fullName);
      });

      await test.step("The cart is empty and 2 copies left the stock (API)", async () => {
        const cart = await expectStatus<Cart>(
          await customer.api.cart.get(),
          200,
        );
        expect(cart.items).toEqual([]);
        const bookAfter = await expectStatus<Book>(
          await customer.api.books.get(book.id),
          200,
        );
        expect(bookAfter.stock).toBe(initialStock - quantity);
      });
    },
  );
});
