/**
 * devOrbit Extension Permissions & Data Guard Engine
 *
 * Enforces strict security boundaries and data integrity rules:
 * 1. Scoped Extension Data: Extensions can store and manage their own sandboxed
 *    JSON in `workspace.extensionsData[extensionId]` (Recommended).
 * 2. Value-Only Updates: If permitted, extensions can update values of existing keys,
 *    but cannot delete or rename core keys.
 * 3. Shape Augmentation (Add-Only): Extensions can augment core JSON structures by
 *    adding new keys/objects on top of the core shape, but CANNOT delete any core keys.
 * 4. UI & Style Injection Permissions: Governs which slots and CSS injections are authorized.
 */

export const PERMISSION_TYPES = {
  DATA_SCOPED: 'data:scoped',
  DATA_UPDATE_VALUES: 'data:update-values',
  DATA_AUGMENT_SHAPE: 'data:augment-shape',
  UI_INJECT_SLOT: 'ui:inject-slot',
  UI_INJECT_CSS: 'ui:inject-css',
};

export const DEFAULT_PERMISSIONS = {
  data: {
    mode: 'scoped', // 'scoped' (recommended) | 'augment-core'
    allowUpdateValues: false,
    allowAugmentShape: false,
    allowedNewKeys: [],
  },
  ui: {
    slots: [],
    injectCSS: true,
  },
};

/**
 * Validates declared extension permissions against standard schema.
 */
export function validatePermissions(permissions = {}) {
  const normalized = {
    data: {
      mode: permissions?.data?.mode === 'augment-core' ? 'augment-core' : 'scoped',
      allowUpdateValues: Boolean(permissions?.data?.allowUpdateValues),
      allowAugmentShape: Boolean(permissions?.data?.allowAugmentShape),
      allowedNewKeys: Array.isArray(permissions?.data?.allowedNewKeys)
        ? permissions.data.allowedNewKeys
        : [],
    },
    ui: {
      slots: Array.isArray(permissions?.ui?.slots) ? permissions.ui.slots : [],
      injectCSS: permissions?.ui?.injectCSS !== false,
    },
  };
  return normalized;
}

/**
 * Value-Only Update Guard:
 * Allows updating values of existing keys, but strictly prevents key deletion,
 * renaming, or adding unauthorized keys.
 *
 * @param {Object} originalEntity - The core entity (e.g. task, project)
 * @param {Object} updates - The incoming updates
 * @param {Array<string>} [allowedKeys] - Optional whitelist of mutable keys
 * @returns {{ success: boolean, updated: Object, error?: string }}
 */
export function guardValueUpdate(originalEntity, updates, allowedKeys = null) {
  if (!originalEntity || typeof originalEntity !== 'object' || Array.isArray(originalEntity)) {
    return { success: false, updated: originalEntity, error: 'Target entity must be a valid object' };
  }
  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
    return { success: false, updated: originalEntity, error: 'Updates must be a valid object' };
  }

  const originalKeys = new Set(Object.keys(originalEntity));
  const incomingKeys = Object.keys(updates);

  // Check 1: Ensure no new keys are added if only value updates are permitted
  for (const key of incomingKeys) {
    if (!originalKeys.has(key)) {
      return {
        success: false,
        updated: originalEntity,
        error: `Permission Denied: Adding new key "${key}" is forbidden under value-only update permission`,
      };
    }
    if (allowedKeys && !allowedKeys.includes(key)) {
      return {
        success: false,
        updated: originalEntity,
        error: `Permission Denied: Modifying restricted key "${key}" is not permitted`,
      };
    }
  }

  // Create clean updated entity preserving all original keys
  const updated = { ...originalEntity };
  for (const key of incomingKeys) {
    updated[key] = updates[key];
  }

  // Check 2: Verify zero original keys were deleted or dropped
  for (const key of originalKeys) {
    if (!(key in updated)) {
      return {
        success: false,
        updated: originalEntity,
        error: `Security Violation: Core key "${key}" cannot be deleted or removed`,
      };
    }
  }

  return { success: true, updated };
}

/**
 * Shape Augmentation Guard (Add-Only):
 * Allows adding new keys/objects on top of the core JSON shape.
 * Strictly prevents removing ANY existing core keys.
 *
 * @param {Object} originalShape - Baseline entity or workspace structure
 * @param {Object} augmentedShape - Proposed shape with extension additions
 * @param {Object} [options] - Configuration { allowedNewKeys, namespacePrefix }
 * @returns {{ success: boolean, augmented: Object, error?: string }}
 */
export function guardShapeAugmentation(originalShape, augmentedShape, options = {}) {
  if (!originalShape || typeof originalShape !== 'object') {
    return { success: false, augmented: originalShape, error: 'Baseline shape must be an object' };
  }
  if (!augmentedShape || typeof augmentedShape !== 'object') {
    return { success: false, augmented: originalShape, error: 'Augmented shape must be an object' };
  }

  const { allowedNewKeys = [], namespacePrefix = null } = options;
  const originalKeys = Object.keys(originalShape);

  // Check 1: Strict Non-Deletion: Every single original core key MUST be present
  for (const coreKey of originalKeys) {
    if (!(coreKey in augmentedShape)) {
      return {
        success: false,
        augmented: originalShape,
        error: `Security Violation: Core key "${coreKey}" was removed. Extensions may only add new keys, never remove core keys.`,
      };
    }
  }

  // Check 2: Validate new keys added
  const newKeys = Object.keys(augmentedShape).filter((k) => !(k in originalShape));
  for (const newKey of newKeys) {
    if (namespacePrefix && !newKey.startsWith(namespacePrefix)) {
      return {
        success: false,
        augmented: originalShape,
        error: `Security Violation: New key "${newKey}" does not match required namespace prefix "${namespacePrefix}"`,
      };
    }
    if (allowedNewKeys.length > 0 && !allowedNewKeys.includes(newKey) && !newKey.startsWith('ext_')) {
      return {
        success: false,
        augmented: originalShape,
        error: `Permission Denied: Key "${newKey}" is not declared in allowedNewKeys manifest`,
      };
    }
  }

  return { success: true, augmented: { ...augmentedShape } };
}

/**
 * Scoped Data Accessor & Guard (Recommended Architecture):
 * Provides completely isolated namespaced storage inside `workspace.extensionsData[extensionId]`.
 * This isolates extensions from each other and protects core workspace structures.
 */
export function getExtensionScopedData(extensionsData = {}, extensionId, defaultData = {}) {
  if (!extensionsData || typeof extensionsData !== 'object') {
    return { ...defaultData };
  }
  const existing = extensionsData[extensionId];
  if (existing && typeof existing === 'object') {
    return { ...defaultData, ...existing };
  }
  return { ...defaultData };
}

/**
 * Safely updates scoped extension data within the extensionsData dictionary.
 */
export function setExtensionScopedData(extensionsData = {}, extensionId, nextData) {
  const currentStore = (extensionsData && typeof extensionsData === 'object' && !Array.isArray(extensionsData))
    ? { ...extensionsData }
    : {};

  currentStore[extensionId] = typeof nextData === 'function'
    ? nextData(currentStore[extensionId] || {})
    : nextData;

  return currentStore;
}
