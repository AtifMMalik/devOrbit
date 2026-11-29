import { PomodoroWidget } from './PomodoroWidget.jsx';
import { manifest, POMODORO_STYLES } from './pomodoroDefinition.js';
import { registerExtension, useRegisterExtension } from '../core/index.js';

export const pomodoroExtensionBundle = {
  manifest,
  slots: {
    'sidebar:bottom': PomodoroWidget,
  },
  styles: POMODORO_STYLES,
};

/**
 * Custom hook to inject Pomodoro extension automatically.
 */
export const usePomodoroExtension = () => {
  return useRegisterExtension(pomodoroExtensionBundle);
};

/**
 * Imperative registration helper.
 */
export const registerPomodoroExtension = () => {
  return registerExtension(pomodoroExtensionBundle);
};

export { PomodoroWidget, manifest, POMODORO_STYLES };
