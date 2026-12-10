import type { Locator, Page } from "@playwright/test";

export class OrderPage {
  readonly heading: Locator;
  readonly message: Locator;
  readonly status: Locator;
  readonly items: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  readonly shippingAddress: Locator;
  private readonly cancelButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.message = page.locator("#message");
    this.status = page.getByTestId("order-status");
    this.items = page.getByTestId("order-item");
    this.subtotal = page.getByTestId("subtotal");
    this.discount = page.getByTestId("discount");
    this.shipping = page.getByTestId("shipping");
    this.total = page.getByTestId("total");
    this.shippingAddress = page.getByTestId("shipping-address");
    this.cancelButton = page.getByRole("button", { name: "Cancel order" });
  }

  // NAVIGATION
  async open(orderId: number): Promise<void> {
    await this.page.goto(`/orders/${orderId}`);
  }

  // ACTIONS
  // "Cancel order" asks for confirmation with a native confirm() dialog.
  // Playwright dismisses dialogs by default, so it is accepted before the click.
  async cancel(): Promise<void> {
    this.page.once("dialog", (dialog) => dialog.accept());
    await this.cancelButton.click();
  }
}
