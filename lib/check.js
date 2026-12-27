import { BROWSER_UA, TEST_USER_AGENTS } from "./bots.js";
import { checkRobots } from "./robots.js";

const TIMEOUT_MS = 10000;

async function get(url, ua) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { "user-agent": ua, accept: "text/html,text/plain,*/*" }, redirect: "follow", signal: ctrl.signal });
    const body = (await res.text()).slice(0, 200000);
    return { status: res.status, url: res.url, body, contentType: res.headers.get("content-type") ?? "" };
  } catch (e) {
    return { status: 0, url: String(url), body: "", contentType: "", error: e?.name === "AbortError" ? "timed out" : String(e?.cause?.code || e?.cause?.message || e?.message || "failed") };
  } finally {
    clearTimeout(t);
  }
}

export function looksBlocked(r) {
  if (r.status === 0) return false;
  if ([401, 403, 406, 429, 503].includes(r.status)) return true;
  return /<title>\s*(Just a moment|Attention Required|Access denied)/i.test(r.body.slice(0, 3000));
}

export function normalize(input) {
  let s = input.trim();
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  const u = new URL(s);
  if (!/^https?:$/.test(u.protocol)) throw new Error("only http and https addresses can be checked");
  return u;
}

export async function checkSite(input) {
  const start = normalize(input);
  const browser = await get(start, BROWSER_UA);
  if (browser.status === 0) throw new Error(`couldn't reach ${start.host} (${browser.error})`);
  const page = new URL(browser.url);
  const robotsUrl = new URL("/robots.txt", page.origin);
  const [robotsRes, ...bots] = await Promise.all([
    get(robotsUrl, BROWSER_UA),
    ...Object.values(TEST_USER_AGENTS).map((ua) => get(page, ua)),
  ]);
  const robotsText =
    robotsRes.status === 200 && !/<html|<!doctype/i.test(robotsRes.body.slice(0, 500)) ? robotsRes.body : null;
  return {
    url: page.href,
    browser: { status: browser.status, blocked: looksBlocked(browser) },
    robots: robotsText === null ? null : checkRobots(robotsText),
    firewall: Object.keys(TEST_USER_AGENTS).map((name, i) => ({
      name,
      status: bots[i].status,
      error: bots[i].error,
      blocked: looksBlocked(bots[i]),
    })),
  };
}
