import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  QrCode,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  RATING_LABELS,
  VISIT_COUNT_OPTIONS,
} from '../constants/gasCode';
import {
  BRANCH_TRANSLATIONS,
  RATING_TRANSLATIONS,
  TASK_TRANSLATIONS,
  translateValue,
  UI_TRANSLATIONS,
  VISIT_COUNT_TRANSLATIONS,
} from '../i18n/translations';
import { submitFeedback } from '../services/feedbackApi';
import { DataSourceMode, FormCatalog, LanguageCode } from '../types/feedback';
import { ColorfulSelect } from './ColorfulSelect';

interface FeedbackFormProps {
  lang: LanguageCode;
  dataMode: DataSourceMode;
  catalog: FormCatalog;
  showPortalBack?: boolean;
  onSubmitted: () => void;
  onOpenConnection: () => void;
  onOpenSetup: () => void;
  onOpenQr: () => void;
  onBackPortal: () => void;
}

interface RatingVisualConfig {
  activeCard: string;
  iconBg: string;
  iconColor: string;
  labelColor: string;
  score: string;
}

const RATING_VISUALS: Record<string, RatingVisualConfig> = {
  'ඉතා හොඳයි': {
    activeCard:
      'border-blue-500 bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25',
    iconBg: 'bg-blue-500/15 dark:bg-blue-500/25',
    iconColor: 'text-blue-600 dark:text-sky-300',
    labelColor: 'text-blue-900 dark:text-sky-100',
    score: '5 / 5',
  },
  'හොඳයි': {
    activeCard:
      'border-emerald-500 bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/25',
    iconBg: 'bg-emerald-500/15 dark:bg-emerald-500/25',
    iconColor: 'text-emerald-600 dark:text-emerald-300',
    labelColor: 'text-emerald-900 dark:text-emerald-100',
    score: '4 / 5',
  },
  'සාමාන්‍යයි': {
    activeCard:
      'border-amber-500 bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25',
    iconBg: 'bg-amber-500/15 dark:bg-amber-500/25',
    iconColor: 'text-amber-600 dark:text-amber-300',
    labelColor: 'text-amber-900 dark:text-amber-100',
    score: '3 / 5',
  },
  'අඩුයි': {
    activeCard:
      'border-orange-500 bg-gradient-to-br from-orange-600 to-red-500 text-white shadow-lg shadow-orange-500/25',
    iconBg: 'bg-orange-500/15 dark:bg-orange-500/25',
    iconColor: 'text-orange-600 dark:text-orange-300',
    labelColor: 'text-orange-900 dark:text-orange-100',
    score: '2 / 5',
  },
  'ඉතා අඩුයි': {
    activeCard:
      'border-rose-500 bg-gradient-to-br from-rose-600 to-red-700 text-white shadow-lg shadow-rose-500/25',
    iconBg: 'bg-rose-500/15 dark:bg-rose-500/25',
    iconColor: 'text-rose-600 dark:text-rose-300',
    labelColor: 'text-rose-900 dark:text-rose-100',
    score: '1 / 5',
  },
};

const QUALITY_EMOJIS: Record<string, string> = {
  'ඉතා හොඳයි': '🤩',
  'හොඳයි': '😊',
  'සාමාන්‍යයි': '😐',
  'අඩුයි': '😟',
  'ඉතා අඩුයි': '😠',
};

const STAFF_EMOJIS: Record<string, string> = {
  'ඉතා හොඳයි': '🥰',
  'හොඳයි': '😄',
  'සාමාන්‍යයි': '🙂',
  'අඩුයි': '😕',
  'ඉතා අඩුයි': '😞',
};

const BRANCH_COLORS = [
  '#2563EB',
  '#7C3AED',
  '#0D9488',
  '#DB2777',
  '#059669',
  '#EA580C',
  '#4F46E5',
  '#0284C7',
  '#D97706',
  '#9333EA',
];

const TASK_COLORS = [
  '#0284C7',
  '#7C3AED',
  '#059669',
  '#D97706',
  '#DB2777',
  '#4F46E5',
  '#EA580C',
];

const VISIT_COLORS = ['#10B981', '#0284C7', '#F59E0B', '#EF4444'];

export function FeedbackForm({
  lang,
  dataMode,
  catalog,
  showPortalBack = true,
  onSubmitted,
  onOpenConnection,
  onOpenSetup,
  onOpenQr,
  onBackPortal,
}: FeedbackFormProps) {
  const t = UI_TRANSLATIONS[lang];
  const [branch, setBranch] = useState('');
  const [customBranch, setCustomBranch] = useState('');
  const [taskChoice, setTaskChoice] = useState('');
  const [customTask, setCustomTask] = useState('');
  const [visitCount, setVisitCount] = useState('');
  const [qualityRating, setQualityRating] = useState('');
  const [staffRating, setStaffRating] = useState('');
  const [reason, setReason] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [suggestions, setSuggestions] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState<{
    mode: DataSourceMode;
    number?: number;
    row?: number;
  } | null>(null);

  const showReasonPrompt =
    qualityRating === 'අඩුයි' ||
    qualityRating === 'ඉතා අඩුයි' ||
    qualityRating === 'සාමාන්‍යයි';

  const resolvedBranch = branch === '__other__' ? customBranch.trim() : branch;
  const resolvedTask =
    taskChoice === 'වෙනත්'
      ? customTask.trim()
        ? `වෙනත්: ${customTask.trim()}`
        : ''
      : taskChoice;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage('');

    if (
      !resolvedBranch ||
      !resolvedTask ||
      !visitCount ||
      !qualityRating ||
      !staffRating ||
      !customerName.trim() ||
      !phone.trim()
    ) {
      setErrorMessage(t.formRequiredError);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitFeedback({
        branch: resolvedBranch,
        task: resolvedTask,
        visitCount,
        qualityRating,
        staffRating,
        reason: reason.trim(),
        customerName: customerName.trim(),
        phone: phone.trim(),
        suggestions: suggestions.trim(),
      });
      setSubmittedInfo(res);
      onSubmitted();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Submission error'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleResetForm() {
    setBranch('');
    setCustomBranch('');
    setTaskChoice('');
    setCustomTask('');
    setVisitCount('');
    setQualityRating('');
    setStaffRating('');
    setReason('');
    setCustomerName('');
    setPhone('');
    setSuggestions('');
    setErrorMessage('');
    setSubmittedInfo(null);
  }

  const branchOptions = [
    ...catalog.branches.map((item, idx) => ({
      value: item,
      label: translateValue(item, BRANCH_TRANSLATIONS, lang),
      dotColor: BRANCH_COLORS[idx % BRANCH_COLORS.length],
    })),
    {
      value: '__other__',
      label: t.formBranchOtherOpt,
      dotColor: '#9333EA',
    },
  ];

  const visitOptions = VISIT_COUNT_OPTIONS.map((item, idx) => ({
    value: item,
    label: translateValue(item, VISIT_COUNT_TRANSLATIONS, lang),
    dotColor: VISIT_COLORS[idx % VISIT_COLORS.length],
  }));

  const taskOptions = catalog.tasks.map((item, idx) => ({
    value: item,
    label: translateValue(item, TASK_TRANSLATIONS, lang),
    dotColor: TASK_COLORS[idx % TASK_COLORS.length],
  }));

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 bg-white/75 dark:bg-[#111928]/80 backdrop-blur-md border border-blue-200/80 dark:border-white/20 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40';

  if (submittedInfo) {
    const isLiveSaved = submittedInfo.mode === 'live';
    return (
      <div className="max-w-2xl mx-auto py-10 px-4">
        <div className="glass-surface rounded-2xl p-8 text-center">
          <div
            className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center mx-auto mb-5 shadow-lg ${
              isLiveSaved
                ? 'bg-gradient-to-br from-emerald-500 to-teal-500 shadow-emerald-500/25'
                : 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25'
            }`}
          >
            {isLiveSaved ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : (
              <AlertTriangle className="w-7 h-7" />
            )}
          </div>
          <p
            className={`text-xs font-semibold mb-2 ${
              isLiveSaved
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            {t.formSuccessKicker}
          </p>
          <h2 className="text-2xl font-bold heading-gradient mb-2">
            {t.formSuccessTitle}
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 mb-6 leading-relaxed">
            {t.formSuccessDesc}
          </p>

          <div
            className={`rounded-xl p-4 mb-6 text-xs flex flex-col items-center justify-center gap-2 border ${
              isLiveSaved
                ? 'bg-white/40 dark:bg-white/10 border-white/60 dark:border-white/20 text-slate-800 dark:text-slate-200'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-950 dark:text-amber-100'
            }`}
          >
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <span
                className={`font-semibold ${
                  isLiveSaved
                    ? 'text-blue-700 dark:text-sky-300'
                    : 'text-amber-800 dark:text-amber-200'
                }`}
              >
                {isLiveSaved ? t.formSavedLive : t.formSavedPreview}
              </span>
              {submittedInfo.number && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular font-semibold text-violet-700 dark:text-violet-300">
                    {t.formSerialLabel}: #{submittedInfo.number}
                  </span>
                </>
              )}
              {isLiveSaved && submittedInfo.row && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-300">
                    Sheet Row #{submittedInfo.row}
                  </span>
                </>
              )}
            </div>

            {!isLiveSaved && (
              <button
                type="button"
                onClick={onOpenConnection}
                className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-sky-300 underline underline-offset-2 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                {t.connectSheet}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleResetForm}
              className="glass-button inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-xl whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.formNewBtn}
            </button>
            {showPortalBack && (
              <button
                type="button"
                onClick={onBackPortal}
                className="glass-button-subtle inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-xl whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.formBackPortal}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-7 px-4 sm:px-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 mb-1.5">
            {t.formKicker}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold heading-gradient tracking-tight">
            {t.formTitle}
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 max-w-2xl leading-relaxed">
            {t.formDesc}
          </p>
        </div>

        {showPortalBack && (
          <button
            type="button"
            onClick={onOpenQr}
            className="glass-button-subtle inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-end cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-violet-600 dark:text-violet-300" />
            {t.navQr}
          </button>
        )}
      </div>

      {dataMode !== 'live' && (
        <div className="glass-surface border-amber-400/50 dark:border-amber-400/35 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            {t.formPreviewNotice}
          </p>
          <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={onOpenConnection}
              className="glass-button inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              {t.connectSheet}
            </button>
            <button
              type="button"
              onClick={onOpenSetup}
              className="text-xs font-semibold text-blue-700 dark:text-sky-300 underline underline-offset-2 whitespace-nowrap cursor-pointer"
            >
              {t.formViewSetup}
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="glass-surface rounded-2xl p-6 sm:p-8 space-y-8"
        noValidate
      >
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-rose-500/15 border border-rose-500/35 text-rose-900 dark:text-rose-200 rounded-xl p-3.5 text-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Section 1: Service Context */}
        <div className="space-y-5">
          <div className="pb-2 border-b border-white/50 dark:border-white/15">
            <h2 className="text-base font-bold text-blue-700 dark:text-sky-300">
              {t.formSec1}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="branch-select"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
              >
                {t.formBranchLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <ColorfulSelect
                id="branch-select"
                value={branch}
                onChange={setBranch}
                placeholder={t.formBranchPlaceholder}
                options={branchOptions}
                accentColor="blue"
              />
              {branch === '__other__' && (
                <input
                  type="text"
                  value={customBranch}
                  onChange={(e) => setCustomBranch(e.target.value)}
                  placeholder={t.formBranchOtherPlaceholder}
                  className={`mt-2.5 ${inputClass}`}
                />
              )}
            </div>

            <div>
              <label
                htmlFor="visit-select"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
              >
                {t.formVisitLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <ColorfulSelect
                id="visit-select"
                value={visitCount}
                onChange={setVisitCount}
                placeholder={t.formVisitPlaceholder}
                options={visitOptions}
                accentColor="teal"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="task-select"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
            >
              {t.formTaskLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
            </label>
            <ColorfulSelect
              id="task-select"
              value={taskChoice}
              onChange={setTaskChoice}
              placeholder={t.formTaskPlaceholder}
              options={taskOptions}
              accentColor="violet"
            />

            {taskChoice === 'වෙනත්' && (
              <input
                type="text"
                value={customTask}
                onChange={(e) => setCustomTask(e.target.value)}
                placeholder={t.formTaskOtherPlaceholder}
                className={`mt-2.5 ${inputClass}`}
              />
            )}
          </div>
        </div>

        {/* Section 2: Ratings with Smart Colorful Icons */}
        <div className="space-y-6">
          <div className="pb-2 border-b border-white/50 dark:border-white/15">
            <h2 className="text-base font-bold text-violet-700 dark:text-violet-300">
              {t.formSec2}
            </h2>
          </div>

          {/* Service Quality with Colorful Emojis */}
          <div>
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
              {t.formQualityLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {RATING_LABELS.map((label) => {
                const selected = qualityRating === label;
                const vis = RATING_VISUALS[label];
                const emoji = QUALITY_EMOJIS[label] || '😊';
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setQualityRating(label)}
                    aria-pressed={selected}
                    className={`min-h-[96px] p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2.5 cursor-pointer ${
                      selected
                        ? vis.activeCard
                        : 'border-white/70 dark:border-white/20 bg-white/55 dark:bg-[#111928]/65 hover:bg-white/80 dark:hover:bg-[#1a243b]/80'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-2xl leading-none select-none ${
                          selected ? 'bg-white/20' : vis.iconBg
                        }`}
                        aria-hidden="true"
                      >
                        {emoji}
                      </span>
                      <span
                        className={`text-[11px] font-mono-tabular font-semibold ${
                          selected ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {vis.score}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-bold leading-snug ${
                        selected ? 'text-white' : vis.labelColor
                      }`}
                    >
                      {translateValue(label, RATING_TRANSLATIONS, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {showReasonPrompt && (
            <div className="bg-amber-500/10 dark:bg-amber-500/15 border border-amber-400/40 rounded-xl p-4">
              <label
                htmlFor="reason-input"
                className="block text-sm font-semibold text-amber-950 dark:text-amber-200 mb-2"
              >
                {t.formReasonLabel}
              </label>
              <textarea
                id="reason-input"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t.formReasonPlaceholder}
                className="w-full px-3.5 py-2.5 bg-white/90 dark:bg-[#0D1424]/90 border border-amber-300/70 dark:border-amber-400/30 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>
          )}

          {/* Staff Behaviour with Colorful Emojis */}
          <div>
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
              {t.formStaffLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {RATING_LABELS.map((label) => {
                const selected = staffRating === label;
                const vis = RATING_VISUALS[label];
                const emoji = STAFF_EMOJIS[label] || '🥰';
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setStaffRating(label)}
                    aria-pressed={selected}
                    className={`min-h-[96px] p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2.5 cursor-pointer ${
                      selected
                        ? vis.activeCard
                        : 'border-white/70 dark:border-white/20 bg-white/55 dark:bg-[#111928]/65 hover:bg-white/80 dark:hover:bg-[#1a243b]/80'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-2xl leading-none select-none ${
                          selected ? 'bg-white/20' : vis.iconBg
                        }`}
                        aria-hidden="true"
                      >
                        {emoji}
                      </span>
                      <span
                        className={`text-[11px] font-mono-tabular font-semibold ${
                          selected ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {vis.score}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-bold leading-snug ${
                        selected ? 'text-white' : vis.labelColor
                      }`}
                    >
                      {translateValue(label, RATING_TRANSLATIONS, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 3: Contact & Suggestions */}
        <div className="space-y-5">
          <div className="pb-2 border-b border-white/50 dark:border-white/15">
            <h2 className="text-base font-bold text-emerald-700 dark:text-emerald-300">
              {t.formSec3}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="customer-name"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
              >
                {t.formNameLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <input
                id="customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                placeholder={t.formNamePlaceholder}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="customer-phone"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
              >
                {t.formPhoneLabel} <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <input
                id="customer-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder={t.formPhonePlaceholder}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="suggestions-input"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2"
            >
              {t.formSuggestionsLabel}
            </label>
            <textarea
              id="suggestions-input"
              rows={3}
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
              placeholder={t.formSuggestionsPlaceholder}
              className="w-full px-3.5 py-2.5 bg-white/75 dark:bg-[#111928]/80 backdrop-blur-md border border-blue-200/80 dark:border-white/20 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>

        <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-white/50 dark:border-white/15">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            <span className="text-rose-600 dark:text-rose-400">*</span> {t.formRequiredHint}
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="glass-button inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 disabled:opacity-60 text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? t.formSubmittingBtn : t.formSubmitBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
