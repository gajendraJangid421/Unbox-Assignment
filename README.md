# Playwright + TypeScript + Cucumber Assignment

This project uses Cucumber.js Gherkin scenarios and Playwright for browser automation. It covers guest access, product search and comparison, cart totals, quantity changes, and cart removal on Flipkart.

Use Node.js 20.12 or newer for built-in `.env` loading.

## Continuous integration

GitHub Actions runs the TypeScript type check and Cucumber scenarios on pushes, pull requests, and manual dispatches. The workflow installs Chromium and uploads the generated Allure report as a downloadable artifact when available.

## Setup

```sh
npm install
npx playwright install chromium firefox
Copy-Item .env.example .env
```

`npm test` loads configuration from `.env`. Update `BASE_URL`, `BROWSER`, `HEADLESS`, or `PARALLEL` there as needed. The runner supports Chromium and Firefox.

## Run and report

```sh
npm test
npm run typecheck
npm run clean
npm run report:generate
npm run report:open
```

To run the scenarios with Firefox:

```powershell
$env:BROWSER = "firefox"
npm test
Remove-Item Env:BROWSER
```

The Allure Cucumber formatter writes test results to `allure-results`. The test commands clear old results before starting; `npm run report:generate` generates the HTML report, then clears `allure-results`.

`npm run clean` removes generated reports, screenshots, traces, and Playwright cache directories.

## Project layout

- `src/features`: Gherkin scenarios
- `src/step-definitions`: Cucumber step logic
- `src/pages`: Page Object Model classes for the demo and shopping flows
- `src/support`: Cucumber World and browser lifecycle hooks
- `src/runner`: Runner that executes the scenarios for configured browsers

Set `BROWSER=firefox` or `BROWSER=chromium` in `.env` to select the browser. Set `HEADLESS=false` to show the browser and `PARALLEL` to control Cucumber worker count.
