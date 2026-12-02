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
}

export function TrendBarChart({
  labels,
  values,
  datasetLabel,
  barColor = '#38BDF8',
  barColorEnd = '#6366F1',
  ariaLabel,
  theme = 'dark',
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

    const isDark = theme === 'dark';
    const labelColor = isDark ? '#F1F5F9' : '#1E293B';
    const tickColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark
      ? 'rgba(148, 163, 184, 0.14)'
      : 'rgba(15, 23, 42, 0.08)';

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
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 38,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: {
          padding: { top: 22 },
        },
        plugins: {
          legend: { display: false },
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
              size: 11,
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
                size: 11,
                family:
                  'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
              },
            },
          },
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
              color: tickColor,
              font: { size: 11, family: 'JetBrains Mono, monospace' },
            },
            grid: {
              color: gridColor,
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
  }, [labels, values, datasetLabel, barColor, barColorEnd, theme]);

  return (
    <div className="relative w-full h-[260px]">
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
