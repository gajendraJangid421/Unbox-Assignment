import assert from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { HomePage } from "../pages/home.page";
import { CustomWorld } from "../support/world";


Given("user opens the shopping home page", async function (this: CustomWorld) {
  await new HomePage(this.page).open();
});

Then("user remains on the shopping home page", async function (this: CustomWorld) {
  assert.ok(await new HomePage(this.page).isHomePage());
});

When(
  "user searches for {string} products", async function (this: CustomWorld, product: string) {
    await new HomePage(this.page).search(product);
  }
);

Given("user is on the shopping home page", async function (this: CustomWorld) {
  assert.ok(await new HomePage(this.page).isHomePage());
});