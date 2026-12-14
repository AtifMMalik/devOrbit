import React, { useState, useEffect } from 'react';
import {
  Download,
  FolderPlus,
  RotateCw,
  Menu,
} from 'lucide-react';
import { Button } from '../common/Button';
import { useWorkspace } from '../../context/WorkspaceContext';
import { exportWorkspaceJSON } from '../../utils/storage';
import { useToast } from '../../context/ToastContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { DataSyncProgressModal } from '../common/DataSyncProgressModal';
import { ProjectAvatar } from '../common/ProjectAvatar';
import { HeaderSearchBar } from './HeaderSearchBar';

export const Header = ({
  onNewProject,
  onToggleSidebar,
  isMobile = false,
}) => {
  const { projects, tasks, notes, activeProjectId, getProject } = useWorkspace();
  const { toastSuccess, toastInfo } = useToast();
  const { isReloading, hasUpdate, reloadPWA } = usePWAInstall();

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isWcoVisible, setIsWcoVisible] = useState(() => {
    if (typeof navigator !== 'undefined' && 'windowControlsOverlay' in navigator) {
      return Boolean(navigator.windowControlsOverlay?.visible);
    }
    return false;
  });

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('windowControlsOverlay' in navigator)) return;
    const wco = navigator.windowControlsOverlay;
    const handleGeometryChange = () => {
      setIsWcoVisible(Boolean(wco.visible));
    };
    wco.addEventListener('geometrychange', handleGeometryChange);
    return () => wco.removeEventListener('geometrychange', handleGeometryChange);
  }, []);

  const activeProject = activeProjectId ? getProject(activeProjectId) : null;

  const handleStartExport = () => {
    setIsExportModalOpen(true);
  };

  const handleFinishExport = () => {
    const stats = exportWorkspaceJSON({
      projects,
      tasks,
      notes,
    });
    const subInfo = stats.subProjectsCount > 0 ? ` (incl. ${stats.subProjectsCount} sub-projects)` : '';
    toastSuccess(`devOrbit backup downloaded: ${stats.projectsCount} projects${subInfo}, ${stats.tasksCount} tasks, ${stats.notesCount} docs`);
    setTimeout(() => setIsExportModalOpen(false), 800);
  };

  return (
    <header
      className={`pwa-titlebar-header ${isWcoVisible ? 'pwa-wco-active' : ''}`}
      style={{
        height: isWcoVisible ? 'env(titlebar-area-height, var(--header-height))' : 'var(--header-height)',
        minHeight: 'var(--header-height)',
        backgroundColor: 'var(--bg-header)',
        borderBottom: '1px solid var(--border-default)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: isMobile ? '0 var(--space-3)' : '0 var(--space-6)',
        position: 'sticky',
        top: 0,
        zIndex: 'var(--z-sticky)',
        gap: 'var(--space-2)',
      }}
    >
      {/* Left: Quick Search Bar & Active Project */}
      <div className="pwa-no-drag" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0 }}>
        {isMobile && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="btn-icon"
            style={{
              width: 30,
              height: 30,
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-default)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
            title="Open Menu"
          >
            <Menu size={16} />
          </button>
        )}

        <HeaderSearchBar isMobile={isMobile} />

        {activeProject && !isMobile && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              fontSize: 'var(--text-xs)',
              color: 'var(--text-secondary)',
              marginLeft: 'var(--space-1)',
              minWidth: 0,
            }}
          >
            <ProjectAvatar project={activeProject} size={24} showGlow />
            <span style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--text-primary)' }} className="truncate">
              {activeProject.name}
            </span>
          </div>
        )}
      </div>

      {/* Right: + New Project, Export Backup, and Update Indicator (only when update available) */}
      <div className="pwa-no-drag" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexShrink: 0 }}>
        <Button
          variant="primary"
          size="sm"
          icon={FolderPlus}
          onClick={() => onNewProject(null)}
          title="Create New Project (⌘⇧N)"
        >
          New Project
        </Button>

        <button
          type="button"
          onClick={handleStartExport}
          className="btn-icon"
          title="Export JSON Backup"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Download size={14} />
        </button>

        {hasUpdate && (
          <button
            type="button"
            onClick={() => {
              toastInfo('Updating devOrbit...');
              reloadPWA();
            }}
            className="btn-icon"
            title="Update available! Click to reload"
            style={{
              position: 'relative',
              color: 'var(--color-accent)',
            }}
          >
            <RotateCw
              size={14}
              style={{
                transition: 'transform 0.5s ease',
                transform: isReloading ? 'rotate(360deg)' : 'none',
              }}
            />
          </button>
        )}
      </div>

      {/* Animated Export Modal */}
      <DataSyncProgressModal
        isOpen={isExportModalOpen}
        mode="export"
        onComplete={handleFinishExport}
      />
    </header>
  );
};
