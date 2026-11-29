import { useState, useEffect, useCallback, useContext } from 'react';
import { slotRegistry } from './slotRegistry.js';
import { injectExtensionCSS, removeExtensionCSS } from './styleInjector.js';
import { useExtensions } from '../ExtensionContext.jsx';
import { getExtensionScopedData } from './permissions.js';

/**
 * Hook to access and mutate an extension's scoped JSON data.
 * The data is stored in the workspace's extensionsData dictionary,
 * keeping it safely isolated from core data and other extensions.
 *
 * @param {string} extensionId
 * @param {Object} [defaultData]
 * @returns {[Object, Function, Function]} [data, updateData, resetData]
 */
export function useExtensionData(extensionId, defaultData = {}) {
  const { getExtensionData, updateExtensionData } = useExtensions();

  const data = getExtensionData
    ? getExtensionData(extensionId, defaultData)
    : defaultData;

  const updateData = useCallback(
    (updater) => {
      if (updateExtensionData) {
        updateExtensionData(extensionId, updater, defaultData);
      }
    },
    [extensionId, updateExtensionData, defaultData]
  );

  const resetData = useCallback(() => {
    if (updateExtensionData) {
      updateExtensionData(extensionId, () => defaultData, defaultData);
    }
  }, [extensionId, updateExtensionData, defaultData]);

  return [data, updateData, resetData];
}

/**
 * Hook to query an extension's status, manifest, and permissions.
 *
 * @param {string} extensionId
 */
export function useExtension(extensionId) {
  const { extensions, isExtensionActive } = useExtensions();
  const extension = extensions?.find((e) => e.id === extensionId) || null;
  const isActive = isExtensionActive ? isExtensionActive(extensionId) : false;

  return {
    extension,
    isActive,
    permissions: extension?.permissions || null,
    config: extension?.config || {},
  };
}

/**
 * Hook to query active components in a slot.
 */
export function useExtensionSlot(slotName) {
  const { isExtensionActive } = useExtensions();
  const [, setTick] = useState(0);

  useEffect(() => {
    return slotRegistry.subscribe(() => setTick((t) => t + 1));
  }, []);

  const components = slotRegistry.getComponents(slotName);
  return components.filter((item) =>
    isExtensionActive ? isExtensionActive(item.extensionId) : true
  );
}

/**
 * Imperative utility function to register an extension bundle.
 * Registers UI slots, injects CSS, and sets up metadata.
 *
 * @param {Object} bundle
 * @param {Object} bundle.manifest - Extension metadata & permissions
 * @param {Object<string, React.ComponentType>} [bundle.slots] - Map of slotName -> Component
 * @param {string} [bundle.styles] - Raw CSS rules for the extension
 * @param {Object} [bundle.options] - Registration options { priority }
 * @returns {Function} Teardown unregister function
 */
export function registerExtension(bundle) {
  const { manifest, slots = {}, styles = '', options = {} } = bundle;
  const extensionId = manifest.id;

  // 1. Register UI Slots
  Object.entries(slots).forEach(([slotName, component]) => {
    slotRegistry.register(slotName, extensionId, component, {
      priority: options.priority || 10,
      metadata: { manifest },
    });
  });

  // 2. Inject CSS if provided
  if (styles && manifest.permissions?.ui?.injectCSS !== false) {
    injectExtensionCSS(extensionId, styles);
  }

  // Return unregister cleanup function
  return () => {
    slotRegistry.unregisterAll(extensionId);
    removeExtensionCSS(extensionId);
  };
}

/**
 * Custom React hook that automatically injects an extension's code,
 * slots, and CSS on mount, and tears it down on unmount or when disabled.
 *
 * @param {Object} bundle
 */
export function useRegisterExtension(bundle) {
  const { isExtensionActive } = useExtensions();
  const extensionId = bundle?.manifest?.id;
  const isActive = isExtensionActive ? isExtensionActive(extensionId) : true;

  useEffect(() => {
    if (!bundle || !extensionId) return;

    if (isActive) {
      const teardown = registerExtension(bundle);
      return () => {
        teardown();
      };
    } else {
      // If disabled, ensure slot & CSS are removed
      slotRegistry.unregisterAll(extensionId);
      removeExtensionCSS(extensionId);
    }
  }, [isActive, extensionId, bundle]);
}
