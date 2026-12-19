<script lang="ts">
  import { onMount } from 'svelte';
  import skillsData from '$lib/data/skills.json';
  import type { AgentSkill } from '../../scripts/sync-from-discovery';

  const skills: AgentSkill[] = skillsData;
  let searchQuery = $state('');
  let copiedId = $state<string | null>(null);
  let selectedSkill = $state<AgentSkill | null>(null);
  let theme = $state<'auto' | 'light' | 'dark'>('auto');

  const supportedAgents = [
    'Claude Code', 'Cursor', 'Codex', 'GitHub Copilot',
    'Windsurf', 'Gemini CLI', 'Cline', 'Zed'
  ];

  let filteredSkills = $derived(
    skills.filter((skill) => {
      const q = searchQuery.toLowerCase();
      return (
        skill.name.toLowerCase().includes(q) ||
        skill.slug.toLowerCase().includes(q) ||
        skill.summary.toLowerCase().includes(q) ||
        skill.useWhen.toLowerCase().includes(q)
      );
    })
  );

  onMount(() => {
    const saved = localStorage.getItem('theme') as 'auto' | 'light' | 'dark' | null;
    if (saved) applyTheme(saved);
  });

  function applyTheme(next: 'auto' | 'light' | 'dark') {
    theme = next;
    localStorage.setItem('theme', next);
    if (next === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', next);
    }
  }

  function openInspector(dialog: HTMLDialogElement) {
    dialog.showModal();
  }

  function dismissOnBackdrop(event: PointerEvent & { currentTarget: HTMLDialogElement }) {
    const dialog = event.currentTarget;
    if (event.target !== dialog || event.button !== 0) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    if (x < left || x > right || y < top || y > bottom) dialog.close();
  }

  function cycleTheme() {
    const order: Array<'auto' | 'light' | 'dark'> = ['auto', 'light', 'dark'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    applyTheme(next);
  }

  async function copyCommand(cmd: string, id: string) {
    await navigator.clipboard.writeText(cmd);
    copiedId = id;
    setTimeout(() => (copiedId = null), 2000);
  }
</script>

<main class="container">
  <header class="hero">
    <div class="hero-top">
      <div class="badge">Discovery Schema v0.2.0</div>
      <button class="theme-toggle" onclick={cycleTheme}>
        Theme: {theme}
      </button>
    </div>

    <h1>johnbuhay / <span>skills</span></h1>
    <p class="subtitle">
      Reusable procedural knowledge and system instructions for AI coding agents, sourced from
      <code>johnbuhay/agent-skills</code>.
    </p>

    <div class="cli-box">
      <code>$ npx skills add johnbuhay/agent-skills</code>
      <button onclick={() => copyCommand('npx skills add johnbuhay/agent-skills', 'global')}>
        {copiedId === 'global' ? 'Copied!' : 'Copy'}
      </button>
    </div>

    <div class="agents-strip">
      <span>Works with:</span>
      {#each supportedAgents as agent}
        <span class="agent-pill">{agent}</span>
      {/each}
    </div>
  </header>

  <section class="controls">
    <input
      type="search"
      bind:value={searchQuery}
      placeholder="Filter skills by name, purpose, or trigger (e.g., RFC, crisp, API)..."
    />
    <span class="count">{filteredSkills.length} {filteredSkills.length === 1 ? 'skill' : 'skills'}</span>
  </section>

  <section class="skills-grid">
    {#each filteredSkills as skill (skill.slug)}
      <article class="skill-card">
        <div>
          <div class="card-header">
            <h2>{skill.name}</h2>
            <div class="tags">
              <span class="tag">{skill.type}</span>
            </div>
          </div>

          <p class="description">{skill.summary}</p>

          {#if skill.useWhen}
            <div class="trigger-callout">
              <strong>Use when:</strong> {skill.useWhen}
            </div>
          {/if}

          {#if skill.digest}
            <div class="digest-line" title={skill.digest}>
              {skill.digest.slice(0, 23)}…
            </div>
          {/if}
        </div>

        <div class="card-footer">
          <button class="btn-secondary" onclick={() => (selectedSkill = skill)}>
            Inspect SKILL.md
          </button>
          <button
            class="btn-primary"
            onclick={() => copyCommand(skill.installCmd, skill.slug)}
          >
            {copiedId === skill.slug ? 'Copied CLI' : 'Copy Install'}
          </button>
        </div>
      </article>
    {/each}
  </section>

  {#if selectedSkill}
    <dialog
      class="modal"
      aria-modal="true"
      aria-labelledby="inspector-title"
      onpointerup={dismissOnBackdrop}
      use:openInspector
      onclose={() => (selectedSkill = null)}
    >
      <header>
        <h3 id="inspector-title">{selectedSkill.name} — SKILL.md</h3>
        <div class="modal-links">
          <a href={selectedSkill.artifactUrl} target="_blank" rel="noreferrer">Release Artifact ↗</a>
          <a href={selectedSkill.githubUrl} target="_blank" rel="noreferrer">Source ↗</a>
        </div>
      </header>
      <pre><code>{selectedSkill.rawMarkdown}</code></pre>
      <form method="dialog">
        <button class="btn-primary modal-close">Close</button>
      </form>
    </dialog>
  {/if}
</main>
