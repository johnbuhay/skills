---
name: Discovery Index Sync
description: Fetch, parse, and normalize Agent Skills Discovery Index (v0.2.0) JSON and release markdown artifacts into src/lib/data/skills.json. Use when modifying scripts/sync-from-discovery.ts, changing upstream discovery URLs, or parsing new SKILL.md metadata fields.
---

# Discovery Index Sync

Keep the build-time data pipeline in `scripts/sync-from-discovery.ts` aligned with the Agent Skills Discovery standard (`https://schemas.agentskills.io/discovery/0.2.0/schema.json`) published by `johnbuhay/agent-skills`.

## Upstream Data Contract

`index.json` follows this structure:
```json
{
  "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  "skills": [
    {
      "name": "skill-slug",
      "description": "Concise summary. Use when trigger conditions apply.",
      "type": "skill-md",
      "url": "https://github.com/johnbuhay/agent-skills/releases/download/<tag>/<skill-slug>.md",
      "digest": "sha256:..."
    }
  ]
}
```

## Pipeline Rules

1. **Resolution Priority for `index.json`:**
   - Use `process.env.DISCOVERY_INDEX_URL` if provided (used by `repository_dispatch` and `workflow_dispatch` runs).
   - Fall back to `https://github.com/johnbuhay/agent-skills/releases/latest/download/index.json`.
   - Note: In `johnbuhay/agent-skills`, ensure the release workflow either updates a `latest` release or passes the exact tag URL via `client_payload.index_url` if releases use commit-SHA tags (`agent-skills-<sha>`).
2. **Description Splitting:**
   - Discovery descriptions combine a summary sentence and a `"Use when ..."` sentence.
   - Split on `/^(.*?)\s*Use when\s+(.+)$/i` to populate `summary` and capitalize the leading character of `useWhen` for dedicated UI callouts.
3. **Frontmatter & Markdown Extraction:**
   - Parse each fetched `.md` artifact with `gray-matter`.
   - Prefer `data.name` from YAML frontmatter for the human-readable title; fall back to title-casing `entry.name`.
   - Store trimmed markdown body in `rawMarkdown` for the `SKILL.md` inspector modal.
4. **Output Determinism:**
   - Write formatted JSON (`JSON.stringify(skills, null, 2)`) to `src/lib/data/skills.json`.
   - Keep `src/lib/data/skills.json` gitignored or regenerated cleanly during `npm run dev` and `npm run build`.
