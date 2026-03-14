import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { APPOINTMENTS_COLLECTION } from '../constants/booking';
import { requireDb } from '../config/firebase';
import type { Appointment, AppointmentStatus, CreateAppointmentInput } from '../types/booking';
import { getBookingConfig } from './bookingConfigService';
import { hasOverlap, isBlockedDate, isWithinWorkingHours, toClockKey } from '../utils/dateTime';

function normalizeAppointment(raw: Record<string, unknown>, id: string): Appointment {
  const createdAt = raw.createdAt;
  const createdAtMs = createdAt instanceof Timestamp ? createdAt.toMillis() : Date.now();

  return {
    id,
    dateKey: String(raw.dateKey),
    startAtMs: Number(raw.startAtMs),
    endAtMs: Number(raw.endAtMs),
    serviceId: raw.serviceId as Appointment['serviceId'],
    serviceName: String(raw.serviceName),
    durationMin: Number(raw.durationMin),
    price: Number(raw.price),
    status: raw.status as Appointment['status'],
    customerName: String(raw.customerName),
    customerPhone: String(raw.customerPhone),
    createdAtMs,
  };
}

export async function getAppointmentsForDay(dateKey: string): Promise<Appointment[]> {
  const firestore = requireDb();
  const appointmentsRef = collection(firestore, APPOINTMENTS_COLLECTION);
  const dayQuery = query(appointmentsRef, where('dateKey', '==', dateKey));
  const snap = await getDocs(dayQuery);

  return snap.docs.map((docSnap) => normalizeAppointment(docSnap.data(), docSnap.id));
}

export async function getAppointmentsByDateRange(startDateKey: string, endDateKey: string): Promise<Appointment[]> {
  const firestore = requireDb();
  const appointmentsRef = collection(firestore, APPOINTMENTS_COLLECTION);
  const rangeQuery = query(
    appointmentsRef,
    where('dateKey', '>=', startDateKey),
    where('dateKey', '<=', endDateKey)
  );
  const snap = await getDocs(rangeQuery);

  return snap.docs.map((docSnap) => normalizeAppointment(docSnap.data(), docSnap.id));
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus
): Promise<void> {
  const firestore = requireDb();
  const appointmentRef = doc(firestore, APPOINTMENTS_COLLECTION, appointmentId);
  await updateDoc(appointmentRef, { status });
}

export async function createAppointment(input: CreateAppointmentInput): Promise<string> {
  const firestore = requireDb();
  const { dateKey, startAtMs, customer, service } = input;
  const endAtMs = startAtMs + service.durationMin * 60 * 1000;
  const nowMs = Date.now();

  if (startAtMs <= nowMs) {
    throw new Error('לא ניתן לקבוע תור לזמן שעבר.');
  }

  const config = await getBookingConfig();

  if (isBlockedDate(dateKey, config)) {
    throw new Error('Selected date is blocked.');
  }

  if (!isWithinWorkingHours(startAtMs, endAtMs, dateKey, config)) {
    throw new Error('Selected time is outside working hours.');
  }

  const blockedSlots = config.blockedSlotsByDate[dateKey] ?? [];
  if (blockedSlots.includes(toClockKey(startAtMs))) {
    throw new Error('Time slot was blocked by admin.');
  }

  const dayAppointments = await getAppointmentsForDay(dateKey);

  if (hasOverlap(startAtMs, endAtMs, dayAppointments)) {
    throw new Error('Time slot is no longer available.');
  }

  const appointmentsRef = collection(firestore, APPOINTMENTS_COLLECTION);
  const appointmentRef = await addDoc(appointmentsRef, {
    dateKey,
    startAtMs,
    endAtMs,
    serviceId: service.id,
    serviceName: service.name,
    durationMin: service.durationMin,
    price: service.price,
    status: 'booked',
    customerName: customer.fullName,
    customerPhone: customer.phone,
    createdAt: serverTimestamp(),
  });

  return appointmentRef.id;
}
