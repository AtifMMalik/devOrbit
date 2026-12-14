import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useProjectStats } from '../../hooks/useProjectStats';
import { ProjectAvatar } from '../common/ProjectAvatar';

/**
 * Simple, minimalistic card for displaying sub-projects inside a parent project.
 */
export const SubProjectCard = ({ project }) => {
  const navigate = useNavigate();
  const { getProjectTasks, setActiveProjectId } = useWorkspace();

  const tasks = getProjectTasks(project.id, true);
  const stats = useProjectStats(tasks);

  const handleClick = () => {
    setActiveProjectId(project.id);
    navigate(`/project/${project.id}/tasks`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="card card-hoverable"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        padding: 'var(--space-3) var(--space-3-5)',
        textAlign: 'left',
        width: '100%',
        cursor: 'pointer',
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-md)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0 }}>
          <ProjectAvatar project={project} size={22} />
          <span
            className="truncate"
            style={{
              fontSize: 'var(--text-xs)',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--text-primary)',
            }}
          >
            {project.name}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
            {stats.done}/{stats.total}
          </span>
          <ChevronRight size={13} style={{ color: 'var(--text-muted)' }} />
        </div>
      </div>

      {/* Minimalist 2px Progress Bar */}
      <div
        style={{
          width: '100%',
          height: 2,
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--bg-surface-active)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${stats.completionRate}%`,
            height: '100%',
            backgroundColor: stats.completionRate === 100 ? 'var(--status-done-solid)' : 'var(--color-primary)',
            transition: 'width 0.25s ease',
          }}
        />
      </div>
    </button>
  );
};
