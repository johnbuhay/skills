# AGENTS.md — johnbuhay/skills

Instructions for AI coding agents working in the `johnbuhay/skills` repository.

## Session Initialization

- Read `handoff.md` when starting work in this repository.
- Review the available skills under `.agents/skills/`.
- Read each relevant `SKILL.md` before analyzing, reviewing, planning, or modifying its domain.
- For a comprehensive project assessment, read all repository-local skills.

## Project Purpose & Architecture

`johnbuhay/skills` is a static SvelteKit web directory that showcases reusable AI agent skills published by [`johnbuhay/agent-skills`](https://github.com/johnbuhay/agent-skills).

- **Runtime & Tooling:** Node.js 22+, TypeScript, ECMAScript Modules (`"type": "module"`), Vite, and SvelteKit with Svelte 5 Runes (`$state`, `$derived`).
- **Build Target:** Static HTML/CSS/JS via `@sveltejs/adapter-static` deployed to GitHub Pages under the `/skills` subpath (`https://johnbuhay.github.io/skills`).
- **Data Pipeline:** `src/lib/catalog.ts` fetches `/agent-skills/catalog.json` in the browser. `johnbuhay/agent-skills` publishes it to GitHub Pages with each release, so releases do not rebuild this site.

## Repository Map

```text
johnbuhay/skills/
├── .github/workflows/
│   └── deploy-site.yml              # Builds and deploys on push to main
├── .agents/skills/                  # Project-local agent skills for maintaining this repo
│   ├── boricua-retro-ui/SKILL.md
│   ├── discovery-index-sync/SKILL.md
│   └── sveltekit-gh-pages/SKILL.md
├── src/
│   ├── app.html                     # Google Fonts (Bebas Neue, Space Grotesk, JetBrains Mono)
│   ├── app.css                      # Boricua Retro-Futurism design tokens & responsive layout
│   ├── lib/catalog.ts               # Loads and normalizes the skill catalog
│   └── routes/
│       ├── +layout.ts               # Enables static prerendering (`export const prerender = true`)
│       ├── +layout.svelte           # Global stylesheet entry
│       └── +page.svelte             # Directory UI: hero CLI box, search filter, cards, modal
├── package.json
├── svelte.config.js                 # Static adapter & `BASE_PATH` configuration
├── tsconfig.json
└── vite.config.ts
```

## Core Conventions & Guardrails

1. **Pure ESM & Native Node TypeScript:**
   - Keep `"type": "module"` in `package.json`.
2. **Svelte 5 Runes Only:**
   - Use `$state`, `$derived`, `$props`, and `{@render children()}`. Do not introduce legacy Svelte 4 `$:` reactive statements or `export let` props.
   - Ensure interactive modal backdrops and keyboard handlers maintain proper ARIA roles (`role="dialog"`, `aria-modal="true"`, Escape-to-close).
3. **The catalog is loaded at view time:**
   - Do not add a build step that bakes skills into the site; that would bring back a rebuild per release.
4. **Boricua Retro-Futurism Aesthetic & Dual Theme Support:**
   - Preserve the font pairing: `Bebas Neue` (uppercase display headings), `Space Grotesk` (body/UI), and `JetBrains Mono` (CLI, badges, code, digests).
   - Every visual change must work in both light mode (`#f7f4ec` limestone base, `#e03c1f` Flamboyán coral, `#008f7a` Bahía teal, `#d99b00` Sol gold) and dark mode (`#0b101b` adoquines night, `#00f5d4` bioluminescent cyan shadows/accents, `#ff6347` coral), respecting both `@media (prefers-color-scheme: dark)` and `:root[data-theme]`.
5. **Subpath Safety (`BASE_PATH`):**
   - Always account for `BASE_PATH=/skills` in production builds. Never hardcode root-relative asset URLs without SvelteKit's `$app/paths` (`base`) helper.

## Available Project Skills

Each skill lives at `.agents/skills/<name>/SKILL.md` and covers the following topics.

- **`boricua-retro-ui`**: Editing CSS tokens, typography, layout components, or light/dark theme behavior.
- **`discovery-index-sync`**: Updating `src/lib/catalog.ts`, the `catalog.json` shape, or skill metadata extraction.
- **`sveltekit-gh-pages`**: Modifying `svelte.config.js`, prerendering rules, or `.github/workflows/deploy-site.yml`.

## Verification Checklist

Before finishing any change:
- Run `npm run dev` and confirm the skills load.
- Run `npm run build` with `BASE_PATH=/skills` to confirm `@sveltejs/adapter-static` prerenders `build/` with zero warnings or errors.
