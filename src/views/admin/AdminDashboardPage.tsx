import { useEffect, useState } from 'react';
import { AdminAppointmentList } from '../../components/admin/AdminAppointmentList';
import { AdminStatsCards } from '../../components/admin/AdminStatsCards';
import { PageContainer } from '../../components/common/PageContainer';
import { getDashboardStats } from '../../services/adminService';
import { getAppointmentsForDay } from '../../services/appointmentService';
import type { Appointment, DashboardStats } from '../../types/booking';
import { toDateKey } from '../../utils/dateTime';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadStats() {
    setLoading(true);
    setError(null);

    try {
      const todayKey = toDateKey(new Date());
      const [nextStats, nextTodayAppointments] = await Promise.all([
        getDashboardStats(),
        getAppointmentsForDay(todayKey),
      ]);

      setStats(nextStats);
      setTodayAppointments(nextTodayAppointments);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'טעינת הדאשבורד נכשלה.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStats();
  }, []);

  return (
    <PageContainer
      title="דאשבורד"
      subtitle="תמונת מצב בזמן אמת"
      actions={
        <button type="button" onClick={() => void loadStats()}>
          רענון
        </button>
      }
    >
      {loading && <p className="status-line">טוען נתונים...</p>}
      {error && <p className="status-line error">{error}</p>}
      {stats && <AdminStatsCards stats={stats} />}
      {!loading && !error && (
        <>
          <h3>כל התורים של היום</h3>
          <AdminAppointmentList appointments={todayAppointments} />
        </>
      )}
    </PageContainer>
  );
}
