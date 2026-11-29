import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  CheckSquare,
  FolderPlus,
  Share2,
  Lightbulb,
} from 'lucide-react';

export const UniversalAddButton = ({
  onNewTask,
  onNewProject,
  onNewFeedPost,
  onNewIdea,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Close popup on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSelectOption = (action) => {
    setIsOpen(false);
    if (action) action();
  };

  const options = [
    {
      id: 'task',
      label: 'New task',
      shortcut: '⌘N',
      icon: CheckSquare,
      color: '#0084ff',
      action: onNewTask,
    },
    {
      id: 'project',
      label: 'New project',
      shortcut: '⌘⇧N',
      icon: FolderPlus,
      color: '#8b5cf6',
      action: onNewProject,
    },
    {
      id: 'feed',
      label: 'Feed post',
      icon: Share2,
      color: '#f43f5e',
      action: onNewFeedPost,
    },
    {
      id: 'idea',
      label: 'New idea',
      icon: Lightbulb,
      color: '#f59e0b',
      action: onNewIdea,
    },
  ];

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        bottom: 'var(--space-6, 24px)',
        right: 'var(--space-6, 24px)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
      }}
    >
      {/* Floating Selection Popup Menu */}
      {isOpen && (
        <div
          className="glass-panel"
          style={{
            position: 'absolute',
            bottom: '62px',
            right: 0,
            width: '210px',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-xl), 0 12px 36px rgba(0, 0, 0, 0.45)',
            padding: '6px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            animation: 'modalBackdropFade 0.18s ease-out',
          }}
        >
          <div
            style={{
              padding: '4px 8px 6px',
              fontSize: '10px',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: '2px',
            }}
          >
            Create New
          </div>

          {options.map((opt) => {
            const IconComponent = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(opt.action)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-xs)',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--font-weight-medium)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <IconComponent
                    size={16}
                    style={{
                      stroke: opt.color,
                      color: opt.color,
                      flexShrink: 0,
                    }}
                  />
                  <span>{opt.label}</span>
                </div>
                {opt.shortcut && (
                  <kbd
                    style={{
                      fontSize: '9.5px',
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--font-mono)',
                      padding: '1px 4px',
                      borderRadius: 'var(--radius-xs)',
                      backgroundColor: 'var(--bg-card-subtle)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {opt.shortcut}
                  </kbd>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Circular Animated Add Button: Rotates 45deg to convert '+' into '×' when opened */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-primary)',
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
          color: '#ffffff',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 4px 18px rgba(0, 132, 255, 0.4), var(--shadow-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          outline: 'none',
          transition: 'transform var(--transition-fast), box-shadow var(--transition-fast), background-color var(--transition-fast)',
        }}
        title={isOpen ? 'Close menu' : 'Add new (Task, Project, Feed post, Idea)'}
        aria-label={isOpen ? 'Close menu' : 'Add new'}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
            transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <Plus size={24} strokeWidth={2.4} />
        </div>
      </button>
    </div>
  );
};
