import React from 'react';

/**
 * Hand-crafted technical blueprint SVG illustrations inspired by makingsoftware.com
 */
export const WorkspaceHierarchyDiagram = () => (
  <svg
    viewBox="0 0 680 220"
    width="100%"
    height="auto"
    role="img"
    aria-label="devOrbit Workspace Hierarchy Blueprint"
    style={{ display: 'block', maxWidth: '100%' }}
  >
    <defs>
      <marker id="bp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--doc-blue)" />
      </marker>
    </defs>

    {/* Root Node */}
    <rect x="24" y="80" width="140" height="60" fill="var(--doc-paper-elevated)" stroke="var(--doc-blue)" strokeWidth="1.5" />
    <text x="94" y="105" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="var(--doc-blue)">
      ROOT PROJECT
    </text>
    <text x="94" y="124" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="var(--doc-ink-muted)">
      id: proj_core
    </text>

    {/* Connectors to Subprojects & Modules */}
    <path d="M 164 110 L 214 110 L 214 48 L 254 48" fill="none" stroke="var(--doc-blue)" strokeWidth="1.2" markerEnd="url(#bp-arrow)" />
    <path d="M 164 110 L 254 110" fill="none" stroke="var(--doc-blue)" strokeWidth="1.2" markerEnd="url(#bp-arrow)" />
    <path d="M 164 110 L 214 110 L 214 172 L 254 172" fill="none" stroke="var(--doc-blue)" strokeWidth="1.2" markerEnd="url(#bp-arrow)" />

    {/* Sub-project */}
    <rect x="256" y="20" width="166" height="54" fill="var(--doc-paper-elevated)" stroke="var(--doc-blue)" strokeWidth="1.2" strokeDasharray="4 2" />
    <text x="339" y="42" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="var(--doc-blue)">
      SUB-PROJECT
    </text>
    <text x="339" y="59" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="var(--doc-ink-muted)">
      parentId: proj_core
    </text>

    {/* Kanban & Checklists */}
    <rect x="256" y="83" width="166" height="54" fill="var(--doc-paper-elevated)" stroke="var(--doc-blue)" strokeWidth="1.2" />
    <text x="339" y="105" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="var(--doc-blue)">
      TASKS &amp; LISTS
    </text>
    <text x="339" y="122" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="var(--doc-ink-muted)">
      Kanban + Checklists
    </text>

    {/* Notes & Feed */}
    <rect x="256" y="146" width="166" height="54" fill="var(--doc-paper-elevated)" stroke="var(--doc-blue)" strokeWidth="1.2" />
    <text x="339" y="168" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="var(--doc-blue)">
      NOTES &amp; FEED
    </text>
    <text x="339" y="185" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="var(--doc-ink-muted)">
      Markdown + Link Cards
    </text>

    {/* Right-side Rollup */}
    <path d="M 422 48 L 470 48 L 470 110 L 502 110" fill="none" stroke="var(--doc-blue)" strokeWidth="1.2" strokeDasharray="3 3" />
    <path d="M 422 110 L 502 110" fill="none" stroke="var(--doc-blue)" strokeWidth="1.2" markerEnd="url(#bp-arrow)" />
    <rect x="504" y="75" width="152" height="70" fill="var(--doc-diagram-tint)" stroke="var(--doc-blue)" strokeWidth="1.5" />
    <text x="580" y="103" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="var(--doc-blue)">
      LOCAL STORAGE
    </text>
    <text x="580" y="122" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="var(--doc-ink-muted)">
      Atomic JSON Snapshots
    </text>
  </svg>
);

export const KanbanStateDiagram = () => (
  <svg
    viewBox="0 0 680 180"
    width="100%"
    height="auto"
    role="img"
    aria-label="Kanban State Machine Diagram"
    style={{ display: 'block', maxWidth: '100%' }}
  >
    <defs>
      <marker id="bp-arrow-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--doc-blue)" />
      </marker>
    </defs>

    {[
      { x: 20, label: 'HOTFIX', sub: 'Urgent Triage' },
      { x: 185, label: 'CURRENT', sub: 'Active Execution' },
      { x: 350, label: 'LATER', sub: 'Queued Backlog' },
      { x: 515, label: 'DONE', sub: 'Completed + Note' },
    ].map((col, idx) => (
      <g key={col.label}>
        <rect x={col.x} y="46" width="136" height="68" fill="var(--doc-paper-elevated)" stroke="var(--doc-blue)" strokeWidth="1.4" />
        <text x={col.x + 68} y="74" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="var(--doc-blue)">
          {col.label}
        </text>
        <text x={col.x + 68} y="94" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="var(--doc-ink-muted)">
          {col.sub}
        </text>
        {idx < 3 && (
          <line
            x1={col.x + 136}
            y1="80"
            x2={col.x + 165}
            y2="80"
            stroke="var(--doc-blue)"
            strokeWidth="1.2"
            markerEnd="url(#bp-arrow-2)"
          />
        )}
      </g>
    ))}

    {/* Undo / Redo Loop */}
    <path d="M 583 114 L 583 150 L 88 150 L 88 116" fill="none" stroke="var(--doc-blue)" strokeWidth="1.1" strokeDasharray="4 3" markerEnd="url(#bp-arrow-2)" />
    <text x="335" y="143" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="var(--doc-blue)">
      ⌘Z UNDO / ⌘Y REDO HISTORY STACK (PER-PROJECT ISOLATED)
    </text>
  </svg>
);

export const ArchitectureLayerDiagram = () => (
  <svg
    viewBox="0 0 680 210"
    width="100%"
    height="auto"
    role="img"
    aria-label="devOrbit Layered Architecture Diagram"
    style={{ display: 'block', maxWidth: '100%' }}
  >
    {[
      { y: 18, title: '01 · PRESENTATION & ROUTER', desc: 'React 19 + React Router 7 + Hue & View 7-File CSS Token Engine' },
      { y: 76, title: '02 · WORKSPACE STATE & UNDO ENGINE', desc: 'WorkspaceContext + Scoped Extension Store + History Stack' },
      { y: 134, title: '03 · PERSISTENCE & PWA RUNTIME', desc: 'LocalStorage Sanitizer + Service Worker + Window Controls Overlay' },
    ].map((layer) => (
      <g key={layer.title}>
        <rect x="24" y={layer.y} width="632" height="46" fill="var(--doc-paper-elevated)" stroke="var(--doc-blue)" strokeWidth="1.4" />
        <text x="40" y={layer.y + 19} fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="var(--doc-blue)">
          {layer.title}
        </text>
        <text x="40" y={layer.y + 36} fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="var(--doc-ink-muted)">
          {layer.desc}
        </text>
      </g>
    ))}
  </svg>
);
