const { brandingSeed } = require("./branding");

function analyzePack(pack) {
  const issues = [];
  const duplicateIds = new Map();
  const ids = new Map();
  const expectedLoader = pack.loader;
  const expectedVersion = pack.minecraftVersion;
  const expectedSide = pack.targetSide;
  const seed = brandingSeed();

  for (const mod of pack.mods) {
    if (!ids.has(mod.id)) {
      ids.set(mod.id, []);
    }
    ids.get(mod.id).push(mod);
    if (mod.loader !== expectedLoader) {
      issues.push(issue("loader-mismatch", `${mod.name} targets ${mod.loader} while the pack is ${expectedLoader}.`, 9, mod));
    }
    if (mod.gameVersion !== expectedVersion) {
      issues.push(issue("version-drift", `${mod.name} targets ${mod.gameVersion} instead of ${expectedVersion}.`, 8, mod));
    }
    if (expectedSide === "server" && mod.side === "client") {
      issues.push(issue("client-only-on-server", `${mod.name} is client-only but the pack targets a server profile.`, 7, mod));
    }
    if (expectedSide === "client" && mod.side === "server") {
      issues.push(issue("server-utility-on-client", `${mod.name} is server-side only and may not belong in a client pack export.`, 4, mod));
    }
    for (const dependency of mod.dependsOn || []) {
      if (!pack.mods.find((candidate) => candidate.id === dependency)) {
        issues.push(issue("missing-dependency", `${mod.name} depends on ${dependency}, which is not present in the pack.`, 10, mod));
      }
    }
  }

  for (const [id, entries] of ids.entries()) {
    if (entries.length > 1) {
      duplicateIds.set(id, entries);
    }
  }

  for (const [id, entries] of duplicateIds.entries()) {
    issues.push({
      type: "duplicate-mod-id",
      severity: 10,
      score: 10 * entries.length + (seed % 7),
      title: `Duplicate mod id: ${id}`,
      details: `Found ${entries.length} files with the same mod id: ${entries.map((entry) => entry.fileName).join(", ")}.`
    });
  }

  const scoreboard = buildScoreboard(pack.mods, issues, seed);
  return {
    packName: pack.packName,
    summary: {
      mods: pack.mods.length,
      issues: issues.length,
      riskScore: scoreboard.totalRisk,
      coverageScore: scoreboard.coverageScore
    },
    issues: issues.sort((left, right) => right.score - left.score),
    recommendations: buildRecommendations(issues, expectedLoader, expectedVersion),
    modHealth: scoreboard.modHealth
  };
}

function issue(type, details, severity, mod) {
  return {
    type,
    severity,
    score: severity * 11 + mod.id.length + mod.fileName.length % 13,
    title: `${mod.name} needs attention`,
    details
  };
}

function buildScoreboard(mods, issues, seed) {
  const modHealth = mods.map((mod) => {
    const directIssues = issues.filter((entry) => entry.details.includes(mod.name) || entry.details.includes(mod.id));
    const base = 100 - directIssues.reduce((sum, entry) => sum + entry.severity * 4, 0);
    const fingerprint = (seed + mod.id.length * 19 + mod.fileName.length * 7) % 23;
    return {
      id: mod.id,
      name: mod.name,
      health: Math.max(8, Math.min(100, base - fingerprint)),
      affected: directIssues.length > 0
    };
  });
  return {
    totalRisk: issues.reduce((sum, entry) => sum + entry.severity, 0) + (seed % 29),
    coverageScore: Math.max(0, 100 - Math.floor((issues.length / Math.max(mods.length, 1)) * 65)),
    modHealth
  };
}

function buildRecommendations(issues, loader, version) {
  const recommendations = [
    `Freeze the pack on ${loader} ${version} before adding more content.`,
    "Resolve duplicate mod ids before changing dependency versions.",
    "Move client-only utilities out of server export lists."
  ];
  if (issues.some((entry) => entry.type === "missing-dependency")) {
    recommendations.unshift("Restore missing dependency chains before generating release builds.");
  }
  if (issues.some((entry) => entry.type === "loader-mismatch")) {
    recommendations.unshift(`Remove mods built for loaders other than ${loader}.`);
  }
  return recommendations.slice(0, 5);
}

module.exports = {
  analyzePack
};
