import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  AlertCircle,
} from 'lucide-react';
import {
  RATING_COLORS,
  RATING_LABELS,
  RATING_SCORE_MAP,
} from '../constants/gasCode';
import { fetchDashboardData } from '../services/feedbackApi';
import {
  DashboardData,
  DataSourceMode,
  FeedbackRecord,
  PrintMode,
} from '../types/feedback';
import { PatternPieChart } from './PatternPieChart';
import { TrendBarChart } from './TrendBarChart';

interface DashboardViewProps {
  refreshSignal: number;
  onModeDetected: (mode: DataSourceMode) => void;
  onOpenConnection: () => void;
}

const MONTH_OPTIONS = [
  { value: '1', label: 'ජනවාරි' },
  { value: '2', label: 'පෙබරවාරි' },
  { value: '3', label: 'මාර්තු' },
  { value: '4', label: 'අප්‍රේල්' },
  { value: '5', label: 'මැයි' },
  { value: '6', label: 'ජූනි' },
  { value: '7', label: 'ජූලි' },
  { value: '8', label: 'අගෝස්තු' },
  { value: '9', label: 'සැප්තැම්බර්' },
  { value: '10', label: 'ඔක්තෝබර්' },
  { value: '11', label: 'නොවැම්බර්' },
  { value: '12', label: 'දෙසැම්බර්' },
];

const SHORT_MONTH_LABELS = [
  'ජන', 'පෙබ', 'මාර්', 'අප්‍රේ', 'මැයි', 'ජූනි',
  'ජූලි', 'අගෝ', 'සැප්', 'ඔක්', 'නොවැ', 'දෙසැ',
];

function computeCounts(
  records: FeedbackRecord[],
  field: 'quality' | 'staff',
  labels: string[]
): { counts: number[]; total: number } {
  const counts = labels.map(() => 0);
  let total = 0;

  for (const record of records) {
    const val = record[field] || 'ඇගයීමක් නැත';
    const idx = labels.indexOf(val);
    if (idx >= 0) {
      counts[idx]++;
      total++;
    } else {
      // Unmapped label falls into 'ඇගයීමක් නැත' slot (last index)
      const fallbackIdx = labels.indexOf('ඇගයීමක් නැත');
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
    .map((r) => RATING_SCORE_MAP[r[field]])
    .filter((v): v is number => typeof v === 'number');
  if (!vals.length) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function DashboardView({
  refreshSignal,
  onModeDetected,
  onOpenConnection,
}: DashboardViewProps) {
  const [yearFilter, setYearFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChartTab, setActiveChartTab] = useState<'quality' | 'staff'>('quality');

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
        const res = await fetchDashboardData(y, m);
        setDashboardData(res.data);
        setDataMode(res.mode);
        onModeDetected(res.mode);

        // Preserve discovered years even when narrowed down to a single year
        setKnownYears((prev) => {
          const set = new Set(prev);
          for (const rec of res.data.records) {
            if (rec.dateOnly) set.add(rec.dateOnly.slice(0, 4));
          }
          return Array.from(set).sort((a, b) => Number(b) - Number(a));
        });
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'දත්ත ලබා ගැනීමේදී දෝෂයක් ඇති විය.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [onModeDetected]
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
    return {
      total: recs.length,
      averageQuality: avgQ,
      averageStaff: avgS,
      branchCount: bCount,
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
        rec.task,
        rec.visitCount,
        rec.quality,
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
  }, [branchScopedRecords, searchQuery]);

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
      ['අඩුයි', 'ඉතා අඩුයි'].includes(r.quality)
    );
    const map: Record<string, number> = {};
    for (const r of low) {
      const reasonText = r.reason.trim() || 'හේතුවක් සඳහන් කර නැත';
      map[reasonText] = (map[reasonText] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [branchScopedRecords]);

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

  const pieLabels = useMemo(() => {
    const base =
      activeChartTab === 'staff'
        ? dashboardData.staffRatingLabels
        : dashboardData.ratingLabels;
    return [...(base.length ? base : RATING_LABELS), 'ඇගයීමක් නැත'];
  }, [activeChartTab, dashboardData]);

  function handleResetFilters() {
    setYearFilter('all');
    setMonthFilter('all');
    setBranchFilter('all');
    setSearchQuery('');
  }

  function handleTriggerPrint(mode: PrintMode) {
    document.body.dataset.printMode = mode;
    setTimeout(() => {
      window.print();
    }, 80);
  }

  function handleExportCsv() {
    const headers = [
      'අංකය',
      'දිනය / වේලාව',
      'ශාඛාව',
      'කාර්යය',
      'පැමිණි වාර ගණන',
      'සේවා ඇගයීම',
      'අඩු ඇගයීමට හේතුව',
      'කාර්ය මණ්ඩල හැසිරීම',
      'යෝජනා',
      'නම',
      'දුරකථන අංකය',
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
          rec.branch,
          rec.task,
          rec.visitCount,
          rec.quality,
          rec.reason,
          rec.staff,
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

  const periodLabel = `${yearFilter === 'all' ? 'සියලු වර්ෂ' : yearFilter} · ${
    monthFilter === 'all'
      ? 'සියලු මාස'
      : MONTH_OPTIONS.find((m) => m.value === monthFilter)?.label || monthFilter
  }`;

  return (
    <div className="max-w-[1360px] mx-auto py-6 px-4 sm:px-6 space-y-6">
      {/* Print-Only Institutional Header */}
      <div className="print-only border-b-2 border-slate-900 pb-3 mb-4">
        <h1 className="text-xl font-bold text-slate-900">
          මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය — පාරිභෝගික ප්‍රතිචාර වාර්තාව
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          කාලසීමාව: {periodLabel} · මුළු ප්‍රතිචාර: {scopedSummary.total.toLocaleString('en-US')}
        </p>
      </div>

      {/* Page Heading & Quick Actions */}
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය · {periodLabel}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            පාරිභෝගික ප්‍රතිචාර විශ්ලේෂණ පුවරුව
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleTriggerPrint('charts')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            Chart වාර්තාව (PDF)
          </button>
          <button
            type="button"
            onClick={() => handleTriggerPrint('details')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            විස්තර වගුව Print
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!tableRecords.length}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1E3A8A] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            CSV බාගන්න
          </button>
        </div>
      </div>

      {/* Preview Mode Notice */}
      {dataMode !== 'live' && (
        <div className="no-print bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-amber-900">
            {dataMode === 'csv'
              ? 'දැනට පෙන්වන්නේ ඔබ ආයාත කළ CSV ගොනුවේ දත්තයන්ය. සජීවී යාවත්කාලීන සඳහා Apps Script URL සම්බන්ධ කරන්න.'
              : 'දැනට පෙන්වන්නේ නියැදි පෙරදසුන් දත්තයන්ය. ඔබගේ Google Sheet හි සජීවී දත්ත පෙන්වීමට Apps Script Web App URL සම්බන්ධ කරන්න.'}
          </p>
          <button
            type="button"
            onClick={onOpenConnection}
            className="text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            Google Sheet සම්බන්ධ කරන්න
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="no-print flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-900 rounded-lg p-4 text-sm"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
          <div className="space-y-1">
            <p className="font-semibold">දත්ත ලබා ගැනීමේ දෝෂයක් ඇති විය</p>
            <p className="text-xs text-red-800">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Filters Toolbar */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label htmlFor="year-filter" className="block text-xs font-medium text-slate-600 mb-1.5">
              වර්ෂය
            </label>
            <select
              id="year-filter"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            >
              <option value="all">සියලු වර්ෂ</option>
              {knownYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="month-filter" className="block text-xs font-medium text-slate-600 mb-1.5">
              මාසය
            </label>
            <select
              id="month-filter"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            >
              <option value="all">සියලු මාස</option>
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="branch-filter" className="block text-xs font-medium text-slate-600 mb-1.5">
              ශාඛාව
            </label>
            <select
              id="branch-filter"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            >
              <option value="all">සියලු ශාඛා</option>
              {dashboardData.branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadData(yearFilter, monthFilter)}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 bg-[#1E3A8A] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              දත්ත යාවත්කාලීන කරන්න
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              සියල්ල පෙන්වන්න
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Summary Strip */}
      <section className="print-section-kpis grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">මුළු ප්‍රතිචාර සංඛ්‍යාව</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-tabular mt-2">
            {isLoading ? '—' : scopedSummary.total.toLocaleString('en-US')}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">සේවා ගුණාත්මකභාවයේ සාමාන්‍යය</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-tabular mt-2">
            {isLoading ? '—' : `${scopedSummary.averageQuality.toFixed(2)} / 5`}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">කාර්ය මණ්ඩල හැසිරීමේ සාමාන්‍යය</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-tabular mt-2">
            {isLoading ? '—' : `${scopedSummary.averageStaff.toFixed(2)} / 5`}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">ප්‍රතිචාර ලැබුණු ශාඛා</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-tabular mt-2">
            {isLoading ? '—' : scopedSummary.branchCount.toLocaleString('en-US')}
          </p>
        </div>
      </section>

      {/* Branch Pie Charts Section */}
      <section className="print-section-charts bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              ශාඛා අනුව ඇගයීම් ප්‍රස්තාර (Pattern Pie Charts)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              කළු-සුදු මුද්‍රණයේදී පවා පැහැදිලිව වෙන්කර හඳුනාගැනීමට Pattern සහ ප්‍රතිශත ඇතුළත් කර ඇත.
            </p>
          </div>

          <div className="no-print inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setActiveChartTab('quality')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeChartTab === 'quality'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              සේවා ගුණාත්මකභාවය
            </button>
            <button
              type="button"
              onClick={() => setActiveChartTab('staff')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeChartTab === 'staff'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              කාර්ය මණ්ඩල හැසිරීම
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((n) => (
              <div key={n} className="h-[420px] bg-slate-50 border border-slate-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : !activeBranches.length || !branchScopedRecords.length ? (
          <div className="py-12 text-center bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-sm text-slate-600">තෝරාගත් කාලසීමාව සඳහා දත්ත නොමැත.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeBranches.map((branchName) => {
              const branchRecs = branchScopedRecords.filter((r) => r.branch === branchName);
              if (!branchRecs.length) return null;

              const { counts, total } = computeCounts(
                branchRecs,
                activeChartTab,
                pieLabels
              );

              return (
                <article
                  key={`${activeChartTab}-${branchName}`}
                  className="print-break-inside-avoid border border-slate-200 rounded-xl p-4 sm:p-5 bg-white"
                >
                  <div className="flex items-baseline justify-between gap-3 mb-3">
                    <h3 className="text-base font-bold text-slate-900">{branchName}</h3>
                    <span className="text-xs font-medium text-slate-600 font-mono-tabular whitespace-nowrap">
                      මුළු ප්‍රතිචාර: {total.toLocaleString('en-US')}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 mb-4 space-y-1.5 text-xs">
                    {pieLabels.map((label, idx) => {
                      const count = counts[idx] || 0;
                      const pct = total > 0 ? (count / total) * 100 : 0;
                      const color = RATING_COLORS[idx % RATING_COLORS.length];
                      return (
                        <div
                          key={label}
                          className="flex items-center justify-between gap-2 pb-1 last:pb-0 border-b border-dashed border-slate-200 last:border-none"
                        >
                          <span className="flex items-center gap-2 text-slate-700">
                            <span
                              className="w-2.5 h-2.5 rounded-xs shrink-0"
                              style={{ backgroundColor: color }}
                              aria-hidden="true"
                            />
                            <span>{label}</span>
                          </span>
                          <span className="font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                            {count.toLocaleString('en-US')} ({pct.toFixed(1)}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <PatternPieChart
                    labels={pieLabels}
                    counts={counts}
                    ariaLabel={`${branchName} ${
                      activeChartTab === 'staff' ? 'කාර්ය මණ්ඩල හැසිරීම' : 'සේවා ගුණාත්මකභාවය'
                    }`}
                  />
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Management Analytics: Ranking + Low Rating Reasons + Trends */}
      <section className="print-section-analytics grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Branch Performance Ranking */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1">
            ශාඛා කාර්යසාධන ශ්‍රේණිගත කිරීම
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            සේවා ගුණාත්මකභාවය සහ කාර්ය මණ්ඩල හැසිරීමේ සාමාන්‍ය ලකුණු මත පදනම් වේ.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 bg-slate-50">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">ශාඛාව</th>
                  <th className="py-2.5 px-3 font-semibold text-right">සේවා සාමාන්‍යය</th>
                  <th className="py-2.5 px-3 font-semibold text-right">හැසිරීම් සාමාන්‍යය</th>
                  <th className="py-2.5 px-3 font-semibold text-right">ප්‍රතිචාර</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!branchRanking.length ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      දත්ත නොමැත.
                    </td>
                  </tr>
                ) : (
                  branchRanking.map((item, idx) => (
                    <tr key={item.branch} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono-tabular text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{item.branch}</td>
                      <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-800">
                        {item.quality.toFixed(2)} / 5
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-800">
                        {item.staff.toFixed(2)} / 5
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-700">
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
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1">
            අඩු ඇගයීම් සඳහා සඳහන් කළ හේතු
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            “අඩුයි” සහ “ඉතා අඩුයි” ලෙස සේවා ගුණාත්මකභාවය ඇගයූ ප්‍රතිචාරවල සඳහන් හේතු.
          </p>

          {!lowRatingReasons.length ? (
            <div className="py-10 text-center bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
              අඩු ඇගයීම් සඳහා සඳහන් කළ හේතු නොමැත.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 bg-slate-50 sticky top-0">
                    <th className="py-2.5 px-3 font-semibold">හේතුව</th>
                    <th className="py-2.5 px-3 font-semibold text-right">සංඛ්‍යාව</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowRatingReasons.map(([reasonText, count]) => (
                    <tr key={reasonText} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 text-slate-800">{reasonText}</td>
                      <td className="py-2.5 px-3 text-right font-mono-tabular font-semibold text-slate-900">
                        {count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Monthly Comparison */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            මාසික ප්‍රතිචාර සංසන්දනය
          </h2>
          <TrendBarChart
            labels={SHORT_MONTH_LABELS}
            values={monthlyCounts}
            datasetLabel="ප්‍රතිචාර"
            barColor="#1E40AF"
            ariaLabel="මාසික ප්‍රතිචාර සංසන්දනය"
          />
        </div>

        {/* Annual Comparison */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            වාර්ෂික ප්‍රතිචාර සංසන්දනය
          </h2>
          <TrendBarChart
            labels={annualStats.years}
            values={annualStats.counts}
            datasetLabel="ප්‍රතිචාර"
            barColor="#0F766E"
            ariaLabel="වාර්ෂික ප්‍රතිචාර සංසන්දනය"
          />
        </div>
      </section>

      {/* Detailed Feedback Table */}
      <section className="print-section-details bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">ප්‍රතිචාර විස්තර</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
              පෙන්වන ප්‍රතිචාර: {tableRecords.length.toLocaleString('en-US')}
            </p>
          </div>

          <div className="no-print relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ශාඛාව, ඇගයීම, නම හෝ දිනය සොයන්න..."
              className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">අංකය</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">දිනය / වේලාව</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">ශාඛාව</th>
                <th className="py-2.5 px-3 font-semibold">කාර්යය</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">වාර ගණන</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">සේවා ඇගයීම</th>
                <th className="py-2.5 px-3 font-semibold">අඩු ඇගයීමට හේතුව</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">කාර්ය මණ්ඩල හැසිරීම</th>
                <th className="py-2.5 px-3 font-semibold">යෝජනා</th>
                <th className="py-2.5 px-3 font-semibold">නම</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">දුරකථන අංකය</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!tableRecords.length ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-slate-500">
                    පෙන්වීමට ප්‍රතිචාර නොමැත.
                  </td>
                </tr>
              ) : (
                tableRecords.map((rec, idx) => (
                  <tr key={`${rec.rowNumber}-${idx}`} className="hover:bg-slate-50/70 align-top">
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-700 whitespace-nowrap">
                      {rec.timestamp}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {rec.branch}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 min-w-[160px]">{rec.task}</td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                      {rec.visitCount}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {rec.quality}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 min-w-[140px]">{rec.reason}</td>
                    <td className="py-2.5 px-3 text-slate-900 whitespace-nowrap">{rec.staff}</td>
                    <td className="py-2.5 px-3 text-slate-700 min-w-[160px]">
                      {rec.suggestions}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 whitespace-nowrap">
                      {rec.customerName}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-700 whitespace-nowrap">
                      {rec.contactNumber}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
