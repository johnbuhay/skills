---
name: Discovery Index Sync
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
      "type": "skill-md",
      "url": "https://github.com/johnbuhay/agent-skills/releases/download/<tag>/<skill-slug>.md",
      "digest": "sha256:...",
      "markdown": "---\nname: skill-slug\n..."
    }
  ]
}
```

`url` is a `.tar.gz` when `type` is `archive`. `digest` covers that release file, and `markdown` is always the skill's `SKILL.md`.

## Rules

1. **Read `catalog.json`, not release assets.** GitHub release downloads send no CORS headers, so a browser cannot read them.
2. **Description splitting:** split on `/^(.*?)\s*Use when\s+(.+)$/i` into `summary` and `useWhen`, capitalizing `useWhen`.
3. **Frontmatter:** strip it from `markdown` before rendering. Keep `markdown-it` with `html: false`.
4. **Failure:** the page must show a message if the catalog cannot be loaded.
