import { test, expect } from "../../fixtures/test";
import { buildAddress } from "../../test-data/factories";
import { UI_TEXTS } from "../../test-data/messages";

test.describe("D1, D3, D6: a customer places an order with a promo code", () => {
  test("2 copies of a €30.00 book with WELCOME10: order total €54.00, cart emptied, stock reduced", async ({
    page,
    customer,
    customerPage, // logs the browser in as `customer`
    books,
    checkoutPage,
    orderPage,
  }) => {
    // Prepared through the API: our own book (10 in stock), 2 copies in the cart.
    const book = await books.create({ price: 30, stock: 10 });
    await customer.api.cart.addItem(book.id, 2);
    const address = buildAddress();

    await checkoutPage.open();
    await checkoutPage.applyPromo("WELCOME10");

    // Expected values from the README rules: 2 x 30.00 = 60.00, 10% off = 6.00,
    // 54.00 is €50 or more -> free shipping.
    await expect(checkoutPage.message).toHaveText(
      UI_TEXTS.promoApplied("WELCOME10", 10),
    );
    await expect(checkoutPage.discount).toHaveText(`-${UI_TEXTS.price(6)}`);
    await expect(checkoutPage.total).toHaveText(UI_TEXTS.price(54));

    await checkoutPage.placeOrder(address);

    await expect(page).toHaveURL(/\/orders\/\d+\?placed=1$/);
    await expect(orderPage.message).toHaveText(UI_TEXTS.orderPlaced);
    await expect(orderPage.status).toHaveText("placed");
    await expect(orderPage.items).toHaveCount(1);
    await expect(orderPage.items).toContainText(book.title);
    await expect(orderPage.shipping).toHaveText(UI_TEXTS.freeShipping);
    await expect(orderPage.total).toHaveText(UI_TEXTS.price(54));
    await expect(orderPage.shippingAddress).toContainText(address.fullName);

    // D6, checked through the API: the cart is empty and 2 copies left the stock.
    const cart = await (await customer.api.cart.get()).json();
    expect(cart.items).toEqual([]);
    const bookAfter = await (await customer.api.books.get(book.id)).json();
    expect(bookAfter.stock).toBe(8);
  });
});
