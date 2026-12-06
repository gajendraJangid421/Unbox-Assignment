import assert from "node:assert/strict";
import { Given, When, Then } from "@cucumber/cucumber";
import { ProductsPage } from "../pages/products.page";
import { CustomWorld } from "../support/world";

Then("verify that {string} products are displayed", async function (this: CustomWorld, product: string) {
  assert.ok(
      await new ProductsPage(this.page).isProductDisplayed(product),
      `Expected summary text for product "${product}" to be visible, but got: "${await new ProductsPage(this.page).getResultSummary(product)}"`
    );
});

Given(
  "verify that the list of products should be more than {int}",
  async function (this: CustomWorld, count: number) {
    const resultCount = await new ProductsPage(this.page).getResultCount();
    assert.ok(
      resultCount > count,
      `Expected more than ${count} products in the search results, but found ${resultCount}.`
    );
  }
);

When(
  "user selects the {int}th product to compare",
  async function (this: CustomWorld, position: number) {
    if (position < 1) {
      throw new Error(`Product position must be a positive number; received ${position}.`);
    }

    const productsPage = new ProductsPage(this.page);
    const index = position - 1;
    const resultCount = await productsPage.getResultCount();
    if (index >= resultCount) {
      throw new Error(
        `Cannot select product ${position}; only ${resultCount} search results are available.`
      );
    }

    const productId = await productsPage.getProductIdAt(index);
    const productName = await productsPage.getProductNameAt(index);
    if (productId === this.scenarioState.selectedProductId) {
      throw new Error("The same product cannot be selected for comparison twice.");
    }
    if (this.scenarioState.comparisonProductId !== undefined) {
      throw new Error("Two products have already been selected for comparison.");
    }

    await productsPage.addToComparison(index);

    if (this.scenarioState.selectedProductId === undefined) {
      this.scenarioState.selectedProductId = productId;
      this.scenarioState.selectedProductName = productName;
    } else {
      this.scenarioState.comparisonProductId = productId;
      this.scenarioState.comparisonProductName = productName;
    }
  }
);

Then(
  "verify that Compare button should be enabled",
  async function (this: CustomWorld) {
    assert.ok(
      await new ProductsPage(this.page).isCompareButtonEnabled(),
      "Expected the Compare button to be enabled after selecting a product."
    );
  }
);

Then(
  "verify that product is displayed to compare",
  async function (this: CustomWorld) {
    if (!this.scenarioState.selectedProductId || !this.scenarioState.selectedProductName) {
      throw new Error("No product has been selected for comparison.");
    }

    const productsPage = new ProductsPage(this.page);
    const expectedProducts = [
      { id: this.scenarioState.selectedProductId, name: this.scenarioState.selectedProductName },
      ...(this.scenarioState.comparisonProductId && this.scenarioState.comparisonProductName
        ? [{ id: this.scenarioState.comparisonProductId, name: this.scenarioState.comparisonProductName }]
        : [])
    ];
    const comparedProductIds = await productsPage.getComparedProductIds();

    for (const product of expectedProducts) {
      assert.ok(
        comparedProductIds.includes(product.id),
        `Expected product "${product.name}" to be listed in the comparison.`
      );
      assert.ok(
        await productsPage.isProductDisplayedInCompareTray(product.name),
        `Expected product "${product.name}" to appear in the comparison tray.`
      );
    }
  }
);

Given(
  "store the current price of the {int}th product",
  async function (this: CustomWorld, position: number) {
    if (position < 1) {
      throw new Error(`Product position must be a positive number; received ${position}.`);
    }

    const productsPage = new ProductsPage(this.page);
    this.scenarioState.selectedProductPrice = await productsPage.getProductPriceAt(position - 1);
    this.scenarioState.selectedProductName = await productsPage.getProductNameAt(position - 1);
  }
);

When(
  "user opens the {int}th product",
  async function (this: CustomWorld, position: number) {
    if (position < 1) {
      throw new Error(`Product position must be a positive number; received ${position}.`);
    }
    if (
      this.scenarioState.selectedProductName === undefined ||
      this.scenarioState.selectedProductPrice === undefined
    ) {
      throw new Error("The selected product details have not been captured.");
    }

    const openedProduct = await new ProductsPage(this.page).openProductAt(position - 1);
    if (openedProduct.name !== this.scenarioState.selectedProductName) {
      throw new Error(`Opened product "${openedProduct.name}" does not match the selected product.`);
    }

    this.page = openedProduct.page;
  }
);