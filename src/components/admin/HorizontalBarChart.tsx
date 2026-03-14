import type { ChartPoint } from '../../types/booking';

type HorizontalBarChartProps = {
  title: string;
  points: ChartPoint[];
};

export function HorizontalBarChart({ title, points }: HorizontalBarChartProps) {
  const maxValue = Math.max(1, ...points.map((point) => point.value));

  return (
    <div className="section-card">
      <h3>{title}</h3>
      <div className="stack">
        {points.map((point) => (
          <div key={`${point.label}-${point.value}`}>
            <div className="row-between">
              <span>{point.label}</span>
              <strong>{point.value}</strong>
            </div>
            <div className="hbar-track">
              <div
                className="hbar-fill"
                style={{ width: `${Math.round((point.value / maxValue) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
