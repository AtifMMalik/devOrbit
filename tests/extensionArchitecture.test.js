import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import {
  validatePermissions,
  guardValueUpdate,
  guardShapeAugmentation,
  getExtensionScopedData,
  setExtensionScopedData,
} from '../src/extensions/core/permissions.js';
import {
  injectExtensionCSS,
  removeExtensionCSS,
  hasExtensionCSS,
} from '../src/extensions/core/styleInjector.js';
import { slotRegistry } from '../src/extensions/core/slotRegistry.js';
import { manifest as pomodoroManifest, POMODORO_STYLES } from '../src/extensions/pomodoro/pomodoroDefinition.js';
import initialExtensionsManifest from '../src/extensions/extensions.json' with { type: 'json' };

describe('Extension Architecture: Permissions & Data Guards', () => {
  it('validates and normalizes extension permissions correctly', () => {
    const raw = {
      data: { mode: 'scoped' },
      ui: { slots: ['sidebar:bottom'], injectCSS: true },
    };
    const validated = validatePermissions(raw);
    assert.strictEqual(validated.data.mode, 'scoped');
    assert.strictEqual(validated.data.allowUpdateValues, false);
    assert.strictEqual(validated.data.allowAugmentShape, false);
    assert.deepStrictEqual(validated.ui.slots, ['sidebar:bottom']);
    assert.strictEqual(validated.ui.injectCSS, true);
  });

  it('permits value updates without allowing new keys or core key deletion', () => {
    const baselineTask = {
      id: 'task_1',
      title: 'Initial Title',
      status: 'current',
      priority: 'high',
    };

    // Valid value update:
    const validResult = guardValueUpdate(baselineTask, { title: 'Updated Title', priority: 'urgent' });
    assert.strictEqual(validResult.success, true);
    assert.strictEqual(validResult.updated.title, 'Updated Title');
    assert.strictEqual(validResult.updated.priority, 'urgent');
    assert.strictEqual(validResult.updated.id, 'task_1');

    // Attempting to inject an undeclared key:
    const invalidResult = guardValueUpdate(baselineTask, { unknownField: 'evil payload' });
    assert.strictEqual(invalidResult.success, false);
    assert.match(invalidResult.error, /forbidden under value-only update permission/i);
  });

  it('strictly forbids deletion of core keys during shape augmentation', () => {
    const coreShape = {
      id: 'task_1',
      title: 'Fix auth token',
      status: 'hotfix',
      description: 'Check refresh token',
    };

    // Attempting to remove 'status' while augmenting:
    const illegalAugmentation = {
      id: 'task_1',
      title: 'Fix auth token',
      description: 'Check refresh token',
      ext_custom_field: 'ok',
    };

    const failResult = guardShapeAugmentation(coreShape, illegalAugmentation);
    assert.strictEqual(failResult.success, false);
    assert.match(failResult.error, /Core key "status" was removed/i);

    // Valid augmentation keeping all core keys:
    const validAugmentation = {
      ...coreShape,
      ext_sketch: 'canvas_data',
    };
    const passResult = guardShapeAugmentation(coreShape, validAugmentation, {
      allowedNewKeys: ['ext_sketch'],
    });
    assert.strictEqual(passResult.success, true);
    assert.strictEqual(passResult.augmented.ext_sketch, 'canvas_data');
  });

  it('handles isolated scoped extension data store correctly', () => {
    let extensionsData = {};

    // Get default data when empty
    const pomodoroDefault = { completedSessions: 0, workMinutes: 25 };
    const initial = getExtensionScopedData(extensionsData, 'pomodoro', pomodoroDefault);
    assert.strictEqual(initial.completedSessions, 0);

    // Update scoped data
    extensionsData = setExtensionScopedData(extensionsData, 'pomodoro', (prev) => ({
      ...prev,
      completedSessions: 3,
    }));

    const updated = getExtensionScopedData(extensionsData, 'pomodoro', pomodoroDefault);
    assert.strictEqual(updated.completedSessions, 3);
    assert.strictEqual(updated.workMinutes, 25);

    // Another extension does not interfere with pomodoro
    extensionsData = setExtensionScopedData(extensionsData, 'sketchboard', { recentIllustrations: ['sketch_1'] });
    assert.strictEqual(extensionsData.pomodoro.completedSessions, 3);
    assert.deepStrictEqual(extensionsData.sketchboard.recentIllustrations, ['sketch_1']);
  });
});

describe('Extension Architecture: Slot Registry & UI Injection', () => {
  beforeEach(() => {
    slotRegistry.clear();
  });

  it('handles style injection and removal safely in non-browser or mock environments', () => {
    // In node headless environment without window/document:
    assert.strictEqual(hasExtensionCSS('pomodoro'), false);
    assert.strictEqual(removeExtensionCSS('pomodoro'), false);
    assert.strictEqual(injectExtensionCSS('pomodoro', POMODORO_STYLES), null);

    // Mock document.head to test browser injection logic:
    const elements = new Map();
    const fakeHead = {
      appendChild: (el) => elements.set(el.id, el),
    };
    globalThis.document = {
      head: fakeHead,
      getElementById: (id) => elements.get(id) || null,
      createElement: (tag) => ({
        tagName: tag.toUpperCase(),
        id: '',
        setAttribute: () => {},
        parentNode: fakeHead,
      }),
    };
    fakeHead.removeChild = (el) => elements.delete(el.id);

    try {
      const injected = injectExtensionCSS('pomodoro', POMODORO_STYLES);
      assert.ok(injected);
      assert.strictEqual(hasExtensionCSS('pomodoro'), true);
      assert.strictEqual(removeExtensionCSS('pomodoro'), true);
      assert.strictEqual(hasExtensionCSS('pomodoro'), false);
    } finally {
      delete globalThis.document;
    }
  });

  it('registers and orders components by priority in a target slot', () => {
    const ComponentA = () => null;
    const ComponentB = () => null;

    slotRegistry.register('sidebar:bottom', 'ext_a', ComponentA, { priority: 5 });
    slotRegistry.register('sidebar:bottom', 'ext_b', ComponentB, { priority: 20 });

    const components = slotRegistry.getComponents('sidebar:bottom');
    assert.strictEqual(components.length, 2);
    // Highest priority first
    assert.strictEqual(components[0].extensionId, 'ext_b');
    assert.strictEqual(components[1].extensionId, 'ext_a');
  });

  it('unregisters all slot components belonging to an extension upon disable', () => {
    const Comp = () => null;
    slotRegistry.register('sidebar:bottom', 'pomodoro', Comp);
    slotRegistry.register('header:actions', 'pomodoro', Comp);

    assert.strictEqual(slotRegistry.getComponents('sidebar:bottom').length, 1);
    assert.strictEqual(slotRegistry.getComponents('header:actions').length, 1);

    slotRegistry.unregisterAll('pomodoro');
    assert.strictEqual(slotRegistry.getComponents('sidebar:bottom').length, 0);
    assert.strictEqual(slotRegistry.getComponents('header:actions').length, 0);
  });

  it('notifies subscribers when slot registrations change', () => {
    let callCount = 0;
    const unsubscribe = slotRegistry.subscribe(() => {
      callCount += 1;
    });

    slotRegistry.register('sidebar:bottom', 'test_ext', () => null);
    assert.strictEqual(callCount, 1);

    slotRegistry.unregisterAll('test_ext');
    assert.strictEqual(callCount, 2);

    unsubscribe();
    slotRegistry.register('sidebar:bottom', 'test_ext_2', () => null);
    assert.strictEqual(callCount, 2); // Unsubscribed
  });
});

describe('Extension Architecture: Pomodoro Reference Implementation', () => {
  it('pomodoro extension bundle contains valid manifest, slots, and scoped data schema', () => {
    assert.ok(pomodoroManifest, 'Pomodoro manifest must exist');
    assert.strictEqual(pomodoroManifest.id, 'pomodoro');
    assert.strictEqual(pomodoroManifest.permissions.data.mode, 'scoped');
    assert.deepStrictEqual(pomodoroManifest.permissions.ui.slots, ['sidebar:bottom']);
    assert.strictEqual(typeof POMODORO_STYLES, 'string');
    assert.ok(POMODORO_STYLES.includes('.pomodoro-sidebar-card'), 'Styles must include card class');
    assert.strictEqual(pomodoroManifest.defaultData.workMinutes, 25);
    assert.strictEqual(pomodoroManifest.defaultData.breakMinutes, 5);
  });

  it('extensions.json contains upgraded permissions and defaultData for core extensions', () => {
    const pomodoro = initialExtensionsManifest.find((e) => e.id === 'pomodoro');
    assert.ok(pomodoro, 'Pomodoro must be in extensions.json');
    assert.ok(pomodoro.permissions, 'Pomodoro must declare permissions');
    assert.strictEqual(pomodoro.permissions.data.mode, 'scoped');
    assert.deepStrictEqual(pomodoro.permissions.ui.slots, ['sidebar:bottom']);
    assert.ok(pomodoro.defaultData, 'Pomodoro must define defaultData');
  });
});
