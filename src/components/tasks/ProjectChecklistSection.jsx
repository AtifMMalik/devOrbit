import React, { useState, useEffect, useRef } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  ChevronDown,
  ListTodo,
  FlaskConical,
  ListChecks,
  Pencil,
  Copy,
  Check,
  FileText,
  X,
} from 'lucide-react';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';

export const ProjectChecklistSection = ({
  title, // 'To Dos' | 'Testing' | custom title
  type = 'todos', // 'todos' | 'testing' | 'custom'
  items = [],
  onAdd,
  onToggle,
  onUpdate,
  onDelete,
  onDeleteList,
  onRenameList,
  placeholder = 'Add new item...',
  defaultCollapsed = true,
}) => {
  const { toastSuccess } = useToast();
  const [inputText, setInputText] = useState('');
  const [isOpen, setIsOpen] = useState(!defaultCollapsed);

  // List title editing state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(title);
  const titleInputRef = useRef(null);

  // Item editing state (only active on double-click or edit button)
  const [editingItemId, setEditingItemId] = useState(null);
  const [itemDraft, setItemDraft] = useState('');
  const itemInputRef = useRef(null);

  // Copy feedback state
  const [copiedItemId, setCopiedItemId] = useState(null);
  const [copiedListMarkdown, setCopiedListMarkdown] = useState(false);

  // Selection state (like Kanban board)
  const [selectedItemIds, setSelectedItemIds] = useState(new Set());
  const containerRef = useRef(null);

  useEffect(() => {
    setTitleDraft(title);
  }, [title]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (editingItemId && itemInputRef.current) {
      itemInputRef.current.focus();
      itemInputRef.current.select();
    }
  }, [editingItemId]);

  // Clear selection when clicking outside this checklist section
  useEffect(() => {
    if (selectedItemIds.size === 0) return;
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setSelectedItemIds(new Set());
      }
    };
    window.addEventListener('mousedown', handleOutsideClick);
    return () => window.removeEventListener('mousedown', handleOutsideClick);
  }, [selectedItemIds.size]);

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;

  const handleAdd = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!inputText.trim()) return;
    onAdd(inputText.trim());
    setInputText('');
  };

  const handleSaveTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== title && onRenameList) {
      onRenameList(trimmed);
      toastSuccess(`Renamed list to "${trimmed}"`);
    } else {
      setTitleDraft(title);
    }
    setIsEditingTitle(false);
  };

  const handleStartEditItem = (item) => {
    setEditingItemId(item.id);
    setItemDraft(item.text);
  };

  const handleSaveEditItem = (itemId) => {
    const trimmed = itemDraft.trim();
    if (trimmed) {
      onUpdate(itemId, trimmed);
    }
    setEditingItemId(null);
    setItemDraft('');
  };

  const handleCancelEditItem = () => {
    setEditingItemId(null);
    setItemDraft('');
  };

  const handleCopyItem = async (e, item) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(item.text);
      setCopiedItemId(item.id);
      toastSuccess('Copied item text');
      setTimeout(() => setCopiedItemId(null), 1500);
    } catch (_err) {
      // ignore clipboard error
    }
  };

  const handleCopyMarkdown = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const targetItems = selectedItemIds.size > 0
      ? items.filter((it) => selectedItemIds.has(it.id))
      : items;

    if (targetItems.length === 0) return;

    const lines = targetItems.map((it) => `- [${it.completed ? 'x' : ' '}] ${it.text}`);
    const md = `## ${title}\n\n${lines.join('\n')}`;

    try {
      await navigator.clipboard.writeText(md);
      setCopiedListMarkdown(true);
      toastSuccess(
        selectedItemIds.size > 0
          ? `Copied ${targetItems.length} selected item(s) as Markdown`
          : `Copied "${title}" (${targetItems.length} items) as Markdown`
      );
      setTimeout(() => setCopiedListMarkdown(false), 1600);
    } catch (_err) {
      // ignore
    }
  };

  const handleItemRowClick = (e, itemId) => {
    if (editingItemId === itemId) return;
    if (e.target.closest('button') || e.target.closest('input')) return;

    const isMulti = e.metaKey || e.ctrlKey || e.shiftKey;
    setSelectedItemIds((prev) => {
      const next = new Set(isMulti ? prev : []);
      if (isMulti && prev.has(itemId)) {
        next.delete(itemId);
      } else if (!isMulti && prev.has(itemId) && prev.size === 1) {
        next.clear();
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  const IconComponent = type === 'testing' ? FlaskConical : type === 'todos' ? ListTodo : ListChecks;
  const accentColor = type === 'testing' ? 'var(--color-accent)' : type === 'todos' ? 'var(--color-primary)' : '#8b5cf6';
  const bgColor = type === 'testing' ? 'rgba(56, 189, 248, 0.12)' : type === 'todos' ? 'rgba(0, 132, 255, 0.12)' : 'rgba(139, 92, 246, 0.12)';

  return (
    <details
      ref={containerRef}
      className="checklist-section-details"
      open={isOpen}
      onToggle={(e) => setIsOpen(e.currentTarget.open)}
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        transition: 'border-color var(--transition-fast)',
      }}
    >
      {/* Native <summary> for full-width clickable header */}
      <summary
        className="checklist-summary"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-2-5) var(--space-4)',
          cursor: 'pointer',
          userSelect: 'none',
          listStyle: 'none',
          outline: 'none',
          backgroundColor: isOpen ? 'var(--bg-surface-active)' : 'transparent',
          transition: 'background-color var(--transition-fast)',
          gap: 'var(--space-2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0, flex: 1 }}>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 'var(--radius-xs)',
              backgroundColor: bgColor,
              color: accentColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IconComponent size={13} />
          </div>

          {isEditingTitle ? (
            <div
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1, maxWidth: 260 }}
            >
              <input
                ref={titleInputRef}
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveTitle();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    setTitleDraft(title);
                    setIsEditingTitle(false);
                  }
                }}
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--font-weight-semibold)',
                  padding: '2px 6px',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid var(--color-primary)',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  width: '100%',
                  outline: 'none',
                }}
              />
            </div>
          ) : (
            <h3
              onDoubleClick={(e) => {
                if (!onRenameList) return;
                e.preventDefault();
                e.stopPropagation();
                setIsEditingTitle(true);
              }}
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--font-weight-semibold)',
                color: 'var(--text-primary)',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-1-5)',
                minWidth: 0,
              }}
              title={onRenameList ? 'Double-click to rename list' : undefined}
            >
              <span className="truncate">{title}</span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 'var(--font-weight-normal)',
                  color: completedCount === totalCount && totalCount > 0 ? 'var(--status-done-solid)' : 'var(--text-muted)',
                  backgroundColor: 'var(--bg-surface)',
                  padding: '1px 6px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-subtle)',
                  flexShrink: 0,
                }}
              >
                {completedCount}/{totalCount}
              </span>
            </h3>
          )}
        </div>

        {/* Header Actions: Selection Badge, Copy Markdown, Rename List, Delete List, Chevron */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
          {selectedItemIds.size > 0 && (
            <span
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedItemIds(new Set());
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '10px',
                fontWeight: 'var(--font-weight-semibold)',
                color: 'var(--color-primary)',
                backgroundColor: 'rgba(0, 132, 255, 0.12)',
                padding: '2px 7px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                marginRight: 4,
              }}
              title="Click to clear selection"
            >
              {selectedItemIds.size} selected
              <X size={10} />
            </span>
          )}

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleCopyMarkdown}
              style={{
                height: 22,
                padding: '0 6px',
                color: copiedListMarkdown ? 'var(--status-done-solid)' : 'var(--text-muted)',
                background: 'transparent',
                border: 'none',
                borderRadius: 'var(--radius-xs)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '11px',
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                if (!copiedListMarkdown) e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                if (!copiedListMarkdown) e.currentTarget.style.color = 'var(--text-muted)';
              }}
              title={selectedItemIds.size > 0 ? 'Copy selected items as Markdown' : 'Copy list as Markdown'}
            >
              {copiedListMarkdown ? <Check size={12} /> : <FileText size={12} />}
              <span className="hide-on-mobile">{copiedListMarkdown ? 'Copied' : 'Copy MD'}</span>
            </button>
          )}

          {onRenameList && !isEditingTitle && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsEditingTitle(true);
              }}
              style={{
                width: 22,
                height: 22,
                color: 'var(--text-muted)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
              title={`Rename "${title}" list`}
            >
              <Pencil size={12} />
            </button>
          )}

          {onDeleteList && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDeleteList();
              }}
              style={{
                width: 22,
                height: 22,
                color: 'var(--text-muted)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-danger, #f43f5e)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
              title={`Delete "${title}" list`}
            >
              <Trash2 size={13} />
            </button>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              color: 'var(--text-muted)',
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform var(--transition-fast)',
              marginLeft: 2,
            }}
          >
            <ChevronDown size={15} />
          </div>
        </div>
      </summary>

      {/* Expanded Checklist Body */}
      <div
        style={{
          padding: 'var(--space-3) var(--space-4)',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-2-5)',
        }}
      >
        {/* Quick Add Input Bar */}
        <form
          onSubmit={handleAdd}
          onClick={(e) => e.stopPropagation()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
          }}
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={placeholder}
            spellCheck={true}
            style={{
              flex: 1,
              fontSize: 'var(--text-xs)',
              padding: '6px 10px',
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-sm)',
            }}
          />
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            icon={Plus}
            disabled={!inputText.trim()}
          >
            Add
          </Button>
        </form>

        {/* Checklist Item List */}
        {items.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              maxHeight: '360px',
              overflowY: 'auto',
            }}
          >
            {items.map((item) => {
              const isSelected = selectedItemIds.has(item.id);
              const isEditing = editingItemId === item.id;
              const isCopied = copiedItemId === item.id;

              return (
                <div
                  key={item.id}
                  onClick={(e) => handleItemRowClick(e, item.id)}
                  onDoubleClick={() => handleStartEditItem(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    padding: '5px 8px',
                    borderRadius: 'var(--radius-xs)',
                    backgroundColor: isSelected ? 'rgba(0, 132, 255, 0.08)' : 'var(--bg-app)',
                    border: isSelected ? '1px solid var(--color-primary)' : '1px solid var(--border-subtle)',
                    boxSizing: 'border-box',
                    cursor: isEditing ? 'text' : 'pointer',
                    userSelect: isEditing ? 'text' : 'none',
                    transition: 'background-color var(--transition-fast), border-color var(--transition-fast)',
                  }}
                >
                  {/* Square Checkbox Toggle */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle(item.id);
                    }}
                    style={{
                      color: item.completed ? 'var(--status-done-solid)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0,
                      border: 'none',
                      background: 'none',
                      flexShrink: 0,
                    }}
                    title={item.completed ? 'Mark pending' : 'Mark completed'}
                  >
                    {item.completed ? <CheckSquare size={15} /> : <Square size={15} />}
                  </button>

                  {/* Text or Double-Click / Button Inline Edit Input */}
                  {isEditing ? (
                    <input
                      ref={itemInputRef}
                      type="text"
                      value={itemDraft}
                      onChange={(e) => setItemDraft(e.target.value)}
                      onBlur={() => handleSaveEditItem(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveEditItem(item.id);
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          handleCancelEditItem();
                        }
                      }}
                      spellCheck={true}
                      style={{
                        flex: 1,
                        fontSize: 'var(--text-xs)',
                        color: 'var(--text-primary)',
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--color-primary)',
                        padding: '2px 6px',
                        borderRadius: 'var(--radius-xs)',
                        outline: 'none',
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        flex: 1,
                        fontSize: 'var(--text-xs)',
                        color: item.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                        textDecoration: item.completed ? 'line-through' : 'none',
                        padding: '2px 4px',
                        wordBreak: 'break-word',
                      }}
                      title="Click to select (⌘/Ctrl+click for multi-select) · Double-click to edit"
                    >
                      {item.text}
                    </span>
                  )}

                  {/* Actions: Edit, Copy, Delete */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isEditing) {
                          handleSaveEditItem(item.id);
                        } else {
                          handleStartEditItem(item);
                        }
                      }}
                      style={{
                        color: isEditing ? 'var(--color-primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        width: 22,
                        height: 22,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 'var(--radius-xs)',
                      }}
                      title={isEditing ? 'Save item' : 'Edit item (or double-click)'}
                    >
                      {isEditing ? <Check size={13} /> : <Pencil size={12} />}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleCopyItem(e, item)}
                      style={{
                        color: isCopied ? 'var(--status-done-solid)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        width: 22,
                        height: 22,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 'var(--radius-xs)',
                      }}
                      title="Copy item text"
                    >
                      {isCopied ? <Check size={12} /> : <Copy size={12} />}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      style={{
                        color: 'var(--color-danger, #f43f5e)',
                        cursor: 'pointer',
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        width: 22,
                        height: 22,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 'var(--radius-xs)',
                        opacity: 0.8,
                      }}
                      title="Delete item"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {items.length === 0 && (
          <div
            style={{
              padding: 'var(--space-2) var(--space-3)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              fontStyle: 'italic',
              textAlign: 'left',
            }}
          >
            No {title.toLowerCase()} added yet. Type above to add a checklist item.
          </div>
        )}
      </div>
    </details>
  );
};
