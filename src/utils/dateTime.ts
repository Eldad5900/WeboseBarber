import type { Appointment, BookingConfig, TimeSlot } from '../types/booking';

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function parseClockToMinutes(value: string): number {
  const [hh, mm] = value.split(':').map(Number);
  return hh * 60 + mm;
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function formatTimeLabel(ms: number): string {
  return new Date(ms).toLocaleTimeString('he-IL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function toClockKey(ms: number): string {
  const date = new Date(ms);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function isBlockedDate(dateKey: string, config: BookingConfig): boolean {
  return config.blockedDates.includes(dateKey);
}

function getHebrewMonthDay(dateKey: string): { month: string; day: number } {
  const date = fromDateKey(dateKey);
  const parts = new Intl.DateTimeFormat('en-u-ca-hebrew', {
    month: 'long',
    day: 'numeric',
  }).formatToParts(date);

  const month = parts.find((part) => part.type === 'month')?.value.toLowerCase() ?? '';
  const day = Number(parts.find((part) => part.type === 'day')?.value ?? '0');

  return { month, day };
}

export function isJewishHoliday(dateKey: string): boolean {
  const { month, day } = getHebrewMonthDay(dateKey);

  const isTishri = month.startsWith('tish');
  const isNisan = month.startsWith('nis');
  const isSivan = month.startsWith('siv');

  if (isTishri && [1, 2, 10, 15, 16, 22, 23].includes(day)) {
    return true;
  }

  if (isNisan && [15, 16, 21, 22].includes(day)) {
    return true;
  }

  if (isSivan && [6, 7].includes(day)) {
    return true;
  }

  return false;
}

export function isBusinessClosedDate(dateKey: string, config: BookingConfig): boolean {
  if (isBlockedDate(dateKey, config)) {
    return true;
  }

  const dayDate = fromDateKey(dateKey);
  const weekday = dayDate.getDay();

  if (!config.workOnSaturdays && weekday === 6) {
    return true;
  }

  if (!config.workOnJewishHolidays && isJewishHoliday(dateKey)) {
    return true;
  }

  return false;
}

export function isWithinWorkingHours(startAtMs: number, endAtMs: number, dateKey: string, config: BookingConfig): boolean {
  if (isBusinessClosedDate(dateKey, config)) {
    return false;
  }

  const dayDate = fromDateKey(dateKey);
  const weekday = dayDate.getDay();
  const dayConfig = config.dateOverrides[dateKey] ?? config.workingHours[weekday];

  if (!dayConfig || !dayConfig.isOpen) {
    return false;
  }

  const startMinutes = parseClockToMinutes(dayConfig.start);
  const endMinutes = parseClockToMinutes(dayConfig.end);

  const start = new Date(startAtMs);
  const end = new Date(endAtMs);
  const startCurrentMinutes = start.getHours() * 60 + start.getMinutes();
  const endCurrentMinutes = end.getHours() * 60 + end.getMinutes();

  return startCurrentMinutes >= startMinutes && endCurrentMinutes <= endMinutes;
}

export function hasOverlap(startAtMs: number, endAtMs: number, appointments: Appointment[]): boolean {
  return appointments
    .filter((appointment) => appointment.status !== 'cancelled')
    .some((appointment) => startAtMs < appointment.endAtMs && endAtMs > appointment.startAtMs);
}

export function buildTimeSlotsForDay(params: {
  dateKey: string;
  durationMin: number;
  config: BookingConfig;
  dayAppointments: Appointment[];
}): TimeSlot[] {
  const { dateKey, durationMin, config, dayAppointments } = params;
  const dayDate = fromDateKey(dateKey);
  const weekday = dayDate.getDay();
  const dayConfig = config.dateOverrides[dateKey] ?? config.workingHours[weekday];

  if (!dayConfig || !dayConfig.isOpen || isBusinessClosedDate(dateKey, config)) {
    return [];
  }

  const openMinutes = parseClockToMinutes(dayConfig.start);
  const closeMinutes = parseClockToMinutes(dayConfig.end);

  const dayStart = new Date(dayDate);
  dayStart.setHours(0, 0, 0, 0);
  const blockedClockKeys = config.blockedSlotsByDate[dateKey] ?? [];
  const todayKey = toDateKey(new Date());
  const nowMs = Date.now();

  const slots: TimeSlot[] = [];
  for (let currentMin = openMinutes; currentMin + durationMin <= closeMinutes; currentMin += config.slotIntervalMin) {
    const slotStart = new Date(dayStart);
    slotStart.setMinutes(currentMin, 0, 0);

    const slotEnd = addMinutes(slotStart, durationMin);
    const startAtMs = slotStart.getTime();
    const endAtMs = slotEnd.getTime();
    const isBlockedByAdmin = blockedClockKeys.includes(toClockKey(startAtMs));
    const isPastTodaySlot = dateKey === todayKey && startAtMs <= nowMs;

    if (isBlockedByAdmin || isPastTodaySlot) {
      continue;
    }

    if (hasOverlap(startAtMs, endAtMs, dayAppointments)) {
      continue;
    }

    slots.push({
      startAtMs,
      endAtMs,
      label: formatTimeLabel(startAtMs),
    });
  }

  return slots;
}

export function buildDateWindow(config: BookingConfig): string[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: config.advanceDays }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    return toDateKey(date);
  }).filter((dateKey) => !isBusinessClosedDate(dateKey, config));
}

export function getWeekDateRange(baseDate = new Date()): { start: string; end: string } {
  const day = baseDate.getDay();
  const weekStart = new Date(baseDate);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(baseDate.getDate() - day);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  return { start: toDateKey(weekStart), end: toDateKey(weekEnd) };
}

export function getMonthDateRange(baseDate = new Date()): { start: string; end: string } {
  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
  const end = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0);
  return { start: toDateKey(start), end: toDateKey(end) };
}
