import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ListChecks,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BRANCH_TRANSLATIONS,
  TASK_TRANSLATIONS,
  translateValue,
  UI_TRANSLATIONS,
} from '../i18n/translations';
import {
  getDefaultFormCatalog,
  saveFormCatalog,
} from '../services/feedbackApi';
import { FormCatalog, LanguageCode } from '../types/feedback';

interface CatalogEditorModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  catalog: FormCatalog;
  authToken?: string;
  onClose: () => void;
  onCatalogSaved: (catalog: FormCatalog) => void;
}

const ITEM_COLORS = [
  '#3B82F6',
  '#8B5CF6',
  '#14B8A6',
  '#EC4899',
  '#10B981',
  '#F97316',
  '#6366F1',
  '#0EA5E9',
  '#F59E0B',
];

export function CatalogEditorModal({
  isOpen,
  lang,
  catalog,
  authToken,
  onClose,
  onCatalogSaved,
}: CatalogEditorModalProps) {
  const t = UI_TRANSLATIONS[lang];
  const [branches, setBranches] = useState<string[]>(catalog.branches);
  const [tasks, setTasks] = useState<string[]>(catalog.tasks);
  const [newBranch, setNewBranch] = useState('');
  const [newTask, setNewTask] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBranches([...catalog.branches]);
      setTasks([...catalog.tasks]);
      setNewBranch('');
      setNewTask('');
      setErrorMsg('');
      setStatusMsg('');
    }
  }, [isOpen, catalog]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  function addItem(
    value: string,
    list: string[],
    setter: (next: string[]) => void,
    clearInput: () => void
  ) {
    const cleaned = value.trim().slice(0, 120);
    if (!cleaned) return;
    if (!list.includes(cleaned)) {
      setter([...list, cleaned]);
    }
    clearInput();
    setErrorMsg('');
    setStatusMsg('');
  }

  function updateItem(
    index: number,
    value: string,
    list: string[],
    setter: (next: string[]) => void
  ) {
    const next = [...list];
    next[index] = value;
    setter(next);
    setStatusMsg('');
  }

  function moveItem(
    index: number,
    direction: -1 | 1,
    list: string[],
    setter: (next: string[]) => void
  ) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setter(next);
    setStatusMsg('');
  }

  function removeItem(
    index: number,
    list: string[],
    setter: (next: string[]) => void
  ) {
    if (list.length <= 1) {
      setErrorMsg(t.catalogMinOneError);
      return;
    }
    setter(list.filter((_, idx) => idx !== index));
    setErrorMsg('');
    setStatusMsg('');
  }

  function handleResetDefaults() {
    const defaults = getDefaultFormCatalog();
    setBranches(defaults.branches);
    setTasks(defaults.tasks);
    setErrorMsg('');
    setStatusMsg('');
  }

  async function handleSave() {
    setErrorMsg('');
    setStatusMsg('');

    const cleanBranches = Array.from(
      new Set(branches.map((b) => b.trim().slice(0, 120)).filter(Boolean))
    );
    const cleanTasks = Array.from(
      new Set(tasks.map((item) => item.trim().slice(0, 120)).filter(Boolean))
    );

    if (!cleanBranches.length || !cleanTasks.length) {
      setErrorMsg(t.catalogMinOneError);
      return;
    }

    setIsSaving(true);
    try {
      const result = await saveFormCatalog(
        { branches: cleanBranches, tasks: cleanTasks },
        authToken
      );
      setBranches(result.catalog.branches);
      setTasks(result.catalog.tasks);
      onCatalogSaved(result.catalog);
      setStatusMsg(
        result.savedRemote ? t.catalogSavedRemote : t.catalogSavedLocalOnly
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save error');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="catalog-editor-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-5xl max-h-[90vh] flex flex-col glass-surface rounded-2xl overflow-hidden bg-white/90 dark:bg-[#0D1424]/95"
          >
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200/70 dark:border-white/15 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <ListChecks className="w-5 h-5" />
                </span>
                <div>
                  <h2
                    id="catalog-editor-title"
                    className="text-lg sm:text-xl font-bold heading-gradient"
                  >
                    {t.catalogTitle}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {t.catalogSubtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.catalogCancelBtn}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Alerts */}
            {(errorMsg || statusMsg) && (
              <div className="px-5 sm:px-6 pt-4 space-y-2">
                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-rose-500/15 border border-rose-500/35 text-rose-900 dark:text-rose-200 rounded-xl p-3 text-xs"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}
                {statusMsg && (
                  <div className="flex items-start gap-2.5 bg-emerald-500/15 border border-emerald-500/35 text-emerald-900 dark:text-emerald-200 rounded-xl p-3 text-xs">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{statusMsg}</span>
                  </div>
                )}
              </div>
            )}

            {/* Two-Column Editable Lists */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Branches Column */}
              <div className="rounded-2xl border border-blue-200/80 dark:border-blue-400/25 bg-white/60 dark:bg-[#111928]/70 p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-blue-800 dark:text-sky-300">
                    {t.catalogBranchesTitle}
                  </h3>
                  <span className="text-xs font-mono-tabular font-semibold text-blue-700 dark:text-sky-300">
                    {branches.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newBranch}
                    onChange={(e) => setNewBranch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem(newBranch, branches, setBranches, () =>
                          setNewBranch('')
                        );
                      }
                    }}
                    placeholder={t.catalogAddBranchPlaceholder}
                    className="flex-1 min-w-0 min-h-[40px] px-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-[#090D16]/85 border border-blue-300/70 dark:border-blue-400/30 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addItem(newBranch, branches, setBranches, () =>
                        setNewBranch('')
                      )
                    }
                    className="glass-button inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.catalogAddBtn}
                  </button>
                </div>

                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {branches.map((branchName, idx) => {
                    const color = ITEM_COLORS[idx % ITEM_COLORS.length];
                    const translatedHint =
                      lang !== 'si'
                        ? translateValue(branchName, BRANCH_TRANSLATIONS, lang)
                        : '';
                    return (
                      <div
                        key={`branch-${idx}`}
                        className="flex items-center gap-2 p-2 rounded-xl bg-white/80 dark:bg-[#090D16]/65 border border-slate-200/70 dark:border-white/10"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 ml-1"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            value={branchName}
                            onChange={(e) =>
                              updateItem(idx, e.target.value, branches, setBranches)
                            }
                            aria-label={`${t.catalogBranchesTitle} ${idx + 1}`}
                            className="w-full px-2 py-1 text-sm bg-transparent text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:bg-white/60 dark:focus:bg-white/10"
                          />
                          {translatedHint && translatedHint !== branchName && (
                            <p className="px-2 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {translatedHint}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveItem(idx, -1, branches, setBranches)}
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(idx, 1, branches, setBranches)}
                            disabled={idx === branches.length - 1}
                            aria-label="Move down"
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(idx, branches, setBranches)}
                            aria-label="Remove"
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tasks Column */}
              <div className="rounded-2xl border border-violet-200/80 dark:border-violet-400/25 bg-white/60 dark:bg-[#111928]/70 p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-violet-800 dark:text-violet-300">
                    {t.catalogTasksTitle}
                  </h3>
                  <span className="text-xs font-mono-tabular font-semibold text-violet-700 dark:text-violet-300">
                    {tasks.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem(newTask, tasks, setTasks, () => setNewTask(''));
                      }
                    }}
                    placeholder={t.catalogAddTaskPlaceholder}
                    className="flex-1 min-w-0 min-h-[40px] px-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-[#090D16]/85 border border-violet-300/70 dark:border-violet-400/30 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addItem(newTask, tasks, setTasks, () => setNewTask(''))
                    }
                    className="glass-button inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.catalogAddBtn}
                  </button>
                </div>

                <div className="space-y-2 max-h-[310px] overflow-y-auto pr-1">
                  {tasks.map((taskName, idx) => {
                    const color = ITEM_COLORS[(idx + 2) % ITEM_COLORS.length];
                    const translatedHint =
                      lang !== 'si'
                        ? translateValue(taskName, TASK_TRANSLATIONS, lang)
                        : '';
                    return (
                      <div
                        key={`task-${idx}`}
                        className="flex items-center gap-2 p-2 rounded-xl bg-white/80 dark:bg-[#090D16]/65 border border-slate-200/70 dark:border-white/10"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 ml-1"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            value={taskName}
                            onChange={(e) =>
                              updateItem(idx, e.target.value, tasks, setTasks)
                            }
                            aria-label={`${t.catalogTasksTitle} ${idx + 1}`}
                            className="w-full px-2 py-1 text-sm bg-transparent text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:bg-white/60 dark:focus:bg-white/10"
                          />
                          {translatedHint && translatedHint !== taskName && (
                            <p className="px-2 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {translatedHint}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveItem(idx, -1, tasks, setTasks)}
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(idx, 1, tasks, setTasks)}
                            disabled={idx === tasks.length - 1}
                            aria-label="Move down"
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(idx, tasks, setTasks)}
                            aria-label="Remove"
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.catalogOtherTaskHint}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-6 py-4 border-t border-slate-200/70 dark:border-white/15 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="glass-button-subtle inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.catalogResetBtn}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="glass-button-subtle min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t.catalogCancelBtn}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="glass-button inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving ? t.catalogSavingBtn : t.catalogSaveBtn}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
