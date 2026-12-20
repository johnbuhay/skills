---
name: neo-cassette-ui
description: Design system and frontend architecture for a personal open-source skills directory inspired by skills.sh with a 1980s Neo-Cassette Minimalism aesthetic.
---

# Neo-Cassette Minimalism Design System

## Core Aesthetic & Audience
- **Vibe:** Sleek, minimal developer utility with subtle, tactile 1980s hardware nostalgia (Braun electronics, Sony Walkman, early Macintosh, arcade cabinets).
- **Target Audience:** Developers and builders with a slight skew toward users born in the 1980s (appreciates crisp terminal typography, mechanical feedback, zero bloat).
- **Color Ratio Rule:** 75%+ flat neutrals (`--bg-canvas`, `--bg-surface`), 15% primary/secondary accents (`--accent-teal`, `--accent-purple`), 5–10% high-energy CTA/alerts (`--accent-pink`).

## Color Tokens (Dark Mode Default + Light Mode)
Always use CSS custom properties; never hardcode hex values.
- **Dark Mode (`[data-theme="dark"]`):**
  - `--bg-canvas: #0D0D0F`, `--bg-surface: #16161A`, `--bg-surface-hover: #1E1E24`
  - `--border-subtle: #27272E`, `--border-strong: #3F3F46`
  - `--text-primary: #FAFAFA`, `--text-secondary: #A1A1AA`, `--text-muted: #71717A`
  - `--accent-teal: #00F0D0` (active states, CLI prompts, links)
  - `--accent-purple: #9D4EDD` (ambient glows, topic tags)
  - `--accent-pink: #FF2A85` (primary CTAs, "HOT" badges, active focus)
- **Light Mode (`:root`):**
  - `--bg-canvas: #FFFFFF`, `--bg-surface: #F4F4F6`, `--bg-surface-hover: #ECECF0`
  - `--border-subtle: #E2E2E8`, `--border-strong: #16161A`
  - `--text-primary: #0D0D0F`, `--text-secondary: #52525B`, `--text-muted: #71717A`
  - `--accent-teal: #00A896`, `--accent-purple: #7B2CBF`, `--accent-pink: #E60067`

## Typography
- **Headings & UI:** System geometric sans-serif stack (`'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif`) at weights 600–700 with `-0.03em` tracking.
- **Code, CLI, Counters & Metadata:** Monospace stack (`'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, monospace`) with `font-variant-numeric: tabular-nums`.

## Component & Micro-Interaction Rules
1. **Mechanical Buttons:** Use crisp 1px borders. On Light Mode, apply hard offset shadows (`3px 3px 0px #0D0D0F`) that depress (`translate(2px, 2px)`) on `:active`. On Dark Mode, use subtle `--accent-teal` or `--accent-pink` rim glows on hover.
2. **CLI Tape-Deck Box:** Render install commands inside a high-contrast terminal frame with a blinking block cursor (`█`) in `--accent-teal` and a one-click copy button that flashes `COPIED!` in `--accent-pink`.
3. **Leaderboard Rows:** High-density rows separated by `1px solid var(--border-subtle)`. On hover, illuminate a `2px` left border in `--accent-teal` and shift background to `--bg-surface-hover`.
4. **CRT Scanline Overlay:** Subtle `repeating-linear-gradient` scanlines (`opacity: 0.03`) inside hero banners or modals only—never over long-form body text.
5. **Skill Detail Drawer/Modal:** Clicking any skill row opens a tactile inspection modal showing the file tree (`SKILL.md`, scripts, references), exact `npx skills add johnbuhay/skills --skill <name>` command, and rendered `SKILL.md` contents.
