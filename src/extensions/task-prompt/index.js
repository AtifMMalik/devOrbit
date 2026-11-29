/**
 * Task AI Prompt Extension
 * Enables attaching LLM / AI implementation prompts and execution directives directly to tasks.
 */
export const TASK_PROMPT_EXTENSION_ID = 'task-prompt';

export const isTaskPromptEnabled = (isExtensionActive) => {
  return typeof isExtensionActive === 'function' ? isExtensionActive('task-prompt') : false;
};
