import fs from 'node:fs/promises';
import matter from 'gray-matter';

export interface DiscoveryEntry {
  name: string;
  description: string;
  type: string;
  url: string;
  digest: string;
}

export interface DiscoveryIndex {
  $schema?: string;
  skills: DiscoveryEntry[];
}

export interface AgentSkill {
  slug: string;
  name: string;
  summary: string;
  useWhen: string;
  type: string;
  digest: string;
  artifactUrl: string;
  installCmd: string;
  rawMarkdown: string;
  githubUrl: string;
}

const SOURCE_OWNER = 'johnbuhay';
const SOURCE_REPO = 'agent-skills';

// Fetches the latest release index.json from johnbuhay/agent-skills by default,
// or allows overriding via DISCOVERY_INDEX_URL (e.g., from a repository_dispatch webhook payload)
const DEFAULT_INDEX_URL = `https://github.com/${SOURCE_OWNER}/${SOURCE_REPO}/releases/latest/download/index.json`;

function splitDescription(fullDescription: string): { summary: string; useWhen: string } {
  const match = fullDescription.match(/^(.*?)\s*Use when\s+(.+)$/i);
  if (match) {
    const summary = match[1].trim();
    const rawTrigger = match[2].trim();
    const useWhen = rawTrigger.charAt(0).toUpperCase() + rawTrigger.slice(1);
    return { summary, useWhen };
  }
  return { summary: fullDescription.trim(), useWhen: '' };
}

async function fetchDiscoveryIndex(): Promise<DiscoveryIndex> {
  const indexUrl = process.env.DISCOVERY_INDEX_URL || DEFAULT_INDEX_URL;
  console.log(`Fetching discovery index from: ${indexUrl}`);

  const res = await fetch(indexUrl, {
    headers: { 'User-Agent': 'johnbuhay-skills-site-builder' }
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch discovery index (${res.status} ${res.statusText})`);
  }
  return res.json();
}

async function fetchSkillMarkdown(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'johnbuhay-skills-site-builder' }
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch skill markdown from ${url} (${res.status})`);
  }
  return res.text();
}

async function syncSkills() {
  const index = await fetchDiscoveryIndex();
  const skills: AgentSkill[] = [];

  for (const entry of index.skills ?? []) {
    const mdText = await fetchSkillMarkdown(entry.url);
    const { data, content } = matter(mdText);
    const { summary, useWhen } = splitDescription(entry.description);

    skills.push({
      slug: entry.name,
      name: (typeof data.name === 'string' && data.name) || entry.name.replace(/-/g, ' '),
      summary,
      useWhen,
      type: entry.type || 'skill-md',
      digest: entry.digest || '',
      artifactUrl: entry.url,
      installCmd: `npx skills add ${SOURCE_OWNER}/${SOURCE_REPO} --skill ${entry.name}`,
      rawMarkdown: content.trim(),
      githubUrl: `https://github.com/${SOURCE_OWNER}/${SOURCE_REPO}/tree/main/skills/${entry.name}`
    });
  }

  await fs.mkdir('src/lib/data', { recursive: true });
  await fs.writeFile('src/lib/data/skills.json', JSON.stringify(skills, null, 2));
  console.log(`Synced ${skills.length} skills into src/lib/data/skills.json`);
}

await syncSkills();
