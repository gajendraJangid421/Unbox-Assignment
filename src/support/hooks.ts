import {
  After,
  AfterAll,
  AfterStep,
  Before,
  BeforeAll,
  BeforeStep,
  setDefaultTimeout,
} from "@cucumber/cucumber";
import { chromium, firefox, type Browser } from "playwright";
import { CustomWorld } from "./world";
import { createScenarioFixture, retryIfSomethingWentWrong } from "./fixtures";

setDefaultTimeout(30_000);

let browser: Browser | undefined;

BeforeAll(async function () {
  const browserName = process.env.BROWSER ?? "chromium";
  if (browserName !== "chromium" && browserName !== "firefox") {
    throw new Error(`Unsupported browser "${browserName}". Use chromium or firefox.`);
  }

  const browserType = browserName === "chromium" ? chromium : firefox;
  browser = await browserType.launch({
    headless: process.env.HEADLESS !== "false"
  });
});

Before(async function (this: CustomWorld) {
  if (!browser) {
    throw new Error("Browser has not been initialized.");
  }

  await createScenarioFixture(this, browser);
});

BeforeStep(async function (this: CustomWorld) {
  if (!this.page || this.page.isClosed()) {
    return;
  }

  await retryIfSomethingWentWrong(this.page);
});

AfterStep(async function (this: CustomWorld) {
  if (!this.page || this.page.isClosed()) {
    return;
  }

  const screenshot = await this.page.screenshot({ fullPage: true });
  this.attach(screenshot, "image/png");
});

After(async function (this: CustomWorld) {
  if (this.context) {
    await this.context.close();
  }
});

AfterAll(async function () {
  await browser?.close();
  browser = undefined;
});
