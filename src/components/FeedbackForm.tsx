import { FormEvent, useState } from 'react';
import { CheckCircle2, AlertCircle, Send, RotateCcw } from 'lucide-react';
import {
  BRANCH_OPTIONS,
  RATING_LABELS,
  TASK_OPTIONS,
  VISIT_COUNT_OPTIONS,
} from '../constants/gasCode';
import { submitFeedback } from '../services/feedbackApi';
import { DataSourceMode } from '../types/feedback';

interface FeedbackFormProps {
  dataMode: DataSourceMode;
  onSubmitted: () => void;
  onOpenSetup: () => void;
}

const RATING_STYLES: Record<string, { border: string; activeBg: string; text: string; score: string }> = {
  'ඉතා හොඳයි': {
    border: 'border-blue-600',
    activeBg: 'bg-blue-50',
    text: 'text-blue-900',
    score: '5 / 5',
  },
  'හොඳයි': {
    border: 'border-emerald-600',
    activeBg: 'bg-emerald-50',
    text: 'text-emerald-900',
    score: '4 / 5',
  },
  'සාමාන්‍යයි': {
    border: 'border-amber-600',
    activeBg: 'bg-amber-50',
    text: 'text-amber-900',
    score: '3 / 5',
  },
  'අඩුයි': {
    border: 'border-orange-600',
    activeBg: 'bg-orange-50',
    text: 'text-orange-900',
    score: '2 / 5',
  },
  'ඉතා අඩුයි': {
    border: 'border-red-600',
    activeBg: 'bg-red-50',
    text: 'text-red-900',
    score: '1 / 5',
  },
};

export function FeedbackForm({ dataMode, onSubmitted, onOpenSetup }: FeedbackFormProps) {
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
      setErrorMessage('කරුණාකර සියලු අනිවාර්ය තොරතුරු (*) සම්පූර්ණ කරන්න.');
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
        err instanceof Error ? err.message : 'ප්‍රතිචාරය යැවීමේදී දෝෂයක් ඇති විය.'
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

  if (submittedInfo) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            ඔබගේ වටිනා ප්‍රතිචාරය සාර්ථකව සටහන් විය
          </h2>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලයේ සේවා ගුණාත්මකභාවය ඉහළ නැංවීමට ඔබ දැක්වූ සහයෝගය අගය කරමු.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6 text-xs text-slate-600 flex items-center justify-center gap-3 flex-wrap">
            <span className="font-medium text-slate-800">
              {submittedInfo.mode === 'live'
                ? 'Google Sheet වෙත සජීවීව සුරැකිණි'
                : 'පෙරදසුන් ආකාරයෙන් (Browser Storage) සුරැකිණි'}
            </span>
            {submittedInfo.number && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">අනු අංකය: #{submittedInfo.number}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            නව ප්‍රතිචාරයක් ඇතුළත් කරන්න
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-500 mb-1.5">
          මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය · පාරිභෝගික සේවා ඇගයීම
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          පාරිභෝගික තෘප්තිමත්භාවය ඇගයීමේ පෝරමය
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
          ඔබ අද දින ලබාගත් සේවාව පිළිබඳ අවංක අදහස් පහතින් සටහන් කරන්න. ඔබගේ තොරතුරු සෘජුවම ආයතනික කළමනාකරණ පද්ධතිය වෙත යොමු කෙරේ.
        </p>
      </div>

      {dataMode !== 'live' && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-amber-900 leading-relaxed">
            දැනට පවතින්නේ පෙරදසුන් (Preview) ආකාරයයි. සජීවී Google Sheet වෙත දත්ත යැවීම සඳහා Apps Script Web App URL එක සම්බන්ධ කරන්න.
          </p>
          <button
            type="button"
            onClick={onOpenSetup}
            className="text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            පිහිටුවීම් බලන්න
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8"
        noValidate
      >
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-900 rounded-lg p-3.5 text-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Section 1: Service Context */}
        <div className="space-y-5">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              01. සේවාව ලබාගත් අංශය සහ කාර්යය
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="branch-select" className="block text-sm font-medium text-slate-800 mb-2">
                ඔබ සේවය ලබාගත් අංශය (ශාඛාව) <span className="text-red-600">*</span>
              </label>
              <select
                id="branch-select"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
              >
                <option value="">-- අංශය තෝරන්න --</option>
                {BRANCH_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
                <option value="__other__">වෙනත් අංශයක් (සඳහන් කරන්න)</option>
              </select>
              {branch === '__other__' && (
                <input
                  type="text"
                  value={customBranch}
                  onChange={(e) => setCustomBranch(e.target.value)}
                  placeholder="අංශයේ නම ඇතුළත් කරන්න"
                  className="mt-2.5 w-full min-h-[44px] px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
                />
              )}
            </div>

            <div>
              <label htmlFor="visit-select" className="block text-sm font-medium text-slate-800 mb-2">
                මෙම කාර්යය සඳහා පැමිණි වාර ගණන <span className="text-red-600">*</span>
              </label>
              <select
                id="visit-select"
                value={visitCount}
                onChange={(e) => setVisitCount(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
              >
                <option value="">-- වාර ගණන තෝරන්න --</option>
                {VISIT_COUNT_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="task-select" className="block text-sm font-medium text-slate-800 mb-2">
              පැමිණි කාර්යය <span className="text-red-600">*</span>
            </label>
            <select
              id="task-select"
              value={taskChoice}
              onChange={(e) => setTaskChoice(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            >
              <option value="">-- කාර්යය තෝරන්න --</option>
              {TASK_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {taskChoice === 'වෙනත්' && (
              <input
                type="text"
                value={customTask}
                onChange={(e) => setCustomTask(e.target.value)}
                placeholder="ඔබ පැමිණි කාර්යය කෙටියෙන් සඳහන් කරන්න (උදා: ව්‍යාපාර නාම ලියාපදිංචිය)"
                className="mt-2.5 w-full min-h-[44px] px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
              />
            )}
          </div>
        </div>

        {/* Section 2: Ratings */}
        <div className="space-y-6">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              02. සේවා ගුණාත්මකභාවය සහ කාර්ය මණ්ඩල ඇගයීම
            </h2>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-3">
              සේවා ගුණාත්මකභාවය කෙසේද? <span className="text-red-600">*</span>
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {RATING_LABELS.map((label) => {
                const selected = qualityRating === label;
                const st = RATING_STYLES[label];
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setQualityRating(label)}
                    aria-pressed={selected}
                    className={`min-h-[52px] px-3 py-2.5 rounded-lg border text-left transition-all flex flex-col justify-between ${
                      selected
                        ? `${st.border} ${st.activeBg} ${st.text} ring-2 ring-[#1E40AF]/15`
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-sm font-semibold leading-snug">{label}</span>
                    <span className="text-[11px] font-mono-tabular opacity-75 mt-1">{st.score}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {showReasonPrompt && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <label htmlFor="reason-input" className="block text-sm font-medium text-slate-800 mb-2">
                සේවා ගුණාත්මකභාවය පිළිබඳ අඩුපාඩුවක් ඇත්නම්, ඊට හේතුව සඳහන් කරන්න
              </label>
              <textarea
                id="reason-input"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="කරුණාකර හේතුව පැහැදිලිව සඳහන් කරන්න..."
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
              />
            </div>
          )}

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-3">
              කාර්ය මණ්ඩලයේ හැසිරීම සහ සහයෝගය කෙසේද? <span className="text-red-600">*</span>
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {RATING_LABELS.map((label) => {
                const selected = staffRating === label;
                const st = RATING_STYLES[label];
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setStaffRating(label)}
                    aria-pressed={selected}
                    className={`min-h-[52px] px-3 py-2.5 rounded-lg border text-left transition-all flex flex-col justify-between ${
                      selected
                        ? `${st.border} ${st.activeBg} ${st.text} ring-2 ring-[#1E40AF]/15`
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-sm font-semibold leading-snug">{label}</span>
                    <span className="text-[11px] font-mono-tabular opacity-75 mt-1">{st.score}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 3: Contact & Suggestions */}
        <div className="space-y-5">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              03. සේවාලාභියාගේ තොරතුරු සහ යෝජනා
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="customer-name" className="block text-sm font-medium text-slate-800 mb-2">
                සේවාලාභියාගේ නම <span className="text-red-600">*</span>
              </label>
              <input
                id="customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                placeholder="ඔබගේ නම ඇතුළත් කරන්න"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
              />
            </div>

            <div>
              <label htmlFor="customer-phone" className="block text-sm font-medium text-slate-800 mb-2">
                දුරකථන අංකය <span className="text-red-600">*</span>
              </label>
              <input
                id="customer-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="07X XXX XXXX"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="suggestions-input" className="block text-sm font-medium text-slate-800 mb-2">
              ඔබගේ අදහස් හා යෝජනා (ඇත්නම්)
            </label>
            <textarea
              id="suggestions-input"
              rows={3}
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
              placeholder="සේවාව තවදුරටත් වැඩිදියුණු කිරීම සඳහා ඔබගේ අදහස් ලියන්න..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            <span className="text-red-600">*</span> ලකුණු කර ඇති ක්ෂේත්‍ර අනිවාර්ය වේ.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? 'යොමු කරමින් පවතී...' : 'ප්‍රතිචාරය යොමු කරන්න'}
          </button>
        </div>
      </form>
    </div>
  );
}
