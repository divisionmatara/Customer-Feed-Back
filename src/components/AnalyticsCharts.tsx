import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { ThemeMode } from '../types/feedback';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
  ChartDataLabels
);

interface GroupedBarChartProps {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    color: string;
    gradientTo?: string;
    perBarColors?: string[];
  }>;
  ariaLabel: string;
  theme: ThemeMode;
  horizontal?: boolean;
  maxValue?: number;
  decimals?: number;
  heightClass?: string;
  printContainerClass?: string;
  isPrintMode?: boolean;
}

function makeBarGradient(
  ctx: CanvasRenderingContext2D,
  fromColor: string,
  toColor: string,
  horizontal: boolean
): CanvasGradient {
  const gradient = horizontal
    ? ctx.createLinearGradient(0, 0, 420, 0)
    : ctx.createLinearGradient(0, 0, 0, 280);
  gradient.addColorStop(0, fromColor);
  gradient.addColorStop(1, toColor);
  return gradient;
}

export function GroupedBarChart({
  labels,
  datasets,
  ariaLabel,
  theme,
  horizontal = false,
  maxValue,
  decimals = 0,
  heightClass = 'h-[300px]',
  printContainerClass = 'print-chart-box-sm',
  isPrintMode = false,
}: GroupedBarChartProps) {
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
    const textColor = effectiveDark ? '#F1F5F9' : '#0F172A';
    const tickColor = effectiveDark ? '#CBD5E1' : '#334155';
    const gridColor = effectiveDark
      ? 'rgba(148, 163, 184, 0.14)'
      : 'rgba(15, 23, 42, 0.12)';

    const totalBars = labels.length * Math.max(1, datasets.length);
    const isDenseVertical = !horizontal && (labels.length > 6 || totalBars > 10);
    const isVeryDenseVertical = !horizontal && totalBars > 12;
    const verticalMax =
      !horizontal && maxValue === 5
        ? isVeryDenseVertical
          ? 6.65
          : 5.75
        : maxValue;

    const splitCategoryLabel = (raw: string): string | string[] => {
      if (raw.length <= 12 || !raw.includes(' ')) return raw;
      const mid = Math.floor(raw.length / 2);
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < raw.length; i++) {
        if (raw[i] === ' ') {
          const dist = Math.abs(i - mid);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        }
      }
      if (bestIdx <= 0) return raw;
      return [raw.slice(0, bestIdx), raw.slice(bestIdx + 1)];
    };

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: datasets.map((ds) => {
          const background = ds.perBarColors
            ? ds.perBarColors
            : ds.gradientTo
            ? makeBarGradient(ctx, ds.color, ds.gradientTo, horizontal)
            : ds.color;

          return {
            label: ds.label,
            data: ds.data,
            backgroundColor: background,
            borderColor: ds.perBarColors
              ? ds.perBarColors
              : ds.color,
            borderWidth: 1,
            borderRadius: isPrintMode ? 4 : 8,
            borderSkipped: false,
            maxBarThickness: horizontal ? (isPrintMode ? 18 : 24) : isPrintMode ? 26 : 36,
          };
        }),
      },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: isPrintMode ? 2.5 : undefined,
        animation: false,
        layout: {
          padding: {
            top: horizontal ? 4 : isPrintMode ? 10 : 14,
            right: horizontal ? 32 : 8,
          },
        },
        plugins: {
          legend: {
            display: datasets.length > 1,
            position: 'top',
            align: 'end',
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: isPrintMode ? 8 : 10,
              boxHeight: isPrintMode ? 8 : 10,
              padding: isPrintMode ? 8 : 14,
              font: {
                size: isPrintMode ? 9.5 : 11,
                weight: 'bold',
                family:
                  'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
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
              ? 'rgba(96, 165, 250, 0.4)'
              : 'rgba(59, 130, 246, 0.25)',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 10,
            callbacks: {
              label(context) {
                const raw = Number(context.raw || 0);
                const valText =
                  decimals > 0
                    ? raw.toFixed(decimals)
                    : raw.toLocaleString('en-US');
                return `${context.dataset.label}: ${valText}`;
              },
            },
          },
          datalabels: {
            display(context) {
              const vals = context.dataset.data as number[];
              return Number(vals[context.dataIndex] || 0) > 0;
            },
            formatter(value) {
              const num = Number(value || 0);
              return decimals > 0 ? num.toFixed(decimals) : String(num);
            },
            anchor: 'end',
            align: horizontal ? 'right' : 'top',
            rotation: isVeryDenseVertical ? -90 : isDenseVertical ? -45 : 0,
            offset: isVeryDenseVertical ? 3 : isPrintMode ? 2 : 3,
            color: textColor,
            font: {
              size: isPrintMode
                ? isVeryDenseVertical
                  ? 7
                  : 8.5
                : isVeryDenseVertical
                ? 8.5
                : 10,
              weight: 'bold',
              family: 'JetBrains Mono, monospace',
            },
          },
        },
        scales: {
          x: {
            beginAtZero: true,
            ...(horizontal && maxValue ? { max: maxValue } : {}),
            grid: {
              display: horizontal,
              color: gridColor,
            },
            ticks: {
              precision: decimals > 0 ? undefined : 0,
              autoSkip: horizontal ? true : false,
              maxRotation: !horizontal && labels.length > 5 ? 35 : 0,
              minRotation: 0,
              ...(!horizontal && labels.length <= 6
                ? {
                    callback(_val: string | number, idx: number) {
                      return splitCategoryLabel(labels[idx] ?? '');
                    },
                  }
                : {}),
              color: tickColor,
              font: {
                size: isPrintMode ? (isDenseVertical ? 8 : 8.5) : isDenseVertical ? 9.5 : 10.5,
                family: horizontal
                  ? 'JetBrains Mono, monospace'
                  : 'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
          y: {
            beginAtZero: true,
            ...(verticalMax ? { max: verticalMax } : {}),
            ...(!horizontal && !verticalMax ? { grace: '14%' } : {}),
            grid: {
              display: !horizontal,
              color: gridColor,
            },
            ticks: {
              precision: decimals > 0 ? undefined : 0,
              ...(!horizontal && maxValue === 5
                ? {
                    stepSize: 1,
                    callback(value: string | number) {
                      return Number(value) <= 5 ? value : '';
                    },
                  }
                : {}),
              color: tickColor,
              font: {
                size: isPrintMode ? 9 : 11,
                family: !horizontal
                  ? 'JetBrains Mono, monospace'
                  : 'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
        },
      },
    });

    chartRef.current = chart;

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
  }, [labels, datasets, theme, horizontal, maxValue, decimals, isPrintMode]);

  return (
    <div className={`relative w-full ${heightClass} ${printContainerClass}`}>
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
