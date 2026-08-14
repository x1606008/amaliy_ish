import { TaskItem, TaskStats } from '../types';

const STORAGE_KEY = 'amaliy_ishlarim_tasks_v1';
const THEME_KEY = 'amaliy_ishlarim_theme';

export const INITIAL_SAMPLE_TASKS: TaskItem[] = [
  {
    id: 'task-1',
    title: '1-Laboratoriya: Relyatsion ma\'lumotlar bazasi loyihalash',
    subject: 'Ma\'lumotlar bazasi',
    deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'PostgreSQL da talabalar axborot tizimi uchun ER-diagramma chizish va normalizatsiya (1NF, 2NF, 3NF) qilish.',
    fileOrLink: 'https://github.com/example/db-lab1.sql',
    completed: true,
    completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    priority: 'high',
    score: '95/100',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'task-2',
    title: '2-Amaliy ish: Algoritmlar murakkabligini tahlil qilish',
    subject: 'Algoritmlar va ma\'lumotlar tuzilmasi',
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Saralash algoritmlari (QuickSort, MergeSort, HeapSort) ning O(n log n) vaqt va xotira murakkabligini taqqoslash hisoboti.',
    fileOrLink: 'algoritmlar_hisobot_2.docx',
    completed: false,
    priority: 'medium',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'task-3',
    title: '3-Kurs ishi: React va Tailwind asosida SPA yaratish',
    subject: 'Veb-dasturlash',
    deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Foydalanuvchi profillari, interaktiv UI komponentlar va responsiv adaptiv moslashuvchan dizayn tayyorlash.',
    fileOrLink: 'https://github.com/myusername/web-project',
    completed: false,
    priority: 'high',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'task-4',
    title: 'Mustaqil ta\'lim: Asimmetrik shifrlash usullari (RSA)',
    subject: 'Axborot xavfsizligi',
    deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Passed deadline
    description: 'Ochiq va yopiq kalitlar juftligini yaratish, raqamli imzo va hashing (SHA-256) bo\'yicha slayd taqdimot.',
    fileOrLink: 'rsa_taqdimot.pptx',
    completed: false,
    priority: 'medium',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'task-5',
    title: '4-Amaliy ish: Differensial tenglamalar sistemasini yechish',
    subject: 'Oliy matematika',
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Runge-Kutta usuli bilan 2-tartibli chiziqli bir jinsli bo\'lmagan differensial tenglamani raqamli hisoblash.',
    fileOrLink: 'matematika_amaliy_4.pdf',
    completed: true,
    completedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    priority: 'low',
    score: '100/100',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
];

export function loadTasksFromStorage(): TaskItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // First time initialization
      saveTasksToStorage(INITIAL_SAMPLE_TASKS);
      return INITIAL_SAMPLE_TASKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_SAMPLE_TASKS;
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error);
    return INITIAL_SAMPLE_TASKS;
  }
}

export function saveTasksToStorage(tasks: TaskItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // fallback
  }
  return 'light';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // fallback
  }
}

export function calculateStats(tasks: TaskItem[]): TaskStats {
  const todayStr = new Date().toISOString().split('T')[0];
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const overdue = tasks.filter(t => !t.completed && t.deadline && t.deadline < todayStr).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    pending,
    overdue,
    completionRate,
  };
}

// Subject color styling with refined pastel palettes
const SUBJECT_PALETTES = [
  { bg: 'bg-blue-50 dark:bg-blue-950/50', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
  { bg: 'bg-emerald-50 dark:bg-emerald-950/50', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  { bg: 'bg-purple-50 dark:bg-purple-950/50', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' },
  { bg: 'bg-amber-50 dark:bg-amber-950/50', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
  { bg: 'bg-rose-50 dark:bg-rose-950/50', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' },
  { bg: 'bg-cyan-50 dark:bg-cyan-950/50', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-800' },
  { bg: 'bg-indigo-50 dark:bg-indigo-950/50', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-800' },
  { bg: 'bg-teal-50 dark:bg-teal-950/50', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' },
];

export function getSubjectStyle(subject: string) {
  if (!subject) return SUBJECT_PALETTES[0];
  let hash = 0;
  for (let i = 0; i < subject.length; i++) {
    hash = subject.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % SUBJECT_PALETTES.length;
  return SUBJECT_PALETTES[index];
}

export function exportTasksAsJsonFile(tasks: TaskItem[]) {
  const exportPayload = {
    version: '1.0',
    appName: 'Amaliy Ishlarim',
    exportedAt: new Date().toISOString(),
    totalTasks: tasks.length,
    tasks,
  };
  const jsonStr = JSON.stringify(exportPayload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `amaliy-ishlarim-zaxira_${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
