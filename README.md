# johnbuhay / skills

A static SvelteKit directory showcasing reusable AI agent skills from [`johnbuhay/agent-skills`](https://github.com/johnbuhay/agent-skills).

## Local Development

```bash
npm install
npm run dev
```

By default, `npm run sync:skills` pulls `https://github.com/johnbuhay/agent-skills/releases/latest/download/index.json` and each skill's immutable `.md` release artifact. To target a specific release tag locally:

```bash
DISCOVERY_INDEX_URL="https://github.com/johnbuhay/agent-skills/releases/download/<TAG>/index.json" npm run dev
```

## Cross-Repo Auto-Deploy (`repository_dispatch`)

In `johnbuhay/agent-skills`, you can trigger an immediate rebuild of this site right after publishing a GitHub release by adding a step to your release workflow:

```yaml
- name: Trigger johnbuhay/skills rebuild
  uses: peter-evans/repository-dispatch@v3
  with:
    token: ${{ secrets.SKILLS_SITE_DISPATCH_TOKEN }}
    repository: johnbuhay/skills
    event-type: skills-released
    client-payload: '{"index_url": "https://github.com/johnbuhay/agent-skills/releases/download/${{ steps.release.outputs.tag }}/index.json"}'
```
