import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, Folder, ArrowRight, Search, X } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useWorkspace } from '../../context/WorkspaceContext';

export const SelectProjectForTaskModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { projects, tasks } = useWorkspace();
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelectProject = (projectId) => {
    onClose();
    navigate(`/project/${projectId}/tasks/new`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Select Target Project"
      subtitle="Choose which project you would like to add this task to"
      maxWidth="500px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {/* Search filter if more than 3 projects */}
        {projects.length > 3 && (
          <div style={{ position: 'relative', marginBottom: 'var(--space-1)' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                paddingLeft: '32px',
                fontSize: 'var(--text-xs)',
              }}
              autoFocus
            />
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)',
            maxHeight: '360px',
            overflowY: 'auto',
          }}
        >
          {filteredProjects.length > 0 ? (
            filteredProjects.map((proj) => {
              const projectTasksCount = tasks.filter((t) => t.projectId === proj.id).length;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => handleSelectProject(proj.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-3) var(--space-4)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-default)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                    e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-default)';
                    e.currentTarget.style.backgroundColor = 'var(--bg-app)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: proj.color ? `${proj.color}20` : 'rgba(0, 132, 255, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: proj.color || 'var(--color-primary)',
                      }}
                    >
                      <Folder size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-weight-semibold)' }}>
                        {proj.name}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {projectTasksCount} task{projectTasksCount === 1 ? '' : 's'}
                      </div>
                    </div>
                  </div>

                  <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                </button>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
              No projects found matching "{searchQuery}"
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};
