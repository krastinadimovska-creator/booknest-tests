import type { Locator, Page } from "@playwright/test";
import type { Credentials } from "../api/types";

export class LoginPage {
  readonly heading: Locator;
  readonly message: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly logInButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.message = page.locator("#message");
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.getByLabel("Password");
    this.logInButton = page.getByRole("button", { name: "Log in" });
  }

  // NAVIGATION
  async open(): Promise<void> {
    await this.page.goto("/login");
  }

  // ACTIONS
  async logIn({ email, password }: Credentials): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.logInButton.click();
  }
}
