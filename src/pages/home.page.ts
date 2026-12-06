import type { Page } from "playwright";
import { BasePage } from "./base.page";

export class HomePage extends BasePage {
  private readonly baseUrl =
    process.env.BASE_URL ?? "https://www.flipkart.com/";

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.navigateTo(this.baseUrl);
  }

  async isHomePage(): Promise<boolean> {
    const actualUrl = new URL(this.getCurrentUrl());
    const homeUrl = new URL(this.baseUrl);
    return actualUrl.origin === homeUrl.origin && actualUrl.pathname === "/";
  }

  async search(product: string): Promise<void> {
    const searchBox = this.page.getByRole("textbox", {
      name: /search for products, brands and more/i
    });

    await searchBox.fill(product);
    await searchBox.press("Enter");
    await this.page.waitForURL(
      (url) => url.pathname.includes("/search") &&
        url.searchParams.get("q")?.toLowerCase() === product.toLowerCase()
    );
  }

}
