# ScorpSplit

Calculate exact 2026 LLC vs S-Corp self-employment tax savings, IRS reasonable W-2 salary split, QBI impact, 50-state S-Corp surtaxes, and Q1-Q4 estimates.

**Live Web App:** [https://scorpsplit.com/](https://scorpsplit.com/)

## Key Highlights
- **Free & Browser-First**: Runs directly in the browser with zero signup required.
- **Fast Edge Delivery**: Built with Astro static generation and Cloudflare Workers.
- **Read-Only MCP Server**: Exposes a public Streamable HTTP Model Context Protocol endpoint at `https://scorpsplit.com/mcp` (server card: `https://scorpsplit.com/mcp/server-card`).
- **Multilingual Coverage**: Includes localized routes (`/es/`).

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Configuration
Copy `wrangler.toml` / `wrangler.jsonc` placeholders (`YOUR_CLOUDFLARE_ACCOUNT_ID`, `YOUR_D1_DATABASE_ID`) to your own Cloudflare account before deploying.

---
Website: https://scorpsplit.com/
