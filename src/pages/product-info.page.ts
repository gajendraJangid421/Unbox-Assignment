import { errors, type Page } from "playwright";
import { BasePage } from "./base.page";

export class ProductInfoPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async getCurrentPrice(): Promise<number> {
    const bodyText = await this.page.locator("body").innerText();
    const prices = [...bodyText.matchAll(/₹\s*([\d,]+)/g)]
      .map((match) => Number(match[1].replace(/,/g, "")))
      .filter((price) => Number.isFinite(price) && price >= 100);

    if (prices.length === 0) {
      throw new Error("Could not find the selected product's current price.");
    }

    const uniquePrices = [...new Set(prices)].sort((left, right) => left - right);
    return uniquePrices[Math.floor(uniquePrices.length / 2)];
  }

  async containsProductName(name: string): Promise<boolean> {
    return this.page.getByText(name).first().isVisible();
  }

  async addToCart(): Promise<void> {
    const addToCart = this.page.locator('[productactionbuttontype="CART_ADD"]');
    await addToCart.waitFor({ state: "visible", timeout: 10_000 });
    const deadline = Date.now() + 30_000;
    while ((await addToCart.isVisible()) && Date.now() < deadline) {
      const pageText = await this.page.locator("body").innerText();
      if (
        pageText.includes("Item added to cart") ||
        pageText.includes("Go to cart") ||
        /\bCart\s+\d+\b/i.test(pageText)
      ) {
        return;
      }

      const remaining = deadline - Date.now();
      try {
        await addToCart.click({ timeout: Math.min(5_000, remaining) });
      } catch (error) {
        if (!(error instanceof errors.TimeoutError)) {
          throw error;
        }
      }
      const pause = Math.min(1_000, Math.max(0, deadline - Date.now()));
      if (pause > 0) {
        await this.page.waitForTimeout(pause);
      }
    }

    if (await addToCart.isVisible()) {
      throw new Error("Add to cart remained visible after 30 seconds of retries.");
    }
  }

  async isItemAddedToCart(): Promise<boolean> {
    await this.page.waitForFunction(
      () => {
        const pageText = document.body.innerText;
        const addToCart = document.querySelector(
          '[productactionbuttontype="CART_ADD"]'
        );
        const addToCartHidden =
          !addToCart ||
          getComputedStyle(addToCart).display === "none" ||
          getComputedStyle(addToCart).visibility === "hidden" ||
          addToCart.getClientRects().length === 0;
        return (
          pageText.includes("Item added to cart") ||
          pageText.includes("Go to cart") ||
          /\bCart\s+\d+\b/i.test(pageText) ||
          addToCartHidden
        );
      },
      undefined,
      { timeout: 10_000 }
    );
    return true;
  }
}
