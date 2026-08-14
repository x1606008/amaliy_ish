import React from 'react';
import { BookOpenCheck, Plus, Sparkles, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  isFiltered: boolean;
  onClearFilters: () => void;
  onAddTask: () => void;
  onLoadSamples: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  isFiltered,
  onClearFilters,
  onAddTask,
  onLoadSamples,
}) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-8 sm:p-12 text-center max-w-lg mx-auto my-8 shadow-sm">
      <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center border border-indigo-200 dark:border-indigo-800 mb-4 shadow-sm">
        <BookOpenCheck className="w-8 h-8" />
      </div>

      {isFiltered ? (
        <>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Mos keluvchi topshiriq topilmadi
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 mb-6">
            Qidiruv so'zini o'zgartirib ko'ring yoki tanlangan filtrlarni tozalang.
          </p>
          <button
            onClick={onClearFilters}
            className="px-5 py-2.5 rounded-2xl text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 transition-colors border border-indigo-200 dark:border-indigo-800 cursor-pointer"
          >
            Filtrlarni tozalash
          </button>
        </>
      ) : (
        <>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Hozircha amaliy ishlar mavjud emas
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 mb-6">
            Yangi amaliy yoki laboratoriya topshirig'ini qo'shing yoki namunaviy topshiriqlarni yuklang.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onAddTask}
              className="w-full sm:w-auto px-5 py-2.5 rounded-2xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Yangi ish qo'shish
            </button>
            <button
              onClick={onLoadSamples}
              className="w-full sm:w-auto px-4 py-2.5 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              Namunani yuklash
            </button>
          </div>
        </>
      )}
    </div>
  );
};
