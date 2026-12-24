# johnbuhay / skills

A static SvelteKit directory showcasing reusable AI agent skills from [`johnbuhay/agent-skills`](https://github.com/johnbuhay/agent-skills).

## How skills reach the site

The page loads `https://johnbuhay.github.io/agent-skills/catalog.json` in the browser. `agent-skills`
publishes that file with each release, so a new release appears without rebuilding this site
(GitHub Pages may cache it for about 10 minutes). A skill's `SKILL.md` is fetched from
`raw.githubusercontent.com` only when the skill is opened, using the commit-pinned link in the catalog.

## Local Development

```bash
npm install
npm run dev
```

The dev server proxies `/agent-skills/` to the published catalog.

## Deploy

Pushes to `main` build and deploy the site. **Deploy Skills Directory to GitHub Pages** can also be run by hand.
