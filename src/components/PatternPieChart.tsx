import { useEffect, useRef } from 'react';
import {
  ArcElement,
  Chart,
  Legend,
  PieController,
  Tooltip,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { PATTERN_TYPES, RATING_COLORS } from '../constants/gasCode';
import { ThemeMode } from '../types/feedback';

Chart.register(PieController, ArcElement, Tooltip, Legend, ChartDataLabels);

interface PatternPieChartProps {
  labels: string[];
  counts: number[];
  ariaLabel: string;
  theme?: ThemeMode;
  unitLabel?: string;
  colors?: string[];
  usePatterns?: boolean;
  cutout?: string;
  heightClass?: string;
  printContainerClass?: string;
  isPrintMode?: boolean;
  legendPosition?: 'bottom' | 'right';
}

function createPatternFill(
  type: (typeof PATTERN_TYPES)[number],
  baseColor: string
): CanvasPattern | string {
  const canvas = document.createElement('canvas');
  canvas.width = 18;
  canvas.height = 18;
  const ctx = canvas.getContext('2d');
  if (!ctx) return baseColor;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 18, 18);

  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 1.8;

  if (type === 'diagonal') {
    ctx.beginPath();
    ctx.moveTo(-4, 18);
    ctx.lineTo(18, -4);
    ctx.moveTo(5, 22);
    ctx.lineTo(22, 5);
    ctx.stroke();
  } else if (type === 'dots') {
    ctx.beginPath();
    ctx.arc(5, 5, 1.9, 0, Math.PI * 2);
    ctx.arc(14, 14, 1.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'crosshatch') {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, 18);
    ctx.moveTo(18, 0);
    ctx.lineTo(0, 18);
    ctx.stroke();
  } else if (type === 'horizontal') {
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(18, 5);
    ctx.moveTo(0, 13);
    ctx.lineTo(18, 13);
    ctx.stroke();
  } else if (type === 'zigzag') {
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(5, 10);
    ctx.lineTo(10, 5);
    ctx.lineTo(15, 10);
    ctx.lineTo(18, 7);
    ctx.stroke();
  } else if (type === 'grid') {
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(6, 18);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 18);
    ctx.moveTo(0, 6);
    ctx.lineTo(18, 6);
    ctx.moveTo(0, 14);
    ctx.lineTo(18, 14);
    ctx.stroke();
  }

  return ctx.createPattern(canvas, 'repeat') || baseColor;
}

export function PatternPieChart({
  labels,
  counts,
  ariaLabel,
  theme = 'dark',
  unitLabel = 'responses',
  colors,
  usePatterns = false,
  cutout = '0%',
  heightClass = 'h-[290px]',
  printContainerClass = 'print-branch-pie-box-sm',
  isPrintMode = false,
  legendPosition = 'bottom',
}: PatternPieChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const effectiveDark = !isPrintMode && theme === 'dark';
    const textColor = effectiveDark ? '#E2E8F0' : '#0F172A';
    const sliceBorder = effectiveDark ? 'rgba(9, 13, 22, 0.9)' : '#FFFFFF';
    const palette = colors && colors.length ? colors : [...RATING_COLORS];

    const shouldUsePatterns = usePatterns && !isPrintMode;
    const sliceFills = labels.map((_, index) => {
      const baseColor = palette[index % palette.length];
      return shouldUsePatterns
        ? createPatternFill(PATTERN_TYPES[index % PATTERN_TYPES.length], baseColor)
        : baseColor;
    });

    const isManyItems = labels.length > 5;
    const effectiveLegendPos = legendPosition;

    chartRef.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            data: counts,
            backgroundColor: sliceFills,
            borderColor: sliceBorder,
            borderWidth: 2,
            hoverOffset: 7,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: isPrintMode ? 2.5 : undefined,
        animation: false,
        cutout,
        layout: {
          padding: {
            top: isPrintMode ? 2 : 6,
            bottom: isPrintMode ? 2 : 6,
            left: 4,
            right: 4,
          },
        },
        plugins: {
          legend: {
            position: effectiveLegendPos,
            align: 'center',
            labels: {
              color: textColor,
              padding: isPrintMode
                ? isManyItems
                  ? 3
                  : 4
                : isManyItems
                ? 5
                : 9,
              boxWidth: isPrintMode ? (isManyItems ? 7 : 8) : isManyItems ? 10 : 13,
              boxHeight: isPrintMode ? (isManyItems ? 6 : 7) : isManyItems ? 8 : 10,
              font: {
                size: isPrintMode
                  ? isManyItems
                    ? 7.5
                    : 8.5
                  : isManyItems
                  ? 9.5
                  : 11,
                family:
                  'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
              generateLabels(chart) {
                const dataset = chart.data.datasets[0];
                const values = dataset.data as number[];
                const sum = values.reduce((acc, v) => acc + Number(v || 0), 0);
                return (chart.data.labels || []).map((label, idx) => {
                  const count = Number(values[idx] || 0);
                  const pct = sum > 0 ? ((count / sum) * 100).toFixed(1) : '0.0';
                  const text = isManyItems
                    ? `${String(label)} (${count} · ${pct}%)`
                    : `${String(label)} — ${count} (${pct}%)`;
                  return {
                    text,
                    fillStyle: Array.isArray(dataset.backgroundColor)
                      ? (dataset.backgroundColor[idx] as string)
                      : '#3B82F6',
                    fontColor: textColor,
                    strokeStyle: effectiveDark ? 'rgba(255,255,255,0.28)' : '#475569',
                    lineWidth: 1,
                    hidden: !chart.getDataVisibility(idx),
                    index: idx,
                  };
                });
              },
            },
          },
          tooltip: {
            backgroundColor: effectiveDark
              ? 'rgba(9, 13, 22, 0.94)'
              : 'rgba(255, 255, 255, 0.96)',
            titleColor: effectiveDark ? '#F8FAFC' : '#0F172A',
            bodyColor: effectiveDark ? '#E2E8F0' : '#334155',
            borderColor: effectiveDark
              ? 'rgba(139, 92, 246, 0.45)'
              : 'rgba(59, 130, 246, 0.25)',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 10,
            callbacks: {
              label(context) {
                const values = context.dataset.data as number[];
                const sum = values.reduce((acc, v) => acc + Number(v || 0), 0);
                const count = Number(context.raw || 0);
                const pct = sum > 0 ? ((count / sum) * 100).toFixed(1) : '0.0';
                return `${context.label}: ${count.toLocaleString('en-US')} ${unitLabel} (${pct}%)`;
              },
            },
          },
          datalabels: {
            display(context) {
              const values = context.dataset.data as number[];
              const total = values.reduce((s, v) => s + Number(v || 0), 0);
              const val = Number(values[context.dataIndex] || 0);
              return val > 0 && total > 0 && (val / total) * 100 >= 4;
            },
            formatter(value, context) {
              const values = context.dataset.data as number[];
              const total = values.reduce((s, v) => s + Number(v || 0), 0);
              if (!total) return '';
              return `${((Number(value) / total) * 100).toFixed(1)}%`;
            },
            color: '#ffffff',
            font: {
              weight: 'bold',
              size: isPrintMode ? 9.5 : 11,
              family: 'JetBrains Mono, monospace',
            },
            textStrokeColor: 'rgba(9, 13, 22, 0.78)',
            textStrokeWidth: 2,
            anchor: 'center',
            align: 'center',
            clamp: true,
          },
        },
      },
    });

    const handleResizeForPrint = () => {
      chartRef.current?.resize();
    };
    const printMedia =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('print')
        : null;
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) handleResizeForPrint();
    };

    window.addEventListener('beforeprint', handleResizeForPrint);
    printMedia?.addEventListener?.('change', handleMediaChange);

    return () => {
      window.removeEventListener('beforeprint', handleResizeForPrint);
      printMedia?.removeEventListener?.('change', handleMediaChange);
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, counts, theme, unitLabel, colors, usePatterns, cutout, isPrintMode, legendPosition]);

  return (
    <div className={`relative w-full ${heightClass} ${printContainerClass}`}>
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
