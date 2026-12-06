import type { Page } from "playwright";
import { BasePage } from "./base.page";

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async clickLoginButton(): Promise<void> {
    const loginButton = this.page
      .getByRole("button", { name: /^Login$/i })
      .or(this.page.getByRole("link", { name: /^Login$/i }))
      .first();
    await loginButton.click();
  }

  async isLoginPage(): Promise<boolean> {
    await this.page.waitForURL(/\/login(?:\?|$)/, { waitUntil: "commit" });
    await this.page
      .getByRole("textbox", { name: "Phone Number" })
      .waitFor({ state: "visible", timeout: 10_000 });
    return /\/login(?:\?|$)/.test(this.page.url());
  }

  async skipIfPrompted(): Promise<void> {
    const closeButton = this.page.getByRole("button", { name: "✕" }).first();
    if (await closeButton.isVisible()) {
      await closeButton.click();
    }
  }
}
