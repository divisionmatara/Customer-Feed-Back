import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
} from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

interface TrendBarChartProps {
  labels: string[];
  values: number[];
  datasetLabel: string;
  barColor?: string;
  ariaLabel: string;
}

export function TrendBarChart({
  labels,
  values,
  datasetLabel,
  barColor = '#1E40AF',
  ariaLabel,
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
            maxBarThickness: 40,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { display: false },
          datalabels: {
            display(context) {
              const values = context.dataset.data as number[];
              return Number(values[context.dataIndex] || 0) > 0;
            },
            anchor: 'end',
            align: 'top',
            offset: 2,
            color: '#334155',
            font: {
              size: 11,
              weight: 'bold',
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: '#475569',
              font: { size: 11, family: 'Plus Jakarta Sans, Noto Sans Sinhala, sans-serif' },
            },
          },
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
              color: '#64748B',
              font: { size: 11 },
            },
            grid: {
              color: '#E2E8F0',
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
  }, [labels, values, datasetLabel, barColor]);

  return (
    <div className="relative w-full h-[260px]">
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
