import type { Locator, Page } from "@playwright/test";
import type { RegisterInput } from "../api/types";

export class RegisterPage {
  readonly heading: Locator;
  readonly message: Locator;
  private readonly nameInput: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly registerButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.message = page.locator("#message");
    this.nameInput = page.getByLabel("Full name");
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.getByLabel("Password");
    this.registerButton = page.getByRole("button", { name: "Register" });
  }

  // NAVIGATION
  async open(): Promise<void> {
    await this.page.goto("/register");
  }

  // ACTIONS
  async register({ name, email, password }: RegisterInput): Promise<void> {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.registerButton.click();
  }
}
