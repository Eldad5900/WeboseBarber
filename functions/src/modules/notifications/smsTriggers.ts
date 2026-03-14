import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { logger } from 'firebase-functions';
import { sendSms } from './sms';

initializeApp();

const db = getFirestore();

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const sendBookingConfirmationSms = onDocumentCreated(
  {
    document: 'appointments/{appointmentId}',
    region: 'us-central1',
  },
  async (event: any) => {
    const snapshot = event.data;

    if (!snapshot) {
      logger.warn('No appointment snapshot provided for confirmation SMS trigger.');
      return;
    }

    const appointment = snapshot.data() as {
      customerPhone?: string;
      customerName?: string;
      serviceName?: string;
      dateKey?: string;
      startAtMs?: number;
      status?: string;
    };

    if (!appointment.customerPhone || appointment.status !== 'booked') {
      return;
    }

    const startLabel = appointment.startAtMs
      ? new Date(appointment.startAtMs).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '-';

    const message = [
      `Hi ${appointment.customerName ?? ''}, your booking is confirmed.`,
      `Service: ${appointment.serviceName ?? '-'}.`,
      `Date: ${appointment.dateKey ?? '-'} at ${startLabel}.`,
    ].join(' ');

    await sendSms({
      to: appointment.customerPhone,
      body: message,
    });
  }
);

export const sendAppointmentRemindersDaily = onSchedule(
  {
    schedule: 'every day 09:00',
    timeZone: 'Asia/Jerusalem',
    region: 'us-central1',
  },
  async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const tomorrowKey = toDateKey(tomorrow);

    const querySnap = await db
      .collection('appointments')
      .where('dateKey', '==', tomorrowKey)
      .where('status', '==', 'booked')
      .get();

    if (querySnap.empty) {
      logger.info('No booked appointments found for reminder batch.', {
        dateKey: tomorrowKey,
      });
      return;
    }

    const sendJobs = querySnap.docs.map(async (docSnap: any) => {
      const appointment = docSnap.data() as {
        customerPhone?: string;
        customerName?: string;
        serviceName?: string;
        startAtMs?: number;
      };

      if (!appointment.customerPhone) {
        return;
      }

      const startLabel = appointment.startAtMs
        ? new Date(appointment.startAtMs).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        : '-';

      const message = [
        `Reminder for tomorrow, ${appointment.customerName ?? ''}.`,
        `Service: ${appointment.serviceName ?? '-'}.`,
        `Time: ${startLabel}.`,
      ].join(' ');

      await sendSms({
        to: appointment.customerPhone,
        body: message,
      });
    });

    await Promise.all(sendJobs);

    logger.info('Reminder SMS batch completed.', {
      dateKey: tomorrowKey,
      total: querySnap.size,
    });
  }
);
