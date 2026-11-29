import React, { useState } from 'react';
import {
  Share2,
  Video,
  FileText,
  BookOpen,
  GraduationCap,
  Link as LinkIcon,
  Sparkles,
  Send,
  AtSign,
} from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';

function detectResourceType(url = '') {
  if (!url) return 'link';
  const u = url.toLowerCase();
  if (u.includes('youtube.com') || u.includes('youtu.be') || u.includes('vimeo.com')) {
    return 'video';
  }
  if (
    u.includes('arxiv.org') ||
    u.endsWith('.pdf') ||
    u.includes('nature.com') ||
    u.includes('scholar.google') ||
    u.includes('acm.org') ||
    u.includes('ieee.org')
  ) {
    return 'paper';
  }
  if (
    u.includes('medium.com') ||
    u.includes('dev.to') ||
    u.includes('hashnode') ||
    u.includes('blog.') ||
    u.includes('substack.com') ||
    u.includes('news.ycombinator.com')
  ) {
    return 'blog';
  }
  if (
    u.includes('docs.google.com') ||
    u.includes('notion.so') ||
    u.includes('github.com') ||
    u.includes('gitbook') ||
    u.endsWith('.md') ||
    u.endsWith('.doc') ||
    u.endsWith('.docx')
  ) {
    return 'document';
  }
  return 'link';
}

const COLLABORATORS = [
  { name: 'Sarah Chen', handle: 'sarah', role: 'Staff Frontend Eng' },
  { name: 'Alex Rivera', handle: 'alex', role: 'Backend Lead' },
  { name: 'Marcus Vance', handle: 'marcus', role: 'Systems Architect' },
  { name: 'Elena Rostova', handle: 'elena', role: 'Security & ML' },
];

export const CreateFeedPostModal = ({ isOpen, onClose, targetProjectId }) => {
  const { projects, activeProjectId, addFeedItem } = useWorkspace();
  const { toastSuccess, toastInfo } = useToast();

  const effectiveProjectId =
    targetProjectId ||
    activeProjectId ||
    (projects && projects[0] ? projects[0].id : null);

  const [selectedProjId, setSelectedProjId] = useState(effectiveProjectId);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('video');
  const [description, setDescription] = useState('');
  const [isAutoDetected, setIsAutoDetected] = useState(false);

  const typeConfig = {
    video: { label: 'Video', icon: Video, color: 'var(--status-hotfix-text)', bg: 'var(--status-hotfix-bg)' },
    blog: { label: 'Blog / Article', icon: BookOpen, color: 'var(--mention-project-text)', bg: 'var(--mention-project-bg)' },
    paper: { label: 'Research Paper', icon: GraduationCap, color: 'var(--status-done-text)', bg: 'var(--status-done-bg)' },
    document: { label: 'Document / Spec', icon: FileText, color: 'var(--color-primary)', bg: 'var(--color-primary-light)' },
    link: { label: 'Web Link', icon: LinkIcon, color: 'var(--status-later-text)', bg: 'var(--status-later-bg)' },
  };

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setUrl(val);
    if (val && val.trim().length > 6) {
      const detected = detectResourceType(val);
      setType(detected);
      setIsAutoDetected(true);
    }
  };

  const handleInsertMention = (handle) => {
    setDescription((prev) => prev + (prev.endsWith(' ') || !prev ? '' : ' ') + `@${handle} `);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const projId = selectedProjId || effectiveProjectId;
    if (!projId) {
      toastInfo('Please select or create a project first');
      return;
    }
    if (!title.trim() && !url.trim()) {
      toastInfo('Please enter a title or link to share');
      return;
    }

    let finalTitle = title.trim();
    if (!finalTitle && url.trim()) {
      try {
        const parsed = new URL(url);
        finalTitle = parsed.hostname.replace('www.', '') + ' Resource';
      } catch (_err) {
        finalTitle = 'Shared Bookmark';
      }
    }

    addFeedItem({
      projectId: projId,
      title: finalTitle,
      url: url.trim(),
      type,
      description: description.trim(),
      author: {
        name: 'You',
        handle: 'atif',
      },
    });

    setUrl('');
    setTitle('');
    setDescription('');
    setIsAutoDetected(false);
    toastSuccess('Content shared to project feed');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share to Project Feed"
      subtitle="Bookmark video, paper, blog or document for your team"
      maxWidth="560px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {/* Project Selector if multiple */}
        {projects && projects.length > 1 && (
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 'var(--font-weight-medium)', color: 'var(--text-muted)', marginBottom: 4 }}>
              Target Project
            </label>
            <select
              value={selectedProjId || effectiveProjectId || ''}
              onChange={(e) => setSelectedProjId(e.target.value)}
              style={{ width: '100%', fontSize: 'var(--text-xs)', padding: '6px 8px' }}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* URL Input */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontWeight: 'var(--font-weight-medium)', color: 'var(--text-muted)', marginBottom: 4 }}>
            <span>Resource URL</span>
            {isAutoDetected && (
              <span style={{ color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '10px' }}>
                <Sparkles size={10} /> Auto-detected {typeConfig[type]?.label}
              </span>
            )}
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="url"
              placeholder="https://... (e.g. YouTube, arXiv paper, dev blog, or GitHub spec)"
              value={url}
              onChange={handleUrlChange}
              autoFocus
              style={{ width: '100%', paddingLeft: 30, fontSize: 'var(--text-xs)' }}
            />
            <LinkIcon size={13} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          </div>
        </div>

        {/* Type Category Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Type:</span>
          {Object.entries(typeConfig).map(([key, config]) => {
            const IconComp = config.icon;
            const isSelected = type === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setType(key);
                  setIsAutoDetected(false);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-xs)',
                  fontSize: '11px',
                  border: isSelected ? `1px solid ${config.color}` : '1px solid var(--border-default)',
                  backgroundColor: isSelected ? config.bg : 'transparent',
                  color: isSelected ? config.color : 'var(--text-secondary)',
                  fontWeight: isSelected ? 'var(--font-weight-semibold)' : 'normal',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <IconComp size={11} />
                {config.label}
              </button>
            );
          })}
        </div>

        {/* Title Input */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 'var(--font-weight-medium)', color: 'var(--text-muted)', marginBottom: 4 }}>
            Title / Headline
          </label>
          <input
            type="text"
            placeholder="Resource title or main takeaway..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: '100%', fontSize: 'var(--text-xs)' }}
          />
        </div>

        {/* Description / Notes */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 'var(--font-weight-medium)', color: 'var(--text-muted)', marginBottom: 4 }}>
            Notes & Key Takeaways
          </label>
          <textarea
            rows={3}
            placeholder="Why this is useful, key timestamps, or thoughts... Mention collaborators with @name..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', fontSize: 'var(--text-xs)', resize: 'vertical' }}
          />

          {/* Quick Mention Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 2 }}>
              <AtSign size={9} /> Mention:
            </span>
            {COLLABORATORS.map((collab) => (
              <button
                key={collab.handle}
                type="button"
                onClick={() => handleInsertMention(collab.handle)}
                style={{
                  fontSize: '10px',
                  padding: '1px 5px',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px dashed var(--border-subtle)',
                  backgroundColor: 'transparent',
                  color: 'var(--color-primary)',
                  cursor: 'pointer',
                }}
              >
                @{collab.handle}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" icon={Send}>
            Publish to Feed
          </Button>
        </div>
      </form>
    </Modal>
  );
};
