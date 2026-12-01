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

  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2;

  if (type === 'diagonal') {
    ctx.beginPath();
    ctx.moveTo(-4, 18);
    ctx.lineTo(18, -4);
    ctx.moveTo(5, 22);
    ctx.lineTo(22, 5);
    ctx.stroke();
  } else if (type === 'dots') {
    ctx.beginPath();
    ctx.arc(5, 5, 2, 0, Math.PI * 2);
    ctx.arc(14, 14, 2, 0, Math.PI * 2);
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
  theme = 'light',
  unitLabel = 'responses',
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
    const textColor = isDark ? '#E2E8F0' : '#334155';
    const sliceBorder = isDark ? '#0B1126' : '#FFFFFF';

    const patternFills = labels.map((_, index) =>
      createPatternFill(
        PATTERN_TYPES[index % PATTERN_TYPES.length],
        RATING_COLORS[index % RATING_COLORS.length]
      )
    );

    chartRef.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            data: counts,
            backgroundColor: patternFills,
            borderColor: sliceBorder,
            borderWidth: 2,
            hoverOffset: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: {
          padding: { top: 8, bottom: 8, left: 6, right: 6 },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              padding: 10,
              boxWidth: 16,
              boxHeight: 12,
              font: {
                size: 11,
                family: 'Public Sans, Noto Sans Sinhala, Noto Sans Tamil, sans-serif',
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
                      : '#1D4ED8',
                    fontColor: textColor,
                    strokeStyle: isDark ? '#94A3B8' : '#64748B',
                    lineWidth: 1,
                    hidden: !chart.getDataVisibility(idx),
                    index: idx,
                  };
                });
              },
            },
          },
          tooltip: {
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
              return val > 0 && total > 0;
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
            },
            textStrokeColor: 'rgba(15, 23, 42, 0.8)',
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
  }, [labels, counts, theme, unitLabel]);

  return (
    <div className="relative w-full h-[290px]">
      <canvas ref={canvasRef} aria-label={ariaLabel} />
    </div>
  );
}
