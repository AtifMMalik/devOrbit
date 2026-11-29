# devOrbit Quality Control & Assurance (QC) Protocol

This document establishes the official Quality Control (QC), Verification, and Testing standards for **devOrbit**. It outlines automated test suites, architectural regression rules, manual verification checklists, and code cleanliness criteria.

---

## 1. Quality Control Philosophy

devOrbit is an ultra-fast, high-velocity engineering command center. Quality control in devOrbit is governed by three non-negotiable principles:

1. **Zero-Latency Responsiveness**: User interactions (typing, editing, reordering, searching) must execute instantaneously without UI stutter, layout shifts, or main-thread blocking.
2. **Deterministic Data Safety**: Workspace state mutations must be validated, sanitized, and backed by a 30-day soft-delete safety net.
3. **Pure Token & Design System Strictness**: All colors, spaces, borders, and transitions must use design tokens (`var(--...)`) defined in the Hue & View token architecture—zero hardcoded hex colors or arbitrary values in component styles.

---

## 2. Automated Test Suite Matrix

The automated testing harness is powered by Node.js native test runner (`node:test`) and verified via `npm test`. It exercises 15 critical test suites comprising 70 targeted assertions.

| Suite | Focus Area | Assertions | Key Verification Criteria |
| :--- | :--- | :--- | :--- |
| **Theme Architecture & Pure Token Enforcement** | `src/theme/`, `src/index.css` | 2 | Strictly validates all 7 Hue & View token files exist; ensures `index.css` contains zero hardcoded hex or RGB colors. |
| **Extensions System & Manifest Architecture** | `src/extensions/` | 4 | Verifies manifest `extensions.json`, activity logging, all 16 theme pack structures, and asset icons. |
| **Domain Name Research Extension Logic** | `src/extensions/domain-research/` | 3 | Checks domain formatting, multi-TLD availability detection, and AI keyword candidate generation. |
| **Sketchboard Illustration Storage & Shape Engine** | `src/extensions/sketchboard/` | 4 | Verifies saving, retrieving, clearing sketch data; validates 1.6:1 aspect ratio math, hex-to-rgba converter, and shape drawing engine (rectangles, circles, lines, arrows, fill mode). |
| **Issue Exporter (Markdown & JSON)** | `src/utils/issueExporter.js` | 5 | Validates clean Markdown generation with user-selected fields (Title, Description, Priority), reordering, JSON scopes, and hotfix status exclusion. |
| **Custom Lists & Project Ideas** | `src/context/WorkspaceContext.jsx` | 2 | Sanitizes custom lists, soft-deleted list retention, ideas storage, and cross-project clipboard ID rebinding. |
| **Spell Checker Engine & Word Detection** | `src/extensions/spellcheck/` | 4 | Tests dictionary lookups (350K+ words), session ignored words, technical developer jargon bypass, and Core Web Vitals acronym recognition. |
| **Issue Image Markdown Format** | `src/utils/imageUtils.js` | 3 | Validates data-URL markdown parsing, image block conversion, and standalone web URL detection. |
| **Markdown Task Parser & Exporter** | `src/utils/markdownParser.js` | 2 | Confirms bi-directional Markdown parsing: serializing task lists to structured markdown and reconstructing task trees with subtasks. |
| **Recycle Bin & Soft Delete Logic** | `src/context/WorkspaceContext.jsx` | 7 | Verifies soft deletion of tasks and projects, 30-day retention countdown, Cmd+Z deletion stack tracking, hotfix column isolation, and restoration. |
| **Search & In-Page Keyword Highlight** | `src/utils/searchUtils.js` | 4 | Casing-preserving keyword splitting, regex character escaping, multiple occurrences, and match cycling navigation. |
| **Storage & Data Sanitization** | `src/utils/storage.js` | 6 | Validates metadata persistence (`liveUrl`, `githubUrl`, `author`), timestamp serialization, 30-day purge threshold, and status normalization. |
| **VS Code Syntax Highlighting & Tokenizer** | `src/utils/syntaxHighlighter.js` | 6 | Tests language aliases, XSS escaping, tokenization (JS, Python, JSON, HTML, CSS, SQL), line number gutter, and function/type detection. |
| **Task Operations & Clipboard & Drafts** | `src/context/WorkspaceContext.jsx` | 4 | Multi-item selection set operations, clipboard cut/copy transitions, draft restoration, and column reordering. |
| **Global Undo & Redo System** | `src/context/WorkspaceContext.jsx` | 3 | Exercises bidirectional Undo (`Cmd+Z`) and Redo (`Cmd+Y`), multi-task creations, and strict cross-project isolation. |

### Running the Test Suite
```bash
npm test
```
*Target benchmark: All 49 tests must pass in < 200ms.*

---

## 3. Core Architectural Quality Gates

### A. React 19 & Hook Rules Compliance
- All React Hooks (`useState`, `useRef`, `useMemo`, `useCallback`, `useEffect`) must be declared unconditionally at the very top of functional components.
- Components must **never** return early before all hooks are invoked (e.g. `if (!isEnabled) return ...` must only occur immediately before the JSX return).
- Linter verification:
  ```bash
  npx oxlint --quiet
  ```
  *Target benchmark: 0 errors.*

### B. Route-Wise & Project-Scoped Shortcut Isolation
- Shortcuts like `Cmd+Z` (Undo) and `Cmd+Y` / `Cmd+Shift+Z` (Redo) are strictly isolated to relevant task board routes (`/project/:projectId/tasks` or `/tasks`).
- When navigating unrelated views (Overview, Analytics, Notes, Settings, Feed, New Task, Edit Task), shortcut handlers return `false` without calling `preventDefault()`, allowing browser native input and editor undos to function unhindered.
- **Cross-Project Boundary Enforcement**: Undo history records the originating `projectId`. An undo command triggered while viewing Project A will never mutate, recover, or pop actions that took place in Project B.

### C. VS Code Syntax Highlighting & Code Block Standards
- Markdown code blocks are rendered with a VS Code-inspired IDE code view:
  - Supports JavaScript, TypeScript, Python, HTML/XML, CSS/SCSS, JSON, Bash/Shell, SQL, and Markdown.
  - Colors are governed strictly by design tokens (`--syntax-keyword`, `--syntax-storage`, `--syntax-string`, `--syntax-number`, `--syntax-comment`, `--syntax-function`, `--syntax-type`, `--syntax-variable`, `--syntax-constant`, `--syntax-tag`, `--syntax-attr`) in `src/theme/darkMode.css` and `src/theme/lightMode.css`—guaranteeing 100% theme harmony and zero hardcoded hex colors.
  - Features line number gutters (`.code-line-num`), language badges, line counts, and 1-click clipboard copy with status feedback.

### D. Search Match Precision & Toolbar Exclusion
- Page search highlighting scans document content while strictly filtering out UI elements designated with `[data-search-exclude]`, `.header-search-bar`, `.page-search-toolbar`, and header elements.
- Toolbar search term indicators use non-marking badges (`<span style="...">`) rather than `<mark className="search-highlight">`, preventing search banners from generating artificial false-positive match counts.

### E. Zero Cumulative Layout Shift (CLS)
- Selection states, dropdown toggles, and card focus rings must use CSS outline/box-shadow overlays rather than shifting dimensional borders or inserting shifting top banners.
- When an item is selected or deselected, neighboring cards must maintain fixed geometry with zero layout jitter.

### D. Focus & Selection Hygiene
- When a task card is clicked or focused, it is selected.
- When focus leaves the task card or the user clicks on the board canvas or outside components, the task is **automatically unselected**.

### E. Code Block Rendering & Placeholder Protection
- Markdown code blocks (```...```) must be tokenized using collision-free sentinel identifiers (e.g., `DEVORBITCODEBLOCKTOKEN${index}X`) prior to inline formatting parsing.
- Replacement must use literal string splitting (`.split().join()`) rather than regex `.replace()` to prevent unintended dollar-sign (`$$`, `$&`) expansions.

### F. WebGL 3D Graceful Fallback & Realistic Procedural Solar System
- Any 3D component (e.g., `@react-three/fiber` in `ProjectOrbitHero3D`) must be encapsulated within a React Error Boundary (`WebGLErrorBoundary`).
- **Zero External Texture Assets**: All celestial surface textures (Sun, Mercury, Venus, Earth, Earth Clouds, Moon, Mars, Jupiter with Great Red Spot, Saturn with tilted rings/Cassini division, Uranus, Neptune) are procedurally generated at startup using standard HTML5 Canvas 2D APIs. This guarantees 100% offline functionality, zero CORS hurdles, and zero image asset download latency.
- **Bi-Thematic Celestial Atmosphere (Light & Dark Mode)**:
  - In **Dark Mode**, the 3D scene renders over an authentic deep night sky (`#020409`) featuring a 2,000-point multi-spectral starfield (O/B blue-white, A/F white, G yellow, K/M red giants) with subtle scintillation/twinkle and distant interstellar nebular dust.
  - In **Light Mode**, the hero section adapts into an ethereal daytime celestial observatory (`#f0f6fc` to `#e0f2fe`) with delicate cobalt/indigo celestial particles, soft daytime ambient fill, and azure orbital guides.
- **Astronomical Illumination & Orbits**: Physical point lighting originates from the central blazing Sun, naturally creating realistic day/night terminator lines on orbiting planets, accompanied by Keplerian velocity distribution and dynamic orbiting natural satellites (Earth's Moon, Jupiter's Europa & Io, Saturn's Titan).
- **Subtle 3D Mouse & Pointer Interaction**:
  - **Orrery Tilt**: Mouse movements gently pitch, yaw, and roll the solar plane.
  - **Celestial Beacon Light**: A smooth 3D cursor light glides across the scene, casting dynamic sheens on nearby planet surfaces.
  - **Planet Hover Reaction**: Hovering near planets gently pulses their scale up by 15% with smooth spring dampening.
  - **Text Clearance**: The solar system is positioned in the lower-mid depth plane (`[0, -0.65, -0.8]`), ensuring the blazing Sun never obstructs foreground typography.
- **Graceful Fallback**: If WebGL context creation fails or hardware acceleration is disabled, an animated CSS/SVG solar system on a dark/light cosmic background renders seamlessly.

### G. Performance-First Scroll Reveal System
- All landing page sections and feature cards use `<ScrollReveal>` powered by `IntersectionObserver` and composite-only CSS transitions (`opacity`, `transform: translateY(...)`).
- **Cascaded Staggering**: Cards reveal sequentially (`0ms, 80ms, 160ms, 240ms`) for a signature fluid entrance.
- **Accessibility Compliance**: Automatically honors `@media (prefers-reduced-motion: reduce)`, immediately displaying content at `opacity: 1` and `transform: none` to prevent content from remaining hidden.
- **Native CSS Scroll-Timeline Enhancement**: Implements `@supports ((animation-timeline: view()) and (animation-range: entry))` progressive enhancement for browsers with native CSS scroll-driven animation engines.

---

## 4. Manual QA Verification Checklist

Before releasing or merging changes, execute the following manual test pass:

### 1. Kanban Board & Task Actions
- [ ] **Multi-Selection**: Click task card $\rightarrow$ task outline activates. Click outside on board $\rightarrow$ task unselects immediately.
- [ ] **Batch Cut & Paste**: Select 2 tasks with `Cmd+Click`, press `Cmd+X`, navigate to another column or hover, press `Cmd+V`. Verify tasks move cleanly.
- [ ] **Done Drawer**: Drag a card into the Done drawer. Verify it collapses without page jitter.
- [ ] **Hot Fix Badging**: Toggle a task as Hot Fix. Verify high-visibility flame badge and isolation in the Hot Fix section.

### 2. Search & Spellcheck
- [ ] **Page Search (`Cmd+F`)**: Type a keyword in the header search bar. Open a task in edit mode. Verify the keyword highlights in the synchronized underlay while the input/textarea remains fully editable.
- [ ] **Autofocus**: Open New Task screen (`tasks/new`). Verify the Title input has immediate focus with active cursor.
- [ ] **Spellcheck Underlay**: Type intentional misspellings (e.g. `teh appilcation`). Verify red wavy underline appears beneath misspelled words without causing textarea cursor jumps.

### 3. Resource & Knowledge Feed & Parallel Collaboration
- [ ] **Feed Cleanliness**: Verify the feed stream does not show top banner cards or inline composers; instead it shows clean category tabs, search, and resource cards.
- [ ] **Parallel Collaboration Column**: Verify the thin collaboration column sits parallel to the feed stream, rendering member avatars, green/amber presence beacons, roles, and current activity.
- [ ] **URL Auto-Detection**: Paste a YouTube link $\rightarrow$ auto-detects `Video` and embeds responsive player.
- [ ] **Research Papers**: Paste an arXiv URL $\rightarrow$ auto-detects `Paper` category.
- [ ] **Collaborator Mentions**: Type `@` in a comment thread $\rightarrow$ collaborator suggestion menu appears, clicking inserts `@handle`.

### 4. Universal Circular Add Button
- [ ] **45-Degree Rotation**: Click circular floating `+` button in bottom right. Verify smooth transition rotating 45° into a cross `×` button and opening the selection popup.
- [ ] **Popup Options**: Verify popup contains:
  - New task (Blue `#0084ff` check icon)
  - New project (Purple `#8b5cf6` folder icon)
  - Feed post (Rose `#f43f5e` share icon)
  - New idea (Amber `#f59e0b` lightbulb icon)
- [ ] **Re-click or Outside Dismiss**: Click the `×` button or outside popup $\rightarrow$ menu closes and button rotates smoothly back to 0° `+`.

### 5. 3D Launch Landing Page & Realistic Solar System
- [ ] **WebGL Celestial Hero**: Visit `/landing`. Verify 3D central Sun, orbital rings, realistic planets, orbiting moons, and tilted Saturn rings render smoothly at 60fps on a deep black cosmic night sky in Dark Mode and an ethereal celestial observatory in Light Mode.
- [ ] **Light Mode Cohesion**: Toggle to Light Mode. Verify the header is a crisp white frosted glass bar, navigation links and dark logo are crystal clear, and the hero section blends seamlessly into the page without black box artifacts.
- [ ] **Text Clearance**: Verify the central Sun sits below the description text, framed cleanly with zero text overlap.
- [ ] **Interactive 3D Mouse Feedback**: Move cursor across screen. Verify smooth orrery tilt, celestial cursor beacon sheen, and planet hover scale expansion (1.15x).
- [ ] **Scroll Reveal Cascades**: Scroll through the landing page. Verify Orbit cards, feature tabs, and extension cards smoothly glide upward into view with staggered reveals.
- [ ] **Responsive Fallback**: Emulate mobile or non-WebGL viewport. Verify 2D cosmic solar system fallback renders cleanly with zero console errors.

### 5. Recycle Bin & Soft Deletion
- [ ] **Task Soft Deletion**: Move a task to Recycle Bin. Open `/recycle-bin`. Verify task displays days remaining until permanent purge (30-day window).
- [ ] **Restore Action**: Click Restore. Verify task reappears in its original project and column.

### 6. Task Completion State & List Restoration
- [ ] **Completion Toggle**: Complete a task from "Queued tasks" (`later`) or "Hot Fix" (`hotfix`). Verify:
  - Task moves to the Completed / Done collapsible list.
  - Task has `isCompleted: true` (and `is_completed: true`).
  - Task records `previousStatus` indicating the original list origin.
- [ ] **Uncheck Restoration**: Uncheck the completed task from the Done list or Task List view. Verify:
  - Task moves back to its **original previous list** (e.g. `later` or `hotfix`), rather than defaulting to `current`.
  - If the task was a `hotfix`, `isHotfix: true` and the `hotfix` tag are restored.
  - Task's `isCompleted` reverts to `false`.
- [ ] **Directly Completed Fallback**: For tasks created directly with status `done`, unchecking falls back safely to `current`.
- [ ] **Storage Sanitization**: Verify `storage.js` preserves and normalizes `isCompleted` and `previousStatus` across app reloads and recycle bin operations.

### 7. Home Screen Task Project Selection
- [ ] **Home Screen Add Task**: Trigger "New task" from the home screen (`/` or `/dashboard`) via UniversalAddButton `+` or `Cmd+N`.
  - If multiple projects exist, verify the **Select Target Project** modal opens asking which project to add the task to.
  - Selecting a project opens `/project/:projectId/tasks/new` with that project selected.
  - On `/tasks/new`, verify the Target Project selector is always visible at the top, requires selecting a project, and alerts the user if unselected on save.

### 8. Rich Text URL Auto-Detection
- [ ] **Plain URL Autolink**: In task descriptions or comments, write plain URLs such as `https://github.com`, `http://localhost:3000`, or `www.google.com`.
  - Verify they are automatically detected and rendered as clickable `<a>` links.
  - Verify trailing punctuation (e.g. `https://vite.dev.`) is cleanly excluded from the link URL.
  - Clicking a link opens in a new tab (`target="_blank"`) without selecting or toggling the task card.

### 9. Edit Task Description Default Preview Mode
- [ ] **Edit Task Default Preview**: Click or double-click to edit an existing task.
  - Verify the task description opens in **Preview** mode by default, rendering markdown, code blocks, images, and links cleanly.
  - Clicking the "Edit" tab switches to the editor.
  - When creating a brand-new task, verify description opens in "Edit" mode by default for immediate typing.

### 10. Sketchboard Auto-Save & Collapsible Task Previews
- [ ] **Real-Time Auto-Save**: In the create or edit task screen, draw on the Sketchboard whiteboard.
  - Verify every stroke automatically syncs to the task state without requiring a manual "Save Illustration" button click.
  - Verify saving the task (or `⌘S`) preserves the sketch data URL into the task payload and extension storage.
- [ ] **Collapsible Kanban & List Preview**: View the task in the Kanban board or List view.
  - Verify a collapsible "Sketch / Illustration" accordion button appears directly below the description.
  - Clicking "Show" reveals the rendered illustration preview with proper contrast and border styling.
  - Clicking "Hide" smoothly collapses the preview.
  - Clicking the accordion header does not trigger task card selection or route navigation.

### 11. Sketchboard Shapes, Extended Tools & 1.6:1 Aspect Ratio
- [ ] **1.6 : 1 Aspect Ratio Enforcement**:
  - Open the Sketchboard canvas on the edit/create task screen.
  - Verify the drawing area enforces a 1.6:1 width-to-height aspect ratio (`width: 1.6, height: 1`) instead of the previous hardcoded 200px strip.
  - Verify canvas dimensions automatically adapt to screen width (e.g. 800px width yields 500px height, 960px width yields 600px height) providing spacious room for diagrams and wireframes.
- [ ] **Geometric Shapes Engine**:
  - Select **Rectangle**: Drag on canvas. Verify a live preview box expands smoothly and commits on release.
  - Select **Circle**: Drag on canvas. Verify a live circle/ellipse expands smoothly and commits on release.
  - Select **Line**: Drag on canvas. Verify a straight line connects start and end points cleanly.
  - Select **Arrow**: Drag on canvas. Verify a vector arrow with a directional arrowhead renders crisply.
- [ ] **Shape Fill Modifier (Paint Bucket)**:
  - Toggle the Fill button. When enabled, verify rectangles, circles, and arrowheads render with a soft semi-transparent tint (`25%` opacity) bordered by a solid stroke outline.
- [ ] **Extended Sketching Tools**:
  - **Highlighter**: Select the highlighter tool. Verify it draws a translucent, broad stroke (3x width, 35% opacity) over lines and notes.
  - **Stroke Width**: Switch between 2px, 4px, 8px, and 14px widths.
  - **Dot Grid Guide**: Click the grid icon to toggle the subtle radial dot alignment grid guide on the canvas.
  - **Multi-Step Undo / Redo**: Draw a stroke, draw a rectangle, draw an arrow. Click Undo repeatedly to step backward through actions; click Redo to step forward.
  - **Download PNG**: Click the download icon to immediately export the sketch as a PNG file.

---

## 5. Residual Code & Decluttering Protocols

To maintain an agile, high-performance codebase, devOrbit enforces regular residual code sweeps:

1. **Dead Component Detection**:
   - Run automated import scanning across `src/components/` and `src/pages/` to identify unreferenced files.
   - Any modal or page supplanted by an inline or unified screen must be retired immediately.
2. **Route Unification**:
   - Routes must follow unified plural naming conventions (`/project/:projectId/tasks/:taskId`).
   - Duplicate singular alias routes (`/project/:projectId/task/:taskId`) must not be retained.
3. **Chunk Optimization**:
   - Heavy dependencies (Three.js, Lucide icons, Spellcheck dictionary) must be isolated into distinct manual chunks in `vite.config.js` to ensure the core bundle stays under 150kB gzip.
