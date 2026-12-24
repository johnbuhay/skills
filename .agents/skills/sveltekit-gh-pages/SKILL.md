---
name: SvelteKit GitHub Pages
description: Configure static SvelteKit prerendering, subpath routing, and GitHub Actions deployments to GitHub Pages. Use when editing svelte.config.js, +layout.ts, or .github/workflows/deploy-site.yml.
---

# SvelteKit GitHub Pages

Ensure `johnbuhay/skills` builds as a zero-server static bundle and deploys reliably to `https://johnbuhay.github.io/skills`.

## Static Adapter & Subpath Rules

1. **Prerendering:**
   - `src/routes/+layout.ts` must export `export const prerender = true;`.
   - `svelte.config.js` must use `@sveltejs/adapter-static` with `fallback: '404.html'` and `strict: true`.
2. **Subpath Base (`BASE_PATH`):**
   - GitHub Project Pages serve from `/<repo-name>` (`/skills`).
   - `svelte.config.js` reads `paths: { base: process.env.BASE_PATH || '' }`.
   - Local development (`npm run dev`) runs at `/` (`BASE_PATH` unset), while CI sets `BASE_PATH: /skills`.
   - If adding internal links or static assets in `static/`, prefix them with `base` imported from `$app/paths`.

## CI/CD Triggers

`.github/workflows/deploy-site.yml` runs on:
1. **`push` to `main`:** deploys site code or styling updates.
2. **`workflow_dispatch`:** manual rebuild.

Skill releases need no trigger: the page loads the catalog at view time.

## Security & Permissions

- Keep workflow permissions minimal: `contents: read`, `pages: write`, `id-token: write`.
- Use `concurrency: { group: pages, cancel-in-progress: false }` so active deployments are never interrupted mid-flight.
