export type Priority = 'low' | 'medium' | 'high';

export interface TaskItem {
  id: string;
  title: string;
  subject: string;
  deadline: string; // YYYY-MM-DD
  description: string;
  fileOrLink: string;
  completed: boolean;
  completedAt?: string;
  priority: Priority;
  score?: string; // e.g. "95/100" or "5"
  createdAt: string;
  updatedAt: string;
}

export type StatusFilter = 'all' | 'pending' | 'completed' | 'overdue';
export type SortOption = 'deadline-asc' | 'deadline-desc' | 'created-desc' | 'title-asc' | 'subject-asc' | 'priority-desc';

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error' | 'warning';
  message: string;
}
