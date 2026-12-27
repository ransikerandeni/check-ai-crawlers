import { test } from "node:test";
import assert from "node:assert/strict";
import { checkRobots, homepageAllowed, parseRobots } from "../lib/robots.js";

const get = (text, bot) => checkRobots(text).find((b) => b.name === bot);

test("no rules means allowed", () => {
  assert.equal(get("", "GPTBot").allowed, true);
});
test("blocked through the * group", () => {
  assert.equal(get("User-agent: *\nDisallow: /", "OAI-SearchBot").allowed, false);
});
test("a bot's own group wins over *", () => {
  const t = "User-agent: *\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /";
  assert.equal(get(t, "OAI-SearchBot").allowed, true);
  assert.equal(get(t, "GPTBot").allowed, false);
});
test("search allowed, training blocked", () => {
  const t = "User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /";
  assert.equal(get(t, "GPTBot").allowed, false);
  assert.equal(get(t, "OAI-SearchBot").allowed, true);
});
test("shared group lines and case", () => {
  const t = "User-agent: gptbot\nUser-agent: ClaudeBot\nDisallow: /";
  assert.equal(get(t, "GPTBot").allowed, false);
  assert.equal(get(t, "ClaudeBot").allowed, false);
  assert.equal(get(t, "PerplexityBot").allowed, true);
});
test("a narrower Disallow doesn't block the homepage", () => {
  assert.equal(get("User-agent: *\nDisallow: /checkout", "PerplexityBot").allowed, true);
});
test("empty Disallow allows everything", () => {
  assert.equal(get("User-agent: *\nDisallow:", "PerplexityBot").allowed, true);
});
test("longer Allow beats shorter Disallow", () => {
  const g = parseRobots("User-agent: *\nDisallow: /\nAllow: /$");
  assert.equal(homepageAllowed(g, "GPTBot").allowed, true);
});
test("comments are ignored", () => {
  assert.equal(get("User-agent: * # all\nDisallow: / # none", "GPTBot").allowed, false);
});
