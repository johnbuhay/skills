export interface AgentSkill {
  slug: string;
  name: string;
  summary: string;
  useWhen: string;
  digest: string;
  artifactUrl: string;
  installCmd: string;
  rawMarkdown: string;
  githubUrl: string;
}

interface CatalogEntry {
  name: string;
  description: string;
  url: string;
  digest: string;
  markdown: string;
}

const SOURCE = 'johnbuhay/agent-skills';

// Published by agent-skills on each release. Same origin as this site, and read
// at view time, so a new release shows up without rebuilding.
const CATALOG_URL = '/agent-skills/catalog.json';

function splitDescription(description: string): { summary: string; useWhen: string } {
  const match = description.match(/^(.*?)\s*Use when\s+(.+)$/i);
  if (!match) return { summary: description.trim(), useWhen: '' };
  const trigger = match[2].trim();
  return { summary: match[1].trim(), useWhen: trigger.charAt(0).toUpperCase() + trigger.slice(1) };
}

export async function loadSkills(): Promise<AgentSkill[]> {
  const response = await fetch(CATALOG_URL);
  if (!response.ok) throw new Error(`Failed to fetch ${CATALOG_URL} (${response.status})`);
  const { skills }: { skills: CatalogEntry[] } = await response.json();

  return skills.map((entry) => ({
    slug: entry.name,
    name: entry.name,
    ...splitDescription(entry.description),
    digest: entry.digest,
    artifactUrl: entry.url,
    installCmd: `npx skills add ${SOURCE} --skill ${entry.name}`,
    rawMarkdown: entry.markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim(),
    githubUrl: `https://github.com/${SOURCE}/tree/main/skills/${entry.name}`
  }));
}
