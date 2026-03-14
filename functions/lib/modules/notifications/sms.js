"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSms = sendSms;
const firebase_functions_1 = require("firebase-functions");
async function sendSms(payload) {
    const { to, body } = payload;
    if (!to || !body) {
        throw new Error('SMS payload is missing required fields.');
    }
    // TODO: Integrate your external SMS provider SDK/API here (Twilio, MessageBird, etc.).
    // TODO: Load provider credentials from Firebase Functions config or Secret Manager.
    // TODO: Replace this log with an actual provider call.
    firebase_functions_1.logger.info('SMS provider placeholder call', { to, body });
}
//# sourceMappingURL=sms.js.map