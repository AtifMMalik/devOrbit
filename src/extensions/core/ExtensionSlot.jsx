import React, { useState, useEffect, Component } from 'react';
import { slotRegistry } from './slotRegistry.js';
import { useExtensions } from '../ExtensionContext.jsx';

/**
 * Isolated Error Boundary for extension components.
 * Catches runtime crashes in extensions so the core platform stays resilient.
 */
class ExtensionErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error(`[Extension Error] ${this.props.extensionId}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '8px 12px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono, monospace)',
            backgroundColor: 'rgba(244, 63, 94, 0.1)',
            border: '1px dashed var(--color-danger, #f43f5e)',
            borderRadius: 'var(--radius-sm, 4px)',
            color: 'var(--color-danger, #f43f5e)',
            margin: '4px 0',
          }}
        >
          <strong>Extension Crash ({this.props.extensionId}):</strong>{' '}
          {this.state.error?.message || 'Unexpected runtime error'}
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * ExtensionSlot component:
 * Mount point where extensions inject their UI components dynamically.
 *
 * @param {string} name - The slot identifier (e.g. 'sidebar:bottom', 'header:actions')
 * @param {Object} [context] - Props passed through to the extension component
 * @param {React.ReactNode} [fallback] - Rendered if no active extension components are in this slot
 * @param {string} [className] - Optional wrapper class name
 * @param {Object} [style] - Optional wrapper styles
 */
export const ExtensionSlot = ({
  name,
  context = {},
  fallback = null,
  className = '',
  style = {},
}) => {
  const { isExtensionActive } = useExtensions();
  const [, setRevision] = useState(0);

  // Subscribe to registry updates so new slot registrations trigger re-render
  useEffect(() => {
    const unsubscribe = slotRegistry.subscribe(() => {
      setRevision((prev) => prev + 1);
    });
    return unsubscribe;
  }, []);

  const registeredItems = slotRegistry.getComponents(name);
  const activeItems = registeredItems.filter((item) =>
    isExtensionActive ? isExtensionActive(item.extensionId) : true
  );

  if (activeItems.length === 0) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <div className={`devorbit-extension-slot devorbit-slot-${name.replace(':', '-')} ${className}`} style={style}>
      {activeItems.map(({ extensionId, component: ComponentNode }) => (
        <ExtensionErrorBoundary key={extensionId} extensionId={extensionId}>
          <ComponentNode {...context} extensionId={extensionId} />
        </ExtensionErrorBoundary>
      ))}
    </div>
  );
};
