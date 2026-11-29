import React, { useState, useEffect } from 'react';
import { DevOrbitLogo } from './DevOrbitLogo';
import { useWorkspace } from '../../context/WorkspaceContext';

/**
 * Apple-style clean, subtle preloader:
 * Displays the centered brand mark for ~1 second with smooth opacity fade-in/fade-out,
 * while executing background cleanup without visual noise or progress bars.
 */
export const AppPreloader = ({ onFinish, minDuration = 1000 }) => {
  const { purgeExpiredTasks } = useWorkspace();
  const [isReady, setIsReady] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // 1. Silently execute soft-deleted 30-day purge in background
    try {
      if (purgeExpiredTasks) {
        purgeExpiredTasks();
      }
    } catch (_e) {
      // Ignore background cleanup errors
    }

    // 2. Trigger Apple-style subtle entry
    const tMount = setTimeout(() => {
      setIsReady(true);
    }, 40);

    // 3. Initiate subtle fade-out before completion
    const fadeOutStart = Math.max(minDuration - 260, 400);
    const tFade = setTimeout(() => {
      setIsFadingOut(true);
    }, fadeOutStart);

    // 4. Complete preloader
    const tFinish = setTimeout(() => {
      if (onFinish) onFinish();
    }, minDuration);

    return () => {
      clearTimeout(tMount);
      clearTimeout(tFade);
      clearTimeout(tFinish);
    };
  }, [minDuration, onFinish, purgeExpiredTasks]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: 'var(--bg-app)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'opacity 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: isFadingOut ? 0 : 1,
        pointerEvents: isFadingOut ? 'none' : 'auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1), transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
          opacity: isReady ? 1 : 0,
          transform: isReady ? 'scale(1)' : 'scale(0.94)',
        }}
      >
        <DevOrbitLogo variant="horizontal" height={38} />
      </div>
    </div>
  );
};
