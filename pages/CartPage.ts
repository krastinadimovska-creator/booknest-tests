import type { Locator, Page } from "@playwright/test";

export class CartPage {
  readonly heading: Locator;
  readonly message: Locator;
  readonly rows: Locator;
  readonly emptyCart: Locator;
  readonly subtotal: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  readonly shippingHint: Locator;
  private readonly checkoutLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.message = page.locator("#message");
    this.rows = page.getByTestId("cart-row");
    this.emptyCart = page.getByTestId("empty-cart");
    this.subtotal = page.getByTestId("subtotal");
    this.shipping = page.getByTestId("shipping");
    this.total = page.getByTestId("total");
    this.shippingHint = page.getByTestId("shipping-hint");
    this.checkoutLink = page.getByRole("link", { name: "Proceed to checkout" });
  }

  // NAVIGATION
  async open(): Promise<void> {
    await this.page.goto("/cart");
  }

  // ACTIONS
  async setQuantity(title: string, quantity: number): Promise<void> {
    const input = this.page.getByLabel(`Quantity for ${title}`);
    await input.fill(String(quantity));
    // The cart saves the new quantity when the field loses focus ("change" event).
    await input.blur();
  }

  async removeBook(title: string): Promise<void> {
    await this.page.getByRole("button", { name: `Remove ${title}` }).click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutLink.click();
  }

  // LOCATORS FOR ONE ROW
  lineTotalOf(title: string): Locator {
    return this.rows.filter({ hasText: title }).getByTestId("line-total");
  }
}
