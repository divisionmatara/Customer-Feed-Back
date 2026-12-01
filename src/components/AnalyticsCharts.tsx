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
  }>;
  ariaLabel: string;
  theme: ThemeMode;
  horizontal?: boolean;
  maxValue?: number;
  decimals?: number;
  heightClass?: string;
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
    const textColor = isDark ? '#E2E8F0' : '#1E293B';
    const tickColor = isDark ? '#94A3B8' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.08)';

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: datasets.map((ds) => ({
          label: ds.label,
          data: ds.data,
          backgroundColor: ds.color,
          borderRadius: 6,
          maxBarThickness: horizontal ? 24 : 34,
        })),
      },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: {
          padding: {
            top: horizontal ? 4 : 22,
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
              boxWidth: 12,
              boxHeight: 12,
              padding: 14,
              font: {
                size: 11,
                family: 'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
          tooltip: {
            callbacks: {
              label(context) {
                const raw = Number(context.raw || 0);
                const valText =
                  decimals > 0 ? raw.toFixed(decimals) : raw.toLocaleString('en-US');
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
