import assert from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { CartPage } from "../pages/cart.page";
import { CustomWorld } from "../support/world";


Given("user opens the cart", async function (this: CustomWorld) {
  await new CartPage(this.page).open();
});

Then(
  "verify the total price with current price of the product on the product page",
  async function (this: CustomWorld) {
    if (this.scenarioState.selectedProductPrice === undefined) {
      throw new Error("The selected product price has not been captured.");
    }

    const cartPage = new CartPage(this.page);
    this.scenarioState.cartTotalBeforeQuantityChange = await cartPage.getTotalAmount();
    assert.ok(
      this.scenarioState.cartTotalBeforeQuantityChange >= this.scenarioState.selectedProductPrice,
      `Expected cart total ${this.scenarioState.cartTotalBeforeQuantityChange} to include product price ${this.scenarioState.selectedProductPrice}.`
    );
  }
);

When("user adds one more quantity", async function (this: CustomWorld) {
  if (this.scenarioState.cartTotalBeforeQuantityChange === undefined) {
    throw new Error("The original cart total has not been captured.");
  }

  const cartPage = new CartPage(this.page);
  await cartPage.increaseQuantityByOne();
  await cartPage.waitForTotalToIncrease(
    this.scenarioState.cartTotalBeforeQuantityChange
  );
  this.scenarioState.cartTotalAfterQuantityChange = await cartPage.getTotalAmount();
});

Then(
  "verify the total quantity to be 2",
  async function (this: CustomWorld) {
    this.scenarioState.cartQuantity = await new CartPage(this.page).getQuantity();
    assert.equal(this.scenarioState.cartQuantity, 2);
  }
);

When("user removes the selected product", async function (this: CustomWorld) {
  await new CartPage(this.page).removeProduct();
});

Then("verify that the cart is empty", async function (this: CustomWorld) {
  assert.ok(await new CartPage(this.page).isEmpty(), "Expected the cart empty state.");
});
