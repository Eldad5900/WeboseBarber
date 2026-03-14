import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type { BookingService, BookingState, CustomerInfo } from '../../../types/booking';

type BookingAction =
  | { type: 'set_service'; payload: BookingService }
  | { type: 'set_date'; payload: string }
  | { type: 'set_slot'; payload: number }
  | { type: 'set_customer'; payload: CustomerInfo }
  | { type: 'set_phone_verified'; payload: boolean }
  | { type: 'set_appointment_id'; payload: string }
  | { type: 'reset' };

const initialState: BookingState = {
  selectedService: null,
  selectedDateKey: null,
  selectedSlotStartMs: null,
  customer: {
    fullName: '',
    phone: '',
  },
  isPhoneVerified: false,
  appointmentId: null,
};

function reducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case 'set_service':
      return {
        ...state,
        selectedService: action.payload,
        appointmentId: null,
      };
    case 'set_date':
      return {
        ...state,
        selectedDateKey: action.payload,
        selectedSlotStartMs: null,
        selectedService: null,
        appointmentId: null,
      };
    case 'set_slot':
      return {
        ...state,
        selectedSlotStartMs: action.payload,
        selectedService: null,
        appointmentId: null,
      };
    case 'set_customer':
      return {
        ...state,
        customer: action.payload,
        isPhoneVerified: false,
      };
    case 'set_phone_verified':
      return {
        ...state,
        isPhoneVerified: action.payload,
      };
    case 'set_appointment_id':
      return {
        ...state,
        appointmentId: action.payload,
      };
    case 'reset':
      return initialState;
    default:
      return state;
  }
}

type BookingContextValue = {
  state: BookingState;
  setService: (service: BookingService) => void;
  setDate: (dateKey: string) => void;
  setSlot: (startAtMs: number) => void;
  setCustomer: (customer: CustomerInfo) => void;
  setPhoneVerified: (value: boolean) => void;
  setAppointmentId: (appointmentId: string) => void;
  reset: () => void;
};

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const value = useMemo<BookingContextValue>(
    () => ({
      state,
      setService: (service) => dispatch({ type: 'set_service', payload: service }),
      setDate: (dateKey) => dispatch({ type: 'set_date', payload: dateKey }),
      setSlot: (startAtMs) => dispatch({ type: 'set_slot', payload: startAtMs }),
      setCustomer: (customer) => dispatch({ type: 'set_customer', payload: customer }),
      setPhoneVerified: (value) => dispatch({ type: 'set_phone_verified', payload: value }),
      setAppointmentId: (appointmentId) =>
        dispatch({ type: 'set_appointment_id', payload: appointmentId }),
      reset: () => dispatch({ type: 'reset' }),
    }),
    [state]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error('useBooking must be used inside BookingProvider');
  }

  return context;
}
