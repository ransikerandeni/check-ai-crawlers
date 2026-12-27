import { AI_BOTS } from "./bots.js";

/** Split robots.txt into groups of user agents and their rules. */
export function parseRobots(text) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    if (!line) continue;
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    const val = line.slice(i + 1).trim();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) {
        cur = { agents: [], rules: [] };
        groups.push(cur);
      }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === "allow" || key === "disallow")) cur.rules.push({ type: key, path: val });
    }
  }
  return groups;
}

/**
 * Whether robots.txt lets a bot fetch "/" (the homepage), using the most specific matching group
 * and the longest matching rule, as RFC 9309 describes. Returns { allowed, group } where group is
 * the agent line that applied ("*" or the bot's own name) or null when nothing applied.
 */
export function homepageAllowed(groups, botName) {
  const name = botName.toLowerCase();
  const own = groups.filter((g) => g.agents.includes(name));
  const any = groups.filter((g) => g.agents.includes("*"));
  const use = own.length ? own : any;
  if (!use.length) return { allowed: true, group: null };
  const rules = use.flatMap((g) => g.rules).filter((r) => r.path !== "" && "/".startsWith(r.path.replace(/\*$/, "").replace(/\$$/, "")));
  // A Disallow with an empty path allows everything, so it is ignored above.
  let best = null;
  for (const r of rules) {
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.type === "allow")) best = r;
  }
  return { allowed: !best || best.type === "allow", group: own.length ? botName : "*" };
}

export function checkRobots(text) {
  const groups = parseRobots(text);
  return AI_BOTS.map((b) => ({ ...b, ...homepageAllowed(groups, b.name) }));
}
