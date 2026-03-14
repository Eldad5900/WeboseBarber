import { doc, getDoc, setDoc } from 'firebase/firestore';
import { BOOKING_CONFIG_DOC_PATH, DEFAULT_BOOKING_CONFIG } from '../constants/booking';
import { requireDb } from '../config/firebase';
import type { BookingConfig, DateOverridesMap, WorkingDayConfig, WorkingHoursMap } from '../types/booking';
import { fromDateKey, toClockKey, toDateKey } from '../utils/dateTime';

export async function getBookingConfig(): Promise<BookingConfig> {
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);
  const configSnap = await getDoc(configRef);

  if (!configSnap.exists()) {
    await setDoc(configRef, DEFAULT_BOOKING_CONFIG);
    return DEFAULT_BOOKING_CONFIG;
  }

  const data = configSnap.data() as Partial<BookingConfig>;

  return {
    ...DEFAULT_BOOKING_CONFIG,
    ...data,
    workingHours: {
      ...DEFAULT_BOOKING_CONFIG.workingHours,
      ...(data.workingHours ?? {}),
    },
    dateOverrides: {
      ...DEFAULT_BOOKING_CONFIG.dateOverrides,
      ...(data.dateOverrides ?? {}),
    },
    blockedSlotsByDate: {
      ...DEFAULT_BOOKING_CONFIG.blockedSlotsByDate,
      ...(data.blockedSlotsByDate ?? {}),
    },
    blockedDates: data.blockedDates ?? DEFAULT_BOOKING_CONFIG.blockedDates,
  };
}

export async function updateWorkingHours(workingHours: WorkingHoursMap): Promise<void> {
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);
  await setDoc(configRef, { workingHours }, { merge: true });
}

export async function updateSlotIntervalMin(slotIntervalMin: number): Promise<void> {
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);
  await setDoc(configRef, { slotIntervalMin }, { merge: true });
}

export async function updateBlockedDates(blockedDates: string[]): Promise<void> {
  const firestore = requireDb();
  const normalized = Array.from(new Set(blockedDates.filter(Boolean))).sort();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);
  await setDoc(configRef, { blockedDates: normalized }, { merge: true });
}

export async function updateBusinessCalendarPolicy(input: {
  workOnSaturdays: boolean;
  workOnJewishHolidays: boolean;
}): Promise<void> {
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);
  await setDoc(
    configRef,
    {
      workOnSaturdays: input.workOnSaturdays,
      workOnJewishHolidays: input.workOnJewishHolidays,
    },
    { merge: true }
  );
}

export async function addBlockedDateRange(startDateKey: string, endDateKey: string): Promise<void> {
  const config = await getBookingConfig();

  const start = fromDateKey(startDateKey);
  const end = fromDateKey(endDateKey);

  if (start.getTime() > end.getTime()) {
    throw new Error('טווח תאריכים לא תקין.');
  }

  const result = new Set(config.blockedDates);
  const cursor = new Date(start);

  while (cursor.getTime() <= end.getTime()) {
    result.add(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  await updateBlockedDates(Array.from(result));
}

export async function setDateOverride(dateKey: string, override: WorkingDayConfig): Promise<void> {
  const config = await getBookingConfig();
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);

  const next: DateOverridesMap = {
    ...config.dateOverrides,
    [dateKey]: override,
  };

  await setDoc(configRef, { dateOverrides: next }, { merge: true });
}

export async function removeDateOverride(dateKey: string): Promise<void> {
  const config = await getBookingConfig();
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);

  const next: DateOverridesMap = { ...config.dateOverrides };
  delete next[dateKey];

  await setDoc(configRef, { dateOverrides: next }, { merge: true });
}

export async function blockSlotForDate(dateKey: string, startAtMs: number): Promise<void> {
  const config = await getBookingConfig();
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);
  const slotKey = toClockKey(startAtMs);

  const current = config.blockedSlotsByDate[dateKey] ?? [];
  const nextForDate = Array.from(new Set([...current, slotKey])).sort();
  const next = {
    ...config.blockedSlotsByDate,
    [dateKey]: nextForDate,
  };

  await setDoc(configRef, { blockedSlotsByDate: next }, { merge: true });
}

export async function unblockSlotForDate(dateKey: string, slotKey: string): Promise<void> {
  const config = await getBookingConfig();
  const firestore = requireDb();
  const configRef = doc(firestore, BOOKING_CONFIG_DOC_PATH);
  const current = config.blockedSlotsByDate[dateKey] ?? [];
  const nextForDate = current.filter((item) => item !== slotKey);
  const next = {
    ...config.blockedSlotsByDate,
    [dateKey]: nextForDate,
  };

  await setDoc(configRef, { blockedSlotsByDate: next }, { merge: true });
}
