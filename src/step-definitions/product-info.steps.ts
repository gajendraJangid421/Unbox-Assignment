import assert from "node:assert/strict";
import { When, Then } from "@cucumber/cucumber";
import { ProductInfoPage } from "../pages/product-info.page";
import { CustomWorld } from "../support/world";

Then(
  "verify that the selected product is displayed",
  async function (this: CustomWorld) {
    if (!this.scenarioState.selectedProductName) {
      throw new Error("No selected product is available.");
    }

    const productInfoPage = new ProductInfoPage(this.page);
    assert.ok(
      await productInfoPage.containsProductName(this.scenarioState.selectedProductName),
      `Expected product "${this.scenarioState.selectedProductName}" to be displayed, but found "${await productInfoPage.getTitle()}".`
    );
  }
);

When("user adds the product to the cart", async function (this: CustomWorld) {
  await new ProductInfoPage(this.page).addToCart();
});

Then(
  "verify that the product is added to the cart",
  async function (this: CustomWorld) {
    assert.ok(
      await new ProductInfoPage(this.page).isItemAddedToCart(),
      "Expected item to be added to cart."
    );
  }
);
