import React from 'react';
import { usePomodoroExtension } from './pomodoro';

/**
 * ExtensionHost:
 * Coordinates the automated injection and execution of enabled extensions.
 * Follows the two-phase lifecycle:
 * Phase 1: Platform core & workspace data are loaded.
 * Phase 2: ExtensionHost mounts, executing extension hooks to inject code,
 *          register UI slots, inject CSS, and start extension operations.
 */
export const ExtensionHost = () => {
  // Built-in & installed extension auto-injection hooks
  usePomodoroExtension();

  return null;
};
