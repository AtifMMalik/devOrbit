import React from 'react';

/**
 * Lightweight, reusable Shimmer skeleton block.
 * Uses pure theme tokens and CSS keyframes without third-party dependencies.
 */
export const Shimmer = ({
  width = '100%',
  height = '14px',
  borderRadius = 'var(--radius-xs, 4px)',
  className = '',
  style = {},
  ...props
}) => {
  return (
    <div
      className={`devorbit-shimmer ${className}`}
      style={{
        width,
        height,
        borderRadius,
        flexShrink: 0,
        ...style,
      }}
      aria-hidden="true"
      {...props}
    />
  );
};

export default Shimmer;
