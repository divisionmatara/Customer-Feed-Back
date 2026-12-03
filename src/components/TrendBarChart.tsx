import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { ThemeMode } from '../types/feedback';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, ChartDataLabels);

interface TrendBarChartProps {
  labels: string[];
  values: number[];
  datasetLabel: string;
  barColor?: string;
  barColorEnd?: string;
  ariaLabel: string;
  theme?: ThemeMode;
  heightClass?: string;
  printContainerClass?: string;
  isPrintMode?: boolean;
}

export function TrendBarChart({
  labels,
  values,
  datasetLabel,
  barColor = '#38BDF8',
  barColorEnd = '#6366F1',
  ariaLabel,
  theme = 'dark',
  heightClass = 'h-[260px]',
  printContainerClass = 'print-trend-box-sm',
  isPrintMode = false,
}: TrendBarChartProps) {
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
    const labelColor = effectiveDark ? '#F1F5F9' : '#0F172A';
    const tickColor = effectiveDark ? '#CBD5E1' : '#334155';
    const gridColor = effectiveDark
      ? 'rgba(148, 163, 184, 0.14)'
      : 'rgba(15, 23, 42, 0.12)';

    const gradient = ctx.createLinearGradient(0, 0, 0, 260);
    gradient.addColorStop(0, barColor);
    gradient.addColorStop(1, barColorEnd);

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: datasetLabel,
            data: values,
            backgroundColor: gradient,
            borderColor: barColor,
            borderWidth: 1,
            borderRadius: isPrintMode ? 5 : 8,
            borderSkipped: false,
            maxBarThickness: isPrintMode ? 28 : 38,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: isPrintMode ? 2.5 : undefined,
        animation: false,
        layout: {
          padding: { top: isPrintMode ? 18 : 22 },
        },
        plugins: {
          legend: { display: false },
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
          },
          datalabels: {
            display(context) {
              const vals = context.dataset.data as number[];
              return Number(vals[context.dataIndex] || 0) > 0;
            },
            anchor: 'end',
            align: 'top',
            offset: 2,
            color: labelColor,
            font: {
              size: isPrintMode ? 9.5 : 11,
              weight: 'bold',
              family: 'JetBrains Mono, monospace',
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: tickColor,
              font: {
                size: isPrintMode ? 9 : 11,
                family:
                  'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
          y: {
            beginAtZero: true,
            grace: '14%',
            ticks: {
              precision: 0,
              color: tickColor,
              font: { size: isPrintMode ? 9 : 11, family: 'JetBrains Mono, monospace' },
            },
            grid: {
              color: gridColor,
            },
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
  }, [labels, values, datasetLabel, barColor, barColorEnd, theme, isPrintMode]);

  return (
    <div className={`relative w-full ${heightClass} ${printContainerClass}`}>
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
