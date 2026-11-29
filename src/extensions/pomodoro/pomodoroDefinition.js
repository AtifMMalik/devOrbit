import manifest from './pomodoro.manifest.json' with { type: 'json' };

export const POMODORO_STYLES = `
/* Scoped CSS for Pomodoro Focus Timer Extension */
.pomodoro-sidebar-card {
  position: relative;
  overflow: hidden;
  transition: all var(--transition-normal, 200ms ease);
}

.pomodoro-sidebar-card:hover {
  border-color: var(--color-primary-light, #38bdf8) !important;
}

.pomodoro-pulse-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2.5px;
  background-size: 200% 100%;
  animation: pomodoro-pulse 1.8s infinite linear;
}

@keyframes pomodoro-pulse {
  0% {
    background-position: 100% 0;
  }
  100% {
    background-position: -100% 0;
  }
}

.pomodoro-completed-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 6px;
  border-radius: var(--radius-full, 9999px);
  background-color: var(--bg-surface-active, rgba(255, 255, 255, 0.05));
  font-size: 10px;
  color: var(--text-secondary, #94a3b8);
  font-family: var(--font-mono, monospace);
}
`;

export { manifest };
