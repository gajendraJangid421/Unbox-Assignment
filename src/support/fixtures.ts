import type { Browser, Page } from "playwright";
import { HomePage } from "../pages/home.page";
import { LoginPage } from "../pages/login.page";
import { CustomWorld } from "./world";

export async function createScenarioFixture(
  world: CustomWorld,
  browser: Browser
): Promise<void> {
  world.browser = browser;
  world.context = await browser.newContext({
    viewport: { width: 1500, height: 800 }
  });
  world.page = await world.context.newPage();

  await new HomePage(world.page).open();
  await new LoginPage(world.page).skipIfPrompted();
}

export async function retryIfSomethingWentWrong(page: Page): Promise<void> {
  const errorMessage = page.getByText(/Something went wrong/i).first();
  if (!(await errorMessage.isVisible())) {
    return;
  }

  const retryButton = page.getByText("Retry", { exact: true }).first();
  await retryButton.click();
  await errorMessage.waitFor({ state: "hidden", timeout: 10_000 });
}
