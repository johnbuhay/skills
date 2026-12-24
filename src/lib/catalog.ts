export interface AgentSkill {
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: string;
  useWhen: string;
  digest: string;
  artifactUrl: string;
  installCmd: string;
  markdownUrl: string;
  githubUrl: string;
}

interface CatalogEntry {
  name: string;
  description: string;
  shortDescription?: string;
  category?: string;
  url: string;
  digest: string;
  markdownUrl: string;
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
    description: entry.description,
    category: entry.category || 'Other',
    ...(entry.shortDescription && { summary: entry.shortDescription }),
    digest: entry.digest,
    artifactUrl: entry.url,
    installCmd: `npx skills add ${SOURCE} --skill ${entry.name}`,
    markdownUrl: entry.markdownUrl,
    githubUrl: `https://github.com/${SOURCE}/tree/main/skills/${entry.name}`
  }));
}

const markdownCache = new Map<string, Promise<string>>();

// Fetched when a skill is opened, so the catalog stays small as skills are added.
export function loadMarkdown(url: string): Promise<string> {
  let markdown = markdownCache.get(url);
  if (!markdown) {
    markdown = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`Failed to fetch ${url} (${response.status})`);
      return (await response.text()).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim();
    });
    // Forget failures so that reopening the skill tries again.
    markdown.catch(() => markdownCache.delete(url));
    markdownCache.set(url, markdown);
  }
  return markdown;
}
