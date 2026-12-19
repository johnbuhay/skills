---
name: Boricua Retro UI
description: Maintain the Puerto Rican retro-futurism visual system, typography, and automatic/manual light-dark theme switching in src/app.css and Svelte components. Use when styling UI components, adjusting color tokens, updating fonts, or modifying responsive layouts.
---

# Boricua Retro UI

Maintain a cohesive **Boricua Retro-Futurism** design language—blending mid-century Puerto Rican poster typography, Old San Juan architectural textures, and neon bioluminescent terminal accents.

## Typography Rules

1. **Display Headers (`--font-display: 'Bebas Neue', sans-serif`):**
   - Use for `h1`, `h2`, `h3`, and large numeric counters (`.count`).
   - Always set `text-transform: uppercase`, `letter-spacing: 0.04em`, and tight `line-height: 1.05`.
2. **UI & Body (`--font-sans: 'Space Grotesk', system-ui, sans-serif`):**
   - Use for descriptions, callouts, and general prose.
3. **Technical & Terminal (`--font-mono: 'JetBrains Mono', monospace`):**
   - Use for CLI commands, badges, agent pills, file tags, SHA-256 digests, and `SKILL.md` modal source views.

## Cultural Color System

Never hardcode hex colors inside component `<style>` blocks or inline styles. Always reference CSS custom properties defined in `src/app.css`:

| Token | Light Mode (San Juan Limestone) | Dark Mode (Bioluminescent Night) | Cultural & Functional Role |
| :--- | :--- | :--- | :--- |
| `--bg-page` | `#f7f4ec` | `#0b101b` | Page canvas with `32px` blueprint grid overlay |
| `--bg-surface` | `#ffffff` | `#131b2e` | Elevated cards, hero container, modal surface |
| `--bg-terminal` | `#141b29` | `#070a12` | High-contrast CLI banner and `SKILL.md` code block |
| `--accent-flamboyan` | `#e03c1f` | `#ff6347` | Primary CTAs, title highlight, modal drop-shadow |
| `--accent-bahia` | `#008f7a` | `#00f5d4` | Copy buttons, trigger left-borders, dark-mode hard shadows |
| `--accent-sol` | `#d99b00` | `#ffbe0b` | Schema/status badges |
| `--border-color` | `#121826` | `#2d3b59` | `2px solid` neo-brutalist framing |

## Light & Dark Mode Architecture

The site supports three theme states (`auto`, `light`, `dark`) stored in `localStorage.getItem('theme')`:
- **`auto` (default):** Removes `data-theme` from `<html>` so `@media (prefers-color-scheme: dark)` controls the palette via `:root:not([data-theme='light'])`.
- **`light` / `dark`:** Sets `document.documentElement.setAttribute('data-theme', next)` to override OS preferences cleanly without flash-of-wrong-theme issues.

## Structural Patterns

- **Hard Offset Shadows:** Cards and hero boxes use `border: 2px solid var(--border-color)` paired with `box-shadow: var(--shadow-offset)` (`4px 4px 0px`). Hover states shift slightly (`transform: translate(-2px, -2px)`).
- **Accessibility:** Modals must include `role="dialog"`, `aria-modal="true"`, Escape key dismissal, and backdrop click-to-close with `stopPropagation()` on the inner dialog.
