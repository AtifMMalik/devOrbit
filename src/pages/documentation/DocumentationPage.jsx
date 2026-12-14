import React from 'react';
import { Link } from 'react-router-dom';
import { DocsLayout, DOC_CHAPTERS } from './DocsLayout';
import {
  WorkspaceHierarchyDiagram,
  KanbanStateDiagram,
  ArchitectureLayerDiagram,
} from './BlueprintDiagrams';

const OverviewChapter = () => (
  <>
    <div className="docs-mono" style={{ fontSize: '11px', color: 'var(--doc-blue)', letterSpacing: '0.1em', marginBottom: 8 }}>
      CHAPTER 00 // REFERENCE MANUAL
    </div>
    <h1>How devOrbit Works</h1>
    <p>
      devOrbit is a local-first developer workspace designed to unify multi-project task orchestration,
      hierarchical sub-projects, structured checklists, markdown notes, and curated engineering feeds
      into a single zero-latency interface.
    </p>
    <p>
      Rather than scattering project context across separate issue trackers, sticky notes, and browser
      bookmarks, devOrbit organizes every unit of work around a deterministic project tree stored
      atomically in browser storage.
    </p>

    <figure className="docs-figure">
      <span className="docs-figure-tag">FIG_001 // HIERARCHY</span>
      <WorkspaceHierarchyDiagram />
      <figcaption className="docs-figcaption">
        FIG 001 — Root projects branch into nested sub-projects, Kanban task boards, interactive checklists, and feed links.
      </figcaption>
    </figure>

    <h2>01 / Manual Chapters</h2>
    <table className="docs-table">
      <thead>
        <tr>
          <th>Code</th>
          <th>Section</th>
          <th>Scope</th>
        </tr>
      </thead>
      <tbody>
        {DOC_CHAPTERS.slice(1).map((ch) => (
          <tr key={ch.path}>
            <td className="docs-mono">{ch.code}</td>
            <td>
              <Link to={ch.path} className="docs-mono" style={{ color: 'var(--doc-blue)', fontWeight: 600 }}>
                {ch.title}
              </Link>
            </td>
            <td>{ch.subtitle}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <div className="docs-callout">
      <div className="docs-callout-title">Design Philosophy</div>
      <p style={{ margin: 0, fontSize: '0.95rem' }}>
        Every interaction in devOrbit is built for keyboard speed and visual clarity: instant search,
        per-project undo/redo stacks, one-click Markdown export, and offline-capable PWA installation.
      </p>
    </div>
  </>
);

const StarterGuideChapter = () => (
  <>
    <div className="docs-mono" style={{ fontSize: '11px', color: 'var(--doc-blue)', letterSpacing: '0.1em', marginBottom: 8 }}>
      CHAPTER 01 // STARTER GUIDE
    </div>
    <h1>Starter Guide</h1>
    <p>
      Getting started with devOrbit takes less than two minutes. Every workspace begins with one or more
      root projects, each of which can contain nested sub-projects, a four-column Kanban board,
      customizable checklists, markdown documentation, and a resource feed.
    </p>

    <h2>01 / Creating Projects &amp; Sub-Projects</h2>
    <p>
      Use <code>New Project</code> in the top bar (or press <code>⌘⇧N</code>) to create a root project.
      Inside any project, click <code>Sub-Project</code> in the project header to nest a child module
      (for example, <code>API Gateway</code> or <code>Mobile Client</code> under a parent product).
      Sub-projects appear as compact, minimalistic cards on the parent overview page and roll up into
      parent progress metrics.
    </p>

    <h2>02 / Tasks &amp; Kanban Flow</h2>
    <p>
      Every project opens on its Tasks &amp; Issues board. Tasks move across four execution states:
      <code>Hot Fix</code> for urgent production blockers, <code>Ongoing</code> for active work,
      <code>Queued</code> for upcoming backlog items, and <code>Done</code> for completed tasks.
    </p>

    <figure className="docs-figure">
      <span className="docs-figure-tag">FIG_002 // STATE_MACHINE</span>
      <KanbanStateDiagram />
      <figcaption className="docs-figcaption">
        FIG 002 — Task lifecycle transitions and per-project Undo (⌘Z) / Redo (⌘Y) history isolation.
      </figcaption>
    </figure>

    <h2>03 / Interactive Checklists</h2>
    <p>
      Above the Kanban board, each project provides collapsible checklists (<code>To Dos</code>,
      <code>Testing</code>, and any custom lists you create via <code>Add Checklist</code>).
    </p>
    <ul>
      <li><strong>Rename lists:</strong> Double-click any list title (or click the pencil icon) to rename it.</li>
      <li><strong>Edit items:</strong> Double-click an item row or click its edit icon to modify text inline.</li>
      <li><strong>Select &amp; copy:</strong> Click items (or <code>⌘/Ctrl+Click</code> for multi-select) and use <code>Copy MD</code> to copy formatted Markdown checkboxes.</li>
    </ul>
  </>
);

const BestPracticesChapter = () => (
  <>
    <div className="docs-mono" style={{ fontSize: '11px', color: 'var(--doc-blue)', letterSpacing: '0.1em', marginBottom: 8 }}>
      CHAPTER 02 // BEST PRACTICES
    </div>
    <h1>Engineering Best Practices</h1>
    <p>
      Keeping a developer workspace fast and clutter-free requires intentional structure. The patterns
      below are designed to keep your projects scannable as your task volume grows.
    </p>

    <h2>01 / Task Granularity &amp; Subtasks</h2>
    <p>
      Keep Kanban cards focused on deliverable outcomes rather than vague epics. When a task has
      multiple verification steps, attach subtasks inside the task editor instead of creating five
      separate board cards. Reserve <code>Hot Fix</code> strictly for regressions or time-critical bugs.
    </p>

    <h2>02 / Markdown Sync &amp; Issue Export</h2>
    <p>
      Use <code>Markdown Sync</code> to paste structured checklists or sprint plans directly into
      tasks, or use <code>Export &amp; Copy Issues</code> to copy selected Kanban cards into GitHub
      issues, PR descriptions, or LLM prompts with customizable field ordering.
    </p>

    <pre className="docs-pre" tabIndex={0} role="region" aria-label="Example Markdown Export">
{`## Implement Window Controls Overlay

Refine PWA header spacing and drag regions for desktop installability.

Priority: high`}
    </pre>

    <h2>03 / Curating the Project Feed</h2>
    <p>
      Share architecture specs, reference papers, and video walkthroughs in the project <strong>Feed</strong>.
      Any external URL shared in the feed automatically renders a rich <code>LinkPreviewCard</code> with
      site metadata and thumbnail previews, cached locally for instant repeat loads.
    </p>

    <div className="docs-callout">
      <div className="docs-callout-title">Recycle Bin Safety</div>
      <p style={{ margin: 0, fontSize: '0.95rem' }}>
        Deleted projects and tasks are soft-deleted into the Recycle Bin for 30 days before automatic
        purge, so you can experiment and clean up boards without fear of accidental data loss.
      </p>
    </div>
  </>
);

const ArchitectureChapter = () => (
  <>
    <div className="docs-mono" style={{ fontSize: '11px', color: 'var(--doc-blue)', letterSpacing: '0.1em', marginBottom: 8 }}>
      CHAPTER 03 // ARCHITECTURE
    </div>
    <h1>System Architecture</h1>
    <p>
      devOrbit is engineered as a zero-backend React 19 single-page application with strict token-based
      theming, isolated extension slots, and progressive web app (PWA) desktop integration.
    </p>

    <figure className="docs-figure">
      <span className="docs-figure-tag">FIG_003 // LAYERS</span>
      <ArchitectureLayerDiagram />
      <figcaption className="docs-figcaption">
        FIG 003 — Three-tier client architecture separating UI tokens, WorkspaceContext state, and local persistence.
      </figcaption>
    </figure>

    <h2>01 / Hue &amp; View Theme Engine</h2>
    <p>
      Every theme in devOrbit adheres to a 7-file CSS contract (<code>variables.css</code>,
      <code>lightMode.css</code>, <code>darkMode.css</code>, <code>elements.css</code>,
      <code>components.css</code>, <code>theme.css</code>, and <code>README.md</code>). Components
      reference semantic CSS variables rather than hardcoded hex values, enabling instant runtime
      theme switching across 16 built-in themes.
    </p>

    <h2>02 / PWA Title Bar &amp; Window Controls Overlay</h2>
    <p>
      When installed as a desktop PWA, devOrbit declares <code>window-controls-overlay</code> in
      <code>display_override</code> inside <code>manifest.json</code>. The top header adapts to
      <code>env(titlebar-area-height)</code> with draggable regions (<code>app-region: drag</code>)
      and dynamically synchronizes <code>&lt;meta name="theme-color"&gt;</code> with the active theme.
    </p>

    <h2>03 / Extension Host &amp; Scoped Storage</h2>
    <p>
      Built-in extensions (Pomodoro Timer, Domain Research, Sketchboard, Spellcheck) register via
      priority-ordered UI slots and receive isolated storage namespaces guarded against core schema
      mutation.
    </p>
  </>
);

const ShortcutsChapter = () => (
  <>
    <div className="docs-mono" style={{ fontSize: '11px', color: 'var(--doc-blue)', letterSpacing: '0.1em', marginBottom: 8 }}>
      CHAPTER 04 // SHORTCUTS
    </div>
    <h1>Keyboard Matrix &amp; Commands</h1>
    <p>
      devOrbit supports global and board-scoped keyboard shortcuts so you can navigate projects,
      create tasks, and undo board mutations without leaving the keyboard.
    </p>

    <table className="docs-table">
      <thead>
        <tr>
          <th>Shortcut</th>
          <th>Action</th>
          <th>Scope</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>⌘F</code> / <code>⌘K</code></td>
          <td>Focus global workspace search</td>
          <td>Global</td>
        </tr>
        <tr>
          <td><code>⌘N</code> / <code>⌥N</code></td>
          <td>Create new task in active project</td>
          <td>Global</td>
        </tr>
        <tr>
          <td><code>⌘⇧N</code> / <code>⌥⇧N</code></td>
          <td>Create new root project</td>
          <td>Global</td>
        </tr>
        <tr>
          <td><code>⌘B</code> / <code>⌘T</code></td>
          <td>Toggle primary sidebar</td>
          <td>Global</td>
        </tr>
        <tr>
          <td><code>⌘Z</code></td>
          <td>Undo last task move, edit, or deletion</td>
          <td>Kanban Board</td>
        </tr>
        <tr>
          <td><code>⌘Y</code> / <code>⌘⇧Z</code></td>
          <td>Redo undone task action</td>
          <td>Kanban Board</td>
        </tr>
        <tr>
          <td><code>Double-Click</code></td>
          <td>Inline edit checklist item or list title</td>
          <td>Checklists</td>
        </tr>
      </tbody>
    </table>
  </>
);

export const DocumentationPage = ({ section = 'overview' }) => {
  const pathMap = {
    overview: '/documentation',
    starterGuide: '/documentation/starterGuide',
    bestPractices: '/documentation/bestPractices',
    architecture: '/documentation/architecture',
    shortcuts: '/documentation/shortcuts',
  };

  const currentPath = pathMap[section] || '/documentation';

  return (
    <DocsLayout currentPath={currentPath}>
      {section === 'overview' && <OverviewChapter />}
      {section === 'starterGuide' && <StarterGuideChapter />}
      {section === 'bestPractices' && <BestPracticesChapter />}
      {section === 'architecture' && <ArchitectureChapter />}
      {section === 'shortcuts' && <ShortcutsChapter />}
    </DocsLayout>
  );
};
