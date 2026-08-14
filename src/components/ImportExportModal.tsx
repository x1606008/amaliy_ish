import React, { useState, useRef } from 'react';
import {
  X,
  Download,
  Upload,
  Database,
  FileJson,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Trash
} from 'lucide-react';
import { TaskItem } from '../types';
import { exportTasksAsJsonFile, INITIAL_SAMPLE_TASKS } from '../utils/storage';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: TaskItem[];
  onImport: (newTasks: TaskItem[], overwrite: boolean) => void;
  onResetToSample: () => void;
  onClearAll: () => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onImport,
  onResetToSample,
  onClearAll,
}) => {
  const [importPreview, setImportPreview] = useState<{
    tasks: TaskItem[];
    fileName: string;
  } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<'append' | 'overwrite'>('append');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    exportTasksAsJsonFile(tasks);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        let extractedTasks: TaskItem[] = [];
        if (Array.isArray(parsed)) {
          extractedTasks = parsed;
        } else if (parsed && Array.isArray(parsed.tasks)) {
          extractedTasks = parsed.tasks;
        } else {
          throw new Error("JSON fayl tarkibida to'g'ri amaliy ishlar ro'yxati topilmadi.");
        }

        // Basic validation of tasks
        if (extractedTasks.length === 0) {
          throw new Error("Faylda hech qanday ma'lumot yo'q.");
        }

        setImportPreview({
          tasks: extractedTasks,
          fileName: file.name,
        });
      } catch (err: any) {
        setImportError(err.message || "Faylni o'qishda xatolik yuz berdi. To'g'ri JSON fayl tanlang.");
        setImportPreview(null);
      }
    };

    reader.readAsText(file);
  };

  const executeImport = () => {
    if (!importPreview) return;
    onImport(importPreview.tasks, importMode === 'overwrite');
    setImportPreview(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        id="import-export-modal"
        className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="px-6 py-4.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-indigo-800">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Zaxira & Ma'lumotlar Boshqaruvi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                JSON formatida eksport va import qilish
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Export Section */}
          <div className="p-4.5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Ma'lumotlarni yuklab olish (Export JSON)
                </h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                {tasks.length} ta ish
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Barcha amaliy ishlaringizni JSON fayl ko'rinishida saqlab oling. Ushbu faylni boshqa kompyuterga osongina ko'chirishingiz mumkin.
            </p>
            <button
              id="btn-export-json"
              onClick={handleExport}
              className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-2xl shadow-lg shadow-indigo-600/25 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Zaxira faylini yuklab olish (.json)
            </button>
          </div>

          {/* Import Section */}
          <div className="p-4.5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Fayldan yuklash (Import JSON)
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Avval eksport qilingan JSON faylni tanlang:
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            {!importPreview ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3.5 px-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <FileJson className="w-4 h-4 text-slate-400" />
                JSON faylni tanlash (.json)
              </button>
            ) : (
              <div className="space-y-3 p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{importPreview.fileName}</span>
                  </div>
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {importPreview.tasks.length} ta topshiriq
                  </span>
                </div>

                {/* Import Mode Options */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-700">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      value="append"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Mavjud ishlarga qo'shish (Ziddiyatlarsiz)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      value="overwrite"
                      checked={importMode === 'overwrite'}
                      onChange={() => setImportMode('overwrite')}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-rose-600 dark:text-rose-400 font-semibold">
                      Barcha mavjud ishlarni yangisi bilan almashtirish
                    </span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setImportPreview(null)}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    Bekor qilish
                  </button>
                  <button
                    id="btn-confirm-import"
                    type="button"
                    onClick={executeImport}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs cursor-pointer"
                  >
                    Importni tasdiqlash
                  </button>
                </div>
              </div>
            )}

            {importError && (
              <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{importError}</span>
              </div>
            )}
          </div>

          {/* Sample Restore & Clear all */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onResetToSample();
                onClose();
              }}
              className="text-xs text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Namuna topshiriqlarni yuklash
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Trash className="w-3.5 h-3.5" />
                Barcha ishlarni tozalash
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-600 dark:text-rose-400 font-bold">Ishonchingiz komilmi?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold"
                >
                  Ha, tozala
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs"
                >
                  Yo'q
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
