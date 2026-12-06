import type { Page } from "playwright";
import { BasePage } from "./base.page";

export class CartPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    const cartLink = this.page.getByRole("link", { name: /^Cart/i }).first();
    if (await cartLink.count()) {
      await cartLink.click();
    } else {
      await this.page.goto(
        "https://www.flipkart.com/viewcart?marketplace=FLIPKART"
      );
    }
    await this.page.waitForURL(/\/viewcart|\/cart/);
  }

  async getTotalAmount(): Promise<number> {
    const retry = this.page.getByText("Retry", { exact: true }).first();
    if (await retry.isVisible()) {
      await retry.click();
    }

    await this.page
      .getByText("Total Amount", { exact: true })
      .first()
      .waitFor({ state: "visible", timeout: 15_000 });
    const bodyText = await this.page.locator("body").innerText();
    const amount = bodyText.match(/(?:Total Amount)[^\d]*₹\s*([\d,]+)/i);
    if (!amount) {
      throw new Error("Could not find the cart's total amount.");
    }

    return Number(amount[1].replace(/,/g, ""));
  }

  async getQuantity(): Promise<number> {
    const cartItem = this.page
      .locator('[class*="cart"], [class*="item"]')
      .filter({ has: this.page.getByText(/Qty|Quantity/i).first() })
      .first();

    const quantityInput = cartItem.locator('input[type="text"], input[type="number"]').first();
    if (await quantityInput.count()) {
      const value = await quantityInput.inputValue();
      const quantity = Number(value);
      if (Number.isInteger(quantity) && quantity > 0) {
        return quantity;
      }
    }

    const bodyText = await this.page.locator("body").innerText();
    const quantity = bodyText.match(/(?:Qty|Quantity)\s*[:\s]*(\d+)/i);
    if (!quantity) {
      throw new Error("Could not find the cart item quantity.");
    }

    return Number(quantity[1]);
  }

  async increaseQuantityByOne(): Promise<void> {
    const qtyControl = this.page.getByText(/^Qty:\s*(?:\d+)?$/i).first();
    await qtyControl.click();

    const option = this.page.getByRole("option", { name: "2", exact: true }).last();
    if (await option.count()) {
      await option.waitFor({ state: "visible", timeout: 5_000 });
      await option.click();
      return;
    }

    const quantityTwo = this.page
      .getByText("2", { exact: true })
      .filter({ visible: true })
      .last();
    await quantityTwo.waitFor({ state: "visible", timeout: 5_000 });
    await quantityTwo.click();
  }

  async waitForTotalToIncrease(previousAmount: number): Promise<void> {
    await this.page.waitForFunction(
      (previous) => {
        const amount = document.body.innerText.match(
          /Total Amount\s*₹\s*([\d,]+)/i
        );
        return (
          amount !== null &&
          Number(amount[1].replace(/,/g, "")) > previous
        );
      },
      previousAmount
    );
  }

  async removeProduct(): Promise<void> {
    const removeControl = this.page.getByText("Remove", { exact: true }).last();
    await removeControl.click();
  }

  async isEmpty(): Promise<boolean> {
    const emptyText = this.page.getByText("Missing Cart items?").first();
    await emptyText.waitFor({ state: "visible", timeout: 10_000 });
    return emptyText.isVisible();
  }
}
