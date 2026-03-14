import type {
  AnalyticsData,
  Appointment,
  ChartPoint,
  DashboardStats,
} from '../types/booking';
import { getAppointmentsByDateRange, getAppointmentsForDay } from './appointmentService';
import {
  fromDateKey,
  getMonthDateRange,
  getWeekDateRange,
  toDateKey,
} from '../utils/dateTime';

function isActiveStatus(status: Appointment['status']): boolean {
  return status !== 'cancelled';
}

function countByStatus(appointments: Appointment[]) {
  return appointments.reduce(
    (acc, appointment) => {
      if (appointment.status === 'booked') {
        acc.booked += 1;
      }
      if (appointment.status === 'arrived') {
        acc.arrived += 1;
      }
      if (appointment.status === 'no_show') {
        acc.noShow += 1;
      }
      if (appointment.status === 'cancelled') {
        acc.cancelled += 1;
      }
      return acc;
    },
    { booked: 0, arrived: 0, noShow: 0, cancelled: 0 }
  );
}

function buildDateKeys(days: number): string[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (days - 1 - index));
    return toDateKey(date);
  });
}

function asPercent(part: number, total: number): number {
  if (total === 0) {
    return 0;
  }
  return Math.round((part / total) * 100);
}

function buildByDayChart(appointments: Appointment[], dayKeys: string[]): ChartPoint[] {
  const counts = appointments.reduce<Record<string, number>>((acc, appointment) => {
    acc[appointment.dateKey] = (acc[appointment.dateKey] ?? 0) + 1;
    return acc;
  }, {});

  return dayKeys.map((dateKey) => ({ label: dateKey.slice(5), value: counts[dateKey] ?? 0 }));
}

function buildByHourChart(appointments: Appointment[]): ChartPoint[] {
  const hourBuckets = Array.from({ length: 24 }, () => 0);

  for (const appointment of appointments) {
    const hour = new Date(appointment.startAtMs).getHours();
    hourBuckets[hour] += 1;
  }

  return hourBuckets.map((value, hour) => ({ label: `${String(hour).padStart(2, '0')}:00`, value }));
}

function buildServiceBreakdown(appointments: Appointment[]): ChartPoint[] {
  const counts = appointments.reduce<Record<string, number>>((acc, appointment) => {
    acc[appointment.serviceName] = (acc[appointment.serviceName] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = Date.now();
  const todayKey = toDateKey(new Date());
  const week = getWeekDateRange(new Date());
  const month = getMonthDateRange(new Date());

  const [todayAppointments, weekAppointments, monthAppointments] = await Promise.all([
    getAppointmentsForDay(todayKey),
    getAppointmentsByDateRange(week.start, week.end),
    getAppointmentsByDateRange(month.start, month.end),
  ]);

  const appointmentsToday = todayAppointments.filter((appointment) =>
    isActiveStatus(appointment.status)
  ).length;

  const remainingToday = todayAppointments.filter(
    (appointment) => appointment.status === 'booked' && appointment.endAtMs >= now
  ).length;

  const appointmentsThisWeek = weekAppointments.filter((appointment) =>
    isActiveStatus(appointment.status)
  ).length;

  const appointmentsThisMonth = monthAppointments.filter((appointment) =>
    isActiveStatus(appointment.status)
  ).length;

  return {
    appointmentsToday,
    remainingToday,
    appointmentsThisWeek,
    appointmentsThisMonth,
  };
}

export async function getAnalyticsData(days = 30): Promise<AnalyticsData> {
  const safeDays = Math.max(7, Math.min(days, 180));
  const dayKeys = buildDateKeys(safeDays);

  const periodStart = dayKeys[0];
  const periodEnd = dayKeys[dayKeys.length - 1];

  const allAppointments = await getAppointmentsByDateRange(periodStart, periodEnd);
  const activeAppointments = allAppointments.filter((appointment) =>
    isActiveStatus(appointment.status)
  );

  const statusCounts = countByStatus(allAppointments);
  const total = allAppointments.length;
  const estimatedRevenue = allAppointments
    .filter((appointment) => appointment.status === 'booked' || appointment.status === 'arrived')
    .reduce((sum, appointment) => sum + appointment.price, 0);

  return {
    periodStart,
    periodEnd,
    statistics: {
      total,
      booked: statusCounts.booked,
      arrived: statusCounts.arrived,
      noShow: statusCounts.noShow,
      cancelled: statusCounts.cancelled,
      completionRate: asPercent(statusCounts.arrived, total),
      noShowRate: asPercent(statusCounts.noShow, total),
      cancellationRate: asPercent(statusCounts.cancelled, total),
      estimatedRevenue,
    },
    appointmentsByDay: buildByDayChart(activeAppointments, dayKeys),
    appointmentsByHour: buildByHourChart(activeAppointments),
    servicesBreakdown: buildServiceBreakdown(activeAppointments),
    statusBreakdown: [
      { label: 'Booked', value: statusCounts.booked },
      { label: 'Arrived', value: statusCounts.arrived },
      { label: 'No-show', value: statusCounts.noShow },
      { label: 'Cancelled', value: statusCounts.cancelled },
    ],
  };
}

export function getDateLabel(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString();
}
