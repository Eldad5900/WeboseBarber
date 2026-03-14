# Firebase Setup (Webose Barber)

## 1. Install Firebase CLI

```bash
npm i -g firebase-tools
firebase login
```

## 2. Use the project

```bash
firebase use webose-barber
```

## 3. Deploy Rules + Indexes

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only storage
```

## 4. Deploy Functions (SMS examples)

```bash
firebase deploy --only functions
```

## 5. Seed default booking config document

Create Firestore document:
- Collection: `bookingConfig`
- Document ID: `default`

Example payload:

```json
{
  "slotIntervalMin": 15,
  "advanceDays": 30,
  "blockedDates": [],
  "dateOverrides": {},
  "workOnSaturdays": false,
  "workOnJewishHolidays": false,
  "workingHours": {
    "0": { "isOpen": false, "start": "09:00", "end": "18:00" },
    "1": { "isOpen": true, "start": "09:00", "end": "18:00" },
    "2": { "isOpen": true, "start": "09:00", "end": "18:00" },
    "3": { "isOpen": true, "start": "09:00", "end": "18:00" },
    "4": { "isOpen": true, "start": "09:00", "end": "18:00" },
    "5": { "isOpen": true, "start": "09:00", "end": "18:00" },
    "6": { "isOpen": true, "start": "09:00", "end": "15:00" }
  }
}
```

## 6. Set admin custom claim (for admin panel writes)

Use Admin SDK script/Cloud Function to set claim `admin: true` on your admin user.

Until this claim exists, admin-only operations (status updates/settings/contact read) will be blocked by rules.

## 7. Important privacy note

Current rules allow public read on `appointments` because availability is currently calculated client-side.

Recommended hardening:
1. Move availability calculation to Cloud Functions.
2. Change `appointments` read rule to `isAdmin()`.
