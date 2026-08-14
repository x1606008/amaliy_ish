import React from 'react';
import { Search, Filter, ArrowUpDown, LayoutGrid, List, X, BookOpen } from 'lucide-react';
import { StatusFilter, SortOption } from '../types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  subjects: string[];
  selectedSubject: string;
  onSubjectChange: (val: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (val: StatusFilter) => void;
  sortOption: SortOption;
  onSortChange: (val: SortOption) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  totalFilteredCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  subjects,
  selectedSubject,
  onSubjectChange,
  statusFilter,
  onStatusChange,
  sortOption,
  onSortChange,
  viewMode,
  onViewModeChange,
  totalFilteredCount,
}) => {
  const hasActiveFilters = searchQuery !== '' || selectedSubject !== 'all' || statusFilter !== 'all';

  const clearAllFilters = () => {
    onSearchChange('');
    onSubjectChange('all');
    onStatusChange('all');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-xs mb-6 space-y-4">
      {/* Top Search & Controls Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="search-input"
            type="text"
            placeholder="Topshiriq nomi, fan, tavsif yoki havola orqali qidirish..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded-full"
              title="Qidiruvni tozalash"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort and View Mode Selectors */}
        <div className="flex items-center gap-2.5">
          {/* Sort Selector */}
          <div className="relative flex items-center flex-1 sm:flex-initial">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              id="sort-select"
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Tartiblash"
              className="w-full pl-8.5 pr-8 py-2.5 text-xs sm:text-sm font-medium bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer appearance-none"
            >
              <option value="deadline-asc">Muddat (Avval yaqinlari)</option>
              <option value="deadline-desc">Muddat (Keyingilari)</option>
              <option value="created-desc">Yangi qo'shilganlar</option>
              <option value="priority-desc">Muhimlik (Yuqoridan)</option>
              <option value="title-asc">Nomi (A - Z)</option>
              <option value="subject-asc">Fan bo'yicha (A - Z)</option>
            </select>
          </div>

          {/* Grid vs List View toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-700/80">
            <button
              id="btn-view-grid"
              onClick={() => onViewModeChange('grid')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Bento karta ko'rinishi (Grid)"
              aria-label="Karta ko'rinishi"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              id="btn-view-list"
              onClick={() => onViewModeChange('list')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Ro'yxat ko'rinishi (List)"
              aria-label="Ro'yxat ko'rinishi"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Filter Pills: Subjects & Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Subject Filter Pill */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/80">
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
            <span className="font-semibold text-slate-600 dark:text-slate-300">Fan:</span>
            <select
              id="subject-filter-select"
              value={selectedSubject}
              onChange={(e) => onSubjectChange(e.target.value)}
              aria-label="Fan bo'yicha filter"
              className="bg-transparent text-slate-800 dark:text-slate-100 font-medium focus:outline-none cursor-pointer max-w-[150px] sm:max-w-xs truncate"
            >
              <option value="all">Barcha fanlar</option>
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          {/* Status filter buttons */}
          <div className="flex items-center gap-1 overflow-x-auto py-0.5">
            <button
              onClick={() => onStatusChange('all')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Barchasi
            </button>
            <button
              onClick={() => onStatusChange('pending')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap ${
                statusFilter === 'pending'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Jarayonda
            </button>
            <button
              onClick={() => onStatusChange('completed')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap ${
                statusFilter === 'completed'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Bajarilgan
            </button>
            <button
              onClick={() => onStatusChange('overdue')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap ${
                statusFilter === 'overdue'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Muddati o'tgan
            </button>
          </div>
        </div>

        {/* Counter & Reset Filter */}
        <div className="flex items-center gap-2">
          <span className="text-slate-500 dark:text-slate-400">
            Natija: <strong className="text-slate-900 dark:text-white font-bold">{totalFilteredCount}</strong> ta topshiriq
          </span>
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold text-xs ml-1"
            >
              Tozalash
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

