import type { Locator, Page } from "@playwright/test";
import type { ShippingAddress } from "../api/types";

export class CheckoutPage {
  readonly heading: Locator;
  readonly message: Locator;
  readonly itemCount: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  private readonly fullNameInput: Locator;
  private readonly addressInput: Locator;
  private readonly cityInput: Locator;
  private readonly postcodeInput: Locator;
  private readonly placeOrderButton: Locator;
  private readonly promoInput: Locator;
  private readonly applyPromoButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.message = page.locator("#message");
    this.itemCount = page.getByTestId("item-count");
    this.subtotal = page.getByTestId("subtotal");
    this.discount = page.getByTestId("discount");
    this.shipping = page.getByTestId("shipping");
    this.total = page.getByTestId("total");
    this.fullNameInput = page.getByLabel("Full name");
    this.addressInput = page.getByLabel("Address");
    this.cityInput = page.getByLabel("City");
    this.postcodeInput = page.getByLabel("Postcode");
    this.placeOrderButton = page.getByRole("button", { name: "Place order" });
    this.promoInput = page.getByLabel("Promo code");
    this.applyPromoButton = page.getByRole("button", { name: "Apply" });
  }

  // NAVIGATION
  async open(): Promise<void> {
    await this.page.goto("/checkout");
  }

  // ACTIONS
  async applyPromo(code: string): Promise<void> {
    await this.promoInput.fill(code);
    await this.applyPromoButton.click();
  }

  async placeOrder({
    fullName,
    address,
    city,
    postcode,
  }: ShippingAddress): Promise<void> {
    await this.fullNameInput.fill(fullName);
    await this.addressInput.fill(address);
    await this.cityInput.fill(city);
    await this.postcodeInput.fill(postcode);
    await this.placeOrderButton.click();
  }
}
