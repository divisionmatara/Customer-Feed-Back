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
  ariaLabel: string;
  theme?: ThemeMode;
}

export function TrendBarChart({
  labels,
  values,
  datasetLabel,
  barColor = '#0284C7',
  ariaLabel,
  theme = 'light',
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
    const labelColor = isDark ? '#E2E8F0' : '#334155';
    const tickColor = isDark ? '#94A3B8' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.08)';

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: datasetLabel,
            data: values,
            backgroundColor: barColor,
            borderRadius: 6,
            maxBarThickness: 38,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: {
          padding: { top: 20 },
        },
        plugins: {
          legend: { display: false },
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
                family: 'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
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
  }, [labels, values, datasetLabel, barColor, theme]);

  return (
    <div className="relative w-full h-[260px]">
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
