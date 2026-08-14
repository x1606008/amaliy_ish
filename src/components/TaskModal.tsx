import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, Link as LinkIcon, Paperclip, CheckCircle2, Bookmark, AlertCircle, Award } from 'lucide-react';
import { TaskItem, Priority } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt'>, editId?: string) => void;
  editingTask?: TaskItem | null;
  existingSubjects: string[];
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTask,
  existingSubjects,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [fileOrLink, setFileOrLink] = useState('');
  const [completed, setCompleted] = useState(false);
  const [priority, setPriority] = useState<Priority>('medium');
  const [score, setScore] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        setTitle(editingTask.title);
        setSubject(editingTask.subject);
        setDeadline(editingTask.deadline);
        setDescription(editingTask.description || '');
        setFileOrLink(editingTask.fileOrLink || '');
        setCompleted(editingTask.completed);
        setPriority(editingTask.priority || 'medium');
        setScore(editingTask.score || '');
      } else {
        // Defaults for new task
        setTitle('');
        setSubject(existingSubjects[0] || 'Dasturlash');
        // Default deadline: 7 days from now
        const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        setDeadline(d.toISOString().split('T')[0]);
        setDescription('');
        setFileOrLink('');
        setCompleted(false);
        setPriority('medium');
        setScore('');
      }
      setErrorMsg('');
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, editingTask, existingSubjects]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setErrorMsg('Iltimos, ish nomini kiriting!');
      titleInputRef.current?.focus();
      return;
    }
    if (!subject.trim()) {
      setErrorMsg('Iltimos, fan nomini kiriting yoki tanlang!');
      return;
    }

    onSave(
      {
        title: title.trim(),
        subject: subject.trim(),
        deadline: deadline || new Date().toISOString().split('T')[0],
        description: description.trim(),
        fileOrLink: fileOrLink.trim(),
        completed,
        priority,
        score: score.trim() ? score.trim() : undefined,
      },
      editingTask?.id
    );
    onClose();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileOrLink(file.name);
    }
  };

  const setShortcutDate = (daysAhead: number) => {
    const d = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
    setDeadline(d.toISOString().split('T')[0]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        id="task-modal"
        className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="px-6 py-4.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-indigo-800">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingTask ? "Amaliy ishni tahrirlash" : "Yangi amaliy ish qo'shish"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Topshiriq tafsilotlarini to'ldiring
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Bekor qilish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4.5 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Ish Nomi */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Ish Nomi <span className="text-rose-500">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="input-task-title"
              type="text"
              required
              placeholder="Masalan: 1-Laboratoriya ishi: Tarmoq xavfsizligi"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
            />
          </div>

          {/* Fan & Muddat in 2 cols */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Fan */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Fan <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="input-task-subject"
                  type="text"
                  list="subjects-datalist"
                  required
                  placeholder="Masalan: Ma'lumotlar bazasi"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                />
                <datalist id="subjects-datalist">
                  {existingSubjects.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Muddat / Sana */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Topshirish muddati
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="input-task-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                />
              </div>
              {/* Quick Date Shortcuts */}
              <div className="flex items-center gap-1.5 mt-1.5 overflow-x-auto py-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setShortcutDate(0)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors"
                >
                  Bugun
                </button>
                <button
                  type="button"
                  onClick={() => setShortcutDate(1)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors"
                >
                  Ertaga
                </button>
                <button
                  type="button"
                  onClick={() => setShortcutDate(3)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors"
                >
                  +3 kun
                </button>
                <button
                  type="button"
                  onClick={() => setShortcutDate(7)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors"
                >
                  +1 hafta
                </button>
              </div>
            </div>
          </div>

          {/* Muhimlik & Baho */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Muhimlik */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Muhimlik darajasi
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                  const labels = { low: 'Oddiy', medium: "O'rta", high: 'Yuqori' };
                  const isSelected = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 text-xs font-bold rounded-2xl border transition-all ${
                        isSelected
                          ? p === 'high'
                            ? 'bg-rose-50 border-rose-500 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 shadow-sm'
                            : p === 'medium'
                            ? 'bg-amber-50 border-amber-500 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 shadow-sm'
                            : 'bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {labels[p]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Baho / Natija */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Baho / Natija (ixtiyoriy)
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="input-task-score"
                  type="text"
                  placeholder="Masalan: 95/100 yoki 5"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Tavsif */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Tavsif va Topshiriq Shartlari
            </label>
            <textarea
              id="input-task-desc"
              rows={3}
              placeholder="Topshiriq shartlari, talablar, eslatmalar..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none font-normal"
            />
          </div>

          {/* Fayl yoki Havola */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Fayl yoki Havola (URL)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelect}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Paperclip className="w-3.5 h-3.5" />
                Faylni tanlash
              </button>
            </div>
            <div className="relative">
              <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="input-task-filelink"
                type="text"
                placeholder="https://github.com/... yoki lab1_hisobot.docx"
                value={fileOrLink}
                onChange={(e) => setFileOrLink(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
              />
            </div>
          </div>

          {/* Holat Checkbox */}
          <div className="pt-2">
            <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 cursor-pointer">
              <input
                id="input-task-completed"
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="w-4.5 h-4.5 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              />
              <div className="flex items-center gap-2">
                <CheckCircle2 className={`w-4 h-4 ${completed ? 'text-emerald-500' : 'text-slate-400'}`} />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Ushbu amaliy ish bajarilgan deb belgilansin
                </span>
              </div>
            </label>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              Bekor qilish
            </button>
            <button
              id="btn-save-task"
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
            >
              {editingTask ? "O'zgarishlarni saqlash" : "Ishni qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
