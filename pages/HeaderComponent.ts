// The header that every BookNest page shows: cart badge, the logged-in user and "Log out".
// It is a component, not a page: page objects and tests reuse it instead of repeating its locators.
import type { Locator, Page } from "@playwright/test";

export class HeaderComponent {
  readonly currentUser: Locator;
  readonly cartCount: Locator;
  private readonly logOutButton: Locator;

  constructor(page: Page) {
    this.currentUser = page.getByTestId("current-user");
    this.cartCount = page.getByTestId("cart-count");
    this.logOutButton = page.getByRole("button", { name: "Log out" });
  }

  async logOut(): Promise<void> {
    await this.logOutButton.click();
  }
}
