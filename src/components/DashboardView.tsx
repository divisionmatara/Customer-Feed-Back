import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileSpreadsheet,
  FileText,
  LogOut,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  RATING_COLORS,
  RATING_LABELS,
  RATING_SCORE_MAP,
  VISIT_COUNT_OPTIONS,
} from '../constants/gasCode';
import {
  BRANCH_TRANSLATIONS,
  MONTH_TRANSLATIONS,
  RATING_TRANSLATIONS,
  SHORT_MONTHS,
  translateTaskValue,
  translateValue,
  UI_TRANSLATIONS,
  VISIT_COUNT_TRANSLATIONS,
} from '../i18n/translations';
import { fetchDashboardData } from '../services/feedbackApi';
import {
  exportDashboardToExcel,
  exportDashboardToWord,
} from '../services/reportExport';
import {
  ChartPrintSelection,
  DashboardData,
  DataSourceMode,
  FeedbackRecord,
  FormCatalog,
  LanguageCode,
  PrintMode,
  PrintOrientation,
  ThemeMode,
} from '../types/feedback';
import { GroupedBarChart } from './AnalyticsCharts';
import { CatalogEditorModal } from './CatalogEditorModal';
import {
  ChartPrintModal,
  EXECUTIVE_PRINT_SELECTION,
} from './ChartPrintModal';
import { ColorfulSelect } from './ColorfulSelect';
import { PatternPieChart } from './PatternPieChart';
import { TrendBarChart } from './TrendBarChart';

interface DashboardViewProps {
  lang: LanguageCode;
  theme: ThemeMode;
  refreshSignal: number;
  authToken?: string;
  userEmail?: string;
  catalog: FormCatalog;
  onCatalogSaved: (catalog: FormCatalog) => void;
  onModeDetected: (mode: DataSourceMode) => void;
  onOpenConnection: () => void;
  onLogout: () => void;
  onUnauthorized: () => void;
}

function normalizeRating(raw: string): string {
  const cleaned = String(raw || '').trim();
  if (cleaned === 'සාමාන්යයි') return 'සාමාන්‍යයි';
  return cleaned;
}

function computeCounts(
  records: FeedbackRecord[],
  field: 'quality' | 'staff',
  canonicalLabels: string[]
): { counts: number[]; total: number } {
  const counts = canonicalLabels.map(() => 0);
  let total = 0;

  for (const record of records) {
    const val = normalizeRating(record[field]) || 'ඇගයීමක් නැත';
    const idx = canonicalLabels.indexOf(val);
    if (idx >= 0) {
      counts[idx]++;
      total++;
    } else {
      const fallbackIdx = canonicalLabels.indexOf('ඇගයීමක් නැත');
      if (fallbackIdx >= 0) {
        counts[fallbackIdx]++;
        total++;
      }
    }
  }

  return { counts, total };
}

function meanScore(records: FeedbackRecord[], field: 'quality' | 'staff'): number {
  const vals = records
    .map((r) => RATING_SCORE_MAP[normalizeRating(r[field])])
    .filter((v): v is number => typeof v === 'number');
  if (!vals.length) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

const TASK_BAR_COLORS = [
  '#3B82F6',
  '#06B6D4',
  '#8B5CF6',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#6366F1',
  '#14B8A6',
];

const VISIT_BAR_COLORS = ['#06B6D4', '#3B82F6', '#8B5CF6', '#10B981'];

const BRANCH_SHARE_COLORS = [
  '#3B82F6',
  '#8B5CF6',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#6366F1',
  '#14B8A6',
  '#F97316',
  '#EF4444',
];

export function DashboardView({
  lang,
  theme,
  refreshSignal,
  authToken,
  userEmail,
  catalog,
  onCatalogSaved,
  onModeDetected,
  onOpenConnection,
  onLogout,
  onUnauthorized,
}: DashboardViewProps) {
  const t = UI_TRANSLATIONS[lang];
  const [yearFilter, setYearFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChartTab, setActiveChartTab] = useState<'quality' | 'staff'>('quality');
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printSelection, setPrintSelection] = useState<ChartPrintSelection>(
    EXECUTIVE_PRINT_SELECTION
  );
  const [printOrientation, setPrintOrientation] =
    useState<PrintOrientation>('landscape');
  const printOrientationRef = useRef<PrintOrientation>('landscape');
  const [isPrintActive, setIsPrintActive] = useState(false);
  const printTimerRef = useRef<number | null>(null);

  const [dashboardData, setDashboardData] = useState<DashboardData>({
    records: [],
    branches: [],
    ratingLabels: [...RATING_LABELS],
    staffRatingLabels: [...RATING_LABELS],
    total: 0,
    averageQuality: 0,
    averageStaff: 0,
  });
  const [knownYears, setKnownYears] = useState<string[]>([]);
  const [dataMode, setDataMode] = useState<DataSourceMode>('preview');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadData = useCallback(
    async (y: string, m: string) => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const res = await fetchDashboardData(y, m, authToken);
        setDashboardData(res.data);
        setDataMode(res.mode);
        onModeDetected(res.mode);
        if (res.data.catalog) {
          onCatalogSaved(res.data.catalog);
        }

        setKnownYears((prev) => {
          const set = new Set(prev);
          for (const rec of res.data.records) {
            if (rec.dateOnly) set.add(rec.dateOnly.slice(0, 4));
          }
          return Array.from(set).sort((a, b) => Number(b) - Number(a));
        });
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Error loading dashboard data';
        if (msg.startsWith('UNAUTHORIZED')) {
          onUnauthorized();
          return;
        }
        setErrorMessage(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [authToken, onModeDetected, onUnauthorized]
  );

  useEffect(() => {
    loadData(yearFilter, monthFilter);
  }, [yearFilter, monthFilter, refreshSignal, loadData]);

  const branchScopedRecords = useMemo(() => {
    if (branchFilter === 'all') return dashboardData.records;
    return dashboardData.records.filter((r) => r.branch === branchFilter);
  }, [dashboardData.records, branchFilter]);

  const activeBranches = useMemo(() => {
    if (branchFilter !== 'all') {
      return dashboardData.branches.includes(branchFilter) ? [branchFilter] : [];
    }
    return dashboardData.branches;
  }, [dashboardData.branches, branchFilter]);

  const scopedSummary = useMemo(() => {
    const recs = branchScopedRecords;
    const avgQ = meanScore(recs, 'quality');
    const avgS = meanScore(recs, 'staff');
    const bCount = new Set(recs.map((r) => r.branch).filter(Boolean)).size;
    const positiveCount = recs.filter((r) => {
      const s = RATING_SCORE_MAP[normalizeRating(r.quality)];
      return typeof s === 'number' && s >= 4;
    }).length;
    const ratedCount = recs.filter(
      (r) => typeof RATING_SCORE_MAP[normalizeRating(r.quality)] === 'number'
    ).length;
    const satisfactionRate = ratedCount > 0 ? (positiveCount / ratedCount) * 100 : 0;

    return {
      total: recs.length,
      averageQuality: avgQ,
      averageStaff: avgS,
      branchCount: bCount,
      satisfactionRate,
    };
  }, [branchScopedRecords]);

  const tableRecords = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase();
    if (!q) return branchScopedRecords;
    return branchScopedRecords.filter((rec) => {
      const text = [
        rec.rowNumber,
        rec.timestamp,
        rec.branch,
        translateValue(rec.branch, BRANCH_TRANSLATIONS, lang),
        rec.task,
        translateTaskValue(rec.task, lang),
        rec.visitCount,
        rec.quality,
        translateValue(rec.quality, RATING_TRANSLATIONS, lang),
        rec.reason,
        rec.staff,
        rec.suggestions,
        rec.customerName,
        rec.contactNumber,
      ]
        .join(' ')
        .toLocaleLowerCase();
      return text.includes(q);
    });
  }, [branchScopedRecords, searchQuery, lang]);

  const branchRanking = useMemo(() => {
    return dashboardData.branches
      .map((branch) => {
        const list = dashboardData.records.filter((r) => r.branch === branch);
        return {
          branch,
          quality: meanScore(list, 'quality'),
          staff: meanScore(list, 'staff'),
          count: list.length,
        };
      })
      .sort((a, b) => b.quality - a.quality || b.staff - a.staff || b.count - a.count);
  }, [dashboardData.branches, dashboardData.records]);

  const lowRatingReasons = useMemo(() => {
    const low = branchScopedRecords.filter((r) =>
      ['අඩුයි', 'ඉතා අඩුයි'].includes(normalizeRating(r.quality))
    );
    const map: Record<string, number> = {};
    for (const r of low) {
      const reasonText =
        r.reason.trim() ||
        (lang === 'en'
          ? 'No reason specified'
          : lang === 'ta'
          ? 'காரணம் குறிப்பிடப்படவில்லை'
          : 'හේතුවක් සඳහන් කර නැත');
      map[reasonText] = (map[reasonText] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [branchScopedRecords, lang]);

  // Detailed Chart 1: Overall Quality vs Staff Rating Distribution
  const ratingOverviewData = useMemo(() => {
    const tiers = [...RATING_LABELS];
    const qualityCounts = tiers.map(
      (tier) =>
        branchScopedRecords.filter((r) => normalizeRating(r.quality) === tier).length
    );
    const staffCounts = tiers.map(
      (tier) =>
        branchScopedRecords.filter((r) => normalizeRating(r.staff) === tier).length
    );
    const displayLabels = tiers.map((tier) =>
      translateValue(tier, RATING_TRANSLATIONS, lang)
    );
    return { displayLabels, qualityCounts, staffCounts };
  }, [branchScopedRecords, lang]);

  // Detailed Chart 3: Task Category Breakdown (Column E: පැමිණි කාර්යය only)
  const taskBreakdownData = useMemo(() => {
    const ratingSet = new Set<string>([
      ...RATING_LABELS,
      'සාමාන්යයි',
      'ඇගයීමක් නැත',
      'Excellent',
      'Good',
      'Average',
      'Poor',
      'Very Poor',
      'Not Rated',
    ]);
    const countsMap: Record<string, number> = {};
    for (const r of branchScopedRecords) {
      const raw = r.task.trim();
      if (!raw) continue;
      const normalizedAsRating = normalizeRating(raw);
      if (ratingSet.has(raw) || ratingSet.has(normalizedAsRating)) continue;
      const bucket = /^වෙනත්(?:\s*[:\-].*)?$/.test(raw) ? 'වෙනත්' : raw;
      countsMap[bucket] = (countsMap[bucket] || 0) + 1;
    }
    const sorted = Object.entries(countsMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
    return {
      labels: sorted.map(([k]) => translateTaskValue(k, lang)),
      counts: sorted.map(([, c]) => c),
    };
  }, [branchScopedRecords, lang]);

  // Detailed Chart 4: Visit Count vs Mean Satisfaction
  const visitInsightData = useMemo(() => {
    const labels = VISIT_COUNT_OPTIONS.map((v) =>
      translateValue(v, VISIT_COUNT_TRANSLATIONS, lang)
    );
    const avgScores = VISIT_COUNT_OPTIONS.map((v) => {
      const list = branchScopedRecords.filter((r) => r.visitCount.trim() === v);
      return Number(meanScore(list, 'quality').toFixed(2));
    });
    return { labels, avgScores };
  }, [branchScopedRecords, lang]);

  const monthlyCounts = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      return branchScopedRecords.filter(
        (r) => Number((r.dateOnly || '').slice(5, 7)) === i + 1
      ).length;
    });
  }, [branchScopedRecords]);

  const annualStats = useMemo(() => {
    const years = Array.from(
      new Set(branchScopedRecords.map((r) => (r.dateOnly || '').slice(0, 4)).filter(Boolean))
    ).sort();
    const counts = years.map(
      (y) => branchScopedRecords.filter((r) => (r.dateOnly || '').startsWith(y)).length
    );
    return { years, counts };
  }, [branchScopedRecords]);

  const canonicalPieLabels = useMemo(() => {
    const base =
      activeChartTab === 'staff'
        ? dashboardData.staffRatingLabels
        : dashboardData.ratingLabels;
    return [...(base.length ? base : RATING_LABELS), 'ඇගයීමක් නැත'];
  }, [activeChartTab, dashboardData]);

  const displayPieLabels = useMemo(() => {
    return canonicalPieLabels.map((lbl) =>
      translateValue(lbl, RATING_TRANSLATIONS, lang)
    );
  }, [canonicalPieLabels, lang]);

  const overallPieSummary = useMemo(() => {
    const baseTiers = [...RATING_LABELS];
    const allTiers = [...baseTiers, 'ඇගයීමක් නැත'];
    const qualityRes = computeCounts(branchScopedRecords, 'quality', allTiers);
    const staffRes = computeCounts(branchScopedRecords, 'staff', allTiers);

    const hasUnratedQuality = qualityRes.counts[allTiers.length - 1] > 0;
    const hasUnratedStaff = staffRes.counts[allTiers.length - 1] > 0;

    const qualityTiers = hasUnratedQuality ? allTiers : baseTiers;
    const staffTiers = hasUnratedStaff ? allTiers : baseTiers;

    return {
      qualityLabels: qualityTiers.map((lbl) =>
        translateValue(lbl, RATING_TRANSLATIONS, lang)
      ),
      qualityCounts: hasUnratedQuality
        ? qualityRes.counts
        : qualityRes.counts.slice(0, baseTiers.length),
      staffLabels: staffTiers.map((lbl) =>
        translateValue(lbl, RATING_TRANSLATIONS, lang)
      ),
      staffCounts: hasUnratedStaff
        ? staffRes.counts
        : staffRes.counts.slice(0, baseTiers.length),
    };
  }, [branchScopedRecords, lang]);

  const branchSharePieData = useMemo(() => {
    const countsMap: Record<string, number> = {};
    for (const r of branchScopedRecords) {
      const b = r.branch.trim();
      if (!b) continue;
      countsMap[b] = (countsMap[b] || 0) + 1;
    }
    const sorted = Object.entries(countsMap).sort((a, b) => b[1] - a[1]);
    return {
      labels: sorted.map(([b]) => translateValue(b, BRANCH_TRANSLATIONS, lang)),
      counts: sorted.map(([, c]) => c),
    };
  }, [branchScopedRecords, lang]);

  const branchOptions = useMemo(() => {
    return Array.from(
      new Set([...dashboardData.branches, ...catalog.branches])
    ).sort();
  }, [dashboardData.branches, catalog.branches]);

  useEffect(() => {
    printOrientationRef.current = printOrientation;
    const styleId = 'mfg-print-page-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: A4 ${printOrientation}; margin: 7mm; } }`;
  }, [printOrientation]);

  useEffect(() => {
    if (!document.body.dataset.printMode) {
      document.body.dataset.printMode = 'charts';
    }
    const handleBeforePrint = () => {
      if (!document.body.dataset.printMode) {
        document.body.dataset.printMode = 'charts';
      }
      setIsPrintActive(true);
    };
    const handleAfterPrint = () => {
      setIsPrintActive(false);
      document.body.dataset.printMode = 'charts';
      const styleEl = document.getElementById('mfg-print-page-style') as HTMLStyleElement | null;
      if (styleEl) {
        styleEl.textContent = `@media print { @page { size: A4 ${printOrientationRef.current}; margin: 7mm; } }`;
      }
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
      }
      delete document.body.dataset.printMode;
      document.getElementById('mfg-print-page-style')?.remove();
    };
  }, []);

  function handleResetFilters() {
    setYearFilter('all');
    setMonthFilter('all');
    setBranchFilter('all');
    setSearchQuery('');
  }

  function handleTriggerPrint(mode: PrintMode) {
    document.body.dataset.printMode = mode;
    const styleEl = document.getElementById('mfg-print-page-style') as HTMLStyleElement | null;
    if (styleEl && mode === 'details') {
      styleEl.textContent = '@media print { @page { size: A4 landscape; margin: 6mm; } }';
    }
    setIsPrintActive(true);
    if (printTimerRef.current !== null) {
      window.clearTimeout(printTimerRef.current);
    }
    printTimerRef.current = window.setTimeout(() => {
      window.print();
      printTimerRef.current = window.setTimeout(() => {
        setIsPrintActive(false);
        document.body.dataset.printMode = 'charts';
        if (styleEl) {
          styleEl.textContent = `@media print { @page { size: A4 ${printOrientationRef.current}; margin: 7mm; } }`;
        }
      }, 300);
    }, 150);
  }

  function handleExecuteChartPrint() {
    document.body.dataset.printMode = 'charts';
    setIsPrintModalOpen(false);
    setIsPrintActive(true);
    if (printTimerRef.current !== null) {
      window.clearTimeout(printTimerRef.current);
    }
    printTimerRef.current = window.setTimeout(() => {
      window.print();
      printTimerRef.current = window.setTimeout(() => {
        setIsPrintActive(false);
      }, 300);
    }, 220);
  }

  const effectiveChartTheme: ThemeMode = isPrintActive ? 'light' : theme;

  const periodLabel = `${yearFilter === 'all' ? t.dashAllYears : yearFilter} · ${
    monthFilter === 'all'
      ? t.dashAllMonths
      : MONTH_TRANSLATIONS.find((m) => m.value === monthFilter)?.[lang] || monthFilter
  }`;
  const activeBranchLabel =
    branchFilter === 'all'
      ? t.dashAllBranches
      : translateValue(branchFilter, BRANCH_TRANSLATIONS, lang);

  const exportPayload = {
    lang,
    periodLabel,
    total: scopedSummary.total,
    averageQuality: scopedSummary.averageQuality,
    averageStaff: scopedSummary.averageStaff,
    satisfactionRate: scopedSummary.satisfactionRate,
    branchCount: scopedSummary.branchCount,
    branchRanking,
    lowRatingReasons,
    records: tableRecords,
    filenameSuffix: `${yearFilter}-${monthFilter}`,
  };

  async function handleExportWord() {
    if (!tableRecords.length) return;
    setIsExportingWord(true);
    try {
      await exportDashboardToWord(exportPayload);
    } finally {
      setIsExportingWord(false);
    }
  }

  function handleExportExcel() {
    if (!tableRecords.length) return;
    exportDashboardToExcel(exportPayload);
  }

  function handleExportCsv() {
    const headers = [
      t.colIndex,
      t.colTimestamp,
      t.colBranch,
      t.colVisits,
      t.colTask,
      t.colQuality,
      t.colReason,
      t.colStaff,
      t.colSuggestions,
      t.colName,
      t.colPhone,
    ];
    const escapeCsv = (val: string | number) => {
      const s = String(val ?? '');
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const lines = [
      headers.map(escapeCsv).join(','),
      ...tableRecords.map((rec, idx) =>
        [
          idx + 1,
          rec.timestamp,
          translateValue(rec.branch, BRANCH_TRANSLATIONS, lang),
          translateValue(rec.visitCount, VISIT_COUNT_TRANSLATIONS, lang),
          translateTaskValue(rec.task, lang),
          translateValue(rec.quality, RATING_TRANSLATIONS, lang),
          rec.reason,
          translateValue(rec.staff, RATING_TRANSLATIONS, lang),
          rec.suggestions,
          rec.customerName,
          rec.contactNumber,
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `matara-feedback-${yearFilter}-${monthFilter}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-[1400px] mx-auto py-7 px-4 sm:px-6 space-y-6 print-container-compact">
      {/* Print-Only Compact Institutional Header */}
      <div className="print-only border-b border-slate-800 pb-1.5 mb-2">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-sm font-bold text-slate-900">
            {t.brandTitle} — {t.dashTitle}
          </h1>
          <p className="text-[10px] font-medium text-slate-700 font-mono-tabular whitespace-nowrap">
            {periodLabel} · {activeBranchLabel} · {t.dashKpiTotal}:{' '}
            {scopedSummary.total.toLocaleString('en-US')}
          </p>
        </div>
      </div>

      {/* Page Heading & Export Actions */}
      <div className="no-print flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 mb-1.5">
            {t.dashKicker} · <span className="text-violet-700 dark:text-violet-300">{periodLabel}</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold heading-gradient tracking-tight">
            {t.dashTitle}
          </h1>
          {userEmail && (
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
              {t.dashSignedInAs}:{' '}
              <span className="font-mono-tabular text-blue-700 dark:text-sky-300 font-semibold">
                {userEmail}
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCatalogOpen(true)}
            className="glass-button-subtle inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer border-violet-400/50 dark:border-violet-400/35"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300" />
            {t.dashEditListsBtn}
          </button>
          <button
            type="button"
            onClick={handleExportWord}
            disabled={!tableRecords.length || isExportingWord}
            className="glass-button-subtle inline-flex items-center gap-1.5 px-3 py-2 disabled:opacity-50 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-300" />
            {t.dashExportWord}
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={!tableRecords.length}
            className="glass-button-subtle inline-flex items-center gap-1.5 px-3 py-2 disabled:opacity-50 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {t.dashExportExcel}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!tableRecords.length}
            className="glass-button-subtle inline-flex items-center gap-1.5 px-3 py-2 disabled:opacity-50 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.dashExportCsv}
          </button>
          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="glass-button inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.dashPrintCharts}
          </button>
          <button
            type="button"
            onClick={() => handleTriggerPrint('details')}
            className="glass-button-subtle inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.dashPrintDetails}
          </button>
          {userEmail && (
            <button
              type="button"
              onClick={onLogout}
              className="glass-button-subtle inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.dashSignOut}
            </button>
          )}
        </div>
      </div>

      {/* Preview / CSV Mode Notice */}
      {dataMode !== 'live' && (
        <div className="no-print glass-surface border-amber-400/50 dark:border-amber-400/35 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-amber-950 dark:text-amber-200">
              {dataMode === 'csv' ? t.csvModeNotice : t.formPreviewNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenConnection}
            className="glass-button px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            {t.connectSheet}
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="no-print flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 text-red-900 dark:text-red-200 rounded-xl p-4 text-sm"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
          <p className="text-xs">{errorMessage}</p>
        </div>
      )}

      {/* Filters Toolbar */}
      <section className="no-print glass-surface relative z-20 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label
              htmlFor="year-filter"
              className="block text-xs font-semibold text-blue-700 dark:text-sky-300 mb-1.5"
            >
              {t.dashYear}
            </label>
            <ColorfulSelect
              id="year-filter"
              accentColor="blue"
              value={yearFilter === 'all' ? '' : yearFilter}
              onChange={(val) => setYearFilter(val || 'all')}
              placeholder={t.dashAllYears}
              options={knownYears.map((y) => ({
                value: y,
                label: y,
              }))}
            />
          </div>

          <div>
            <label
              htmlFor="month-filter"
              className="block text-xs font-semibold text-teal-700 dark:text-teal-300 mb-1.5"
            >
              {t.dashMonth}
            </label>
            <ColorfulSelect
              id="month-filter"
              accentColor="teal"
              value={monthFilter === 'all' ? '' : monthFilter}
              onChange={(val) => setMonthFilter(val || 'all')}
              placeholder={t.dashAllMonths}
              options={MONTH_TRANSLATIONS.map((m) => ({
                value: m.value,
                label: m[lang],
              }))}
            />
          </div>

          <div>
            <label
              htmlFor="branch-filter"
              className="block text-xs font-semibold text-violet-700 dark:text-violet-300 mb-1.5"
            >
              {t.dashBranch}
            </label>
            <ColorfulSelect
              id="branch-filter"
              accentColor="violet"
              value={branchFilter === 'all' ? '' : branchFilter}
              onChange={(val) => setBranchFilter(val || 'all')}
              placeholder={t.dashAllBranches}
              options={branchOptions.map((b) => ({
                value: b,
                label: translateValue(b, BRANCH_TRANSLATIONS, lang),
              }))}
            />
          </div>

          <div className="lg:col-span-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadData(yearFilter, monthFilter)}
              disabled={isLoading}
              className="glass-button inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 disabled:opacity-60 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              {t.dashRefresh}
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="glass-button-subtle inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.dashReset}
            </button>
          </div>
        </div>
      </section>

      {/* 5-Column KPI Summary Strip */}
      <section
        className={`print-section-kpis print-kpi-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 ${
          !printSelection.kpiStrip ? 'print-charts-hide' : ''
        }`}
      >
        <div className="glass-surface rounded-2xl p-5 print-kpi-card">
          <p className="text-xs print:text-[9.5px] font-semibold text-slate-600 dark:text-slate-300 truncate print:whitespace-normal print:overflow-visible print:leading-tight">
            {t.dashKpiTotal}
          </p>
          <p className="text-2xl sm:text-3xl print:text-base font-bold text-blue-700 dark:text-sky-300 font-mono-tabular mt-2 print:mt-0.5">
            {isLoading ? '—' : scopedSummary.total.toLocaleString('en-US')}
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 print-kpi-card">
          <p className="text-xs print:text-[9.5px] font-semibold text-slate-600 dark:text-slate-300 truncate print:whitespace-normal print:overflow-visible print:leading-tight">
            {t.dashKpiAvgQuality}
          </p>
          <p className="text-2xl sm:text-3xl print:text-base font-bold text-cyan-700 dark:text-cyan-300 font-mono-tabular mt-2 print:mt-0.5">
            {isLoading ? '—' : `${scopedSummary.averageQuality.toFixed(2)} / 5`}
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 print-kpi-card">
          <p className="text-xs print:text-[9.5px] font-semibold text-slate-600 dark:text-slate-300 truncate print:whitespace-normal print:overflow-visible print:leading-tight">
            {t.dashKpiAvgStaff}
          </p>
          <p className="text-2xl sm:text-3xl print:text-base font-bold text-violet-700 dark:text-violet-300 font-mono-tabular mt-2 print:mt-0.5">
            {isLoading ? '—' : `${scopedSummary.averageStaff.toFixed(2)} / 5`}
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 print-kpi-card">
          <p className="text-xs print:text-[9.5px] font-semibold text-slate-600 dark:text-slate-300 truncate print:whitespace-normal print:overflow-visible print:leading-tight">
            {t.dashKpiSatisfactionRate}
          </p>
          <p className="text-2xl sm:text-3xl print:text-base font-bold text-emerald-700 dark:text-emerald-300 font-mono-tabular mt-2 print:mt-0.5">
            {isLoading ? '—' : `${scopedSummary.satisfactionRate.toFixed(1)}%`}
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 print-kpi-card">
          <p className="text-xs print:text-[9.5px] font-semibold text-slate-600 dark:text-slate-300 truncate print:whitespace-normal print:overflow-visible print:leading-tight">
            {t.dashKpiBranches}
          </p>
          <p className="text-2xl sm:text-3xl print:text-base font-bold text-indigo-700 dark:text-indigo-300 font-mono-tabular mt-2 print:mt-0.5">
            {isLoading ? '—' : scopedSummary.branchCount.toLocaleString('en-US')}
          </p>
        </div>
      </section>

      {/* Detailed Analytical Charts Grid (Reads 100% from Database Records) */}
      <section
        className={`print-section-charts print-grid-2 grid grid-cols-1 lg:grid-cols-2 gap-6 ${
          !printSelection.overviewChart &&
          !printSelection.branchCompareChart &&
          !printSelection.taskBreakdownChart &&
          !printSelection.visitInsightChart
            ? 'print-charts-hide'
            : ''
        }`}
      >
        {/* Chart 1: Overall Rating Distribution */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.overviewChart ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-blue-800 dark:text-sky-300 mb-1">
            {t.dashOverviewTitle}
          </h2>
          <p className="no-print text-xs text-slate-600 dark:text-slate-300 mb-4">
            {t.dashOverviewDesc}
          </p>
          <GroupedBarChart
            labels={ratingOverviewData.displayLabels}
            datasets={[
              {
                label: t.dashQualityLabel,
                data: ratingOverviewData.qualityCounts,
                color: '#38BDF8',
                gradientTo: '#2563EB',
              },
              {
                label: t.dashStaffLabel,
                data: ratingOverviewData.staffCounts,
                color: '#A78BFA',
                gradientTo: '#7C3AED',
              },
            ]}
            ariaLabel={t.dashOverviewTitle}
            theme={effectiveChartTheme}
            isPrintMode={isPrintActive}
          />
        </div>

        {/* Chart 2: Branch Score Comparison */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.branchCompareChart ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-violet-800 dark:text-violet-300 mb-1">
            {t.dashBranchCompareTitle}
          </h2>
          <p className="no-print text-xs text-slate-600 dark:text-slate-300 mb-4">
            {t.dashBranchCompareDesc}
          </p>
          <GroupedBarChart
            labels={branchRanking.map((b) =>
              translateValue(b.branch, BRANCH_TRANSLATIONS, lang)
            )}
            datasets={[
              {
                label: t.dashQualityLabel,
                data: branchRanking.map((b) => Number(b.quality.toFixed(2))),
                color: '#22D3EE',
                gradientTo: '#0284C7',
              },
              {
                label: t.dashStaffLabel,
                data: branchRanking.map((b) => Number(b.staff.toFixed(2))),
                color: '#34D399',
                gradientTo: '#059669',
              },
            ]}
            ariaLabel={t.dashBranchCompareTitle}
            theme={effectiveChartTheme}
            isPrintMode={isPrintActive}
            maxValue={5}
            decimals={2}
          />
        </div>

        {/* Chart 3: Task Category Breakdown */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.taskBreakdownChart ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">
            {t.dashTaskBreakdownTitle}
          </h2>
          <p className="no-print text-xs text-slate-600 dark:text-slate-300 mb-4">
            {t.dashTaskBreakdownDesc}
          </p>
          <GroupedBarChart
            labels={taskBreakdownData.labels}
            datasets={[
              {
                label: t.dashResponsesUnit,
                data: taskBreakdownData.counts,
                color: '#6366F1',
                perBarColors: taskBreakdownData.labels.map(
                  (_, idx) => TASK_BAR_COLORS[idx % TASK_BAR_COLORS.length]
                ),
              },
            ]}
            ariaLabel={t.dashTaskBreakdownTitle}
            theme={effectiveChartTheme}
            isPrintMode={isPrintActive}
            horizontal
          />
        </div>

        {/* Chart 4: Visit Count vs Satisfaction */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.visitInsightChart ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-teal-800 dark:text-teal-300 mb-1">
            {t.dashVisitInsightTitle}
          </h2>
          <p className="no-print text-xs text-slate-600 dark:text-slate-300 mb-4">
            {t.dashVisitInsightDesc}
          </p>
          <GroupedBarChart
            labels={visitInsightData.labels}
            datasets={[
              {
                label: t.dashQualityLabel,
                data: visitInsightData.avgScores,
                color: '#14B8A6',
                perBarColors: visitInsightData.labels.map(
                  (_, idx) => VISIT_BAR_COLORS[idx % VISIT_BAR_COLORS.length]
                ),
              },
            ]}
            ariaLabel={t.dashVisitInsightTitle}
            theme={effectiveChartTheme}
            isPrintMode={isPrintActive}
            maxValue={5}
            decimals={2}
          />
        </div>
      </section>

      {/* Executive Summary Pie Charts Showcase */}
      <section
        className={`print-section-charts glass-surface rounded-2xl p-5 sm:p-6 print-card-compact print-break-inside-avoid ${
          !printSelection.summaryPies ? 'print-charts-hide' : ''
        }`}
      >
        <div className="pb-4 print:pb-1.5 border-b border-slate-200/80 dark:border-slate-700/80 mb-5 print:mb-2">
          <h2 className="text-lg print:text-xs font-bold text-violet-800 dark:text-violet-300">
            {t.dashSummaryPieSectionTitle}
          </h2>
          <p className="no-print text-xs text-slate-600 dark:text-slate-300 mt-1">
            {t.dashSummaryPieSectionDesc}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[340px] bg-slate-200/50 dark:bg-slate-800/40 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : !branchScopedRecords.length ? (
          <div className="py-10 text-center bg-slate-900/5 dark:bg-white/5 rounded-xl">
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.dashNoData}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 print-grid-3">
            <article className="print-break-inside-avoid print-card-compact border border-slate-200/80 dark:border-sky-500/25 rounded-xl p-4 bg-white/85 dark:bg-slate-900/65">
              <h3 className="text-sm print:text-[11px] font-bold text-blue-800 dark:text-sky-300 mb-3 print:mb-1 text-center">
                {t.dashOverallQualityPieTitle}
              </h3>
              <PatternPieChart
                labels={overallPieSummary.qualityLabels}
                counts={overallPieSummary.qualityCounts}
                theme={effectiveChartTheme}
                isPrintMode={isPrintActive}
                unitLabel={t.dashResponsesUnit}
                ariaLabel={t.dashOverallQualityPieTitle}
                colors={[...RATING_COLORS]}
                usePatterns={false}
                cutout="40%"
                heightClass="h-[310px]"
                printContainerClass="print-pie-box-sm"
              />
            </article>

            <article className="print-break-inside-avoid print-card-compact border border-slate-200/80 dark:border-violet-500/25 rounded-xl p-4 bg-white/85 dark:bg-slate-900/65">
              <h3 className="text-sm print:text-[11px] font-bold text-violet-800 dark:text-violet-300 mb-3 print:mb-1 text-center">
                {t.dashOverallStaffPieTitle}
              </h3>
              <PatternPieChart
                labels={overallPieSummary.staffLabels}
                counts={overallPieSummary.staffCounts}
                theme={effectiveChartTheme}
                isPrintMode={isPrintActive}
                unitLabel={t.dashResponsesUnit}
                ariaLabel={t.dashOverallStaffPieTitle}
                colors={[...RATING_COLORS]}
                usePatterns={false}
                cutout="40%"
                heightClass="h-[310px]"
                printContainerClass="print-pie-box-sm"
              />
            </article>

            <article className="print-break-inside-avoid print-card-compact border border-slate-200/80 dark:border-teal-500/25 rounded-xl p-4 bg-white/85 dark:bg-slate-900/65">
              <h3 className="text-sm print:text-[11px] font-bold text-teal-800 dark:text-teal-300 mb-3 print:mb-1 text-center">
                {t.dashBranchSharePieTitle}
              </h3>
              <PatternPieChart
                labels={branchSharePieData.labels}
                counts={branchSharePieData.counts}
                theme={effectiveChartTheme}
                isPrintMode={isPrintActive}
                unitLabel={t.dashResponsesUnit}
                ariaLabel={t.dashBranchSharePieTitle}
                colors={BRANCH_SHARE_COLORS}
                usePatterns={false}
                cutout="40%"
                heightClass="h-[310px]"
                printContainerClass="print-pie-box-sm"
                legendPosition="bottom"
              />
            </article>
          </div>
        )}
      </section>

      {/* Monthly & Annual Trend Charts */}
      <section
        className={`print-section-charts print-grid-2 grid grid-cols-1 lg:grid-cols-2 gap-6 ${
          !printSelection.monthlyTrendChart && !printSelection.annualTrendChart
            ? 'print-charts-hide'
            : ''
        }`}
      >
        {/* Monthly Comparison */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.monthlyTrendChart ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-cyan-800 dark:text-cyan-300 mb-4 print:mb-1">
            {t.dashMonthlyTitle}
          </h2>
          <TrendBarChart
            labels={SHORT_MONTHS[lang]}
            values={monthlyCounts}
            datasetLabel={t.dashResponsesUnit}
            barColor={effectiveChartTheme === 'dark' ? '#38BDF8' : '#2563EB'}
            barColorEnd={effectiveChartTheme === 'dark' ? '#6366F1' : '#7C3AED'}
            theme={effectiveChartTheme}
            isPrintMode={isPrintActive}
            ariaLabel={t.dashMonthlyTitle}
          />
        </div>

        {/* Annual Comparison */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.annualTrendChart ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-violet-800 dark:text-violet-300 mb-4 print:mb-1">
            {t.dashAnnualTitle}
          </h2>
          <TrendBarChart
            labels={annualStats.years}
            values={annualStats.counts}
            datasetLabel={t.dashResponsesUnit}
            barColor={effectiveChartTheme === 'dark' ? '#A78BFA' : '#7C3AED'}
            barColorEnd={effectiveChartTheme === 'dark' ? '#EC4899' : '#4F46E5'}
            theme={effectiveChartTheme}
            isPrintMode={isPrintActive}
            ariaLabel={t.dashAnnualTitle}
          />
        </div>
      </section>

      {/* Branch Pie Charts Section */}
      <section
        className={`print-section-charts glass-surface rounded-2xl p-5 sm:p-6 print-card-compact ${
          !printSelection.branchPies ? 'print-charts-hide' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 print:pb-1.5 border-b border-slate-200/80 dark:border-slate-700/80 mb-5 print:mb-2">
          <div>
            <h2 className="text-lg print:text-xs font-bold text-blue-800 dark:text-sky-300">
              {t.dashPieSectionTitle}{' '}
              <span className="print-only inline text-[10px] font-medium text-slate-600">
                — {activeChartTab === 'quality' ? t.dashQualityLabel : t.dashStaffLabel}
              </span>
            </h2>
            <p className="no-print text-xs text-slate-600 dark:text-slate-300 mt-1">
              {t.dashPieSectionDesc}
            </p>
          </div>

          <div className="no-print inline-flex items-center p-1 bg-white/40 dark:bg-[#090D16]/60 border border-white/60 dark:border-white/15 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setActiveChartTab('quality')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeChartTab === 'quality'
                  ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-300'
              }`}
            >
              {t.dashQualityLabel}
            </button>
            <button
              type="button"
              onClick={() => setActiveChartTab('staff')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeChartTab === 'staff'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-500 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-violet-700 dark:hover:text-violet-300'
              }`}
            >
              {t.dashStaffLabel}
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-[420px] bg-slate-200/50 dark:bg-slate-800/40 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : !activeBranches.length || !branchScopedRecords.length ? (
          <div className="py-12 text-center bg-slate-900/5 dark:bg-white/5 rounded-xl">
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.dashNoData}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 print-grid-3">
            {activeBranches.map((branchName) => {
              const branchRecs = branchScopedRecords.filter((r) => r.branch === branchName);
              if (!branchRecs.length) return null;

              const { counts, total } = computeCounts(
                branchRecs,
                activeChartTab,
                canonicalPieLabels
              );

              return (
                <article
                  key={`${activeChartTab}-${branchName}`}
                  className="print-break-inside-avoid print-card-compact border border-slate-200/80 dark:border-cyan-500/20 rounded-xl p-4 sm:p-5 bg-white/85 dark:bg-slate-900/65"
                >
                  <div className="flex items-baseline justify-between gap-2 mb-3 print:mb-1">
                    <h3 className="text-base print:text-[11px] font-bold text-slate-900 dark:text-white truncate">
                      {translateValue(branchName, BRANCH_TRANSLATIONS, lang)}
                    </h3>
                    <span className="text-xs print:text-[10px] font-medium text-slate-600 dark:text-slate-300 font-mono-tabular whitespace-nowrap">
                      {t.dashTotalResponses}: {total.toLocaleString('en-US')}
                    </span>
                  </div>

                  <div className="no-print bg-slate-50/90 dark:bg-slate-950/55 border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-3 mb-4 space-y-1.5 text-xs">
                    {canonicalPieLabels.map((canonLabel, idx) => {
                      const count = counts[idx] || 0;
                      const pct = total > 0 ? (count / total) * 100 : 0;
                      const color = RATING_COLORS[idx % RATING_COLORS.length];
                      return (
                        <div
                          key={canonLabel}
                          className="flex items-center justify-between gap-2 pb-1 last:pb-0 border-b border-dashed border-slate-200 dark:border-slate-800 last:border-none"
                        >
                          <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                            <span
                              className="w-2.5 h-2.5 rounded-xs shrink-0"
                              style={{ backgroundColor: color }}
                              aria-hidden="true"
                            />
                            <span>{displayPieLabels[idx]}</span>
                          </span>
                          <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            {count.toLocaleString('en-US')} ({pct.toFixed(1)}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <PatternPieChart
                    labels={displayPieLabels}
                    counts={counts}
                    theme={effectiveChartTheme}
                    isPrintMode={isPrintActive}
                    unitLabel={t.dashResponsesUnit}
                    ariaLabel={`${branchName} ${activeChartTab}`}
                    usePatterns={false}
                    cutout="34%"
                    printContainerClass="print-branch-pie-box-sm"
                  />
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Management Analytics: Ranking + Low Rating Reasons */}
      <section
        className={`print-section-analytics print-grid-2 grid grid-cols-1 lg:grid-cols-2 gap-6 ${
          !printSelection.rankingTable && !printSelection.lowReasonsTable
            ? 'print-charts-hide'
            : ''
        }`}
      >
        {/* Branch Performance Ranking */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.rankingTable ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-1">
            {t.dashRankingTitle}
          </h2>
          <p className="no-print text-xs text-slate-600 dark:text-slate-300 mb-4">
            {t.dashRankingDesc}
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm print:text-[10px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white/40 dark:bg-white/5">
                  <th className="py-2.5 print:py-1 px-3 print:px-2 font-semibold">{t.colIndex}</th>
                  <th className="py-2.5 print:py-1 px-3 print:px-2 font-semibold">{t.colBranch}</th>
                  <th className="py-2.5 print:py-1 px-3 print:px-2 font-semibold text-right">{t.colAvgQuality}</th>
                  <th className="py-2.5 print:py-1 px-3 print:px-2 font-semibold text-right">{t.colAvgStaff}</th>
                  <th className="py-2.5 print:py-1 px-3 print:px-2 font-semibold text-right">{t.colCount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {!branchRanking.length ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500 dark:text-slate-400">
                      {t.dashNoData}
                    </td>
                  </tr>
                ) : (
                  branchRanking.map((item, idx) => (
                    <tr key={item.branch} className="hover:bg-white/35 dark:hover:bg-white/5">
                      <td className="py-2.5 print:py-1 px-3 print:px-2 font-mono-tabular text-slate-500 dark:text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 print:py-1 px-3 print:px-2 font-semibold text-slate-900 dark:text-white">
                        {translateValue(item.branch, BRANCH_TRANSLATIONS, lang)}
                      </td>
                      <td className="py-2.5 print:py-1 px-3 print:px-2 text-right font-mono-tabular font-semibold text-blue-700 dark:text-sky-300">
                        {item.quality.toFixed(2)} / 5
                      </td>
                      <td className="py-2.5 print:py-1 px-3 print:px-2 text-right font-mono-tabular font-semibold text-violet-700 dark:text-violet-300">
                        {item.staff.toFixed(2)} / 5
                      </td>
                      <td className="py-2.5 print:py-1 px-3 print:px-2 text-right font-mono-tabular text-slate-700 dark:text-slate-200">
                        {item.count.toLocaleString('en-US')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Rating Reasons */}
        <div
          className={`glass-surface rounded-2xl p-5 sm:p-6 print-break-inside-avoid print-card-compact ${
            !printSelection.lowReasonsTable ? 'print-charts-hide' : ''
          }`}
        >
          <h2 className="text-base print:text-xs font-bold text-rose-700 dark:text-rose-300 mb-1">
            {t.dashLowReasonsTitle}
          </h2>
          <p className="no-print text-xs text-slate-600 dark:text-slate-300 mb-4">
            {t.dashLowReasonsDesc}
          </p>

          {!lowRatingReasons.length ? (
            <div className="py-10 text-center bg-white/30 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-xs text-slate-500 dark:text-slate-400">
              {t.dashNoLowReasons}
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[300px] overflow-y-auto print-table-expand">
              <table className="w-full text-left border-collapse text-xs sm:text-sm print:text-[10px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white/60 dark:bg-slate-900 sticky top-0">
                    <th className="py-2.5 print:py-1 px-3 print:px-2 font-semibold">{t.colReason}</th>
                    <th className="py-2.5 print:py-1 px-3 print:px-2 font-semibold text-right">{t.colCount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {lowRatingReasons.map(([reasonText, count]) => (
                    <tr key={reasonText} className="hover:bg-white/35 dark:hover:bg-white/5">
                      <td className="py-2.5 print:py-1 px-3 print:px-2 text-slate-800 dark:text-slate-200">
                        {reasonText}
                      </td>
                      <td className="py-2.5 print:py-1 px-3 print:px-2 text-right font-mono-tabular font-semibold text-rose-700 dark:text-rose-300">
                        {count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Detailed Feedback Table */}
      <section className="print-section-details glass-surface rounded-2xl p-5 sm:p-6 print:p-0 print:border-0 print:rounded-none">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4 print:mb-2">
          <div>
            <h2 className="text-lg print:text-xs font-bold text-blue-800 dark:text-sky-300 print:text-slate-900">
              {t.dashTableTitle}
            </h2>
            <p className="text-xs print:text-[10px] text-slate-600 dark:text-slate-300 print:text-slate-700 mt-0.5 font-mono-tabular">
              {t.dashShowingCount}: {tableRecords.length.toLocaleString('en-US')}
            </p>
          </div>

          <div className="no-print relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.dashSearchPlaceholder}
              className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-cyan-500/30 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>
        </div>

        <div className="print-details-wrapper overflow-x-auto border border-slate-200/80 dark:border-slate-700/80 rounded-xl bg-white/85 dark:bg-slate-950/60">
          <table className="print-details-table w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/5 dark:bg-white/5 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{t.colIndex}</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{t.colTimestamp}</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{t.colBranch}</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{t.colVisits}</th>
                <th className="py-2.5 px-3 font-semibold">{t.colTask}</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{t.colQuality}</th>
                <th className="py-2.5 px-3 font-semibold">{t.colReason}</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{t.colStaff}</th>
                <th className="py-2.5 px-3 font-semibold">{t.colSuggestions}</th>
                <th className="py-2.5 px-3 font-semibold">{t.colName}</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{t.colPhone}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {!tableRecords.length ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-slate-500 dark:text-slate-400">
                    {t.dashNoData}
                  </td>
                </tr>
              ) : (
                tableRecords.map((rec, idx) => (
                  <tr
                    key={`${rec.rowNumber}-${idx}`}
                    className="hover:bg-slate-900/5 dark:hover:bg-white/5 align-top"
                  >
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-500 dark:text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {rec.timestamp || '—'}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {translateValue(rec.branch, BRANCH_TRANSLATIONS, lang)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {translateValue(rec.visitCount, VISIT_COUNT_TRANSLATIONS, lang)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-200 min-w-[160px]">
                      {translateTaskValue(rec.task, lang)}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-cyan-200 whitespace-nowrap">
                      {translateValue(rec.quality, RATING_TRANSLATIONS, lang)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 min-w-[140px]">
                      {rec.reason}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-indigo-200 whitespace-nowrap">
                      {translateValue(rec.staff, RATING_TRANSLATIONS, lang)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 min-w-[160px]">
                      {rec.suggestions}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {rec.customerName}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {rec.contactNumber}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <CatalogEditorModal
        isOpen={isCatalogOpen}
        lang={lang}
        catalog={catalog}
        authToken={authToken}
        onClose={() => setIsCatalogOpen(false)}
        onCatalogSaved={onCatalogSaved}
      />

      <ChartPrintModal
        isOpen={isPrintModalOpen}
        lang={lang}
        yearFilter={yearFilter}
        monthFilter={monthFilter}
        branchFilter={branchFilter}
        knownYears={knownYears}
        branchOptions={branchOptions}
        activeChartTab={activeChartTab}
        printSelection={printSelection}
        printOrientation={printOrientation}
        matchingCount={scopedSummary.total}
        activeBranchPieCount={activeBranches.length}
        isPreparingPrint={isPrintActive}
        onYearChange={setYearFilter}
        onMonthChange={setMonthFilter}
        onBranchChange={setBranchFilter}
        onChartTabChange={setActiveChartTab}
        onSelectionChange={setPrintSelection}
        onOrientationChange={setPrintOrientation}
        onClose={() => setIsPrintModalOpen(false)}
        onPrint={handleExecuteChartPrint}
      />
    </div>
  );
}
