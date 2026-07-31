import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  addMonths,
  getCalendarDays,
  getMonthLabel,
  isWithinRange,
  parseDateKey,
  toDateKey,
} from "../utils/date";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export default function CalendarGrid({
  month,
  onMonthChange,
  startDate,
  endDate,
  selectedDates = [],
  onDateClick,
  availability = {},
  totalMembers = 0,
  resultMode = false,
  confirmedDate,
}) {
  const days = getCalendarDays(month);
  const minMonth = new Date(
    parseDateKey(startDate).getFullYear(),
    parseDateKey(startDate).getMonth(),
    1,
  );
  const maxMonth = new Date(
    parseDateKey(endDate).getFullYear(),
    parseDateKey(endDate).getMonth(),
    1,
  );
  const canMovePrevious = month > minMonth;
  const canMoveNext = month < maxMonth;

  const getHeatLevel = (count) => {
    if (!count || !totalMembers) return 0;
    const ratio = count / totalMembers;
    if (ratio >= 0.7) return 3;
    if (ratio >= 0.4) return 2;
    return 1;
  };

  return (
    <section className={`calendar-card ${resultMode ? "calendar-card--result" : ""}`}>
      <header className="calendar-card__header">
        <button
          type="button"
          aria-label="이전 달"
          disabled={!canMovePrevious}
          onClick={() => onMonthChange(addMonths(month, -1))}
        >
          <ChevronLeft size={19} />
        </button>
        <strong>{getMonthLabel(month)}</strong>
        <button
          type="button"
          aria-label="다음 달"
          disabled={!canMoveNext}
          onClick={() => onMonthChange(addMonths(month, 1))}
        >
          <ChevronRight size={19} />
        </button>
      </header>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>

      <div className="calendar-days">
        {days.map(({ date, currentMonth }) => {
          const dateKey = toDateKey(date);
          const inRange = isWithinRange(dateKey, startDate, endDate);
          const selected = selectedDates.includes(dateKey);
          const count = availability[dateKey]?.length ?? 0;
          const heat = getHeatLevel(count);
          const isConfirmed = confirmedDate === dateKey;

          return (
            <button
              className={[
                "calendar-day",
                currentMonth ? "" : "is-outside",
                !inRange ? "is-disabled" : "",
                selected ? "is-selected" : "",
                resultMode ? `heat-${heat}` : "",
                isConfirmed ? "is-confirmed" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              type="button"
              disabled={!inRange || !currentMonth}
              key={dateKey}
              onClick={() => onDateClick?.(dateKey)}
              aria-pressed={selected}
              aria-label={`${date.getMonth() + 1}월 ${date.getDate()}일${
                resultMode ? `, ${count}명 가능` : selected ? ", 선택됨" : ""
              }`}
            >
              <span>{date.getDate()}</span>
              {resultMode && inRange && currentMonth && count > 0 && (
                <small>{count}명</small>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
