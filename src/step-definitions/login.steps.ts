import { When, Then } from "@cucumber/cucumber";
import { LoginPage } from "../pages/login.page";
import { CustomWorld } from "../support/world";
import assert from "node:assert";

When("user skips login", async function (this: CustomWorld) {
  await new LoginPage(this.page).skipIfPrompted();
});

When("user clicks on Login button", async function (this: CustomWorld) {
  await new LoginPage(this.page).clickLoginButton();
});

Then("verify that user is redirected to login page", async function (this: CustomWorld) {
  assert.ok(await new LoginPage(this.page).isLoginPage());
});