import React from 'react';
import { CheckCircle2, Clock, AlertCircle, Layers, TrendingUp, Sparkles, Plus, Download } from 'lucide-react';
import { TaskStats, StatusFilter } from '../types';

interface StatsCardsProps {
  stats: TaskStats;
  currentFilter: StatusFilter;
  onFilterSelect: (filter: StatusFilter) => void;
  onOpenAddModal?: () => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  stats,
  currentFilter,
  onFilterSelect,
  onOpenAddModal,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Bento Card 1 (Span 2 on lg): Progress & Summary Overview */}
      <div className="lg:col-span-2 bg-gradient-to-br from-indigo-900/90 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 border border-indigo-800/40 shadow-xl shadow-indigo-950/20 relative overflow-hidden flex flex-col justify-between">
        {/* Background decorative glow */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <TrendingUp className="w-28 h-28" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-indigo-200 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Umumiy samaradorlik</span>
            </div>
            <button
              onClick={() => onFilterSelect('all')}
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-all ${
                currentFilter === 'all'
                  ? 'bg-white text-indigo-950 shadow-sm'
                  : 'text-indigo-200 hover:text-white hover:bg-white/10'
              }`}
            >
              Barcha ishlar ({stats.total})
            </button>
          </div>

          <div className="flex items-baseline gap-3 my-2">
            <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              {stats.completionRate}%
            </span>
            <span className="text-sm text-indigo-200 font-medium">
              topshiriqlar bajarilgan
            </span>
          </div>

          <p className="text-xs text-indigo-200/80 max-w-sm mt-1">
            {stats.total === 0
              ? 'Hozircha topshiriqlar kiritilmagan. Yangi amaliy ish qo\'shing.'
              : stats.completionRate === 100
              ? 'Barcha topshiriqlar a\'lo darajada yakunlandi! 🎉'
              : `${stats.pending} ta topshiriq jarayonda, rejadagi ishlarni davom ettiring.`}
          </p>
        </div>

        {/* Dynamic Progress Bar */}
        <div className="mt-6 relative z-10 space-y-2">
          <div className="flex justify-between text-xs font-semibold text-indigo-200">
            <span>Bajarildi: {stats.completed} ta</span>
            <span>Jami: {stats.total} ta</span>
          </div>
          <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden p-0.5 backdrop-blur-xs">
            <div
              className="h-full bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bento Card 2: Bajarilgan Ishlar (Emerald) */}
      <button
        id="stat-card-completed"
        onClick={() => onFilterSelect(currentFilter === 'completed' ? 'all' : 'completed')}
        className={`group text-left p-5 rounded-3xl border transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
          currentFilter === 'completed'
            ? 'bg-emerald-500/10 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-500/80 shadow-md ring-2 ring-emerald-500/20'
            : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 hover:border-emerald-300 dark:hover:border-emerald-700/60 shadow-xs'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200/60 dark:border-emerald-800/60 group-hover:scale-105 transition-transform">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
            {stats.completionRate}% ulush
          </span>
        </div>

        <div className="mt-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bajarilgan
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {stats.completed}
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              topshiriq
            </span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Holat: Tayyor</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
            {stats.completed > 0 ? 'Muvaffaqiyatli' : 'Kutilmoqda'}
          </span>
        </div>
      </button>

      {/* Bento Card 3: Jarayonda & Kechikkanlar (Amber & Rose) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Kutilayotgan ishlar
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-200/60 dark:border-amber-800/60">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        {/* Dual mini-stats for Pending and Overdue */}
        <div className="grid grid-cols-2 gap-2 my-3">
          <button
            onClick={() => onFilterSelect(currentFilter === 'pending' ? 'all' : 'pending')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
              currentFilter === 'pending'
                ? 'bg-amber-500/10 border-amber-500 text-amber-900 dark:text-amber-200'
                : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/60 dark:border-slate-700/60 hover:bg-amber-50/50 dark:hover:bg-amber-950/30'
            }`}
          >
            <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 block">
              Jarayonda
            </span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.pending}
            </span>
          </button>

          <button
            onClick={() => onFilterSelect(currentFilter === 'overdue' ? 'all' : 'overdue')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
              currentFilter === 'overdue'
                ? 'bg-rose-500/10 border-rose-500 text-rose-900 dark:text-rose-200'
                : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/60 dark:border-slate-700/60 hover:bg-rose-50/50 dark:hover:bg-rose-950/30'
            }`}
          >
            <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 block">
              Kechikkan
            </span>
            <span className="text-xl font-bold text-rose-600 dark:text-rose-400">
              {stats.overdue}
            </span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Muddat nazorati</span>
          <span className={stats.overdue > 0 ? 'text-rose-600 font-bold' : 'text-emerald-600 font-semibold'}>
            {stats.overdue > 0 ? `${stats.overdue} ta muddat o'tgan` : 'Hammasi o\'z vaqtida'}
          </span>
        </div>
      </div>
    </div>
  );
};

