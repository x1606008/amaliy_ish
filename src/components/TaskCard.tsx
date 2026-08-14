import React, { useState } from 'react';
import {
  Calendar,
  ExternalLink,
  FileText,
  Edit3,
  Trash2,
  Copy,
  Check,
  Award,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertCircle
} from 'lucide-react';
import { TaskItem } from '../types';
import { getSubjectStyle } from '../utils/storage';

interface TaskCardProps {
  task: TaskItem;
  viewMode: 'grid' | 'list';
  onToggleComplete: (id: string) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (task: TaskItem) => void;
  onDuplicate: (task: TaskItem) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  viewMode,
  onToggleComplete,
  onEdit,
  onDelete,
  onDuplicate,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const subjectStyle = getSubjectStyle(task.subject);

  // Calculate deadline status
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let deadlineStatus: { label: string; type: 'urgent' | 'warning' | 'normal' | 'done' } = {
    label: task.deadline,
    type: 'normal',
  };

  if (task.completed) {
    deadlineStatus = { label: 'Bajarilgan', type: 'done' };
  } else if (task.deadline) {
    const dDate = new Date(task.deadline);
    dDate.setHours(0, 0, 0, 0);
    const diffDays = Math.round((dDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      const daysAgo = Math.abs(diffDays);
      deadlineStatus = {
        label: `${daysAgo} kun kechikdi`,
        type: 'urgent',
      };
    } else if (diffDays === 0) {
      deadlineStatus = { label: 'Bugun oxirgi muddat!', type: 'urgent' };
    } else if (diffDays === 1) {
      deadlineStatus = { label: 'Ertaga topshirish kerak', type: 'warning' };
    } else if (diffDays <= 3) {
      deadlineStatus = { label: `${diffDays} kun qoldi`, type: 'warning' };
    } else {
      deadlineStatus = { label: `${task.deadline} (${diffDays} kun)`, type: 'normal' };
    }
  }

  const isUrl = task.fileOrLink && (task.fileOrLink.startsWith('http://') || task.fileOrLink.startsWith('https://'));

  const handleCopyAttachment = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.fileOrLink) return;
    navigator.clipboard.writeText(task.fileOrLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Priority indicator
  const priorityConfig = {
    high: { label: 'Muhim (Yuqori)', bg: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
    medium: { label: "O'rta", bg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
    low: { label: 'Oddiy', bg: 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700' },
  };

  const priorityStyle = priorityConfig[task.priority] || priorityConfig.medium;

  // List View Mode
  if (viewMode === 'list') {
    return (
      <div
        id={`task-item-${task.id}`}
        className={`group flex flex-col md:flex-row md:items-center justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-200 gap-4 ${
          task.completed
            ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/80 opacity-80'
            : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-300 dark:hover:border-indigo-700/60 shadow-xs hover:shadow-md'
        }`}
      >
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          {/* Checkbox */}
          <button
            id={`btn-toggle-list-${task.id}`}
            onClick={() => onToggleComplete(task.id)}
            className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center border transition-all duration-200 flex-shrink-0 cursor-pointer ${
              task.completed
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 bg-white dark:bg-slate-800 text-transparent'
            }`}
            title={task.completed ? 'Bajarilmagan holatga o\'tkazish' : 'Bajarildi deb belgilash'}
          >
            <Check className="w-4 h-4 stroke-[3]" />
          </button>

          {/* Core Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${subjectStyle.bg} ${subjectStyle.text} ${subjectStyle.border}`}
              >
                {task.subject}
              </span>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${priorityStyle.bg}`}>
                {priorityStyle.label}
              </span>
              {task.score && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  {task.score}
                </span>
              )}
            </div>

            <h3
              className={`text-sm sm:text-base font-bold transition-all ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Date & Actions */}
        <div className="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
          {/* Deadline pill */}
          <div className="flex items-center gap-1.5 text-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span
              className={`font-semibold ${
                deadlineStatus.type === 'urgent'
                  ? 'text-rose-600 dark:text-rose-400'
                  : deadlineStatus.type === 'warning'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {deadlineStatus.label}
            </span>
          </div>

          {/* Attachment */}
          {task.fileOrLink && (
            <div>
              {isUrl ? (
                <a
                  href={task.fileOrLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl flex items-center gap-1 text-xs border border-indigo-200 dark:border-indigo-800"
                  title="Havolani ochish"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Havola</span>
                </a>
              ) : (
                <button
                  onClick={handleCopyAttachment}
                  className="p-1.5 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl flex items-center gap-1 text-xs border border-slate-200 dark:border-slate-700"
                  title="Fayl nomidan nusxa olish"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span className="max-w-[80px] truncate hidden sm:inline">{task.fileOrLink}</span>
                </button>
              )}
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onDuplicate(task)}
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              title="Nusxasini yaratish"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-xl transition-colors"
              title="Tahrirlash"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(task)}
              className="p-1.5 text-rose-500 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-xl transition-colors"
              title="O'chirish"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Bento Card View (Grid Mode)
  return (
    <div
      id={`task-card-${task.id}`}
      className={`group relative flex flex-col justify-between p-5 rounded-3xl border transition-all duration-200 ${
        task.completed
          ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/80'
          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-400/80 dark:hover:border-indigo-600/60 shadow-xs hover:shadow-lg hover:-translate-y-0.5'
      }`}
    >
      {/* Top row: Subject, Priority, Quick Complete button */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${subjectStyle.bg} ${subjectStyle.text} ${subjectStyle.border}`}
            >
              {task.subject}
            </span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${priorityStyle.bg}`}>
              {priorityStyle.label}
            </span>
          </div>

          {/* Toggle Complete Button */}
          <button
            id={`btn-toggle-${task.id}`}
            onClick={() => onToggleComplete(task.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer ${
              task.completed
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-600'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                task.completed
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'border-slate-400 dark:border-slate-500 bg-transparent text-transparent'
              }`}
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </div>
            <span>{task.completed ? 'Bajarildi' : 'Bajarilmagan'}</span>
          </button>
        </div>

        {/* Task Title */}
        <h3
          className={`text-base font-extrabold leading-snug mb-2 transition-all ${
            task.completed
              ? 'line-through text-slate-400 dark:text-slate-500'
              : 'text-slate-900 dark:text-white'
          }`}
        >
          {task.title}
        </h3>

        {/* Description */}
        {task.description && (
          <div className="mb-4">
            <p
              className={`text-xs text-slate-600 dark:text-slate-400 leading-relaxed ${
                !expanded && task.description.length > 110 ? 'line-clamp-2' : ''
              }`}
            >
              {task.description}
            </p>
            {task.description.length > 110 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="mt-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
              >
                {expanded ? (
                  <>
                    Kamroq ko'rsatish <ChevronUp className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    Batafsil o'qish <ChevronDown className="w-3 h-3" />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
        {/* Deadline & Score row */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            {deadlineStatus.type === 'urgent' ? (
              <AlertCircle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
            ) : deadlineStatus.type === 'warning' ? (
              <Clock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            ) : (
              <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            )}

            <span
              className={`font-bold ${
                deadlineStatus.type === 'urgent'
                  ? 'text-rose-600 dark:text-rose-400'
                  : deadlineStatus.type === 'warning'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {deadlineStatus.label}
            </span>
          </div>

          {task.score && (
            <span className="font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
              <Award className="w-3 h-3" />
              {task.score}
            </span>
          )}
        </div>

        {/* Attachment preview if exists */}
        {task.fileOrLink && (
          <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {isUrl ? (
                <ExternalLink className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
              )}
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                {task.fileOrLink}
              </span>
            </div>

            {isUrl ? (
              <a
                href={task.fileOrLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline px-2.5 py-1 rounded-lg bg-indigo-100/60 dark:bg-indigo-900/40 flex-shrink-0"
              >
                Ochish
              </a>
            ) : (
              <button
                onClick={handleCopyAttachment}
                className="text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-slate-200/60 dark:bg-slate-700/60 flex-shrink-0"
                title="Nomidan nusxa olish"
              >
                {copiedLink ? 'Nusxalandi!' : 'Nusxa olish'}
              </button>
            )}
          </div>
        )}

        {/* Action Buttons Toolbar */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-slate-400 font-medium">
            {task.createdAt ? new Date(task.createdAt).toLocaleDateString('uz-UZ') : ''}
          </span>

          <div className="flex items-center gap-1">
            <button
              id={`btn-duplicate-${task.id}`}
              onClick={() => onDuplicate(task)}
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              title="Nusxasini yaratish"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              id={`btn-edit-${task.id}`}
              onClick={() => onEdit(task)}
              className="p-1.5 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-xl transition-colors"
              title="Tahrirlash"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              id={`btn-delete-${task.id}`}
              onClick={() => onDelete(task)}
              className="p-1.5 text-rose-500 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-xl transition-colors"
              title="O'chirish"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

