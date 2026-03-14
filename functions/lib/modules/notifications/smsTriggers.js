"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAppointmentRemindersDaily = exports.sendBookingConfirmationSms = void 0;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const firestore_2 = require("firebase-functions/v2/firestore");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const firebase_functions_1 = require("firebase-functions");
const sms_1 = require("./sms");
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
exports.sendBookingConfirmationSms = (0, firestore_2.onDocumentCreated)({
    document: 'appointments/{appointmentId}',
    region: 'us-central1',
}, async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
        firebase_functions_1.logger.warn('No appointment snapshot provided for confirmation SMS trigger.');
        return;
    }
    const appointment = snapshot.data();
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
    await (0, sms_1.sendSms)({
        to: appointment.customerPhone,
        body: message,
    });
});
exports.sendAppointmentRemindersDaily = (0, scheduler_1.onSchedule)({
    schedule: 'every day 09:00',
    timeZone: 'Asia/Jerusalem',
    region: 'us-central1',
}, async () => {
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
        firebase_functions_1.logger.info('No booked appointments found for reminder batch.', {
            dateKey: tomorrowKey,
        });
        return;
    }
    const sendJobs = querySnap.docs.map(async (docSnap) => {
        const appointment = docSnap.data();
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
        await (0, sms_1.sendSms)({
            to: appointment.customerPhone,
            body: message,
        });
    });
    await Promise.all(sendJobs);
    firebase_functions_1.logger.info('Reminder SMS batch completed.', {
        dateKey: tomorrowKey,
        total: querySnap.size,
    });
});
//# sourceMappingURL=smsTriggers.js.map