import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ActivityBar } from './ActivityBar';
import { Header } from './Header';
import { ToastContainer } from '../common/ToastContainer';
import { UniversalAddButton } from '../common/UniversalAddButton';
import { CreateFeedPostModal } from '../common/CreateFeedPostModal';
import { SelectProjectForTaskModal } from '../common/SelectProjectForTaskModal';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { ExtensionHost } from '../../extensions/ExtensionHost';

export const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { projects, activeProjectId, undo, redo } = useWorkspace();
  const { toastSuccess, toastInfo } = useToast();

  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem('devorbit_sidebar_width');
    return saved ? Math.max(180, Math.min(500, parseInt(saved, 10))) : 260;
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('devorbit_sidebar_collapsed') === 'true';
  });

  const [activePanel, setActivePanel] = useState(() => {
    return localStorage.getItem('devorbit_active_panel') || 'projects';
  });
  const [isFeedPostModalOpen, setIsFeedPostModalOpen] = useState(false);
  const [isSelectProjectModalOpen, setIsSelectProjectModalOpen] = useState(false);

  const handleSelectPanel = (panel) => {
    setActivePanel(panel);
    localStorage.setItem('devorbit_active_panel', panel);
  };

  const [isMobile, setIsMobile] = useState(() => {
    return typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  });

  // Track window resize for responsive mobile view
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile && !sidebarCollapsed) {
        setSidebarCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarCollapsed]);

  // Support opening extensions panel via custom event
  useEffect(() => {
    const handleToggleExt = () => {
      setActivePanel('extensions');
      setSidebarCollapsed(false);
      localStorage.setItem('devorbit_active_panel', 'extensions');
      localStorage.setItem('devorbit_sidebar_collapsed', 'false');
    };
    window.addEventListener('devorbit:toggle-extensions', handleToggleExt);
    return () => window.removeEventListener('devorbit:toggle-extensions', handleToggleExt);
  }, []);

  const handleResizeSidebar = (newWidth) => {
    setSidebarWidth(newWidth);
    localStorage.setItem('devorbit_sidebar_width', String(newWidth));
  };

  const handleToggleCollapse = (force) => {
    setSidebarCollapsed((prev) => {
      const next = force !== undefined ? force : !prev;
      localStorage.setItem('devorbit_sidebar_collapsed', String(next));
      return next;
    });
  };

  const handleOpenNewProject = (parentId = null) => {
    navigate('/project/new', { state: { parentId } });
  };

  const handleOpenEditProject = (project) => {
    if (!project) return;
    const projId = typeof project === 'string' ? project : project.id;
    navigate(`/project/${projId}/edit`);
  };

  const handleOpenNewTask = () => {
    // If user is currently within a specific project route (e.g. /project/xyz/...)
    const isWithinProjectRoute = location.pathname.startsWith('/project/') && !location.pathname.startsWith('/project/new');
    if (isWithinProjectRoute && activeProjectId) {
      navigate(`/project/${activeProjectId}/tasks/new`);
      return;
    }

    // User is on home screen, dashboard, or top-level route
    if (!projects || projects.length === 0) {
      toastInfo('Please create a project first before creating tasks');
      navigate('/project/new');
    } else if (projects.length === 1) {
      navigate(`/project/${projects[0].id}/tasks/new`);
    } else {
      // Ask user which project to add task to!
      setIsSelectProjectModalOpen(true);
    }
  };

  const handleOpenEditTask = (task) => {
    if (!task) return;
    const tId = typeof task === 'string' ? task : task.id;
    const pId = task.projectId || activeProjectId;
    if (pId) {
      navigate(`/project/${pId}/tasks/${tId}`);
    } else {
      navigate(`/tasks/${tId}`);
    }
  };

  // Hide the floating action button when on create/edit task screens
  const isTaskScreen =
    location.pathname === '/tasks/new' ||
    location.pathname.endsWith('/tasks/new') ||
    location.pathname.includes('/tasks/');

  // Global Shortcuts:
  // - Cmd+F (and Cmd+K): Search
  // - Cmd+N / ⌥N: New Task
  // - Cmd+Shift+N / ⌥⇧N: New Project
  // - Cmd+T / ⌥T / ⌘B: Toggle Sidebar
  // - Cmd+Z: Global Undo (task moves, creations, deletions, edits)
  // - Cmd+Y / Cmd+Shift+Z: Global Redo
  // - Escape: Dismiss modals
  useKeyboardShortcuts({
    onToggleSearch: () => {
      window.dispatchEvent(new CustomEvent('devorbit:focus-search'));
    },
    onNewTask: handleOpenNewTask,
    onNewProject: () => handleOpenNewProject(null),
    onToggleSidebar: () => handleToggleCollapse(),
    onUndo: () => {
      // Isolate task undo/redo strictly to the kanban-list (tasks & issues) screen
      const isTaskBoardRoute =
        /^\/project\/[^/]+\/tasks\/?$/.test(location.pathname) ||
        location.pathname === '/tasks';

      if (!isTaskBoardRoute) {
        return false;
      }

      const res = undo(activeProjectId);
      if (res.success) {
        toastSuccess(res.message);
      } else {
        toastInfo(res.message);
      }
      return true;
    },
    onRedo: () => {
      // Isolate task undo/redo strictly to the kanban-list (tasks & issues) screen
      const isTaskBoardRoute =
        /^\/project\/[^/]+\/tasks\/?$/.test(location.pathname) ||
        location.pathname === '/tasks';

      if (!isTaskBoardRoute) {
        return false;
      }

      const res = redo(activeProjectId);
      if (res.success) {
        toastSuccess(res.message);
      } else {
        toastInfo(res.message);
      }
      return true;
    },
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', position: 'relative' }}>
      {/* Dynamic Extension Host Engine: Injects extension slots, styles, and logic */}
      <ExtensionHost />

      {/* Activity Bar (VS Code-style thin sidebar - always visible) */}
      <ActivityBar
        activePanel={activePanel}
        onSelectPanel={handleSelectPanel}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleCollapse}
      />

      {/* Main Collapsible Sidebar (Projects Tree or Extensions Panel) */}
      <Sidebar
        width={sidebarWidth}
        collapsed={sidebarCollapsed}
        activePanel={activePanel}
        onResize={handleResizeSidebar}
        onToggleCollapse={handleToggleCollapse}
        onAddProject={() => handleOpenNewProject(null)}
        onAddSubproject={(parentId) => handleOpenNewProject(parentId)}
        onEditProject={(p) => handleOpenEditProject(p)}
        onOpenRecycleBin={() => navigate('/recycle-bin')}
        isMobile={isMobile}
      />

      {/* Main Content Area with CSS Container Query */}
      <div
        className="app-main-content-container"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          backgroundColor: 'var(--bg-app)',
          containerType: 'inline-size',
          containerName: 'maincontent',
        }}
      >
        <Header
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => handleToggleCollapse()}
          onOpenSearch={() => window.dispatchEvent(new CustomEvent('devorbit:focus-search'))}
          onNewProject={() => handleOpenNewProject(null)}
          onNewTask={handleOpenNewTask}
          isMobile={isMobile}
        />

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Outlet
            context={{
              onOpenNewProject: handleOpenNewProject,
              onOpenEditProject: handleOpenEditProject,
              onOpenNewTask: handleOpenNewTask,
              onOpenEditTask: handleOpenEditTask,
              onOpenNewFeedPost: () => setIsFeedPostModalOpen(true),
              onOpenRecycleBin: () => navigate('/recycle-bin'),
            }}
          />
        </main>
      </div>

      {/* Universal Circular Animated Add Button: 45deg rotation to '×' with New Task, Project, Feed Post, Idea options */}
      <UniversalAddButton
        onNewTask={handleOpenNewTask}
        onNewProject={() => handleOpenNewProject(null)}
        onNewFeedPost={() => setIsFeedPostModalOpen(true)}
        onNewIdea={() => navigate('/ideas/new')}
      />

      {/* Modal to choose project when creating a task from home screen */}
      <SelectProjectForTaskModal
        isOpen={isSelectProjectModalOpen}
        onClose={() => setIsSelectProjectModalOpen(false)}
      />

      {/* Quick Feed Post Creation Modal */}
      <CreateFeedPostModal
        isOpen={isFeedPostModalOpen}
        onClose={() => setIsFeedPostModalOpen(false)}
        targetProjectId={activeProjectId}
      />

      {/* Toast Notification Container */}
      <ToastContainer />
    </div>
  );
};
