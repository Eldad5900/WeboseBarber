import type { AppointmentStatistics } from '../../types/booking';

type AdminKpiCardsProps = {
  statistics: AppointmentStatistics;
};

export function AdminKpiCards({ statistics }: AdminKpiCardsProps) {
  const cards = [
    { label: 'סה"כ תורים', value: statistics.total },
    { label: 'הגיעו', value: statistics.arrived },
    { label: 'מוזמנים', value: statistics.booked },
    { label: 'לא הגיעו', value: statistics.noShow },
    { label: 'בוטלו', value: statistics.cancelled },
    { label: 'אחוז הגעה', value: `${statistics.completionRate}%` },
    { label: 'אחוז No-show', value: `${statistics.noShowRate}%` },
    { label: 'אחוז ביטולים', value: `${statistics.cancellationRate}%` },
    { label: 'הכנסה משוערת', value: `₪${statistics.estimatedRevenue}` },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div key={card.label} className="section-card metric-card">
          <p>{card.label}</p>
          <h3>{card.value}</h3>
        </div>
      ))}
    </div>
  );
}
