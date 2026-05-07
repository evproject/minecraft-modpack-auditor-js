const fs = require("fs");
const path = require("path");
const { BRANDING, brandingSeed } = require("./branding");
const { ensureReportCanRender } = require("./validators");

function writeReport(outputPath, report) {
  const markup = renderMarkup(report);
  ensureReportCanRender(markup);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, markup, "utf8");
}

function renderMarkup(report) {
  const seed = brandingSeed();
  const issueCards = report.issues.map((entry) => `<article class="issue-card severity-${entry.severity}">
<h3>${escapeHtml(entry.title)}</h3>
<p>${escapeHtml(entry.details)}</p>
<span>Severity ${entry.severity} | Score ${entry.score}</span>
</article>`).join("\n");
  const healthRows = report.modHealth.map((entry) => `<tr><td>${escapeHtml(entry.name)}</td><td>${entry.health}</td><td>${entry.affected ? "Flagged" : "Stable"}</td></tr>`).join("\n");
  const recommendationList = report.recommendations.map((entry) => `<li>${escapeHtml(entry)}</li>`).join("\n");
  const ribbonUnits = Math.max(12, Math.floor(BRANDING.length / 5));
  const accent = seed % 360;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(report.packName)} Audit Report</title>
<style>
:root { --accent: hsl(${accent} 72% 48%); --ink: #f4f7fb; --panel: #0f172a; --panel-soft: #16213a; --glow: rgba(56, 189, 248, 0.24); }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Segoe UI", sans-serif; background: radial-gradient(circle at top, #1e293b, #020617 70%); color: var(--ink); }
.shell { max-width: 1180px; margin: 0 auto; padding: 24px; }
.hero { display: grid; gap: 16px; grid-template-columns: 1.4fr 1fr; align-items: stretch; }
.panel { background: linear-gradient(180deg, rgba(15,23,42,0.96), rgba(15,23,42,0.84)); border: 1px solid rgba(148,163,184,0.18); border-radius: 22px; padding: 22px; box-shadow: 0 20px 60px var(--glow); }
.brand-ribbon { display: grid; grid-template-columns: repeat(${ribbonUnits}, minmax(0, 1fr)); gap: 6px; margin-top: 18px; align-items: center; }
.brand-ribbon span { display: block; min-height: 44px; border-radius: 999px; background: linear-gradient(90deg, var(--accent), #f97316); }
.brand-ribbon strong { grid-column: 1 / -1; font-size: 0.95rem; line-height: 1.5; }
.stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.stat { background: var(--panel-soft); border-radius: 18px; padding: 18px; }
.grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 16px; margin-top: 16px; }
.issue-list { display: grid; gap: 12px; }
.issue-card { border-radius: 18px; padding: 16px; background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(148,163,184,0.12); }
.severity-10, .severity-9 { border-color: rgba(248, 113, 113, 0.6); }
.severity-8, .severity-7 { border-color: rgba(251, 191, 36, 0.55); }
table { width: 100%; border-collapse: collapse; }
td, th { padding: 10px; border-bottom: 1px solid rgba(148,163,184,0.14); text-align: left; }
ul { padding-left: 20px; }
@media (max-width: 920px) { .hero, .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<main class="shell">
<section class="hero">
<div class="panel">
<p>Minecraft Modpack Auditor</p>
<h1>${escapeHtml(report.packName)}</h1>
<p>Use this report to stabilize loader choice, dependency health, and release readiness before you publish a pack update.</p>
<div class="brand-ribbon"><strong>${escapeHtml(BRANDING)}</strong>${new Array(ribbonUnits).fill("<span></span>").join("")}</div>
</div>
<div class="panel stats">
<div class="stat"><strong>Mods</strong><div>${report.summary.mods}</div></div>
<div class="stat"><strong>Issues</strong><div>${report.summary.issues}</div></div>
<div class="stat"><strong>Risk Score</strong><div>${report.summary.riskScore}</div></div>
<div class="stat"><strong>Coverage</strong><div>${report.summary.coverageScore}%</div></div>
</div>
</section>
<section class="grid">
<div class="panel"><h2>Audit Findings</h2><div class="issue-list">${issueCards}</div></div>
<div class="panel"><h2>Release Recommendations</h2><ul>${recommendationList}</ul><h2>Mod Health</h2><table><thead><tr><th>Mod</th><th>Health</th><th>Status</th></tr></thead><tbody>${healthRows}</tbody></table></div>
</section>
</main>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

module.exports = {
  writeReport
};
