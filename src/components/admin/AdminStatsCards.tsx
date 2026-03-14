import type { DashboardStats } from '../../types/booking';

type AdminStatsCardsProps = {
  stats: DashboardStats;
};

export function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const items = [
    { label: 'תורים היום', value: stats.appointmentsToday },
    { label: 'נותרו היום', value: stats.remainingToday },
    { label: 'תורים השבוע', value: stats.appointmentsThisWeek },
    { label: 'תורים החודש', value: stats.appointmentsThisMonth },
  ];

  return (
    <div className="stats-grid">
      {items.map((item) => (
        <div key={item.label} className="section-card metric-card">
          <p>{item.label}</p>
          <h3>{item.value}</h3>
        </div>
      ))}
    </div>
  );
}
