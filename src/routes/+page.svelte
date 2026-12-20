<script lang="ts">
  import MarkdownIt from "markdown-it";
  import { onMount } from 'svelte';
  import skillsData from '$lib/data/skills.json';
  import type { AgentSkill } from '../../scripts/sync-from-discovery';

  const skills: AgentSkill[] = skillsData;
  let searchQuery = $state('');
  let copiedId = $state<string | null>(null);
  let selectedSkill = $state<AgentSkill | null>(null);
  let theme = $state<'auto' | 'light' | 'dark'>('dark');

  const markdown = new MarkdownIt({ html: false });
  const install = 'npx skills add johnbuhay/agent-skills';
  const topics: Record<string, string> = {
    'api-and-rfc-design': 'Engineering',
    'crisp-and-lucid': 'Writing'
  };
  const topic = (skill: AgentSkill) => topics[skill.slug] ?? 'Other';
  const categories = ['All', ...new Set(skills.map(topic))];
  let category = $state('All');
  let search: HTMLInputElement;
  let timer: ReturnType<typeof setTimeout>;
  const supportedAgents = [
    'Claude Code', 'Cursor', 'Codex', 'GitHub Copilot'
  ];

  let filteredSkills = $derived(
    skills.filter((skill) => {
      if (category !== 'All' && topic(skill) !== category) return false;
      const q = searchQuery.trim().toLowerCase();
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
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    function followSystem() {
      if (theme === 'auto') applyTheme('auto');
    }
    if (saved) applyTheme(saved);
    system.addEventListener('change', followSystem);
    return () => {
      clearTimeout(timer);
      system.removeEventListener('change', followSystem);
    };
  });

  function applyTheme(next: 'auto' | 'light' | 'dark') {
    theme = next;
    localStorage.setItem('theme', next);
    if (next === 'auto') {
      document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(cmd);
      copiedId = id;
      timer = setTimeout(() => (copiedId = null), 2000);
    } catch {
      copiedId = null;
      window.prompt('Copy this command manually', cmd);
    }
  }

  function shortcut(event: KeyboardEvent) {
    if (event.key === '/' && !selectedSkill && event.target !== search &&
        !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      search.focus();
    }
  }
</script>

<svelte:window onkeydown={shortcut} />

{#snippet copy(cmd: string, id: string)}
  <button class="btn-mechanical" class:is-copied={copiedId === id}
    onclick={() => copyCommand(cmd, id)} aria-live="polite">
    {copiedId === id ? 'Copied!' : id === 'global' ? 'Copy' : 'Copy CLI'}
  </button>
{/snippet}

{#snippet terminal(cmd: string, id: string)}
  <div class="cli-box">
    <div class="cli-command mono"><span class="cli-prompt">$</span>{cmd}<span class="cli-cursor"></span></div>
    {@render copy(cmd, id)}
  </div>
{/snippet}

  <header>
    <div class="container nav-inner">
      <a class="brand" href="https://johnbuhay.github.io/"><span aria-hidden="true"></span>johnbuhay</a>
      <nav class="nav-links" aria-label="Primary">
        <a href="https://johnbuhay.github.io/">Portfolio</a>
        <a href="#directory" aria-current="page">Skills</a>
        <a href="https://johnbuhay.github.io/charts/">Charts</a>
        <a href="https://github.com/johnbuhay/skills" target="_blank" rel="noopener">GitHub</a>
        <button class="rocker-switch" onclick={cycleTheme} aria-label={'Change theme, current mode: ' + theme}>
          <span class="led-dot"></span>
          <span id="themeLabel">SYS:{theme.toUpperCase()}</span>
        </button>
      </nav>
    </div>
  </header>

  <section class="hero crt-panel">
    <div class="container">
      <h1 aria-label="John Buhay skills"><span class="ascii-art" aria-hidden="true">{`     ██╗ ██████╗ ██╗  ██╗███╗   ██╗██████╗ ██╗   ██╗██╗  ██╗ █████╗ ██╗   ██╗
     ██║██╔═══██╗██║  ██║████╗  ██║██╔══██╗██║   ██║██║  ██║██╔══██╗╚██╗ ██╔╝
     ██║██║   ██║███████║██╔██╗ ██║██████╔╝██║   ██║███████║███████║ ╚████╔╝
██   ██║██║   ██║██╔══██║██║╚██╗██║██╔══██╗██║   ██║██╔══██║██╔══██║  ╚██╔╝
╚█████╔╝╚██████╔╝██║  ██║██║ ╚████║██████╔╝╚██████╔╝██║  ██║██║  ██║   ██║
 ╚════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   `}</span></h1>
      <p class="hero-sub">Open-source skills for AI coding agents by <strong>@johnbuhay</strong>.<br />Design APIs, write technical RFCs, and communicate clearly.</p>
      {@render terminal(install, 'global')}
      <div class="agents-strip mono">
        <span>COMPATIBLE WITH:</span>
        {#each supportedAgents as agent}<span class="agent-pill">{agent}</span>{/each}
      </div>
    </div>
  </section>

<main class="container" id="directory">
  <div class="controls">
    <input bind:this={search} type="search" class="search-input" aria-label="Search skills"
      placeholder="Search skills... (press /)" bind:value={searchQuery} />
    <div class="filter-tabs">
      {#each categories as item}
        <button class="tab-btn" class:active={category === item} aria-pressed={category === item}
          onclick={() => (category = item)}>{item}{item === 'All' ? ' (' + skills.length + ')' : ''}</button>
      {/each}
    </div>
  </div>
  <div class="directory-card">
    <div class="directory-header mono">
      <span>#</span><span>Skill / Click row to inspect</span><span class="hide-mobile">Category</span><span>Install</span>
    </div>
    {#each filteredSkills as skill, index (skill.slug)}
      <article class="skill-row">
        <span class="skill-rank mono">{String(index + 1).padStart(2, '0')}</span>
        <div class="skill-title-wrap">
          <button class="skill-name" aria-haspopup="dialog" onclick={() => (selectedSkill = skill)}>{skill.name}</button>
          <p class="skill-desc">{skill.summary}</p>
        </div>
        <div class="hide-mobile"><span class="badge-tag mono">{topic(skill)}</span></div>
        {@render copy(skill.installCmd, skill.slug)}
      </article>
    {:else}
      <p class="empty">No matching skills. <button class="tab-btn" onclick={() => { searchQuery = ''; category = 'All'; }}>Clear filters</button></p>
    {/each}
  </div>
</main>

<footer class="container mono">
  <span>DISCOVERY SCHEMA // V0.2.0</span>
  <a href="https://github.com/johnbuhay/agent-skills">OPEN SOURCE BY @JOHNBUHAY ↗</a>
</footer>

{#if selectedSkill}
  {@const skill = selectedSkill}
  <dialog class="modal-window" aria-modal="true" aria-labelledby="inspector-title"
    onpointerup={dismissOnBackdrop} use:openInspector onclose={() => (selectedSkill = null)}>
    <div class="modal-titlebar mono">
      <h2 id="inspector-title" class="modal-titlebar-left"><span class="modal-dot"></span>{skill.name}</h2>
      <form method="dialog"><button class="btn-mechanical">Esc / Close</button></form>
    </div>
    <div class="modal-body">
      {@render terminal(skill.installCmd, 'inspector')}
      {#if skill.useWhen}<p><strong>Use when</strong> / {skill.useWhen}</p>{/if}
      <div class="modal-meta-grid mono">
        <a href={skill.githubUrl} target="_blank" rel="noreferrer">Source ↗</a>
        <a href={skill.artifactUrl} target="_blank" rel="noreferrer">Release artifact ↗</a>
        <span title={skill.digest}>{skill.digest.slice(0, 20)}…</span>
      </div>
      <div class="modal-split">
        <div class="file-tree mono">
          <div class="file-tree-header">Files</div>
          <div class="file-item active-file">└ SKILL.md</div>
        </div>
        <div class="markdown-preview">{@html markdown.render(skill.rawMarkdown)}</div>
      </div>
    </div>
  </dialog>
{/if}
