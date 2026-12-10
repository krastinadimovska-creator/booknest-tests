import { test, expect } from "../../fixtures/test";
import { SHIPPING_FEE } from "../../test-data/business-rules";
import { UI_TEXTS } from "../../test-data/messages";

test.describe("C1, C2: changing a quantity updates the line, the totals and the badge", () => {
  test(
    "3 copies of a €12.50 book give a €37.50 line, €4.99 shipping and a €42.49 total",
    { tag: "@smoke" },
    async ({
      customer,
      customerPage, // logs the browser in as `customer`
      books,
      cartPage,
      header,
    }) => {
      // Prepared through the API: our own book with a known price, 1 copy in the cart.
      const book = await books.create({ price: 12.5 });
      await customer.api.cart.addItem(book.id, 1);
      const quantity = 3;

      await cartPage.open();
      await cartPage.setQuantity(book.title, quantity);

      // Expected values from the README rules: 3 x 12.50 = 37.50, under €50 -> shipping 4.99.
      await expect(cartPage.message).toHaveText(UI_TEXTS.cartUpdated);
      await expect(cartPage.lineTotalOf(book.title)).toHaveText(
        UI_TEXTS.price(37.5),
      );
      await expect(cartPage.subtotal).toHaveText(UI_TEXTS.price(37.5));
      await expect(cartPage.shipping).toHaveText(UI_TEXTS.price(SHIPPING_FEE));
      await expect(cartPage.total).toHaveText(UI_TEXTS.price(42.49));
      await expect(header.cartCount).toHaveText(String(quantity));
    },
  );
});
