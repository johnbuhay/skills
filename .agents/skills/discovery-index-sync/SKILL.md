---
name: discovery-index-sync
description: Load and normalize the skill catalog that johnbuhay/agent-skills publishes. Use when modifying src/lib/catalog.ts, changing the catalog URL or shape, or parsing new SKILL.md metadata fields.
---

# Discovery Index Sync

Keep `src/lib/catalog.ts` aligned with `scripts/build-discovery-index.mjs` in `johnbuhay/agent-skills`, which writes `catalog.json`.

## Upstream Data Contract

```json
{
  "skills": [
    {
      "name": "skill-slug",
      "description": "Concise summary. Use when trigger conditions apply.",
      "shortDescription": "One short line.",
      "category": "Engineering",
      "type": "skill-md",
      "url": "https://github.com/johnbuhay/agent-skills/releases/download/<tag>/<skill-slug>.md",
      "digest": "sha256:...",
      "markdownUrl": "https://raw.githubusercontent.com/johnbuhay/agent-skills/<commit-sha>/skills/<skill-slug>/SKILL.md"
    }
  ]
}
```

`url` is a `.tar.gz` when `type` is `archive`. `digest` covers that release file, and `markdownUrl` is always the skill's `SKILL.md`, pinned to the release commit.

## Rules

1. **Read `catalog.json`, not release assets.** GitHub release downloads send no CORS headers, so a browser cannot read them.
2. **Row text:** show `shortDescription` (from the skill's `metadata.short_description`) when present; otherwise the summary half of `description`.
3. **Description splitting:** split on `/^(.*?)\s*Use when\s+(.+)$/i` into `summary` and `useWhen`, capitalizing `useWhen`.
4. **Markdown:** fetch `markdownUrl` only when a skill is opened, and strip its frontmatter before rendering. Keep `markdown-it` with `html: false`.
5. **Categories:** the filter tabs come from `category` (the skill's `metadata.category`); a skill without one is listed under `Other`. Do not keep a category list in the site.
6. **Failure:** the page must show a message if the catalog cannot be loaded.
