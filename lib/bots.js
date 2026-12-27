// AI crawlers and what their owners say they are for.
// "search" crawlers fetch pages so an assistant can find, quote and link your site.
// "training" names collect pages to train models (some are robots.txt tokens only, not crawlers).
export const AI_BOTS = [
  { name: "OAI-SearchBot", owner: "OpenAI", use: "ChatGPT search", kind: "search" },
  { name: "ChatGPT-User", owner: "OpenAI", use: "ChatGPT opening a page a user asked about", kind: "search" },
  { name: "GPTBot", owner: "OpenAI", use: "training", kind: "training" },
  { name: "Claude-SearchBot", owner: "Anthropic", use: "Claude search", kind: "search" },
  { name: "Claude-User", owner: "Anthropic", use: "Claude opening a page a user asked about", kind: "search" },
  { name: "ClaudeBot", owner: "Anthropic", use: "training", kind: "training" },
  { name: "PerplexityBot", owner: "Perplexity", use: "Perplexity search", kind: "search" },
  { name: "Google-Extended", owner: "Google", use: "Gemini training (robots.txt token)", kind: "training" },
  { name: "Applebot-Extended", owner: "Apple", use: "Apple AI training (robots.txt token)", kind: "training" },
  { name: "CCBot", owner: "Common Crawl", use: "training datasets", kind: "training" },
];

// User agents sent to test whether a firewall turns AI crawlers away.
export const TEST_USER_AGENTS = {
  GPTBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  ClaudeBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  PerplexityBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
};

export const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 (compatible; check-ai-crawlers)";
