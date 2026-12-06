require("tsx/cjs");
require("node:process").loadEnvFile();

const { featureFiles } = require("./src/runner/runner.ts");

module.exports = {
  default: {
    requireModule: ["tsx/cjs"],
    require: ["src/support/**/*.ts", "src/step-definitions/**/*.ts"],
    paths: featureFiles,
    parallel: Number(process.env.PARALLEL || 1),
    format: ["summary", "allure-cucumberjs/reporter"]
  }
};
