import type { TimeSlot } from '../../types/booking';

type TimeSlotPickerProps = {
  slots: TimeSlot[];
  selectedSlotStartMs: number | null;
  onSelect: (startAtMs: number) => void;
};

export function TimeSlotPicker({ slots, selectedSlotStartMs, onSelect }: TimeSlotPickerProps) {
  if (slots.length === 0) {
    return <p className="status-line">לא נמצאו שעות פנויות בתאריך זה.</p>;
  }

  return (
    <div className="stack slot-grid">
      {slots.map((slot) => (
        <button
          key={slot.startAtMs}
          type="button"
          onClick={() => onSelect(slot.startAtMs)}
          className={slot.startAtMs === selectedSlotStartMs ? 'selected slot-option' : 'slot-option'}
        >
          {slot.label}
        </button>
      ))}
    </div>
  );
}
