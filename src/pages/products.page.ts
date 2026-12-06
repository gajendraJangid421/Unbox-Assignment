import type { Page } from "playwright";
import { BasePage } from "./base.page";

export interface OpenedProduct {
  page: Page;
  name: string;
  price: number;
}

export class ProductsPage extends BasePage {
  private readonly resultCardSelector = 'a[href*="srno=s_1_"]';

  constructor(page: Page) {
    super(page);
  }

  private get resultCards() {
    return this.page.locator(this.resultCardSelector);
  }

  private resultsSummary(product: string) {
    const escapedProduct = product.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return this.page.getByText(
      new RegExp(
        `Showing\\s+1\\s*[-–—]\\s*\\d+\\s+of\\s+[\\d,]+\\s+results for "${escapedProduct}"`
      )
    );
  }

  async isProductDisplayed(product: string): Promise<boolean> {
    const summaryVisible = await this.resultsSummary(product).isVisible();
    return summaryVisible;
  }

  async getResultSummary(product: string): Promise<string> {
    const summary = await this.resultsSummary(product).innerText();
    return summary;
  }

  async getResultCount(): Promise<number> {
    return this.resultCards.count();
  }

  async getProductNameAt(index: number): Promise<string> {
    const lines = (await this.resultCards.nth(index).innerText())
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const name = lines.find(
      (line) => line !== "Add to Compare" && line !== "Added to Compare"
    );

    if (!name) {
      throw new Error(`Could not read the product name at result ${index + 1}.`);
    }

    return name;
  }

  async getProductPriceAt(index: number): Promise<number> {
    if (!Number.isInteger(index) || index < 0) {
      throw new Error(`Product result index must be a non-negative integer; received ${index}.`);
    }

    if (index >= (await this.getResultCount())) {
      throw new Error(`Product result ${index + 1} is not available.`);
    }

    const cardText = await this.resultCards.nth(index).innerText();
    const priceMatch = cardText.match(/₹\s*([\d,]+)/);
    if (!priceMatch) {
      throw new Error(`Could not read the price for product result ${index + 1}.`);
    }

    const price = Number(priceMatch[1].replace(/,/g, ""));
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Product result ${index + 1} has an invalid price.`);
    }

    return price;
  }

  async getProductIdAt(index: number): Promise<string> {
    const href = await this.resultCards.nth(index).getAttribute("href");
    if (!href) {
      throw new Error(`Product result ${index + 1} is missing its link.`);
    }

    const productId = new URL(href, this.page.url()).searchParams.get("pid");
    if (!productId) {
      throw new Error(`Product result ${index + 1} is missing its product ID.`);
    }

    return productId;
  }

  async addToComparison(index: number): Promise<void> {
    const card = this.resultCards.nth(index);
    const checkbox = card.locator('input[type="checkbox"]');
    if ((await checkbox.count()) !== 1) {
      throw new Error(`Product result ${index + 1} has no compare checkbox.`);
    }

    await card.getByText("Add to Compare", { exact: true }).click();
    if (!(await checkbox.isChecked())) {
      throw new Error(`Product result ${index + 1} was not added to comparison.`);
    }
  }

  async isCompareButtonEnabled(): Promise<boolean> {
    const compareLink = this.page.getByRole("link", { name: /^COMPARE/i });
    if (!(await compareLink.isVisible())) {
      return false;
    }

    const href = await compareLink.getAttribute("href");
    if (!href || (await compareLink.getAttribute("aria-disabled")) === "true") {
      return false;
    }

    const ids = new URL(href, this.page.url()).searchParams.get("ids");
    return ids !== null && ids.split(",").some(Boolean);
  }

  async isProductDisplayedInCompareTray(name: string): Promise<boolean> {
    const compareLink = this.page.getByRole("link", { name: /^COMPARE/i });
    const tray = compareLink.locator("xpath=../..");
    await tray.getByText(name, { exact: true }).waitFor({ state: "visible" });
    return true;
  }

  async getComparedProductIds(): Promise<string[]> {
    const compareLink = this.page.getByRole("link", { name: /COMPARE/ });
    await compareLink.waitFor({ state: "visible" });

    const href = await compareLink.getAttribute("href");
    if (!href) {
      throw new Error("The compare link is missing its destination.");
    }

    const ids = new URL(href, this.page.url()).searchParams.get("ids");
    if (!ids) {
      throw new Error("The compare link is missing the selected product IDs.");
    }

    return ids.split(",");
  }

  async openProductAt(index: number): Promise<OpenedProduct> {
    const name = await this.getProductNameAt(index);
    const price = await this.getProductPriceAt(index);
    const popupPromise = this.page.waitForEvent("popup");
    await this.resultCards
      .nth(index)
      .getByText(name, { exact: true })
      .click();

    const productPage = await popupPromise;
    await productPage.waitForLoadState("domcontentloaded");
    return { page: productPage, name, price };
  }
}
