/**
 * devOrbit Dynamic Extension CSS Style Injector
 *
 * Allows extensions to inject custom styles into the document head when active,
 * and guarantees clean style removal when disabled or uninstalled.
 */

const STYLE_ID_PREFIX = 'devorbit-ext-style-';

/**
 * Injects or updates CSS for a specified extension.
 *
 * @param {string} extensionId - Unique extension identifier
 * @param {string} cssContent - Raw CSS rules to inject
 * @param {Object} [options] - Options { scopedClass }
 * @returns {HTMLStyleElement|null} The style element, or null in headless env
 */
export function injectExtensionCSS(extensionId, cssContent, options = {}) {
  if (typeof document === 'undefined') return null;
  if (!extensionId || !cssContent) return null;

  const styleId = `${STYLE_ID_PREFIX}${extensionId}`;
  let styleEl = document.getElementById(styleId);

  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.setAttribute('data-extension-id', extensionId);
    if (options.scopedClass) {
      styleEl.setAttribute('data-scope', options.scopedClass);
    }
    document.head.appendChild(styleEl);
  }

  // Prepend metadata comment for debugging in DevTools
  const formattedCss = `/* Extension: ${extensionId} */\n${cssContent.trim()}`;
  if (styleEl.textContent !== formattedCss) {
    styleEl.textContent = formattedCss;
  }

  return styleEl;
}

/**
 * Removes the injected CSS for a specified extension from document.head.
 *
 * @param {string} extensionId - Unique extension identifier
 * @returns {boolean} True if a style element was removed, false otherwise
 */
export function removeExtensionCSS(extensionId) {
  if (typeof document === 'undefined') return false;
  if (!extensionId) return false;

  const styleId = `${STYLE_ID_PREFIX}${extensionId}`;
  const styleEl = document.getElementById(styleId);
  if (styleEl && styleEl.parentNode) {
    styleEl.parentNode.removeChild(styleEl);
    return true;
  }
  return false;
}

/**
 * Checks if styles are currently injected for an extension.
 *
 * @param {string} extensionId - Unique extension identifier
 * @returns {boolean}
 */
export function hasExtensionCSS(extensionId) {
  if (typeof document === 'undefined') return false;
  return Boolean(document.getElementById(`${STYLE_ID_PREFIX}${extensionId}`));
}
