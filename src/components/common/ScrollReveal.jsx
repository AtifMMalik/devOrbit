import React, { useRef, useEffect, useState } from 'react';

/**
 * High-performance ScrollReveal Component
 * Follows modern web guidance: animates composite-only properties (opacity, transform)
 * Supports staggered cascaded delays, handles reduced-motion preferences,
 * and maintains final resting state.
 */
export const ScrollReveal = ({
  children,
  delay = 0,
  duration = 650,
  className = '',
  style = {},
  as: Component = 'div',
  ...props
}) => {
  const ref = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    // If user prefers reduced motion, reveal immediately without spatial animation
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsRevealed(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    // Use IntersectionObserver with conservative threshold and offset
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsRevealed(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <Component
      ref={ref}
      className={`scroll-reveal ${isRevealed ? 'is-revealed' : ''} ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        transitionDuration: `${duration}ms`,
        ...style,
      }}
      {...props}
    >
      {children}
    </Component>
  );
};
