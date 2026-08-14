import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  loadTasksFromStorage,
  saveTasksToStorage,
  loadThemePreference,
  saveThemePreference,
  calculateStats,
  INITIAL_SAMPLE_TASKS,
} from './utils/storage';
import { TaskItem, StatusFilter, SortOption, ToastMessage } from './types';
import { Header } from './components/Header';
import { StatsCards } from './components/StatsCards';
import { FilterBar } from './components/FilterBar';
import { TaskCard } from './components/TaskCard';
import { TaskModal } from './components/TaskModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ImportExportModal } from './components/ImportExportModal';
import { EmptyState } from './components/EmptyState';
import { Toast } from './components/Toast';
import { CheckCircle2, Heart, Sparkles, FolderArchive, Layers, Plus } from 'lucide-react';

export default function App() {
  // 1. Core State
  const [tasks, setTasks] = useState<TaskItem[]>(() => loadTasksFromStorage());
  const [darkMode, setDarkMode] = useState<boolean>(() => loadThemePreference() === 'dark');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    return (localStorage.getItem('amaliy_ishlarim_view_mode') as 'grid' | 'list') || 'grid';
  });

  // 2. Filters & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortOption, setSortOption] = useState<SortOption>('deadline-asc');

  // 3. Modals State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null);

  const [isDataModalOpen, setIsDataModalOpen] = useState(false);

  // 4. Notifications (Toast)
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync Dark Mode class with <html>
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      saveThemePreference('dark');
    } else {
      document.documentElement.classList.remove('dark');
      saveThemePreference('light');
    }
  }, [darkMode]);

  // Persist view mode preference
  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('amaliy_ishlarim_view_mode', mode);
  };

  // Persist tasks whenever tasks state updates
  const updateTasksAndPersist = (newTasks: TaskItem[]) => {
    setTasks(newTasks);
    saveTasksToStorage(newTasks);
  };

  // Available subjects list
  const existingSubjects = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => {
      if (t.subject && t.subject.trim()) set.add(t.subject.trim());
    });
    return Array.from(set).sort();
  }, [tasks]);

  // Stats calculation
  const stats = useMemo(() => calculateStats(tasks), [tasks]);

  // Filter & Sort Logic
  const filteredAndSortedTasks = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const q = searchQuery.toLowerCase().trim();

    return tasks
      .filter((task) => {
        // Search Query match
        if (q) {
          const matchTitle = task.title.toLowerCase().includes(q);
          const matchSubject = task.subject.toLowerCase().includes(q);
          const matchDesc = (task.description || '').toLowerCase().includes(q);
          const matchLink = (task.fileOrLink || '').toLowerCase().includes(q);
          if (!matchTitle && !matchSubject && !matchDesc && !matchLink) {
            return false;
          }
        }

        // Subject Filter
        if (selectedSubject !== 'all' && task.subject !== selectedSubject) {
          return false;
        }

        // Status Filter
        if (statusFilter === 'completed' && !task.completed) return false;
        if (statusFilter === 'pending' && task.completed) return false;
        if (statusFilter === 'overdue') {
          if (task.completed || !task.deadline || task.deadline >= todayStr) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOption === 'deadline-asc') {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return a.deadline.localeCompare(b.deadline);
        }
        if (sortOption === 'deadline-desc') {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return b.deadline.localeCompare(a.deadline);
        }
        if (sortOption === 'created-desc') {
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        }
        if (sortOption === 'title-asc') {
          return a.title.localeCompare(b.title);
        }
        if (sortOption === 'subject-asc') {
          return a.subject.localeCompare(b.subject);
        }
        if (sortOption === 'priority-desc') {
          const rank = { high: 3, medium: 2, low: 1 };
          return (rank[b.priority] || 2) - (rank[a.priority] || 2);
        }
        return 0;
      });
  }, [tasks, searchQuery, selectedSubject, statusFilter, sortOption]);

  // Handlers
  const handleToggleComplete = (id: string) => {
    let nowCompleted = false;
    const updated = tasks.map((task) => {
      if (task.id === id) {
        nowCompleted = !task.completed;
        return {
          ...task,
          completed: nowCompleted,
          completedAt: nowCompleted ? new Date().toISOString() : undefined,
          updatedAt: new Date().toISOString(),
        };
      }
      return task;
    });

    updateTasksAndPersist(updated);
    if (nowCompleted) {
      showToast('Ajoyib! Topshiriq "Bajarildi" deb belgilandi 🎉', 'success');
    } else {
      showToast('Topshiriq jarayonga qaytarildi ⏳', 'info');
    }
  };

  const handleSaveTask = (
    taskData: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt'>,
    editId?: string
  ) => {
    const now = new Date().toISOString();
    if (editId) {
      // Edit existing
      const updated = tasks.map((t) => {
        if (t.id === editId) {
          return {
            ...t,
            ...taskData,
            updatedAt: now,
          };
        }
        return t;
      });
      updateTasksAndPersist(updated);
      showToast("Amaliy ish ma'lumotlari muvaffaqiyatli yangilandi!", 'success');
    } else {
      // Create new
      const newTask: TaskItem = {
        id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        ...taskData,
        createdAt: now,
        updatedAt: now,
      };
      updateTasksAndPersist([newTask, ...tasks]);
      showToast("Yangi amaliy ish ro'yxatga muvaffaqiyatli qo'shildi!", 'success');
    }
    setEditingTask(null);
  };

  const handleOpenEdit = (task: TaskItem) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleOpenDelete = (task: TaskItem) => {
    setDeletingTask(task);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingTask) return;
    const updated = tasks.filter((t) => t.id !== deletingTask.id);
    updateTasksAndPersist(updated);
    showToast(`«${deletingTask.title}» muvaffaqiyatli o'chirildi`, 'info');
    setDeletingTask(null);
  };

  const handleDuplicate = (task: TaskItem) => {
    const now = new Date().toISOString();
    const duplicated: TaskItem = {
      ...task,
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      title: `${task.title} (Nusxa)`,
      completed: false,
      completedAt: undefined,
      createdAt: now,
      updatedAt: now,
    };
    updateTasksAndPersist([duplicated, ...tasks]);
    showToast("Topshiriqdan nusxa olindi", 'success');
  };

  const handleImportTasks = (newTasks: TaskItem[], overwrite: boolean) => {
    if (overwrite) {
      updateTasksAndPersist(newTasks);
      showToast(`Barcha ma'lumotlar almashtirildi (${newTasks.length} ta topshiriq)`, 'success');
    } else {
      // Merge unique
      const existingIds = new Set(tasks.map((t) => t.id));
      const filteredIncoming = newTasks.map((t) => {
        if (existingIds.has(t.id)) {
          return {
            ...t,
            id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
          };
        }
        return t;
      });
      const combined = [...tasks, ...filteredIncoming];
      updateTasksAndPersist(combined);
      showToast(`${filteredIncoming.length} ta yangi topshiriq muvaffaqiyatli qo'shildi!`, 'success');
    }
  };

  const handleResetToSample = () => {
    updateTasksAndPersist(INITIAL_SAMPLE_TASKS);
    showToast("Namuna amaliy ishlar qayta tiklandi!", 'info');
  };

  const handleClearAll = () => {
    updateTasksAndPersist([]);
    showToast("Barcha amaliy ishlar tozalandi", 'warning');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-blue-500 selection:text-white transition-colors duration-200">
      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Header */}
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onOpenAddModal={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
        onOpenDataModal={() => setIsDataModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Quick Stats Overview */}
        <StatsCards
          stats={stats}
          currentFilter={statusFilter}
          onFilterSelect={(newFilter) => setStatusFilter(newFilter)}
        />

        {/* Filter and Search Bar */}
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          subjects={existingSubjects}
          selectedSubject={selectedSubject}
          onSubjectChange={setSelectedSubject}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          sortOption={sortOption}
          onSortChange={setSortOption}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
          totalFilteredCount={filteredAndSortedTasks.length}
        />

        {/* Content Section: Cards or Empty State */}
        {filteredAndSortedTasks.length === 0 ? (
          <EmptyState
            isFiltered={tasks.length > 0}
            onClearFilters={() => {
              setSearchQuery('');
              setSelectedSubject('all');
              setStatusFilter('all');
            }}
            onAddTask={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
            onLoadSamples={handleResetToSample}
          />
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5'
                : 'space-y-3'
            }
          >
            {filteredAndSortedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                viewMode={viewMode}
                onToggleComplete={handleToggleComplete}
                onEdit={handleOpenEdit}
                onDelete={handleOpenDelete}
                onDuplicate={handleDuplicate}
              />
            ))}

            {/* Bento Quick Add Card in Grid View */}
            {viewMode === 'grid' && (
              <button
                id="btn-bento-quick-add"
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setIsTaskModalOpen(true);
                }}
                className="group border-2 border-dashed border-slate-300/80 dark:border-slate-800 hover:border-indigo-500/70 dark:hover:border-indigo-400/70 rounded-3xl p-6 flex flex-col items-center justify-center min-h-[220px] text-center bg-slate-100/30 dark:bg-slate-900/30 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all duration-200 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center shadow-sm border border-slate-200/80 dark:border-slate-700/80 transition-all duration-200 mb-3">
                  <Plus className="w-6 h-6 stroke-[2.5]" />
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  Yangi ish qo'shish
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Yana bir topshiriq yoki laboratoriya
                </span>
              </button>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 py-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Amaliy Ishlarim
            </span>
            <span>—</span>
            <span>100% Offline va Lokal (Server talab qilmaydi)</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleResetToSample}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Namunaviy ma'lumotlar
            </button>
            <span>•</span>
            <button
              onClick={() => setIsDataModalOpen(true)}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Export / Import JSON
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        editingTask={editingTask}
        existingSubjects={existingSubjects}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        task={deletingTask}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingTask(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      <ImportExportModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        tasks={tasks}
        onImport={handleImportTasks}
        onResetToSample={handleResetToSample}
        onClearAll={handleClearAll}
      />
    </div>
  );
}
