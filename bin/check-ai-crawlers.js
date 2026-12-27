#!/usr/bin/env node
import { checkSite } from "../lib/check.js";

const args = process.argv.slice(2);
const json = args.includes("--json");
const sites = args.filter((a) => !a.startsWith("--"));

if (!sites.length || args.includes("--help") || args.includes("-h")) {
  console.log(`Usage: check-ai-crawlers <site> [more sites] [--json]

Checks whether ChatGPT, Claude and Perplexity can read a website:
  1. what robots.txt allows for each AI crawler
  2. whether the site turns away requests sent with AI crawler user agents

Example: node bin/check-ai-crawlers.js example.com`);
  process.exit(sites.length ? 0 : 1);
}

const mark = (ok) => (ok ? "✓" : "✗");
let failed = false;

for (const site of sites) {
  let r;
  try {
    r = await checkSite(site);
  } catch (e) {
    console.error(`${site}: ${e.message}`);
    failed = true;
    continue;
  }
  if (json) {
    console.log(JSON.stringify(r, null, 2));
    continue;
  }
  console.log(`\n${r.url}`);
  if (r.browser.blocked) console.log(`  A normal browser visit was turned away too (HTTP ${r.browser.status}).`);

  console.log("\n  robots.txt");
  if (!r.robots) console.log("    No robots.txt found, so every crawler is allowed by default.");
  else
    for (const b of r.robots)
      console.log(`    ${mark(b.allowed)} ${b.name.padEnd(18)} ${b.use}${b.allowed ? "" : `  (blocked by the ${b.group === "*" ? "User-agent: * group" : "rule for " + b.name})`}`);

  console.log("\n  Firewall (a request sent with each crawler's user agent)");
  for (const f of r.firewall) {
    const what = f.status === 0 ? `couldn't connect (${f.error})` : f.blocked ? `turned away (HTTP ${f.status})` : `got through (HTTP ${f.status})`;
    console.log(`    ${f.status === 0 ? "?" : mark(!f.blocked)} ${f.name.padEnd(18)} ${what}`);
  }
  const blockedSearch = (r.robots ?? []).filter((b) => b.kind === "search" && !b.allowed);
  const fw = r.firewall.filter((f) => f.blocked);
  if (blockedSearch.length || fw.length) failed = true;
  if (fw.length && !r.browser.blocked)
    console.log(
      "\n  Note: this test runs from your own network, not from the crawlers' real addresses. Some firewalls let\n  verified crawlers through by address, so a block here means \"may be blocked\". Check your firewall's bot settings.",
    );
}
console.log("\nFull report with the fixes for your site builder: https://aivisibilitypack.com");
process.exit(failed ? 2 : 0);
