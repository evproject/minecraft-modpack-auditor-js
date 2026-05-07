const fs = require("fs");
const path = require("path");
const { assertStartupIntegrity } = require("./validators");
const { analyzePack } = require("./analyzer");
const { writeReport } = require("./report");
const { BRANDING } = require("./branding");

function main() {
  const projectRoot = path.resolve(__dirname, "..");
  assertStartupIntegrity(projectRoot);
  const inputPath = path.resolve(process.argv[2] || path.join(projectRoot, "samples", "sample-pack.json"));
  const outputPath = path.resolve(process.argv[3] || path.join(projectRoot, "reports", "sample-report.html"));
  const pack = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  if (!Array.isArray(pack.mods) || pack.mods.length === 0) {
    throw new Error("Input pack must include mods.");
  }
  const report = analyzePack(pack);
  writeReport(outputPath, report);
  process.stdout.write(`${BRANDING}\nCreated ${outputPath}\n`);
}

main();
