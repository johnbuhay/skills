<script lang="ts">
  import archivist from "$lib/archivist.png";
  import MarkdownIt from "markdown-it";
  import { onDestroy, onMount } from 'svelte';
  import { loadMarkdown, loadSkills, type AgentSkill } from '$lib/catalog';

  let skills = $state<AgentSkill[]>([]);
  let status = $state<'loading' | 'ready' | 'failed'>('loading');
  let searchQuery = $state('');
  let copiedId = $state<string | null>(null);
  let selectedSkill = $state<AgentSkill | null>(null);

  const markdown = new MarkdownIt({ html: false });
  const install = 'npx skills add johnbuhay/agent-skills';
  const topics: Record<string, string> = {
    'api-and-rfc-design': 'Engineering',
    'crisp-and-lucid': 'Writing'
  };
  const topic = (skill: AgentSkill) => topics[skill.slug] ?? 'Other';
  let categories = $derived(['All', ...new Set(skills.map(topic))]);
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
        skill.description.toLowerCase().includes(q)
      );
    })
  );

  onMount(async () => {
    try {
      skills = await loadSkills();
      status = 'ready';
    } catch (error) {
      console.error(error);
      status = 'failed';
    }
  });

  onDestroy(() => clearTimeout(timer));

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

  <section class="hero crt-panel">
    <div class="container">
      <div class="archive-intro">
        <div class="archive-copy">
          <div class="archive-label mono">JOHNBUHAY / AI AGENTS</div>
          <h1>Agent skills<span>.</span></h1>
          <p class="hero-sub">Reusable skills for AI coding agents. Design APIs, write technical RFCs, and communicate clearly.</p>
          {@render terminal(install, 'global')}
        </div>
        <div class="archivist"><img src={archivist} alt="The Archivist, a black and tan cocker spaniel in a red vest, at an iMac G4 showing a green hoverboard schematic. An iPod plays Johnny B. Goode by Chuck Berry beside two CDs." /></div>
      </div>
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
      {#if status === 'loading'}
        <p class="empty" role="status">Loading skills…</p>
      {:else if status === 'failed'}
        <p class="empty" role="status">Catalog unavailable. See <a href="https://github.com/johnbuhay/agent-skills">agent-skills on GitHub</a>.</p>
      {:else}
        <p class="empty">No matching skills. <button class="tab-btn" onclick={() => { searchQuery = ''; category = 'All'; }}>Clear filters</button></p>
      {/if}
    {/each}
  </div>
</main>

<footer class="container mono">
  <span>DISCOVERY SCHEMA // V0.2.0</span>
  <a href="https://github.com/johnbuhay/skills">SITE SOURCE ↗</a>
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
      {#if skill.useWhen}<p><strong>Use when</strong> / {skill.useWhen}</p>{:else}<p>{skill.description}</p>{/if}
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
        <div class="markdown-preview">
          {#await loadMarkdown(skill.markdownUrl)}
            <p role="status">Loading SKILL.md…</p>
          {:then source}
            {@html markdown.render(source)}
          {:catch}
            <p role="status">SKILL.md unavailable. <a href={skill.githubUrl} target="_blank" rel="noreferrer">View it on GitHub</a>.</p>
          {/await}
        </div>
      </div>
    </div>
  </dialog>
{/if}
