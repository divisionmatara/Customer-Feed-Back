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

    const isDark = theme === 'dark';
    const textColor = isDark ? '#F1F5F9' : '#1E293B';
    const tickColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark
      ? 'rgba(148, 163, 184, 0.14)'
      : 'rgba(15, 23, 42, 0.08)';

    chartRef.current = new Chart(ctx, {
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
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: horizontal ? 24 : 36,
          };
        }),
      },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: {
          padding: {
            top: horizontal ? 6 : 24,
            right: horizontal ? 34 : 8,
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
              boxWidth: 10,
              boxHeight: 10,
              padding: 14,
              font: {
                size: 11,
                weight: 'bold',
                family:
                  'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
          tooltip: {
            backgroundColor: isDark
              ? 'rgba(9, 13, 22, 0.94)'
              : 'rgba(255, 255, 255, 0.96)',
            titleColor: isDark ? '#F8FAFC' : '#0F172A',
            bodyColor: isDark ? '#E2E8F0' : '#334155',
            borderColor: isDark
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
            offset: 3,
            color: textColor,
            font: {
              size: 10,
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
              color: tickColor,
              font: {
                size: 11,
                family: horizontal
                  ? 'JetBrains Mono, monospace'
                  : 'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
          y: {
            beginAtZero: true,
            ...(!horizontal && maxValue ? { max: maxValue } : {}),
            grid: {
              display: !horizontal,
              color: gridColor,
            },
            ticks: {
              precision: decimals > 0 ? undefined : 0,
              color: tickColor,
              font: {
                size: 11,
                family: !horizontal
                  ? 'JetBrains Mono, monospace'
                  : 'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, datasets, theme, horizontal, maxValue, decimals]);

  return (
    <div className={`relative w-full ${heightClass}`}>
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
