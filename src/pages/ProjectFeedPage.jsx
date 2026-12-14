import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import {
  Video,
  FileText,
  BookOpen,
  GraduationCap,
  Link as LinkIcon,
  Plus,
  ExternalLink,
  Heart,
  MessageSquare,
  Copy,
  Check,
  Trash2,
  Send,
  Search,
  Sparkles,
  Users,
  UserPlus,
  Share2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';
import { ProjectHeader } from '../components/projects/ProjectHeader';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { MarkdownSyncModal } from '../components/tasks/MarkdownSyncModal';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { CreateFeedPostModal } from '../components/common/CreateFeedPostModal';
import { Shimmer } from '../components/common/Shimmer';
import { LinkPreviewCard } from '../components/feed/LinkPreviewCard';

export const FeedPostCardSkeleton = () => {
  return (
    <article
      className="card"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderLeft: '3px solid var(--color-primary)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-4) var(--space-5)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
      }}
    >
      {/* Top Row: Author & Category Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shimmer width="26px" height="26px" borderRadius="50%" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Shimmer width="90px" height="13px" />
              <Shimmer width="50px" height="11px" />
            </div>
            <Shimmer width="70px" height="10px" />
          </div>
        </div>
        <Shimmer width="65px" height="20px" borderRadius="var(--radius-full)" />
      </div>

      {/* Title & Description */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Shimmer width="60%" height="16px" />
        <Shimmer width="90%" height="13px" />
        <Shimmer width="75%" height="13px" />
      </div>

      {/* Media or URL snippet box */}
      <Shimmer width="100%" height="70px" borderRadius="var(--radius-sm)" />

      {/* Bottom actions row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <Shimmer width="45px" height="20px" borderRadius="var(--radius-xs)" />
          <Shimmer width="55px" height="20px" borderRadius="var(--radius-xs)" />
        </div>
        <Shimmer width="24px" height="20px" borderRadius="var(--radius-xs)" />
      </div>
    </article>
  );
};

// Helper to extract YouTube video ID from URL
function getYouTubeId(url = '') {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

const COLLABORATION_MEMBERS = [
  {
    id: 'user_atif',
    name: 'Atif Malik (You)',
    handle: 'atif',
    role: 'Project Lead · Systems',
    initials: 'AM',
    status: 'online',
    currentActivity: 'Architecture & State',
    avatarBg: 'var(--color-primary)',
  },
  {
    id: 'user_sarah',
    name: 'Sarah Chen',
    handle: 'sarah',
    role: 'Staff Frontend Eng',
    initials: 'SC',
    status: 'online',
    currentActivity: 'Optimizing LCP & React 19',
    avatarBg: 'var(--mention-project-text)',
  },
  {
    id: 'user_alex',
    name: 'Alex Rivera',
    handle: 'alex',
    role: 'Backend Lead',
    initials: 'AR',
    status: 'online',
    currentActivity: 'Event Queue & PubSub',
    avatarBg: 'var(--status-hotfix-text)',
  },
  {
    id: 'user_marcus',
    name: 'Marcus Vance',
    handle: 'marcus',
    role: 'Systems Architect',
    initials: 'MV',
    status: 'in-flow',
    currentActivity: 'Transformers & Indexing',
    avatarBg: 'var(--status-later-text)',
  },
  {
    id: 'user_elena',
    name: 'Elena Rostova',
    handle: 'elena',
    role: 'Security & ML',
    initials: 'ER',
    status: 'online',
    currentActivity: 'Zero-Trust Token Rules',
    avatarBg: 'var(--status-done-text)',
  },
];

export const ProjectFeedPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const outletCtx = useOutletContext() || {};
  const { onOpenNewProject, onOpenEditProject, onOpenNewTask } = outletCtx;
  const {
    getProject,
    getProjectFeedItems,
    addFeedItem,
    deleteFeedItem,
    toggleFeedLike,
    addFeedComment,
    deleteProject,
  } = useWorkspace();
  const { toastSuccess, toastInfo } = useToast();

  const project = getProject(projectId);

  // Modals state
  const [isMarkdownSyncOpen, setIsMarkdownSyncOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);

  // Filter & Search State
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [deletingPostId, setDeletingPostId] = useState(null);

  const feedItems = getProjectFeedItems(projectId);

  const handleSeedStarterContent = () => {
    const starters = [
      {
        projectId,
        title: 'Building Resilient React 19 Frontend Architecture',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        type: 'video',
        description:
          'Comprehensive walkthrough on server components, action state transitions, and memory management. @sarah check timestamp 12:40 for our bundle pattern.',
        author: { name: 'Sarah Chen', handle: 'sarah' },
      },
      {
        projectId,
        title: 'Attention Is All You Need — Transformers Foundational Paper',
        url: 'https://arxiv.org/abs/1706.03762',
        type: 'paper',
        description:
          'Foundational paper for multi-head self-attention. Essential reading for our upcoming semantic indexing and search feature. @alex please review section 3.2.',
        author: { name: 'Marcus Vance', handle: 'marcus' },
      },
      {
        projectId,
        title: 'Optimizing Largest Contentful Paint (LCP) in Modern Web Apps',
        url: 'https://web.dev/articles/optimize-lcp',
        type: 'blog',
        description:
          'Key guide for Web Vitals audit. Recommends fetchpriority="high" on hero logos and preconnect on critical API origins. @elena',
        author: { name: 'Alex Rivera', handle: 'alex' },
      },
      {
        projectId,
        title: 'devOrbit Architecture & Zero-Trust Token Invalidation Specs',
        url: 'https://github.com/atifmalik/devOrbit/blob/main/README.md',
        type: 'document',
        description:
          'Platform architecture specifications, Hue & View design tokens contract, and state management documentation.',
        author: { name: 'Elena Rostova', handle: 'elena' },
      },
    ];

    starters.forEach((item) => addFeedItem(item));
    toastSuccess('Added starter resources to project feed');
  };

  const handleAddCommentSubmit = (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;

    addFeedComment(postId, {
      author: { name: 'You', handle: 'atif' },
      text,
    });

    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    toastSuccess('Reply posted to thread');
  };

  const handleInsertMentionToComment = (postId, handle) => {
    setCommentInputs((prev) => {
      const current = prev[postId] || '';
      const mention = `@${handle} `;
      return {
        ...prev,
        [postId]: current + (current.endsWith(' ') || !current ? '' : ' ') + mention,
      };
    });
    setExpandedComments((prev) => ({ ...prev, [postId]: true }));
  };

  const handleCopyLink = (item) => {
    const targetUrl = item.url || window.location.href;
    navigator.clipboard.writeText(targetUrl);
    setCopiedId(item.id);
    toastSuccess('Resource link copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleComments = (postId) => {
    setExpandedComments((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const filteredItems = useMemo(() => {
    return feedItems.filter((item) => {
      if (selectedCategory !== 'all' && item.type !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = item.title?.toLowerCase().includes(q);
        const inDesc = item.description?.toLowerCase().includes(q);
        const inUrl = item.url?.toLowerCase().includes(q);
        const inAuthor =
          item.author?.name?.toLowerCase().includes(q) ||
          item.author?.handle?.toLowerCase().includes(q);
        return inTitle || inDesc || inUrl || inAuthor;
      }
      return true;
    });
  }, [feedItems, selectedCategory, searchQuery]);

  if (!project) {
    return (
      <div className="page-container" style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <h2>Project not found</h2>
        <Button variant="primary" onClick={() => navigate('/')} style={{ marginTop: 'var(--space-4)' }}>
          Back to Workspace Dashboard
        </Button>
      </div>
    );
  }

  const counts = {
    all: feedItems.length,
    video: feedItems.filter((i) => i.type === 'video').length,
    blog: feedItems.filter((i) => i.type === 'blog').length,
    paper: feedItems.filter((i) => i.type === 'paper').length,
    document: feedItems.filter((i) => i.type === 'document').length,
  };

  const typeConfig = {
    video: {
      label: 'Video',
      icon: Video,
      color: 'var(--status-hotfix-text)',
      bg: 'var(--status-hotfix-bg)',
    },
    blog: {
      label: 'Blog / Article',
      icon: BookOpen,
      color: 'var(--mention-project-text)',
      bg: 'var(--mention-project-bg)',
    },
    paper: {
      label: 'Research Paper',
      icon: GraduationCap,
      color: 'var(--status-done-text)',
      bg: 'var(--status-done-bg)',
    },
    document: {
      label: 'Document / Spec',
      icon: FileText,
      color: 'var(--color-primary)',
      bg: 'var(--color-primary-light)',
    },
    link: {
      label: 'Web Link',
      icon: LinkIcon,
      color: 'var(--status-later-text)',
      bg: 'var(--status-later-bg)',
    },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '100%' }}>
      {/* Top Project Navigation Header */}
      <ProjectHeader
        project={project}
        onNewTask={() => {
          if (onOpenNewTask) onOpenNewTask();
          else navigate(`/project/${project.id}/tasks/new`);
        }}
        onNewSubproject={() => {
          if (onOpenNewProject) onOpenNewProject(project.id);
          else navigate('/project/new', { state: { parentId: project.id } });
        }}
        onOpenMarkdownSync={() => setIsMarkdownSyncOpen(true)}
        onEditProject={() => {
          if (onOpenEditProject) onOpenEditProject(project);
          else navigate(`/project/${project.id}/edit`);
        }}
        onDeleteProject={() => setIsDeleteConfirmOpen(true)}
      />

      {/* Main Parallel Container: Feed (Left) & Thin Collaborator Column (Right) */}
      <div
        className="page-container"
        style={{
          padding: 'var(--space-5) var(--space-8)',
          maxWidth: '1280px',
          margin: '0 auto',
          width: '100%',
          display: 'flex',
          gap: 'var(--space-6)',
          alignItems: 'flex-start',
        }}
      >
        {/* Left Column: Feed Stream */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Filter & Search Bar with Share Action */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 'var(--space-3)',
              padding: 'var(--space-2) 0',
              borderBottom: '1px solid var(--border-default)',
            }}
          >
            {/* Category Filter Pills */}
            <div style={{ display: 'flex', gap: 'var(--space-1)', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: 'All', count: counts.all },
                { id: 'video', label: 'Videos', count: counts.video, icon: Video },
                { id: 'paper', label: 'Papers', count: counts.paper, icon: GraduationCap },
                { id: 'blog', label: 'Blogs', count: counts.blog, icon: BookOpen },
                { id: 'document', label: 'Specs', count: counts.document, icon: FileText },
              ].map((tab) => {
                const isActive = selectedCategory === tab.id;
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: 'var(--text-xs)',
                      border: 'none',
                      backgroundColor: isActive ? 'var(--bg-surface-active)' : 'transparent',
                      color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                      fontWeight: isActive ? 'var(--font-weight-semibold)' : 'normal',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    {TabIcon && <TabIcon size={12} />}
                    <span>{tab.label}</span>
                    <span
                      style={{
                        fontSize: '10px',
                        padding: '1px 5px',
                        borderRadius: 'var(--radius-xs)',
                        backgroundColor: isActive ? 'var(--color-primary)' : 'var(--bg-surface)',
                        color: isActive ? '#ffffff' : 'var(--text-muted)',
                      }}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right side: Search + Quick Post Action */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <div style={{ position: 'relative', minWidth: '180px' }}>
                <input
                  type="text"
                  placeholder="Filter resources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    paddingLeft: '28px',
                    fontSize: '11.5px',
                    paddingTop: '4px',
                    paddingBottom: '4px',
                  }}
                />
                <Search
                  size={12}
                  style={{
                    position: 'absolute',
                    left: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                  }}
                />
              </div>

              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => setIsCreatePostModalOpen(true)}
                title="Share a new resource / bookmark"
              >
                Share Resource
              </Button>
            </div>
          </div>

          {/* Feed Cards Stream */}
          {filteredItems.length === 0 ? (
            <div
              style={{
                padding: 'var(--space-8)',
                textAlign: 'center',
                backgroundColor: 'var(--bg-surface)',
                border: '1px dashed var(--border-default)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--space-3)',
              }}
            >
              <Share2 size={32} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
              <div>
                <h3 style={{ fontSize: 'var(--text-sm)', margin: '0 0 4px', fontWeight: 'var(--font-weight-semibold)' }}>
                  No resources in this feed yet
                </h3>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Click "Share Resource" or use the circular + button to bookmark videos, arXiv research papers, or engineering specs.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Button variant="secondary" size="sm" icon={Sparkles} onClick={handleSeedStarterContent}>
                  Seed Starter Resources
                </Button>
                <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsCreatePostModalOpen(true)}>
                  Share First Resource
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {filteredItems.map((item) => {
                const config = typeConfig[item.type] || typeConfig.link;
                const CategoryIcon = config.icon;
                const ytId = item.type === 'video' ? getYouTubeId(item.url) : null;
                const areCommentsOpen = Boolean(expandedComments[item.id]);

                return (
                  <article
                    key={item.id}
                    className="card"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderLeft: `3px solid ${config.color}`,
                      borderRadius: 'var(--radius-md)',
                      padding: 'var(--space-4) var(--space-5)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-3)',
                      boxShadow: 'var(--shadow-xs)',
                      transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
                    }}
                  >
                    {/* Top Row: Author & Category */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            backgroundColor: 'var(--bg-surface-active)',
                            border: '1px solid var(--border-default)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            color: 'var(--color-primary)',
                          }}
                        >
                          {(item.author?.name || 'C')[0]}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                              {item.author?.name || 'Collaborator'}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              @{item.author?.handle || 'team'}
                            </span>
                          </div>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                            {new Date(item.createdAt || Date.now()).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-xs)',
                            fontSize: '11px',
                            backgroundColor: config.bg,
                            color: config.color,
                            fontWeight: 'var(--font-weight-medium)',
                          }}
                        >
                          <CategoryIcon size={11} />
                          {config.label}
                        </span>

                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-icon"
                            style={{ width: 22, height: 22 }}
                            title="Open in new tab"
                          >
                            <ExternalLink size={12} />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => setDeletingPostId(item.id)}
                          className="btn-icon btn-icon-danger"
                          style={{ width: 22, height: 22 }}
                          title="Delete post"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Title & Link */}
                    <div>
                      <h3 style={{ fontSize: 'var(--text-sm)', margin: '0 0 4px', fontWeight: 'var(--font-weight-semibold)', lineHeight: 1.3 }}>
                        {item.url ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--text-primary)', textDecoration: 'none' }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
                            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                          >
                            {item.title}
                          </a>
                        ) : (
                          item.title
                        )}
                      </h3>
                      {item.url && (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
                          {item.url}
                        </span>
                      )}
                    </div>

                    {/* WhatsApp-style Rich Link Preview Card (for non-YouTube URLs) */}
                    {item.url && !ytId && (
                      <LinkPreviewCard
                        url={item.url}
                        fallbackTitle={item.title}
                        fallbackDescription={item.description}
                      />
                    )}

                    {/* Video Embed */}
                    {ytId && (
                      <div
                        style={{
                          position: 'relative',
                          paddingBottom: '52%',
                          height: 0,
                          overflow: 'hidden',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-default)',
                          backgroundColor: '#000000',
                        }}
                      >
                        <iframe
                          title={item.title}
                          src={`https://www.youtube.com/embed/${ytId}`}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            border: 0,
                          }}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}

                    {/* Research Paper Preview Box */}
                    {item.type === 'paper' && (
                      <div
                        style={{
                          padding: 'var(--space-3) var(--space-4)',
                          backgroundColor: 'var(--bg-card-subtle)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 'var(--space-3)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <GraduationCap size={18} style={{ color: 'var(--status-done-text)', flexShrink: 0 }} />
                          <div>
                            <span style={{ fontSize: '11px', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                              Academic Preprint Reference
                            </span>
                            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                              arXiv / Scholar Index · Peer Review Specifications
                            </div>
                          </div>
                        </div>
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary"
                            style={{ fontSize: '11px', padding: '3px 8px', height: 'auto', textDecoration: 'none' }}
                          >
                            Read Full Paper
                          </a>
                        )}
                      </div>
                    )}

                    {/* Commentary */}
                    {item.description && (
                      <div
                        style={{
                          backgroundColor: 'var(--bg-app)',
                          padding: 'var(--space-2-5) var(--space-3)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '11.5px',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.5,
                        }}
                      >
                        <MarkdownRenderer content={item.description} compact={true} />
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-4)',
                        paddingTop: 'var(--space-2)',
                        borderTop: '1px solid var(--border-subtle)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleFeedLike(item.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: item.isLiked ? 'var(--status-hotfix-text)' : 'var(--text-muted)',
                          fontSize: '11.5px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 6px',
                          borderRadius: 'var(--radius-xs)',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        <Heart size={13} fill={item.isLiked ? 'currentColor' : 'none'} />
                        <span>{item.likes || 0}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleComments(item.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: areCommentsOpen ? 'var(--color-primary)' : 'var(--text-muted)',
                          fontSize: '11.5px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 6px',
                          borderRadius: 'var(--radius-xs)',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        <MessageSquare size={13} />
                        <span>{(item.comments || []).length} Discussion</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyLink(item)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: copiedId === item.id ? 'var(--color-success)' : 'var(--text-muted)',
                          fontSize: '11.5px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 6px',
                          borderRadius: 'var(--radius-xs)',
                          transition: 'all var(--transition-fast)',
                        }}
                        title="Copy resource URL"
                      >
                        {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedId === item.id ? 'Copied' : 'Share'}</span>
                      </button>
                    </div>

                    {/* Discussion Comments */}
                    {areCommentsOpen && (
                      <div
                        style={{
                          marginTop: 4,
                          paddingTop: 'var(--space-3)',
                          borderTop: '1px dashed var(--border-subtle)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 'var(--space-2-5)',
                        }}
                      >
                        {(item.comments || []).length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {item.comments.map((cmt) => (
                              <div
                                key={cmt.id}
                                style={{
                                  padding: '6px 10px',
                                  backgroundColor: 'var(--bg-app)',
                                  borderRadius: 'var(--radius-sm)',
                                  fontSize: '11.5px',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                  <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>
                                    {cmt.author?.name || 'Collaborator'}
                                  </span>
                                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                    @{cmt.author?.handle || 'team'} •{' '}
                                    {new Date(cmt.createdAt || Date.now()).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                </div>
                                <div style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                                  {cmt.text.split(/(@[a-zA-Z0-9_-]+)/g).map((part, pIdx) => {
                                    if (part.startsWith('@')) {
                                      return (
                                        <span key={pIdx} style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>
                                          {part}
                                        </span>
                                      );
                                    }
                                    return part;
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Reply Form */}
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input
                            type="text"
                            placeholder="Reply to thread or @collaborator..."
                            value={commentInputs[item.id] || ''}
                            onChange={(e) => setCommentInputs({ ...commentInputs, [item.id]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCommentSubmit(item.id);
                              }
                            }}
                            style={{
                              flex: 1,
                              fontSize: '11.5px',
                              padding: '5px 10px',
                            }}
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            icon={Send}
                            onClick={() => handleAddCommentSubmit(item.id)}
                          >
                            Reply
                          </Button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Thin Parallel Collaboration Members Column (Mock UI) */}
        <aside
          style={{
            width: '280px',
            flexShrink: 0,
            position: 'sticky',
            top: 'var(--space-4)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
          }}
        >
          {/* Collaborator Members Card */}
          <div
            className="card"
            style={{
              padding: 'var(--space-4)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
              boxShadow: 'var(--shadow-xs)',
            }}
          >
            {/* Column Header with Live Status Beacon */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} style={{ color: 'var(--color-primary)' }} />
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                  Collaboration Members
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    backgroundColor: 'var(--status-done-solid, #10b981)',
                    display: 'inline-block',
                    boxShadow: '0 0 6px var(--status-done-solid, #10b981)',
                  }}
                />
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  3 Online
                </span>
              </div>
            </div>

            {/* Members List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {COLLABORATION_MEMBERS.map((member) => {
                const isOnline = member.status === 'online';
                return (
                  <div
                    key={member.id}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-card-subtle)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      transition: 'border-color var(--transition-fast)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {/* Avatar with status dot */}
                        <div style={{ position: 'relative' }}>
                          <div
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: '50%',
                              backgroundColor: member.avatarBg || 'var(--color-primary)',
                              color: '#ffffff',
                              fontSize: '10.5px',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {member.initials}
                          </div>
                          <span
                            style={{
                              position: 'absolute',
                              bottom: -1,
                              right: -1,
                              width: 7,
                              height: 7,
                              borderRadius: '50%',
                              backgroundColor: isOnline
                                ? 'var(--status-done-solid, #10b981)'
                                : 'var(--status-later-solid, #f59e0b)',
                              border: '1.5px solid var(--bg-surface)',
                            }}
                          />
                        </div>

                        {/* Name & Handle */}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '11px', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                            {member.name}
                          </span>
                          <span style={{ fontSize: '9.5px', color: 'var(--text-muted)' }}>
                            @{member.handle}
                          </span>
                        </div>
                      </div>

                      {/* Mention Tag Chip */}
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`@${member.handle}`);
                          toastSuccess(`Copied @${member.handle}`);
                        }}
                        style={{
                          padding: '1px 6px',
                          fontSize: '10px',
                          borderRadius: 'var(--radius-xs)',
                          border: '1px dashed var(--border-subtle)',
                          backgroundColor: 'transparent',
                          color: 'var(--color-primary)',
                          cursor: 'pointer',
                        }}
                        title={`Click to copy @${member.handle}`}
                      >
                        @{member.handle}
                      </button>
                    </div>

                    {/* Member Role & Current Activity Snippet */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2, fontSize: '10px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{member.role}</span>
                    </div>

                    <div
                      style={{
                        fontSize: '9.5px',
                        color: 'var(--text-secondary)',
                        fontStyle: 'italic',
                        backgroundColor: 'var(--bg-app)',
                        padding: '2px 6px',
                        borderRadius: 'var(--radius-xs)',
                      }}
                    >
                      "{member.currentActivity}"
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Invite Collaborator Action Button */}
            <button
              type="button"
              onClick={() => toastInfo('Collaborator invites and profile synchronization will activate with backend integration.')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '6px 10px',
                borderRadius: 'var(--radius-xs)',
                border: '1px dashed var(--border-default)',
                backgroundColor: 'transparent',
                color: 'var(--color-primary)',
                fontSize: '11px',
                fontWeight: 'var(--font-weight-medium)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <UserPlus size={13} />
              <span>Invite Collaborator</span>
            </button>
          </div>

          {/* Backend Ready Mock UI Notice */}
          <div
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--bg-card-subtle)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '10.5px',
              color: 'var(--text-muted)',
              lineHeight: 1.4,
              textAlign: 'center',
            }}
          >
            <div style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-secondary)', marginBottom: 2 }}>
              Mock Collaboration Mode
            </div>
            Team presence, live chat, and profile sections are prepared to bind to backend APIs and WebSockets.
          </div>
        </aside>
      </div>

      {/* Quick Feed Post Modal */}
      <CreateFeedPostModal
        isOpen={isCreatePostModalOpen}
        onClose={() => setIsCreatePostModalOpen(false)}
        targetProjectId={project.id}
      />

      {/* Delete Post Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingPostId)}
        title="Delete Feed Post"
        message="Are you sure you want to delete this shared resource from the project feed?"
        confirmText="Delete"
        variant="danger"
        onConfirm={() => {
          if (deletingPostId) {
            deleteFeedItem(deletingPostId);
            setDeletingPostId(null);
            toastSuccess('Resource removed from feed');
          }
        }}
        onCancel={() => setDeletingPostId(null)}
      />

      {/* Markdown Sync Modal */}
      <MarkdownSyncModal
        isOpen={isMarkdownSyncOpen}
        onClose={() => setIsMarkdownSyncOpen(false)}
        project={project}
      />

      {/* Delete Project Modal */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}"? It will be moved to the Recycle Bin for 30 days.`}
        confirmText="Move to Recycle Bin"
        variant="danger"
        onConfirm={() => {
          deleteProject(project.id);
          setIsDeleteConfirmOpen(false);
          navigate('/');
        }}
        onCancel={() => setIsDeleteConfirmOpen(false)}
      />
    </div>
  );
};

ProjectFeedPage.Skeleton = FeedPostCardSkeleton;
