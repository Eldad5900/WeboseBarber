declare module 'firebase-functions' {
  export const logger: {
    info: (...args: unknown[]) => void;
    warn: (...args: unknown[]) => void;
    error: (...args: unknown[]) => void;
  };
}

declare module 'firebase-functions/v2/firestore' {
  export const onDocumentCreated: (...args: unknown[]) => any;
}

declare module 'firebase-functions/v2/scheduler' {
  export const onSchedule: (...args: unknown[]) => any;
}

declare module 'firebase-admin/app' {
  export const initializeApp: (...args: unknown[]) => unknown;
}

declare module 'firebase-admin/firestore' {
  export const getFirestore: (...args: unknown[]) => any;
}
