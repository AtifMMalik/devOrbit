# devOrbit Extension Architecture & Plugin Specification

This document details the modular extension architecture for devOrbit. It establishes strict security boundaries, governed data permissions, a two-phase loading lifecycle, slot-based UI component injection, dynamic scoped CSS injection, and reusable React hooks.

---

## 1. Architectural Principles

1. **Host Resilience First**: The core platform boots independently of extensions. An error, exception, or crash in an extension must never bring down or freeze the host workspace.
2. **Governed Data Permissions**: Extensions are granted explicit permissions to mutate values, augment data shapes, or maintain isolated JSON state. Deletion of core keys is strictly prohibited across all permission tiers.
3. **Decoupled UI Slots**: Core application views (Sidebar, Header, Task Board, Modals) do not hardcode extension imports. Instead, they provide declarative `<ExtensionSlot name="..." />` mount points.
4. **Clean Lifecycle & Zero-Leak Teardown**: When an extension is disabled or uninstalled, its injected styles, registered slots, and active event listeners are torn down cleanly and immediately without requiring a browser reload.

---

## 2. Permission Model & Security Boundaries

Each extension declares its required capabilities in its manifest (`permissions` block):

```json
{
  "permissions": {
    "data": {
      "mode": "scoped",
      "allowUpdateValues": false,
      "allowAugmentShape": false,
      "allowedNewKeys": []
    },
    "ui": {
      "slots": ["sidebar:bottom"],
      "injectCSS": true
    }
  }
}
```

### Permission Tiers

| Permission Mode | Capabilities | Security Boundary & Restrictions |
|---|---|---|
| **Scoped Data JSON** *(Recommended)* | Reads & writes to `workspace.extensionsData[extensionId]` | **100% Sandboxed**. Zero access to mutate core keys. Protected from collisions with other extensions. |
| **Value-Only Update** | Modifies existing values of permitted fields in core entities (e.g., tasks or projects) | **Cannot add new keys** and **cannot delete existing keys**. Guard validates that `Object.keys(original)` remains intact. |
| **Shape Augmentation (Add-Only)** | Adds new keys or nested objects on top of the baseline entity shape | **Strict Non-Deletion Policy**: Every single core key must remain. Extensions may only append approved keys (e.g. `sketchData` or namespaced `ext_*`). |

### Guard Implementations (`src/extensions/core/permissions.js`)

#### A. Value-Only Update Guard (`guardValueUpdate`)
```javascript
export function guardValueUpdate(originalEntity, updates, allowedKeys = null) {
  // 1. Ensures no undeclared keys are added
  for (const key of Object.keys(updates)) {
    if (!(key in originalEntity)) {
      return { success: false, error: `Adding new key "${key}" is forbidden under value-only update permission` };
    }
  }
  // 2. Preserves every existing key
  const updated = { ...originalEntity, ...updates };
  for (const key of Object.keys(originalEntity)) {
    if (!(key in updated)) {
      return { success: false, error: `Core key "${key}" cannot be deleted or removed` };
    }
  }
  return { success: true, updated };
}
```

#### B. Shape Augmentation Guard (`guardShapeAugmentation`)
```javascript
export function guardShapeAugmentation(originalShape, augmentedShape, options = {}) {
  // Strict check: No core keys may be omitted
  for (const coreKey of Object.keys(originalShape)) {
    if (!(coreKey in augmentedShape)) {
      return { success: false, error: `Core key "${coreKey}" was removed. Extensions may only add new keys.` };
    }
  }
  return { success: true, augmented: { ...augmentedShape } };
}
```

---

## 3. Two-Phase Loading Lifecycle

The platform follows a deterministic two-phase loading sequence:

```mermaid
flowchart TD
    subgraph Phase 1: Core Platform Boot
        A["loadWorkspaceData()"] --> B["Sanitize Core JSON + extensionsData"]
        B --> C["WorkspaceProvider & Core State Mount"]
        C --> D["AppLayout & Shell Mount (with ExtensionSlots)"]
    end

    subgraph Phase 2: Extension Loader & Injection
        D --> E["ExtensionHost Mounts"]
        E --> F["Load Installed & Enabled Extensions"]
        F --> G["Validate Permissions & Init defaultData"]
        G --> H["Inject Scoped CSS (injectExtensionCSS)"]
        H --> I["Register Components into target ExtensionSlots"]
        I --> J["Extension Starts Operating (Reactive useExtensionData)"]
    end

    subgraph Phase 3: Disable & Teardown
        K["User disables extension in panel"]
        K --> L["removeExtensionCSS(extensionId)"]
        L --> M["slotRegistry.unregisterAll(extensionId)"]
        M --> N["Slot unmounts extension UI without reload"]
    end
```

1. **Phase 1: Core Platform Boot**:
   - `loadWorkspaceData()` reads workspace state from storage.
   - Core state contains `projects`, `tasks`, `notes`, `ideas`, and `extensionsData: {}`.
   - `WorkspaceProvider` and `AppLayout` mount. Core slots render idle fallbacks.
2. **Phase 2: Extension Loader & Injection**:
   - `ExtensionHost` runs inside the mounted layout.
   - For each enabled extension, its registration hook (e.g. `usePomodoroExtension`) executes:
     - Scoped default JSON shape is initialized in `extensionsData[id]`.
     - Scoped CSS is injected into `<head>` (`<style id="devorbit-ext-style-{id}">`).
     - UI components are registered to their declared slots (`slotRegistry.register(...)`).
   - `ExtensionSlot` receives the registration event and renders the extension component.
3. **Phase 3: Clean Teardown**:
   - When disabled, `removeExtensionCSS` strips the style tag.
   - `slotRegistry.unregisterAll` unmounts the slot component.
   - Core layout returns to default state seamlessly.

---

## 4. UI Component & Style Injection System

### Extension Slot Primitive (`<ExtensionSlot />`)
Slots are declarative mount points placed throughout devOrbit:

```jsx
import { ExtensionSlot } from '../../extensions/core';

export const Sidebar = () => {
  return (
    <aside className="sidebar">
      {/* Core navigation items */}
      <ProjectTree />

      {/* Dynamic Extension Slot at bottom of sidebar */}
      <ExtensionSlot
        name="sidebar:bottom"
        context={{ variant: 'sidebar-card' }}
        fallback={null}
      />
    </aside>
  );
};
```

#### Standard Slot Mount Points
- `sidebar:bottom`: Bottom widget area of the main sidebar (e.g., Pomodoro Focus Timer).
- `sidebar:nav`: Sidebar navigation entries.
- `header:actions`: Top header action buttons.
- `task:card:badges`: Custom badge chips on Kanban cards.
- `task:modal:tabs`: Extra tabs in the task editor (e.g., Sketchboard canvas).
- `project:tabs`: Extra tabs in project overview.
- `dashboard:widget`: Dashboard overview cards.

### Fault Isolation: `ExtensionErrorBoundary`
Every component rendered inside `<ExtensionSlot />` is wrapped in an `ExtensionErrorBoundary`. If an extension throws a runtime error during rendering:
- The error is isolated to that specific slot.
- A discreet warning banner is displayed in place of the crashed widget.
- The rest of devOrbit remains completely functional and responsive.

### Dynamic CSS Injector (`src/extensions/core/styleInjector.js`)
- `injectExtensionCSS(extensionId, cssContent)`: Creates `<style id="devorbit-ext-style-${extensionId}">` in `<head>`.
- `removeExtensionCSS(extensionId)`: Removes the style element on unmount or disable.
- Pre-annotated with `/* Extension: ${extensionId} */` for transparency in browser DevTools.

---

## 5. React Hooks API (`src/extensions/core/hooks.js`)

### `useExtensionData(extensionId, defaultData)`
Provides safe, reactive access to the extension's scoped JSON data.

```javascript
import { useExtensionData } from '../core';

const MyExtensionWidget = () => {
  const [data, updateData, resetData] = useExtensionData('my-ext', {
    counter: 0,
    themePreference: 'dark',
  });

  const increment = () => {
    updateData((prev) => ({ ...prev, counter: (prev.counter || 0) + 1 }));
  };

  return <button onClick={increment}>Count: {data.counter}</button>;
};
```

### `useRegisterExtension(bundle)`
The primary hook used by extensions to inject their code, slots, and styles automatically:

```javascript
import { useRegisterExtension } from '../core';
import { MyWidget } from './MyWidget';
import manifest from './manifest.json';

const bundle = {
  manifest,
  slots: {
    'sidebar:bottom': MyWidget,
  },
  styles: `.my-widget { color: var(--color-primary); }`,
};

export const useMyExtension = () => {
  useRegisterExtension(bundle);
};
```

### `useExtension(extensionId)`
Returns the current status, manifest, permissions, and active config of an extension:
```javascript
const { extension, isActive, permissions, config } = useExtension('pomodoro');
```

---

## 6. Reference Implementation: Pomodoro Focus Timer

The Pomodoro extension demonstrates this architecture end-to-end:

### File Structure
```text
src/extensions/pomodoro/
├── pomodoro.manifest.json    # Declares metadata, permissions & defaultData
├── pomodoroDefinition.js     # Shared metadata & scoped CSS styles
├── pomodoro.css              # Raw CSS styling
├── PomodoroWidget.jsx        # UI component with timer logic
└── index.js                  # Extension bundle & usePomodoroExtension hook
```

### Manifest (`pomodoro.manifest.json`)
```json
{
  "id": "pomodoro",
  "name": "Pomodoro Focus Timer",
  "version": "1.1.0",
  "author": "devOrbit Labs",
  "category": "Productivity",
  "icon": "Timer",
  "installed": true,
  "enabled": true,
  "permissions": {
    "data": {
      "mode": "scoped",
      "allowUpdateValues": false,
      "allowAugmentShape": false
    },
    "ui": {
      "slots": ["sidebar:bottom"],
      "injectCSS": true
    }
  },
  "defaultData": {
    "completedSessions": 0,
    "workMinutes": 25,
    "breakMinutes": 5
  }
}
```

### Scoped Data Integration (`PomodoroWidget.jsx`)
Instead of reading directly from ad-hoc `localStorage`, Pomodoro uses `useExtensionData`:

```jsx
export const PomodoroWidget = ({ variant = 'compact' }) => {
  const [extData, updateExtData] = useExtensionData('pomodoro', {
    completedSessions: 0,
    workMinutes: 25,
    breakMinutes: 5,
  });

  const completedSessions = extData?.completedSessions || 0;

  // On work session completion:
  const handleSessionComplete = () => {
    updateExtData((prev) => ({
      ...prev,
      completedSessions: (prev?.completedSessions || 0) + 1,
    }));
  };
  // ...
};
```

### Decoupled Mounting
`Sidebar.jsx` contains **zero imports** of `PomodoroWidget`:
```jsx
{/* Rendered dynamically via ExtensionSlot */}
<ExtensionSlot name="sidebar:bottom" context={{ variant: 'sidebar-card' }} />
```

---

## 7. Extension Creator Guide: How to Build & Publish

1. **Create the Extension Folder**:
   Create a new directory in `src/extensions/<your-extension-id>`.
2. **Author the Manifest**:
   Define `permissions` (scoped data mode, UI slots, CSS injection) and `defaultData`.
3. **Build the JSX Component**:
   Implement your React component using `useExtensionData` for state.
4. **Style with CSS**:
   Add CSS with scoped class names (`.ext-<id>-*`).
5. **Export the Bundle & Custom Hook**:
   Export `{ manifest, slots, styles }` and wrap with `useRegisterExtension(bundle)`.
6. **Register in Host**:
   Add to `src/extensions/ExtensionHost.jsx` to load with the platform.
