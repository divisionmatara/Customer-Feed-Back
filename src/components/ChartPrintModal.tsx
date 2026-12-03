import { useEffect } from 'react';
import { Check, Printer, RotateCcw, X } from 'lucide-react';
import {
  BRANCH_TRANSLATIONS,
  MONTH_TRANSLATIONS,
  translateValue,
  UI_TRANSLATIONS,
} from '../i18n/translations';
import {
  ChartPrintSelection,
  LanguageCode,
  PrintChartKey,
  PrintOrientation,
} from '../types/feedback';
import { ColorfulSelect } from './ColorfulSelect';

interface ChartPrintModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  yearFilter: string;
  monthFilter: string;
  branchFilter: string;
  knownYears: string[];
  branchOptions: string[];
  activeChartTab: 'quality' | 'staff';
  printSelection: ChartPrintSelection;
  printOrientation: PrintOrientation;
  matchingCount: number;
  activeBranchPieCount: number;
  isPreparingPrint: boolean;
  onYearChange: (year: string) => void;
  onMonthChange: (month: string) => void;
  onBranchChange: (branch: string) => void;
  onChartTabChange: (tab: 'quality' | 'staff') => void;
  onSelectionChange: (next: ChartPrintSelection) => void;
  onOrientationChange: (orientation: PrintOrientation) => void;
  onClose: () => void;
  onPrint: () => void;
}

export const EXECUTIVE_PRINT_SELECTION: ChartPrintSelection = {
  kpiStrip: true,
  overviewChart: true,
  branchCompareChart: true,
  taskBreakdownChart: true,
  visitInsightChart: true,
  summaryPies: true,
  monthlyTrendChart: false,
  annualTrendChart: false,
  branchPies: false,
  rankingTable: false,
  lowReasonsTable: false,
};

export const BAR_ONLY_PRINT_SELECTION: ChartPrintSelection = {
  kpiStrip: true,
  overviewChart: true,
  branchCompareChart: true,
  taskBreakdownChart: true,
  visitInsightChart: true,
  summaryPies: false,
  monthlyTrendChart: false,
  annualTrendChart: false,
  branchPies: false,
  rankingTable: false,
  lowReasonsTable: false,
};

export const PIES_ONLY_PRINT_SELECTION: ChartPrintSelection = {
  kpiStrip: true,
  overviewChart: false,
  branchCompareChart: false,
  taskBreakdownChart: false,
  visitInsightChart: false,
  summaryPies: true,
  monthlyTrendChart: false,
  annualTrendChart: false,
  branchPies: true,
  rankingTable: false,
  lowReasonsTable: false,
};

export const ALL_CHARTS_PRINT_SELECTION: ChartPrintSelection = {
  kpiStrip: true,
  overviewChart: true,
  branchCompareChart: true,
  taskBreakdownChart: true,
  visitInsightChart: true,
  summaryPies: true,
  monthlyTrendChart: true,
  annualTrendChart: true,
  branchPies: true,
  rankingTable: true,
  lowReasonsTable: true,
};

function estimatePrintPages(
  selection: ChartPrintSelection,
  orientation: PrintOrientation,
  branchPieCount: number
): number {
  let score = 0;
  if (selection.kpiStrip) score += 0.14;

  const coreBars = [
    selection.overviewChart,
    selection.branchCompareChart,
    selection.taskBreakdownChart,
    selection.visitInsightChart,
  ].filter(Boolean).length;
  if (coreBars > 0) {
    score += orientation === 'landscape' ? Math.ceil(coreBars / 2) * 0.42 : coreBars * 0.34;
  }

  if (selection.summaryPies) {
    score += orientation === 'landscape' ? 0.46 : 0.6;
  }

  const trendBars = [selection.monthlyTrendChart, selection.annualTrendChart].filter(Boolean).length;
  if (trendBars > 0) {
    score += orientation === 'landscape' ? 0.38 : 0.5;
  }

  if (selection.branchPies && branchPieCount > 0) {
    const rows = Math.ceil(branchPieCount / 3);
    score += rows * (orientation === 'landscape' ? 0.46 : 0.42);
  }

  const tables = [selection.rankingTable, selection.lowReasonsTable].filter(Boolean).length;
  if (tables > 0) {
    score += 0.45;
  }

  if (score === 0) return 0;
  return Math.max(1, Math.ceil(score));
}

export function ChartPrintModal({
  isOpen,
  lang,
  yearFilter,
  monthFilter,
  branchFilter,
  knownYears,
  branchOptions,
  activeChartTab,
  printSelection,
  printOrientation,
  matchingCount,
  activeBranchPieCount,
  isPreparingPrint,
  onYearChange,
  onMonthChange,
  onBranchChange,
  onChartTabChange,
  onSelectionChange,
  onOrientationChange,
  onClose,
  onPrint,
}: ChartPrintModalProps) {
  const t = UI_TRANSLATIONS[lang];

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const chartItems: Array<{ key: PrintChartKey; label: string }> = [
    { key: 'kpiStrip', label: t.printItemKpis },
    { key: 'overviewChart', label: t.printItemOverview },
    { key: 'branchCompareChart', label: t.printItemBranchCompare },
    { key: 'taskBreakdownChart', label: t.printItemTaskBreakdown },
    { key: 'visitInsightChart', label: t.printItemVisitInsight },
    { key: 'summaryPies', label: t.printItemSummaryPies },
    { key: 'monthlyTrendChart', label: t.printItemMonthlyTrend },
    { key: 'annualTrendChart', label: t.printItemAnnualTrend },
    { key: 'branchPies', label: t.printItemBranchPies },
    { key: 'rankingTable', label: t.printItemRanking },
    { key: 'lowReasonsTable', label: t.printItemLowReasons },
  ];

  const selectedCount = chartItems.filter((item) => printSelection[item.key]).length;
  const estPages = estimatePrintPages(
    printSelection,
    printOrientation,
    activeBranchPieCount
  );

  function toggleItem(key: PrintChartKey) {
    onSelectionChange({
      ...printSelection,
      [key]: !printSelection[key],
    });
  }

  function setAll(value: boolean) {
    const next = { ...printSelection };
    for (const item of chartItems) {
      next[item.key] = value;
    }
    onSelectionChange(next);
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chart-print-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-surface bg-white/95 dark:bg-[#0f172a]/95 w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-white/15">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/80 flex items-start justify-between gap-4">
          <div>
            <h2
              id="chart-print-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {t.printModalTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              {t.printModalDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.catalogCancelBtn}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Quick Presets */}
          <div>
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 mb-2">
              {t.printPresetsLabel}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  onSelectionChange(EXECUTIVE_PRINT_SELECTION);
                  onOrientationChange('landscape');
                }}
                className="glass-button-subtle min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-center cursor-pointer"
              >
                {t.printPresetExecutive}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectionChange(BAR_ONLY_PRINT_SELECTION);
                  onOrientationChange('landscape');
                }}
                className="glass-button-subtle min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-center cursor-pointer"
              >
                {t.printPresetBarOnly}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectionChange(PIES_ONLY_PRINT_SELECTION);
                  onOrientationChange('landscape');
                }}
                className="glass-button-subtle min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-center cursor-pointer"
              >
                {t.printPresetPiesOnly}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectionChange(ALL_CHARTS_PRINT_SELECTION);
                  onOrientationChange('landscape');
                }}
                className="glass-button-subtle min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-center cursor-pointer"
              >
                {t.printPresetAllCharts}
              </button>
            </div>
          </div>

          {/* Data Scope Filters */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-700/80">
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <p className="text-xs font-semibold text-violet-700 dark:text-violet-300">
                {t.printDataFiltersTitle}
              </p>
              <button
                type="button"
                onClick={() => {
                  onYearChange('all');
                  onMonthChange('all');
                  onBranchChange('all');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-300 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t.dashReset}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="print-year-filter"
                  className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {t.dashYear}
                </label>
                <ColorfulSelect
                  id="print-year-filter"
                  accentColor="blue"
                  value={yearFilter === 'all' ? '' : yearFilter}
                  onChange={(val) => onYearChange(val || 'all')}
                  placeholder={t.dashAllYears}
                  options={knownYears.map((y) => ({ value: y, label: y }))}
                />
              </div>

              <div>
                <label
                  htmlFor="print-month-filter"
                  className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {t.dashMonth}
                </label>
                <ColorfulSelect
                  id="print-month-filter"
                  accentColor="teal"
                  value={monthFilter === 'all' ? '' : monthFilter}
                  onChange={(val) => onMonthChange(val || 'all')}
                  placeholder={t.dashAllMonths}
                  options={MONTH_TRANSLATIONS.map((m) => ({
                    value: m.value,
                    label: m[lang],
                  }))}
                />
              </div>

              <div>
                <label
                  htmlFor="print-branch-filter"
                  className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {t.dashBranch}
                </label>
                <ColorfulSelect
                  id="print-branch-filter"
                  accentColor="violet"
                  value={branchFilter === 'all' ? '' : branchFilter}
                  onChange={(val) => onBranchChange(val || 'all')}
                  placeholder={t.dashAllBranches}
                  options={branchOptions.map((b) => ({
                    value: b,
                    label: translateValue(b, BRANCH_TRANSLATIONS, lang),
                  }))}
                />
              </div>
            </div>
          </div>

          {/* Chart Selection Checkboxes */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-700/80">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                {t.printChartsSelectTitle}
              </p>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setAll(true)}
                  className="font-semibold text-blue-700 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {t.printSelectAll}
                </button>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setAll(false)}
                  className="font-semibold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                >
                  {t.printClearAll}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {chartItems.map((item) => {
                const checked = printSelection[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleItem(item.key)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                      checked
                        ? 'bg-blue-600/10 dark:bg-sky-500/15 border-blue-500/50 dark:border-sky-400/50 text-slate-900 dark:text-white'
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                        checked
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-slate-400 dark:border-slate-500 bg-transparent'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Branch Pie Metric Toggle when branchPies is enabled */}
            {printSelection.branchPies && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t.printBranchPieTabLabel}
                </span>
                <div className="inline-flex items-center p-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <button
                    type="button"
                    onClick={() => onChartTabChange('quality')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      activeChartTab === 'quality'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t.dashQualityLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChartTabChange('staff')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      activeChartTab === 'staff'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t.dashStaffLabel}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Paper Orientation */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-700/80">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
              {t.printOrientationLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOrientationChange('landscape')}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  printOrientation === 'landscape'
                    ? 'bg-blue-600/12 dark:bg-sky-500/20 border-blue-600 dark:border-sky-400 text-blue-900 dark:text-sky-200'
                    : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.printLandscapeOpt}
              </button>
              <button
                type="button"
                onClick={() => onOrientationChange('portrait')}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  printOrientation === 'portrait'
                    ? 'bg-blue-600/12 dark:bg-sky-500/20 border-blue-600 dark:border-sky-400 text-blue-900 dark:text-sky-200'
                    : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.printPortraitOpt}
              </button>
            </div>
          </div>

          {selectedCount === 0 && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {t.printNoneSelectedError}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/70">
          <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
            <span>
              {t.dashKpiTotal}: <strong className="text-slate-900 dark:text-white">{matchingCount}</strong>
            </span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>
              {t.printEstimateLabel}:{' '}
              <strong className="text-blue-700 dark:text-sky-300">
                ~{estPages} {t.printPagesUnit}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClose}
              className="glass-button-subtle min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              {t.catalogCancelBtn}
            </button>
            <button
              type="button"
              disabled={selectedCount === 0 || isPreparingPrint}
              onClick={onPrint}
              className="glass-button inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              {isPreparingPrint ? t.printPreparingBtn : t.printNowBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
