import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FileCode,
  Edit2,
  Trash2,
  CheckSquare,
  LayoutDashboard,
  BookOpen,
  Layers,
  TrendingUp,
  Share2,
  User,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { ProjectBreadcrumbs } from './ProjectBreadcrumbs';
import { ProjectAvatar } from '../common/ProjectAvatar';
import { Button } from '../common/Button';
import { GithubIcon } from '../common/Icons';

export const ProjectHeader = ({
  project,
  onNewTask,
  onNewSubproject,
  onOpenMarkdownSync,
  onEditProject,
  onDeleteProject,
}) => {
  if (!project) return null;

  return (
    <div
      className="project-header-container"
      style={{
        padding: 'var(--space-4) var(--space-8) 0',
        borderBottom: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      {/* Top Breadcrumb & Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 'var(--space-2)',
          marginBottom: 'var(--space-3)',
        }}
      >
        <ProjectBreadcrumbs projectId={project.id} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1-5)', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            size="sm"
            icon={FileCode}
            onClick={onOpenMarkdownSync}
            title="Import or Export tasks via Markdown"
          >
            Markdown Sync
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={Layers}
            onClick={onNewSubproject}
            title="Create a child sub-project"
          >
            Sub-Project
          </Button>
          <button
            onClick={onEditProject}
            className="btn-icon"
            style={{ width: 26, height: 26 }}
            title="Edit Project Details"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={onDeleteProject}
            className="btn-icon btn-icon-danger"
            style={{ width: 26, height: 26, color: '#f43f5e' }}
            title="Delete Project"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Main Project Title & Description */}
      <div style={{ marginBottom: 'var(--space-3)' }}>
        {/* Project Logo Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <ProjectAvatar project={project} size={50} showGlow />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 'var(--text-xl)', margin: 0, fontWeight: 'var(--font-weight-bold)', lineHeight: 1.2 }}>
                {project.name}
              </h1>
              {project.author && (
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <User size={11} /> by {project.author}
                </span>
              )}
            </div>

            {(project.liveUrl || project.githubUrl) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-primary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                    title="Open Live Deployed Link"
                  >
                    <Globe size={11} />
                    Live Link
                    <ExternalLink size={9} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '11px',
                      color: 'var(--text-secondary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                    title="Open GitHub Repository"
                  >
                    <GithubIcon size={11} />
                    GitHub
                    <ExternalLink size={9} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Project Description (Positioned below project logo row) */}
        {project.description && (
          <p
            style={{
              marginTop: 'var(--space-2-5)',
              maxWidth: '960px',
              fontSize: 'var(--text-xs)',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              margin: 'var(--space-2) 0 0 0',
            }}
          >
            {project.description}
          </p>
        )}
      </div>

      {/* Navigation Tool Tabs */}
      <div
        className="nav-tabs-container"
        style={{
          display: 'flex',
          gap: 'var(--space-5)',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <NavLink
          to={`/project/${project.id}/overview`}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: 'var(--space-2) 0',
            fontSize: 'var(--text-xs)',
            fontWeight: isActive ? 'var(--font-weight-medium)' : 'normal',
            color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
            borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
            marginBottom: '-1px',
            textDecoration: 'none',
          })}
        >
          <LayoutDashboard size={13} />
          <span>Overview</span>
        </NavLink>

        <NavLink
          to={`/project/${project.id}/tasks`}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: 'var(--space-2) 0',
            fontSize: 'var(--text-xs)',
            fontWeight: isActive ? 'var(--font-weight-medium)' : 'normal',
            color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
            borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
            marginBottom: '-1px',
            textDecoration: 'none',
          })}
        >
          <CheckSquare size={13} />
          <span>Tasks & Issues</span>
        </NavLink>

        <NavLink
          to={`/project/${project.id}/notes`}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: 'var(--space-2) 0',
            fontSize: 'var(--text-xs)',
            fontWeight: isActive ? 'var(--font-weight-medium)' : 'normal',
            color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
            borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
            marginBottom: '-1px',
            textDecoration: 'none',
          })}
        >
          <BookOpen size={13} />
          <span>Docs & Notes</span>
        </NavLink>

        <NavLink
          to={`/project/${project.id}/analytics`}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: 'var(--space-2) 0',
            fontSize: 'var(--text-xs)',
            fontWeight: isActive ? 'var(--font-weight-medium)' : 'normal',
            color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
            borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
            marginBottom: '-1px',
            textDecoration: 'none',
          })}
        >
          <TrendingUp size={13} />
          <span>Analytics & Progress</span>
        </NavLink>

        <NavLink
          to={`/project/${project.id}/feed`}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: 'var(--space-2) 0',
            fontSize: 'var(--text-xs)',
            fontWeight: isActive ? 'var(--font-weight-medium)' : 'normal',
            color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
            borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
            marginBottom: '-1px',
            textDecoration: 'none',
          })}
        >
          <Share2 size={13} />
          <span>Feed & Resources</span>
        </NavLink>
      </div>
    </div>
  );
};
