# check-ai-crawlers

Check whether ChatGPT, Claude and Perplexity can read a website, from the command line.

Many sites allow AI crawlers in `robots.txt` but turn them away at the firewall or CDN, so the site owner never finds out. This tool checks both:

1. **robots.txt:** what the file allows for each AI crawler, using the most specific group and the longest matching rule.
2. **Firewall:** whether the homepage turns away requests sent with the GPTBot, ClaudeBot and PerplexityBot user agents, compared with a normal browser visit.

No dependencies. Needs Node 18 or newer.

## Usage

Run it straight from GitHub:

```sh
npx github:ransikerandeni/check-ai-crawlers example.com
```

Or clone the repo and run it with Node:

```sh
git clone https://github.com/ransikerandeni/check-ai-crawlers.git
cd check-ai-crawlers
node bin/check-ai-crawlers.js example.com
```

Check several sites, or get JSON:

```sh
node bin/check-ai-crawlers.js example.com another-site.com
node bin/check-ai-crawlers.js example.com --json
```

Example output:

```
https://example.com/

  robots.txt
    ✓ OAI-SearchBot      ChatGPT search
    ✗ GPTBot             training  (blocked by the rule for GPTBot)
    ✓ PerplexityBot      Perplexity search
    ...

  Firewall (a request sent with each crawler's user agent)
    ✓ GPTBot             got through (HTTP 200)
    ✗ ClaudeBot          turned away (HTTP 403)
    ✓ PerplexityBot      got through (HTTP 200)
```

The exit code is `0` when nothing is blocked and `2` when an AI search crawler is blocked in robots.txt or any test request is turned away, so you can use it in CI.

## Search crawlers and training crawlers

| Name | Owner | Used for |
| --- | --- | --- |
| `OAI-SearchBot` | OpenAI | ChatGPT search |
| `ChatGPT-User` | OpenAI | ChatGPT opening a page a user asked about |
| `GPTBot` | OpenAI | Training |
| `Claude-SearchBot` | Anthropic | Claude search |
| `Claude-User` | Anthropic | Claude opening a page a user asked about |
| `ClaudeBot` | Anthropic | Training |
| `PerplexityBot` | Perplexity | Perplexity search |
| `Google-Extended` | Google | Gemini training (a robots.txt token, not a crawler) |
| `Applebot-Extended` | Apple | Apple AI training (a robots.txt token, not a crawler) |
| `CCBot` | Common Crawl | Training datasets |

Blocking training crawlers while allowing search crawlers is a common choice: you stay in AI answers but keep your pages out of training.

## Limits

- The firewall test sends the crawlers' user agents from your own network. Real crawlers come from their owners' published IP ranges, and some firewalls let verified crawlers through by address. So a block here means the crawler **may** be blocked. Check your firewall or CDN's bot settings to confirm.
- Only the homepage is tested. A rule like `Disallow: /blog` won't show up as a block.
- robots.txt is a request, not a lock. OpenAI and Perplexity say their user-triggered fetchers may not follow it.

## Full report

For a full report with copy-and-paste fixes for WordPress, Shopify, Wix, Squarespace and other site builders, use the free check at [aivisibilitypack.com](https://aivisibilitypack.com).

## Tests

```sh
npm test
```

## License

MIT
