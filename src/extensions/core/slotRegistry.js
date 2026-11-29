/**
 * devOrbit Extension Slot Registry
 *
 * Central registry connecting extension UI components to predefined slots/mount points
 * across the core application shell (sidebar, header, task cards, modals, etc.).
 */

class SlotRegistry {
  constructor() {
    this.slots = new Map(); // slotName -> Map<extensionId, { component, priority, metadata }>
    this.listeners = new Set();
  }

  /**
   * Registers a UI component for a target slot.
   *
   * @param {string} slotName - The target slot identifier (e.g. 'sidebar:bottom')
   * @param {string} extensionId - The extension identifier
   * @param {React.ComponentType} component - React component to render in the slot
   * @param {Object} [options] - Options { priority: number, metadata: Object }
   */
  register(slotName, extensionId, component, options = {}) {
    if (!slotName || !extensionId || !component) return;

    if (!this.slots.has(slotName)) {
      this.slots.set(slotName, new Map());
    }

    const slotMap = this.slots.get(slotName);
    slotMap.set(extensionId, {
      extensionId,
      component,
      priority: typeof options.priority === 'number' ? options.priority : 10,
      metadata: options.metadata || {},
    });

    this.notifyListeners();
  }

  /**
   * Unregisters all slot components belonging to an extension.
   *
   * @param {string} extensionId
   */
  unregisterAll(extensionId) {
    if (!extensionId) return;
    let modified = false;

    for (const [, slotMap] of this.slots.entries()) {
      if (slotMap.has(extensionId)) {
        slotMap.delete(extensionId);
        modified = true;
      }
    }

    if (modified) {
      this.notifyListeners();
    }
  }

  /**
   * Retrieves all registered components for a given slot, sorted by priority (descending).
   *
   * @param {string} slotName
   * @returns {Array<{ extensionId: string, component: React.ComponentType, priority: number, metadata: Object }>}
   */
  getComponents(slotName) {
    if (!this.slots.has(slotName)) return [];
    const entries = Array.from(this.slots.get(slotName).values());
    return entries.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Returns list of all active slot names with registered components.
   */
  getActiveSlotNames() {
    return Array.from(this.slots.keys()).filter((name) => this.slots.get(name).size > 0);
  }

  /**
   * Subscribe to slot changes.
   */
  subscribe(callback) {
    if (typeof callback !== 'function') return () => {};
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (err) {
        console.error('Error in SlotRegistry listener:', err);
      }
    }
  }

  /**
   * Clears the registry (useful for testing).
   */
  clear() {
    this.slots.clear();
    this.notifyListeners();
  }
}

export const slotRegistry = new SlotRegistry();
