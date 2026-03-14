import type { BookingService } from '../../types/booking';

type ServiceSelectorProps = {
  services: BookingService[];
  selectedServiceId: string | null;
  onSelect: (service: BookingService) => void;
};

export function ServiceSelector({ services, selectedServiceId, onSelect }: ServiceSelectorProps) {
  return (
    <div className="stack">
      {services.map((service) => (
        <button
          key={service.id}
          type="button"
          onClick={() => onSelect(service)}
          className={service.id === selectedServiceId ? 'selected service-option' : 'service-option'}
        >
          <strong>{service.name}</strong>
          <span>{service.durationMin} דק'</span>
          <span>₪{service.price}</span>
        </button>
      ))}
    </div>
  );
}
