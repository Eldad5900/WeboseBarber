import type { ChartPoint } from '../../types/booking';

type BarChartProps = {
  title: string;
  points: ChartPoint[];
  maxBars?: number;
};

export function BarChart({ title, points, maxBars = 16 }: BarChartProps) {
  const sliced = points.slice(-maxBars);
  const maxValue = Math.max(1, ...sliced.map((point) => point.value));

  return (
    <div className="section-card">
      <h3>{title}</h3>
      <div className="bar-chart">
        {sliced.map((point) => (
          <div key={`${point.label}-${point.value}`} className="bar-item" title={`${point.label}: ${point.value}`}>
            <div
              className="bar-fill"
              style={{ height: `${Math.max(6, Math.round((point.value / maxValue) * 100))}%` }}
            />
            <span className="bar-label">{point.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
