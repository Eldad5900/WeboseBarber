import { useMemo, useState } from 'react';
import type { AvailableDay } from '../../types/booking';

type CalendarDayPickerProps = {
  days: AvailableDay[];
  selectedDateKey: string | null;
  onSelect: (dateKey: string) => void;
};

export function CalendarDayPicker({ days, selectedDateKey, onSelect }: CalendarDayPickerProps) {
  const sortedDays = [...days].sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const selectedOrFirst = selectedDateKey ?? sortedDays[0]?.dateKey ?? '2026-01-01';

  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = new Date(`${selectedOrFirst}T00:00:00`);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const availabilityMap = useMemo(
    () => new Map(sortedDays.map((day) => [day.dateKey, day.availableCount])),
    [sortedDays]
  );

  const monthLabel = currentMonth.toLocaleDateString('he-IL', {
    month: 'long',
    year: 'numeric',
  });
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(today.getDate()).padStart(2, '0')}`;

  const firstDayIndex = currentMonth.getDay();
  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const cells = [];

  for (let i = 0; i < firstDayIndex; i += 1) {
    cells.push(<div key={`empty-${i}`} className="calendar-cell empty" />);
  }

  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      dayNumber
    );
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(dayNumber).padStart(2, '0')}`;
    const availableCount = availabilityMap.get(dateKey) ?? 0;
    const isAvailable = availableCount > 0;
    const isSelected = selectedDateKey === dateKey;
    const isToday = todayKey === dateKey;

    cells.push(
      <button
        key={dateKey}
        type="button"
        className={`calendar-cell ${isSelected ? 'selected' : ''} ${isToday ? 'is-today' : ''}`}
        disabled={!isAvailable}
        onClick={() => onSelect(dateKey)}
      >
        <span className="calendar-day-number">{dayNumber}</span>
        {isToday && <span className="calendar-day-badge">היום</span>}
        <span className="calendar-day-meta">
          {isAvailable ? `${availableCount} פנוי` : '-'}
        </span>
      </button>
    );
  }

  if (days.length === 0) {
    return <p className="status-line">לא נמצאו ימים פנויים.</p>;
  }

  return (
    <div className="calendar-widget" dir="rtl">
      <div className="calendar-head">
        <button
          type="button"
          onClick={() =>
            setCurrentMonth(
              new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
            )
          }
        >
          חודש קודם
        </button>
        <strong>{monthLabel}</strong>
        <button
          type="button"
          onClick={() =>
            setCurrentMonth(
              new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
            )
          }
        >
          חודש הבא
        </button>
      </div>

      <div className="calendar-weekdays">
        <span>א</span>
        <span>ב</span>
        <span>ג</span>
        <span>ד</span>
        <span>ה</span>
        <span>ו</span>
        <span>ש</span>
      </div>

      <div className="calendar-grid">{cells}</div>
    </div>
  );
}
