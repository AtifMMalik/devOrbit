import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { loadWorkspaceData, saveWorkspaceData, resetWorkspaceData, sanitizeWorkspaceData, purgeExpiredDeletedTasks } from '../utils/storage';
import { generateId } from '../utils/idGenerator';

const WorkspaceContext = createContext();

export const WorkspaceProvider = ({ children }) => {
  const [data, setData] = useState(() => loadWorkspaceData());
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const deletionStackRef = undoStackRef; // Backwards-compatibility alias

  // Global cross-window clipboard state (Requirement 7)
  const [clipboard, setClipboardState] = useState(() => {
    try {
      const raw = localStorage.getItem('devorbit_clipboard_data');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const setClipboard = useCallback((newClip) => {
    setClipboardState(newClip);
    try {
      if (newClip) {
        localStorage.setItem('devorbit_clipboard_data', JSON.stringify(newClip));
      } else {
        localStorage.removeItem('devorbit_clipboard_data');
      }
    } catch {
      // Ignore
    }
  }, []);

  // Listen for storage changes across browser tabs and separate windows
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'devorbit_clipboard_data') {
        try {
          const parsed = e.newValue ? JSON.parse(e.newValue) : null;
          setClipboardState(parsed);
        } catch {
          setClipboardState(null);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Sync to LocalStorage whenever data changes
  useEffect(() => {
    saveWorkspaceData(data);
  }, [data]);

  // Trigger celebration confetti
  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 45,
        spread: 55,
        origin: { y: 0.8 },
        colors: ['#0084ff', '#38bdf8', '#10b981', '#fbbf24', '#f43f5e']
      });
    } catch (e) {
      // Ignore if confetti fails in headless env
    }
  }, []);

  // =========================================================================
  // Project Management
  // =========================================================================

  const createProject = useCallback((projectData) => {
    const newProject = {
      id: generateId('proj'),
      parentId: projectData.parentId || null,
      name: projectData.name.trim(),
      description: projectData.description?.trim() || '',
      author: projectData.author?.trim() || '',
      liveUrl: projectData.liveUrl?.trim() || '',
      githubUrl: projectData.githubUrl?.trim() || '',
      color: projectData.color || '#0084ff',
      logo: projectData.logo || null,
      icon: projectData.icon || 'Folder',
      tags: projectData.tags || [],
      todos: Array.isArray(projectData.todos) ? projectData.todos : [],
      testing: Array.isArray(projectData.testing) ? projectData.testing : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
    }));

    return newProject;
  }, []);

  const updateProject = useCallback((id, updates) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) =>
        proj.id === id ? { ...proj, ...updates, updatedAt: new Date().toISOString() } : proj
      ),
    }));
  }, []);

  // Soft-delete project into Recycle Bin (recoverable for 30 days)
  const deleteProject = useCallback((id) => {
    setData((prev) => {
      const targetProject = prev.projects.find((p) => p.id === id);
      if (!targetProject) return prev;

      // Recursively find all child project IDs
      const getChildIds = (parentId) => {
        const children = prev.projects.filter((p) => p.parentId === parentId);
        return [parentId, ...children.flatMap((c) => getChildIds(c.id))];
      };

      const idsToDelete = new Set(getChildIds(id));
      const projectsToDelete = prev.projects.filter((p) => idsToDelete.has(p.id));
      const projectTasks = prev.tasks.filter((t) => idsToDelete.has(t.projectId));
      const projectNotes = prev.notes.filter((n) => idsToDelete.has(n.projectId));

      const deletedTimestamp = new Date().toISOString();
      const deletedBatch = projectsToDelete.map((proj) => ({
        ...proj,
        associatedTasks: projectTasks.filter((t) => t.projectId === proj.id),
        associatedNotes: projectNotes.filter((n) => n.projectId === proj.id),
        deletedAt: deletedTimestamp,
        updatedAt: deletedTimestamp,
      }));

      deletionStackRef.current.push({
        type: 'project',
        id: targetProject.id,
        name: targetProject.name,
        allProjectIds: [...idsToDelete],
      });

      return {
        ...prev,
        projects: prev.projects.filter((p) => !idsToDelete.has(p.id)),
        tasks: prev.tasks.filter((t) => !idsToDelete.has(t.projectId)),
        notes: prev.notes.filter((n) => !idsToDelete.has(n.projectId)),
        deletedProjects: [...deletedBatch, ...(prev.deletedProjects || [])],
      };
    });

    if (activeProjectId === id) {
      setActiveProjectId(null);
    }
  }, [activeProjectId]);

  // Restore soft-deleted project from Recycle Bin back into active workspace
  const restoreProject = useCallback((id) => {
    let restoredName = 'Project';
    setData((prev) => {
      const deletedList = prev.deletedProjects || [];
      const projectToRestore = deletedList.find((p) => p.id === id);
      if (!projectToRestore) return prev;

      restoredName = projectToRestore.name;

      // Find project and any sub-projects in deleted list
      const getDeletedFamily = (parentId) => {
        const children = deletedList.filter((p) => p.parentId === parentId);
        return [parentId, ...children.flatMap((c) => getDeletedFamily(c.id))];
      };
      const familyIds = new Set(getDeletedFamily(id));
      const itemsToRestore = deletedList.filter((p) => familyIds.has(p.id));

      const restoredProjects = [];
      const restoredTasks = [];
      const restoredNotes = [];

      for (const dp of itemsToRestore) {
        const { deletedAt: _d, associatedTasks = [], associatedNotes = [], ...cleanProj } = dp;
        restoredProjects.push({ ...cleanProj, updatedAt: new Date().toISOString() });
        if (Array.isArray(associatedTasks)) {
          restoredTasks.push(...associatedTasks);
        }
        if (Array.isArray(associatedNotes)) {
          restoredNotes.push(...associatedNotes);
        }
      }

      return {
        ...prev,
        deletedProjects: deletedList.filter((p) => !familyIds.has(p.id)),
        projects: [...restoredProjects, ...prev.projects],
        tasks: [...restoredTasks, ...prev.tasks],
        notes: [...restoredNotes, ...prev.notes],
      };
    });
    return restoredName;
  }, []);

  // Permanently delete a project from Recycle Bin
  const permanentlyDeleteProject = useCallback((id) => {
    setData((prev) => {
      const deletedList = prev.deletedProjects || [];
      const getDeletedFamily = (parentId) => {
        const children = deletedList.filter((p) => p.parentId === parentId);
        return [parentId, ...children.flatMap((c) => getDeletedFamily(c.id))];
      };
      const familyIds = new Set(getDeletedFamily(id));
      return {
        ...prev,
        deletedProjects: deletedList.filter((p) => !familyIds.has(p.id)),
      };
    });
  }, []);

  const getProject = useCallback((id) => {
    return data.projects.find((p) => p.id === id) || null;
  }, [data.projects]);

  const getSubProjects = useCallback((parentId) => {
    return data.projects.filter((p) => p.parentId === parentId);
  }, [data.projects]);

  const getRootProjects = useCallback(() => {
    return data.projects.filter((p) => !p.parentId);
  }, [data.projects]);

  // Builds breadcrumb array from root down to current project
  const getProjectBreadcrumbs = useCallback((projectId) => {
    const crumbs = [];
    let current = data.projects.find((p) => p.id === projectId);
    while (current) {
      crumbs.unshift(current);
      current = current.parentId ? data.projects.find((p) => p.id === current.parentId) : null;
    }
    return crumbs;
  }, [data.projects]);

  // =========================================================================
  // Task Management
  // =========================================================================

  const createTask = useCallback((taskData) => {
    const cleanDeadline = taskData.deadline?.trim() || (taskData.dueDate?.trim() || '');
    const isHotfix = Boolean(taskData.isHotfix || (taskData.tags && taskData.tags.includes('hotfix')) || taskData.status === 'hotfix');
    const isDone = taskData.status === 'done' || Boolean(taskData.isCompleted) || Boolean(taskData.is_completed);
    const finalStatus = isDone ? 'done' : (isHotfix && taskData.status !== 'done' ? 'hotfix' : (taskData.status || 'current'));

    const newTask = {
      id: generateId('task'),
      projectId: taskData.projectId,
      title: taskData.title.trim(),
      description: taskData.description?.trim() || '',
      sketch: taskData.sketch || '',
      status: finalStatus,
      isCompleted: isDone,
      is_completed: isDone,
      previousStatus: isDone ? (taskData.previousStatus || 'current') : null,
      priority: taskData.priority || 'medium',
      tags: taskData.tags || (isHotfix ? ['hotfix'] : ['feature']),
      dueDate: cleanDeadline,
      deadline: cleanDeadline,
      taskPrompt: taskData.taskPrompt?.trim() || '',
      completionNote: taskData.completionNote?.trim() || '',
      isHotfix,
      subtasks: taskData.subtasks || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));

    // Record creation in undo history
    undoStackRef.current.push({
      type: 'CREATE_TASK',
      projectId: newTask.projectId,
      task: newTask,
      id: newTask.id,
      title: newTask.title,
    });
    redoStackRef.current = [];

    if (newTask.status === 'done' || newTask.isCompleted) {
      triggerConfetti();
    }

    return newTask;
  }, [triggerConfetti]);

  const updateTask = useCallback((id, updates) => {
    setData((prev) => {
      const oldTask = prev.tasks.find((t) => t.id === id);
      if (!oldTask) return prev;

      let finalUpdates = { ...updates };
      const oldIsDone = Boolean(oldTask.isCompleted || oldTask.is_completed || oldTask.status === 'done');
      let newIsDone = oldIsDone;

      if (updates.isCompleted !== undefined || updates.is_completed !== undefined) {
        newIsDone = Boolean(updates.isCompleted !== undefined ? updates.isCompleted : updates.is_completed);
      } else if (updates.status !== undefined) {
        newIsDone = updates.status === 'done';
      }

      finalUpdates.isCompleted = newIsDone;
      finalUpdates.is_completed = newIsDone;

      if (!oldIsDone && newIsDone) {
        triggerConfetti();
        finalUpdates.status = 'done';
        finalUpdates.previousStatus = oldTask.status !== 'done' ? (oldTask.status || 'current') : (oldTask.previousStatus || 'current');
      } else if (oldIsDone && !newIsDone) {
        const restoredStatus = updates.status && updates.status !== 'done'
          ? updates.status
          : (oldTask.previousStatus || 'current');
        finalUpdates.status = restoredStatus;
        finalUpdates.previousStatus = null;

        if (restoredStatus === 'hotfix') {
          finalUpdates.isHotfix = true;
          if (!finalUpdates.tags) {
            finalUpdates.tags = oldTask.tags || [];
          }
          if (!finalUpdates.tags.includes('hotfix')) {
            finalUpdates.tags = [...finalUpdates.tags, 'hotfix'];
          }
        }
      }

      // Every task tagged with hotfix must move to hotfix list (unless done)
      if (finalUpdates.isHotfix === true && finalUpdates.status !== 'done') {
        finalUpdates.status = 'hotfix';
        if (!finalUpdates.tags?.includes('hotfix')) {
          finalUpdates.tags = [...(finalUpdates.tags || oldTask?.tags || []), 'hotfix'];
        }
      } else if (finalUpdates.status === 'hotfix') {
        finalUpdates.isHotfix = true;
        if (!finalUpdates.tags?.includes('hotfix')) {
          finalUpdates.tags = [...(finalUpdates.tags || oldTask?.tags || []), 'hotfix'];
        }
      } else if (finalUpdates.status && finalUpdates.status !== 'hotfix' && finalUpdates.status !== 'done' && finalUpdates.isHotfix === undefined) {
        finalUpdates.isHotfix = false;
        finalUpdates.tags = (finalUpdates.tags || oldTask?.tags || []).filter((t) => t.toLowerCase() !== 'hotfix');
      } else if (finalUpdates.isHotfix === false) {
        if (finalUpdates.status === 'hotfix') {
          finalUpdates.status = 'current';
        }
        finalUpdates.tags = (finalUpdates.tags || oldTask?.tags || []).filter((t) => t.toLowerCase() !== 'hotfix');
      }

      return {
        ...prev,
        tasks: prev.tasks.map((task) =>
          task.id === id ? { ...task, ...finalUpdates, updatedAt: new Date().toISOString() } : task
        ),
      };
    });
  }, [triggerConfetti]);

  const updateTaskStatus = useCallback((id, newStatus) => {
    setData((prev) => {
      const task = prev.tasks.find((t) => t.id === id);
      if (!task) return prev;

      const wasDone = Boolean(task.isCompleted || task.is_completed || task.status === 'done');
      let targetStatus = newStatus;
      let isCompleted = newStatus === 'done';
      let previousStatus = task.previousStatus || null;
      let isHotfix = task.isHotfix;
      let tags = Array.isArray(task.tags) ? [...task.tags] : [];

      if (newStatus === 'done') {
        isCompleted = true;
        if (task.status !== 'done') {
          previousStatus = task.status || 'current';
        }
      } else {
        isCompleted = false;
        // If task was marked done and is being unchecked:
        // restore to previousStatus (e.g. 'later', 'hotfix', custom list)
        if (wasDone) {
          if (newStatus === 'current' && task.previousStatus) {
            targetStatus = task.previousStatus;
          }
        }
        previousStatus = null;
      }

      if (targetStatus === 'hotfix') {
        isHotfix = true;
        if (!tags.includes('hotfix')) tags.push('hotfix');
      } else if (targetStatus !== 'done') {
        isHotfix = false;
        tags = tags.filter((t) => t.toLowerCase() !== 'hotfix');
      }

      if (task.status !== targetStatus) {
        undoStackRef.current.push({
          type: 'MOVE_TASK',
          projectId: task.projectId || activeProjectId,
          taskId: id,
          title: task.title,
          fromStatus: task.status || 'current',
          toStatus: targetStatus,
          fromIsHotfix: Boolean(task.isHotfix),
          toIsHotfix: isHotfix,
          fromTags: task.tags || [],
          toTags: tags,
          fromPreviousStatus: task.previousStatus || null,
          toPreviousStatus: isCompleted ? previousStatus : null,
          fromIsCompleted: wasDone,
          toIsCompleted: isCompleted,
        });
        redoStackRef.current = [];
      }

      const isNewlyDone = targetStatus === 'done' && !wasDone;
      if (isNewlyDone) {
        triggerConfetti();
      }

      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status: targetStatus,
                isCompleted,
                is_completed: isCompleted,
                previousStatus: targetStatus === 'done' ? previousStatus : null,
                isHotfix,
                tags,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      };
    });
  }, [triggerConfetti, activeProjectId]);

  const reorderTasks = useCallback((draggedId, targetId, targetStatus, position = 'before') => {
    if (!draggedId) return;

    setData((prev) => {
      const taskIndex = prev.tasks.findIndex((t) => t.id === draggedId);
      if (taskIndex === -1) return prev;

      const draggedTask = { ...prev.tasks[taskIndex] };
      const wasDone = Boolean(draggedTask.isCompleted || draggedTask.is_completed || draggedTask.status === 'done');

      if (targetStatus && targetStatus !== draggedTask.status) {
        const isTargetDone = targetStatus === 'done';
        if (isTargetDone && !wasDone) {
          triggerConfetti();
        }
        const prevStatus = draggedTask.status || 'current';
        const prevIsHotfix = Boolean(draggedTask.isHotfix);
        const prevTags = draggedTask.tags || [];

        draggedTask.status = targetStatus;
        draggedTask.isCompleted = isTargetDone;
        draggedTask.is_completed = isTargetDone;

        if (isTargetDone) {
          if (prevStatus !== 'done') {
            draggedTask.previousStatus = prevStatus;
          }
        } else {
          draggedTask.previousStatus = null;
        }

        if (targetStatus === 'hotfix') {
          draggedTask.isHotfix = true;
          if (!draggedTask.tags?.includes('hotfix')) {
            draggedTask.tags = [...(draggedTask.tags || []), 'hotfix'];
          }
        } else if (targetStatus !== 'done') {
          draggedTask.isHotfix = false;
          draggedTask.tags = (draggedTask.tags || []).filter((t) => t.toLowerCase() !== 'hotfix');
        }
        draggedTask.updatedAt = new Date().toISOString();

        undoStackRef.current.push({
          type: 'MOVE_TASK',
          projectId: draggedTask.projectId || activeProjectId,
          taskId: draggedId,
          title: draggedTask.title,
          fromStatus: prevStatus,
          toStatus: targetStatus,
          fromIsHotfix: prevIsHotfix,
          toIsHotfix: draggedTask.isHotfix,
          fromTags: prevTags,
          toTags: draggedTask.tags || [],
          fromPreviousStatus: draggedTask.previousStatus || null,
          toPreviousStatus: isTargetDone ? draggedTask.previousStatus : null,
          fromIsCompleted: wasDone,
          toIsCompleted: isTargetDone,
        });
        redoStackRef.current = [];
      }

      const remainingTasks = prev.tasks.filter((t) => t.id !== draggedId);

      if (!targetId || targetId === draggedId) {
        return {
          ...prev,
          tasks: [...remainingTasks, draggedTask],
        };
      }

      const targetIndex = remainingTasks.findIndex((t) => t.id === targetId);
      if (targetIndex === -1) {
        return {
          ...prev,
          tasks: [...remainingTasks, draggedTask],
        };
      }

      const insertIndex = position === 'after' ? targetIndex + 1 : targetIndex;
      const newTasks = [...remainingTasks];
      newTasks.splice(insertIndex, 0, draggedTask);

      return {
        ...prev,
        tasks: newTasks,
      };
    });
  }, [triggerConfetti]);

  const moveTaskToTop = useCallback((taskId) => {
    if (!taskId) return;
    setData((prev) => {
      const taskIndex = prev.tasks.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) return prev;
      const targetTask = prev.tasks[taskIndex];
      const targetStatus = targetTask.status || 'current';
      const targetProjectId = targetTask.projectId;

      const otherTasks = prev.tasks.filter((t) => t.id !== taskId);
      const firstIndex = otherTasks.findIndex(
        (t) => (t.status || 'current') === targetStatus && t.projectId === targetProjectId
      );

      const newTasks = [...otherTasks];
      if (firstIndex === -1) {
        newTasks.unshift(targetTask);
      } else {
        newTasks.splice(firstIndex, 0, targetTask);
      }

      return {
        ...prev,
        tasks: newTasks,
      };
    });
  }, []);

  const moveTaskToBottom = useCallback((taskId) => {
    if (!taskId) return;
    setData((prev) => {
      const taskIndex = prev.tasks.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) return prev;
      const targetTask = prev.tasks[taskIndex];
      const targetStatus = targetTask.status || 'current';
      const targetProjectId = targetTask.projectId;

      const otherTasks = prev.tasks.filter((t) => t.id !== taskId);
      let lastIndex = -1;
      for (let i = otherTasks.length - 1; i >= 0; i--) {
        if ((otherTasks[i].status || 'current') === targetStatus && otherTasks[i].projectId === targetProjectId) {
          lastIndex = i;
          break;
        }
      }

      const newTasks = [...otherTasks];
      if (lastIndex === -1) {
        newTasks.push(targetTask);
      } else {
        newTasks.splice(lastIndex + 1, 0, targetTask);
      }

      return {
        ...prev,
        tasks: newTasks,
      };
    });
  }, []);

  // Soft-delete task into Recycle Bin (recoverable for 30 days)
  const deleteTask = useCallback((id) => {
    setData((prev) => {
      const taskToDelete = prev.tasks.find((t) => t.id === id);
      if (!taskToDelete) return prev;
      const deletedTask = {
        ...taskToDelete,
        deletedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      deletionStackRef.current.push({
        type: 'task',
        projectId: taskToDelete.projectId,
        id: taskToDelete.id,
        title: taskToDelete.title,
      });

      return {
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
        deletedTasks: [deletedTask, ...(prev.deletedTasks || [])],
      };
    });
  }, []);

  // Soft-delete multiple tasks at once into Recycle Bin
  const deleteMultipleTasks = useCallback((ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    const idSet = new Set(ids);
    setData((prev) => {
      const deletedBatch = prev.tasks
        .filter((t) => idSet.has(t.id))
        .map((t) => ({
          ...t,
          deletedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));

      deletionStackRef.current.push({
        type: 'tasks',
        projectId: deletedBatch[0]?.projectId,
        ids: [...ids],
        count: ids.length,
      });

      return {
        ...prev,
        tasks: prev.tasks.filter((t) => !idSet.has(t.id)),
        deletedTasks: [...deletedBatch, ...(prev.deletedTasks || [])],
      };
    });
  }, []);

  // Restore soft-deleted task from Recycle Bin back into its project
  const restoreTask = useCallback((id) => {
    setData((prev) => {
      const taskToRestore = (prev.deletedTasks || []).find((t) => t.id === id);
      if (!taskToRestore) return prev;
      const { deletedAt: _deletedAt, ...restored } = taskToRestore;
      return {
        ...prev,
        deletedTasks: (prev.deletedTasks || []).filter((t) => t.id !== id),
        tasks: [{ ...restored, updatedAt: new Date().toISOString() }, ...prev.tasks],
      };
    });
  }, []);

  // Restore multiple soft-deleted tasks from Recycle Bin
  const restoreMultipleTasks = useCallback((ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    const idSet = new Set(ids);
    setData((prev) => {
      const toRestore = (prev.deletedTasks || [])
        .filter((t) => idSet.has(t.id))
        .map(({ deletedAt: _d, ...rest }) => ({
          ...rest,
          updatedAt: new Date().toISOString(),
        }));
      return {
        ...prev,
        deletedTasks: (prev.deletedTasks || []).filter((t) => !idSet.has(t.id)),
        tasks: [...toRestore, ...prev.tasks],
      };
    });
  }, []);

  // Global Undo Engine (Cmd+Z shortcut: moves task back, undos creation, restores delete, etc.)
  const undo = useCallback((targetProjectId) => {
    if (!undoStackRef.current || undoStackRef.current.length === 0) {
      return { success: false, message: 'Nothing to undo' };
    }

    let actionIndex = -1;
    if (targetProjectId) {
      for (let i = undoStackRef.current.length - 1; i >= 0; i--) {
        const act = undoStackRef.current[i];
        if (!act.projectId || act.projectId === targetProjectId || act.id === targetProjectId) {
          actionIndex = i;
          break;
        }
      }
      if (actionIndex === -1) {
        return { success: false, message: 'Nothing to undo in this project' };
      }
    } else {
      actionIndex = undoStackRef.current.length - 1;
    }

    const [action] = undoStackRef.current.splice(actionIndex, 1);
    if (!action) {
      return { success: false, message: 'Nothing to undo' };
    }

    switch (action.type) {
      case 'MOVE_TASK': {
        const isFromDone = action.fromStatus === 'done' || Boolean(action.fromIsCompleted);
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === action.taskId
              ? {
                  ...t,
                  status: action.fromStatus,
                  isCompleted: isFromDone,
                  is_completed: isFromDone,
                  previousStatus: action.fromPreviousStatus || null,
                  isHotfix: action.fromIsHotfix,
                  tags: action.fromTags,
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
        redoStackRef.current.push(action);
        return { success: true, message: `Moved "${action.title || 'Task'}" back to ${action.fromStatus}` };
      }

      case 'CREATE_TASK': {
        setData((prev) => {
          const t = prev.tasks.find((task) => task.id === action.task.id) || action.task;
          const softDeleted = {
            ...t,
            deletedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          return {
            ...prev,
            tasks: prev.tasks.filter((task) => task.id !== action.task.id),
            deletedTasks: [softDeleted, ...(prev.deletedTasks || [])],
          };
        });
        redoStackRef.current.push(action);
        return { success: true, message: `Undid creation of "${action.task.title || 'Task'}"` };
      }

      case 'DELETE_TASK':
      case 'task': {
        const targetId = action.id || action.task?.id;
        restoreTask(targetId);
        redoStackRef.current.push(action);
        return { success: true, message: `Restored task "${action.title || action.task?.title || 'Task'}"` };
      }

      case 'DELETE_TASKS':
      case 'tasks': {
        const targetIds = action.ids || action.tasks?.map((t) => t.id) || [];
        restoreMultipleTasks(targetIds);
        redoStackRef.current.push(action);
        return { success: true, message: `Restored ${action.count || targetIds.length} tasks` };
      }

      case 'DELETE_PROJECT':
      case 'project': {
        const name = restoreProject(action.id);
        redoStackRef.current.push(action);
        return { success: true, message: `Restored project "${name || action.name || 'Project'}"` };
      }

      case 'UPDATE_TASK': {
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === action.taskId ? { ...action.prevTask, updatedAt: new Date().toISOString() } : t)),
        }));
        redoStackRef.current.push(action);
        return { success: true, message: `Reverted changes to "${action.title || 'Task'}"` };
      }

      default:
        return { success: false, message: 'Nothing to undo' };
    }
  }, [restoreTask, restoreMultipleTasks, restoreProject]);

  // Global Redo Engine (Cmd+Y shortcut: re-moves task forward, re-creates, re-deletes, etc.)
  const redo = useCallback((targetProjectId) => {
    if (!redoStackRef.current || redoStackRef.current.length === 0) {
      return { success: false, message: 'Nothing to redo' };
    }

    let actionIndex = -1;
    if (targetProjectId) {
      for (let i = redoStackRef.current.length - 1; i >= 0; i--) {
        const act = redoStackRef.current[i];
        if (!act.projectId || act.projectId === targetProjectId || act.id === targetProjectId) {
          actionIndex = i;
          break;
        }
      }
      if (actionIndex === -1) {
        return { success: false, message: 'Nothing to redo in this project' };
      }
    } else {
      actionIndex = redoStackRef.current.length - 1;
    }

    const [action] = redoStackRef.current.splice(actionIndex, 1);
    if (!action) {
      return { success: false, message: 'Nothing to redo' };
    }

    switch (action.type) {
      case 'MOVE_TASK': {
        const isToDone = action.toStatus === 'done' || Boolean(action.toIsCompleted);
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === action.taskId
              ? {
                  ...t,
                  status: action.toStatus,
                  isCompleted: isToDone,
                  is_completed: isToDone,
                  previousStatus: action.toPreviousStatus || null,
                  isHotfix: action.toIsHotfix,
                  tags: action.toTags,
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
        undoStackRef.current.push(action);
        return { success: true, message: `Moved "${action.title || 'Task'}" to ${action.toStatus}` };
      }

      case 'CREATE_TASK': {
        setData((prev) => {
          const { deletedAt: _d, ...restored } = action.task;
          return {
            ...prev,
            deletedTasks: (prev.deletedTasks || []).filter((t) => t.id !== action.task.id),
            tasks: [{ ...restored, updatedAt: new Date().toISOString() }, ...prev.tasks],
          };
        });
        undoStackRef.current.push(action);
        return { success: true, message: `Re-created task "${action.task.title || 'Task'}"` };
      }

      case 'DELETE_TASK':
      case 'task': {
        const targetId = action.id || action.task?.id;
        deleteTask(targetId);
        return { success: true, message: `Deleted task "${action.title || action.task?.title || 'Task'}"` };
      }

      case 'DELETE_TASKS':
      case 'tasks': {
        const targetIds = action.ids || action.tasks?.map((t) => t.id) || [];
        deleteMultipleTasks(targetIds);
        return { success: true, message: `Deleted ${action.count || targetIds.length} tasks` };
      }

      case 'DELETE_PROJECT':
      case 'project': {
        deleteProject(action.id);
        return { success: true, message: `Deleted project "${action.name || 'Project'}"` };
      }

      case 'UPDATE_TASK': {
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === action.taskId ? { ...action.nextTask, updatedAt: new Date().toISOString() } : t)),
        }));
        undoStackRef.current.push(action);
        return { success: true, message: `Re-applied updates to "${action.title || 'Task'}"` };
      }

      default:
        return { success: false, message: 'Nothing to redo' };
    }
  }, [deleteTask, deleteMultipleTasks, deleteProject]);

  const undoLastDelete = undo;

  // Permanently delete a task from Recycle Bin
  const permanentlyDeleteTask = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      deletedTasks: (prev.deletedTasks || []).filter((t) => t.id !== id),
    }));
  }, []);

  // Permanently delete all tasks & projects in Recycle Bin
  const emptyRecycleBin = useCallback(() => {
    setData((prev) => ({
      ...prev,
      deletedTasks: [],
      deletedProjects: [],
    }));
  }, []);

  // Purge any soft-deleted tasks older than 30 days
  const purgeExpiredTasks = useCallback(() => {
    setData((prev) => {
      const { data: updatedData } = purgeExpiredDeletedTasks(prev);
      return updatedData;
    });
  }, []);

  const getTask = useCallback((id) => {
    return data.tasks.find((t) => t.id === id) || (data.deletedTasks || []).find((t) => t.id === id) || null;
  }, [data.tasks, data.deletedTasks]);

  const getProjectTasks = useCallback((projectId, includeSubprojects = false) => {
    if (!includeSubprojects) {
      return data.tasks.filter((t) => t.projectId === projectId);
    }
    const getProjectAndDescendantIds = (rootId) => {
      const children = data.projects.filter((p) => p.parentId === rootId);
      return [rootId, ...children.flatMap((c) => getProjectAndDescendantIds(c.id))];
    };
    const validIds = new Set(getProjectAndDescendantIds(projectId));
    return data.tasks.filter((t) => validIds.has(t.projectId));
  }, [data.tasks, data.projects]);

  const addSubtask = useCallback((taskId, text) => {
    if (!text.trim()) return;
    const newSubtask = {
      id: generateId('sub'),
      text: text.trim(),
      completed: false,
    };
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId
          ? { ...task, subtasks: [...(task.subtasks || []), newSubtask], updatedAt: new Date().toISOString() }
          : task
      ),
    }));
  }, []);

  const toggleSubtask = useCallback((taskId, subtaskId) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const subtasks = (task.subtasks || []).map((sub) =>
          sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
        );
        return { ...task, subtasks, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  const updateSubtask = useCallback((taskId, subtaskId, newText) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const subtasks = (task.subtasks || []).map((sub) =>
          sub.id === subtaskId ? { ...sub, text: newText } : sub
        );
        return { ...task, subtasks, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  const removeSubtask = useCallback((taskId, subtaskId) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const subtasks = (task.subtasks || []).map((sub) => sub.id !== subtaskId ? sub : null).filter(Boolean);
        return { ...task, subtasks, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  // Import batch tasks (from markdown or bulk create)
  const importTasks = useCallback((newTasks) => {
    setData((prev) => ({
      ...prev,
      tasks: [...newTasks, ...prev.tasks],
    }));
  }, []);

  // =========================================================================
  // Project Notes & Docs Management
  // =========================================================================

  const getProjectNotes = useCallback((projectId) => {
    return data.notes.filter((n) => n.projectId === projectId);
  }, [data.notes]);

  const saveProjectNote = useCallback((projectId, title, content) => {
    setData((prev) => {
      const existing = prev.notes.find((n) => n.projectId === projectId);
      if (existing) {
        return {
          ...prev,
          notes: prev.notes.map((n) =>
            n.id === existing.id
              ? { ...n, title: title.trim(), content, updatedAt: new Date().toISOString() }
              : n
          ),
        };
      } else {
        const newNote = {
          id: generateId('note'),
          projectId,
          title: title.trim() || 'Project Notes',
          content,
          updatedAt: new Date().toISOString(),
        };
        return { ...prev, notes: [newNote, ...prev.notes] };
      }
    });
  }, []);

  // =========================================================================
  // Project Checklists: To Dos & Testing
  // =========================================================================

  const getProjectTodos = useCallback((projectId) => {
    const proj = data.projects.find((p) => p.id === projectId);
    return proj?.todos || [];
  }, [data.projects]);

  const addProjectTodo = useCallback((projectId, text) => {
    const newTodo = {
      id: generateId('todo'),
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          todos: [...(p.todos || []), newTodo],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    return newTodo;
  }, []);

  const toggleProjectTodo = useCallback((projectId, todoId) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const todos = (p.todos || []).map((t) =>
          t.id === todoId ? { ...t, completed: !t.completed } : t
        );
        return { ...p, todos, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  const updateProjectTodo = useCallback((projectId, todoId, newText) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const todos = (p.todos || []).map((t) =>
          t.id === todoId ? { ...t, text: newText } : t
        );
        return { ...p, todos, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  const deleteProjectTodo = useCallback((projectId, todoId) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const todos = (p.todos || []).filter((t) => t.id !== todoId);
        return { ...p, todos, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  const getProjectTesting = useCallback((projectId) => {
    const proj = data.projects.find((p) => p.id === projectId);
    return proj?.testing || [];
  }, [data.projects]);

  const addProjectTesting = useCallback((projectId, text) => {
    const newTest = {
      id: generateId('test'),
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          testing: [...(p.testing || []), newTest],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    return newTest;
  }, []);

  const toggleProjectTesting = useCallback((projectId, testId) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const testing = (p.testing || []).map((t) =>
          t.id === testId ? { ...t, completed: !t.completed } : t
        );
        return { ...p, testing, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  const updateProjectTesting = useCallback((projectId, testId, newText) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const testing = (p.testing || []).map((t) =>
          t.id === testId ? { ...t, text: newText } : t
        );
        return { ...p, testing, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  const deleteProjectTesting = useCallback((projectId, testId) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const testing = (p.testing || []).filter((t) => t.id !== testId);
        return { ...p, testing, updatedAt: new Date().toISOString() };
      }),
    }));
  }, []);

  // Custom Lists (Requirement 12)
  const getProjectCustomLists = useCallback((projectId) => {
    const proj = data.projects.find((p) => p.id === projectId);
    return proj?.customLists || [];
  }, [data.projects]);

  const addCustomList = useCallback((projectId, title) => {
    const newList = {
      id: generateId('list'),
      title: title.trim(),
      type: 'custom',
      items: [],
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          customLists: [...(p.customLists || []), newList],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    return newList;
  }, []);

  const deleteCustomList = useCallback((projectId, listId) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          customLists: (p.customLists || []).filter((l) => l.id !== listId),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const renameProjectList = useCallback((projectId, listKeyOrId, newTitle) => {
    const cleanTitle = (newTitle || '').trim();
    if (!cleanTitle) return;
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        if (listKeyOrId === 'todos' || listKeyOrId === 'testing') {
          return {
            ...p,
            listTitles: {
              ...(p.listTitles || {}),
              [listKeyOrId]: cleanTitle,
            },
            updatedAt: new Date().toISOString(),
          };
        }
        return {
          ...p,
          customLists: (p.customLists || []).map((l) =>
            l.id === listKeyOrId ? { ...l, title: cleanTitle } : l
          ),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const addCustomListItem = useCallback((projectId, listId, text) => {
    const newItem = {
      id: generateId('item'),
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          customLists: (p.customLists || []).map((l) => {
            if (l.id !== listId) return l;
            return {
              ...l,
              items: [...(l.items || []), newItem],
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    return newItem;
  }, []);

  const toggleCustomListItem = useCallback((projectId, listId, itemId) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          customLists: (p.customLists || []).map((l) => {
            if (l.id !== listId) return l;
            return {
              ...l,
              items: (l.items || []).map((it) =>
                it.id === itemId ? { ...it, completed: !it.completed } : it
              ),
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const updateCustomListItem = useCallback((projectId, listId, itemId, newText) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          customLists: (p.customLists || []).map((l) => {
            if (l.id !== listId) return l;
            return {
              ...l,
              items: (l.items || []).map((it) =>
                it.id === itemId ? { ...it, text: newText } : it
              ),
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const deleteCustomListItem = useCallback((projectId, listId, itemId) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          customLists: (p.customLists || []).map((l) => {
            if (l.id !== listId) return l;
            return {
              ...l,
              items: (l.items || []).filter((it) => it.id !== itemId),
            };
          }),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const deleteDefaultList = useCallback((projectId, listType) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const currentDeleted = p.deletedDefaultLists || [];
        if (currentDeleted.includes(listType)) return p;
        return {
          ...p,
          deletedDefaultLists: [...currentDeleted, listType],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const restoreDefaultList = useCallback((projectId, listType) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          deletedDefaultLists: (p.deletedDefaultLists || []).filter((t) => t !== listType),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  // Global Clipboard actions (Requirement 7)
  const cutTasks = useCallback((taskIds) => {
    const ids = Array.isArray(taskIds) ? taskIds : [taskIds];
    const selectedList = data.tasks.filter((t) => ids.includes(t.id));
    if (selectedList.length === 0) return;
    const clipPayload = { action: 'cut', taskIds: ids, tasks: selectedList };
    setClipboard(clipPayload);
  }, [data.tasks, setClipboard]);

  const copyTasks = useCallback((taskIds) => {
    const ids = Array.isArray(taskIds) ? taskIds : [taskIds];
    const selectedList = data.tasks.filter((t) => ids.includes(t.id));
    if (selectedList.length === 0) return;
    const clipPayload = { action: 'copy', taskIds: ids, tasks: selectedList };
    setClipboard(clipPayload);
  }, [data.tasks, setClipboard]);

  const pasteTasks = useCallback((targetProjectId, targetStatus = 'current') => {
    if (!clipboard || !clipboard.tasks || clipboard.tasks.length === 0) return 0;
    const count = clipboard.tasks.length;

    if (clipboard.action === 'cut') {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) => {
          if (!clipboard.taskIds.includes(task.id)) return task;
          return {
            ...task,
            projectId: targetProjectId || task.projectId,
            status: targetStatus,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
      setClipboard(null);
    } else if (clipboard.action === 'copy') {
      const newTasks = clipboard.tasks.map((task) => {
        const { id: _id, createdAt: _created, updatedAt: _updated, ...rest } = task;
        return {
          ...rest,
          id: generateId('task'),
          projectId: targetProjectId || task.projectId,
          title: `${task.title} (Copy)`,
          status: targetStatus,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      });
      setData((prev) => ({
        ...prev,
        tasks: [...newTasks, ...prev.tasks],
      }));
    }
    return count;
  }, [clipboard, setClipboard]);

  const clearClipboard = useCallback(() => {
    setClipboard(null);
  }, [setClipboard]);

  // Project Ideas (Requirement 13)
  const createIdea = useCallback((ideaData) => {
    const newIdea = {
      id: generateId('idea'),
      title: ideaData.title.trim(),
      description: ideaData.description || '',
      tags: Array.isArray(ideaData.tags) ? ideaData.tags : [],
      priority: ideaData.priority || 'medium',
      status: ideaData.status || 'draft',
      targetFeatures: Array.isArray(ideaData.targetFeatures) ? ideaData.targetFeatures : [],
      color: ideaData.color || '#0084ff',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      ideas: [newIdea, ...(prev.ideas || [])],
    }));
    return newIdea;
  }, []);

  const updateIdea = useCallback((ideaId, updates) => {
    setData((prev) => ({
      ...prev,
      ideas: (prev.ideas || []).map((i) =>
        i.id === ideaId ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i
      ),
    }));
  }, []);

  const deleteIdea = useCallback((ideaId) => {
    setData((prev) => ({
      ...prev,
      ideas: (prev.ideas || []).filter((i) => i.id !== ideaId),
    }));
  }, []);

  const convertIdeaToProject = useCallback((ideaId) => {
    const idea = (data.ideas || []).find((i) => i.id === ideaId);
    if (!idea) return null;

    const newProject = createProject({
      name: idea.title,
      description: idea.description,
      tags: idea.tags,
      color: idea.color,
    });

    if (idea.targetFeatures && idea.targetFeatures.length > 0) {
      idea.targetFeatures.forEach((feat) => {
        addProjectTodo(newProject.id, feat);
      });
    }

    updateIdea(ideaId, { status: 'converted', convertedProjectId: newProject.id });
    return newProject;
  }, [data.ideas, createProject, addProjectTodo, updateIdea]);

  // =========================================================================
  // Project Feed & Content Bookmarks (Videos, Blogs, Papers, Docs)
  // =========================================================================

  const getProjectFeedItems = useCallback((projId) => {
    if (!projId) return [];
    return (data.feedItems || []).filter((f) => f.projectId === projId);
  }, [data.feedItems]);

  const addFeedItem = useCallback((feedData) => {
    const newItem = {
      id: generateId('feed'),
      projectId: feedData.projectId,
      title: feedData.title?.trim() || 'Shared Resource',
      url: feedData.url?.trim() || '',
      type: feedData.type || 'link',
      description: feedData.description?.trim() || '',
      tags: Array.isArray(feedData.tags) ? feedData.tags : [],
      author: feedData.author || {
        name: 'Collaborator',
        handle: 'collaborator',
      },
      createdAt: new Date().toISOString(),
      likes: 0,
      isLiked: false,
      comments: [],
    };

    setData((prev) => ({
      ...prev,
      feedItems: [newItem, ...(prev.feedItems || [])],
    }));

    return newItem;
  }, []);

  const deleteFeedItem = useCallback((feedId) => {
    setData((prev) => ({
      ...prev,
      feedItems: (prev.feedItems || []).filter((f) => f.id !== feedId),
    }));
  }, []);

  const toggleFeedLike = useCallback((feedId) => {
    setData((prev) => ({
      ...prev,
      feedItems: (prev.feedItems || []).map((f) => {
        if (f.id !== feedId) return f;
        const isLiked = !f.isLiked;
        return {
          ...f,
          isLiked,
          likes: isLiked ? (f.likes || 0) + 1 : Math.max(0, (f.likes || 0) - 1),
        };
      }),
    }));
  }, []);

  const addFeedComment = useCallback((feedId, commentData) => {
    const newComment = {
      id: generateId('cmt'),
      author: commentData.author || { name: 'Collaborator', handle: 'collaborator' },
      text: commentData.text?.trim() || '',
      createdAt: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      feedItems: (prev.feedItems || []).map((f) => {
        if (f.id !== feedId) return f;
        return {
          ...f,
          comments: [...(f.comments || []), newComment],
        };
      }),
    }));

    return newComment;
  }, []);

  // =========================================================================
  // Workspace Backup & Recovery
  // =========================================================================

  const restoreWorkspaceData = useCallback((importedData) => {
    try {
      if (!importedData || typeof importedData !== 'object') {
        return { success: false, error: 'Invalid backup format' };
      }

      const hasProjects = Array.isArray(importedData) || Array.isArray(importedData.projects);
      const hasTasks = Array.isArray(importedData.tasks);
      const hasNotes = Array.isArray(importedData.notes);

      if (!hasProjects && !hasTasks && !hasNotes) {
        return { success: false, error: 'No projects or tasks found in backup file' };
      }

      const clean = sanitizeWorkspaceData(importedData);
      setData(clean);

      // If activeProjectId is not in restored projects, reset it
      setActiveProjectId((prevActive) => {
        if (prevActive && clean.projects.some((p) => p.id === prevActive)) {
          return prevActive;
        }
        return clean.projects[0]?.id || null;
      });

      const rootProjects = clean.projects.filter((p) => !p.parentId).length;
      const subProjects = clean.projects.filter((p) => Boolean(p.parentId)).length;
      const totalTodos = clean.projects.reduce((acc, p) => acc + (p.todos?.length || 0), 0);
      const totalTesting = clean.projects.reduce((acc, p) => acc + (p.testing?.length || 0), 0);

      return {
        success: true,
        count: {
          projects: clean.projects.length,
          rootProjects,
          subProjects,
          tasks: clean.tasks.length,
          notes: clean.notes.length,
          todos: totalTodos,
          testing: totalTesting,
        },
      };
    } catch (err) {
      console.error('Failed to restore workspace data:', err);
      return { success: false, error: err.message || 'Restoration failed' };
    }
  }, []);

  // =========================================================================
  // Scoped Extension Data Management
  // =========================================================================

  const getExtensionData = useCallback((extensionId, defaultData = {}) => {
    const extStore = data.extensionsData || {};
    return extStore[extensionId] || defaultData;
  }, [data.extensionsData]);

  const updateExtensionData = useCallback((extensionId, updaterOrValue) => {
    if (!extensionId) return;
    setData((prev) => {
      const currentStore = prev.extensionsData || {};
      const currentExtData = currentStore[extensionId] || {};
      const nextExtData = typeof updaterOrValue === 'function'
        ? updaterOrValue(currentExtData)
        : { ...currentExtData, ...updaterOrValue };

      return {
        ...prev,
        extensionsData: {
          ...currentStore,
          [extensionId]: nextExtData,
        },
      };
    });
  }, []);

  const resetWorkspace = useCallback(() => {
    const defaultData = resetWorkspaceData();
    setData(defaultData);
    setActiveProjectId(null);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        projects: data.projects,
        tasks: data.tasks,
        notes: data.notes,
        deletedTasks: data.deletedTasks || [],
        deletedProjects: data.deletedProjects || [],
        activeProjectId,
        setActiveProjectId,
        isSearchOpen,
        setIsSearchOpen,
        searchKeyword,
        setSearchKeyword,
        // Project methods
        createProject,
        updateProject,
        deleteProject,
        restoreProject,
        permanentlyDeleteProject,
        getProject,
        getSubProjects,
        getRootProjects,
        getProjectBreadcrumbs,
        // Task methods
        createTask,
        updateTask,
        updateTaskStatus,
        reorderTasks,
        moveTaskToTop,
        moveTaskToBottom,
        deleteTask,
        deleteMultipleTasks,
        restoreTask,
        restoreMultipleTasks,
        permanentlyDeleteTask,
        undo,
        redo,
        undoLastDelete,
        emptyRecycleBin,
        purgeExpiredTasks,
        getTask,
        getProjectTasks,
        addSubtask,
        toggleSubtask,
        updateSubtask,
        removeSubtask,
        importTasks,
        // Checklists methods
        getProjectTodos,
        addProjectTodo,
        toggleProjectTodo,
        updateProjectTodo,
        deleteProjectTodo,
        getProjectTesting,
        addProjectTesting,
        toggleProjectTesting,
        updateProjectTesting,
        deleteProjectTesting,
        // Custom lists (Requirement 12)
        getProjectCustomLists,
        addCustomList,
        deleteCustomList,
        renameProjectList,
        addCustomListItem,
        toggleCustomListItem,
        updateCustomListItem,
        deleteCustomListItem,
        deleteDefaultList,
        restoreDefaultList,
        // Global Clipboard (Requirement 7)
        clipboard,
        setClipboard,
        cutTasks,
        copyTasks,
        pasteTasks,
        clearClipboard,
        // Project Ideas (Requirement 13)
        ideas: data.ideas || [],
        createIdea,
        updateIdea,
        deleteIdea,
        convertIdeaToProject,
        // Content sharing / Bookmarks Feed
        feedItems: data.feedItems || [],
        getProjectFeedItems,
        addFeedItem,
        deleteFeedItem,
        toggleFeedLike,
        addFeedComment,
        // Notes methods
        getProjectNotes,
        saveProjectNote,
        // Workspace tools
        restoreWorkspaceData,
        resetWorkspace,
        triggerConfetti,
        // Extension Data Engine
        extensionsData: data.extensionsData || {},
        getExtensionData,
        updateExtensionData,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
