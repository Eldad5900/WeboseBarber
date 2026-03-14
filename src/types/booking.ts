export type ServiceId = 'beard' | 'haircut' | 'haircut_beard';

export type BookingService = {
  id: ServiceId;
  name: string;
  price: number;
  durationMin: number;
};

export type CustomerInfo = {
  fullName: string;
  phone: string;
};

export type WorkingDayConfig = {
  isOpen: boolean;
  start: string;
  end: string;
};

export type WorkingHoursMap = Record<number, WorkingDayConfig>;
export type DateOverridesMap = Record<string, WorkingDayConfig>;
export type BlockedSlotsByDateMap = Record<string, string[]>;

export type BookingConfig = {
  slotIntervalMin: number;
  workingHours: WorkingHoursMap;
  dateOverrides: DateOverridesMap;
  blockedSlotsByDate: BlockedSlotsByDateMap;
  blockedDates: string[];
  workOnSaturdays: boolean;
  workOnJewishHolidays: boolean;
  advanceDays: number;
};

export type AppointmentStatus = 'booked' | 'cancelled' | 'arrived' | 'no_show';

export type Appointment = {
  id: string;
  dateKey: string;
  startAtMs: number;
  endAtMs: number;
  serviceId: ServiceId;
  serviceName: string;
  durationMin: number;
  price: number;
  status: AppointmentStatus;
  customerName: string;
  customerPhone: string;
  createdAtMs: number;
};

export type CreateAppointmentInput = {
  dateKey: string;
  startAtMs: number;
  service: BookingService;
  customer: CustomerInfo;
};

export type AvailableDay = {
  dateKey: string;
  availableCount: number;
};

export type TimeSlot = {
  startAtMs: number;
  endAtMs: number;
  label: string;
};

export type BookingState = {
  selectedService: BookingService | null;
  selectedDateKey: string | null;
  selectedSlotStartMs: number | null;
  customer: CustomerInfo;
  isPhoneVerified: boolean;
  appointmentId: string | null;
};

export type DashboardStats = {
  appointmentsToday: number;
  remainingToday: number;
  appointmentsThisWeek: number;
  appointmentsThisMonth: number;
};

export type ChartPoint = {
  label: string;
  value: number;
};

export type AppointmentStatistics = {
  total: number;
  booked: number;
  arrived: number;
  noShow: number;
  cancelled: number;
  completionRate: number;
  noShowRate: number;
  cancellationRate: number;
  estimatedRevenue: number;
};

export type AnalyticsData = {
  periodStart: string;
  periodEnd: string;
  statistics: AppointmentStatistics;
  appointmentsByDay: ChartPoint[];
  appointmentsByHour: ChartPoint[];
  servicesBreakdown: ChartPoint[];
  statusBreakdown: ChartPoint[];
};
