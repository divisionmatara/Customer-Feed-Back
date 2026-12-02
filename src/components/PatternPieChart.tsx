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
  usePatterns = true,
  cutout = '0%',
  heightClass = 'h-[290px]',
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

    const isDark = theme === 'dark';
    const textColor = isDark ? '#E2E8F0' : '#1E293B';
    const sliceBorder = isDark ? 'rgba(9, 13, 22, 0.9)' : '#FFFFFF';
    const palette = colors && colors.length ? colors : [...RATING_COLORS];

    const sliceFills = labels.map((_, index) => {
      const baseColor = palette[index % palette.length];
      return usePatterns
        ? createPatternFill(PATTERN_TYPES[index % PATTERN_TYPES.length], baseColor)
        : baseColor;
    });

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
        animation: false,
        cutout,
        layout: {
          padding: { top: 8, bottom: 8, left: 6, right: 6 },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              padding: 10,
              boxWidth: 14,
              boxHeight: 11,
              font: {
                size: 11,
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
                  return {
                    text: `${String(label)} — ${count} (${pct}%)`,
                    fillStyle: Array.isArray(dataset.backgroundColor)
                      ? (dataset.backgroundColor[idx] as string)
                      : '#3B82F6',
                    fontColor: textColor,
                    strokeStyle: isDark ? 'rgba(255,255,255,0.28)' : '#64748B',
                    lineWidth: 1,
                    hidden: !chart.getDataVisibility(idx),
                    index: idx,
                  };
                });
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
              size: 11,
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

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, counts, theme, unitLabel, colors, usePatterns, cutout]);

  return (
    <div className={`relative w-full ${heightClass}`}>
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
