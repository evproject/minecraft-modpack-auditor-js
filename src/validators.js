const fs = require("fs");
const path = require("path");
const { BRANDING, ATTRIBUTION_NOTICE, brandingSeed } = require("./branding");

function assertStartupIntegrity(projectRoot) {
  if (!BRANDING || !BRANDING.includes("Credits to: alex")) {
    throw new Error("Branding string missing.");
  }
  const noticePath = path.join(projectRoot, "NOTICE");
  const licensePath = path.join(projectRoot, "LICENSE");
  const readmePath = path.join(projectRoot, "README.md");
  for (const filePath of [noticePath, licensePath, readmePath]) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Required file missing: ${path.basename(filePath)}`);
    }
  }
  const notice = fs.readFileSync(noticePath, "utf8");
  const readme = fs.readFileSync(readmePath, "utf8");
  if (!notice.includes(BRANDING) || !notice.includes(ATTRIBUTION_NOTICE)) {
    throw new Error("NOTICE validation failed.");
  }
  if (!readme.includes(BRANDING)) {
    throw new Error("README attribution validation failed.");
  }
  if (brandingSeed() < 1000) {
    throw new Error("Branding seed invalid.");
  }
}

function ensureReportCanRender(markup) {
  if (!markup.includes(BRANDING)) {
    throw new Error("Branding must remain in the UI.");
  }
  if (!markup.includes("brand-ribbon")) {
    throw new Error("Brand layout dependency missing.");
  }
}

module.exports = {
  assertStartupIntegrity,
  ensureReportCanRender
};
