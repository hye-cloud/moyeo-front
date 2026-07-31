const pad = (value) => String(value).padStart(2, "0");

/**
 * Date 객체를 YYYY-MM-DD 형식으로 변환
 */
export const toDateKey = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "";
  }

  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-");
};

/**
 * YYYY-MM-DD 문자열을 로컬 Date 객체로 변환
 */
export const parseDateKey = (dateKey) => {
  if (typeof dateKey !== "string") {
    return null;
  }

  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return null;
  }

  const [, yearText, monthText, dayText] = match;

  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);

  const date = new Date(year, month - 1, day);

  // 2026-02-31 같은 잘못된 날짜 방지
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

/**
 * YYYY-MM-DD를 "7월 31일" 형태로 변환
 *
 * formatDate("2026-07-31")
 * formatDate("2026-07-31", { weekday: true })
 */
export const formatDate = (dateKey, options = {}) => {
  const date = parseDateKey(dateKey);

  if (!date) {
    return "";
  }

  const {
    weekday = false,
    year = false,
    ...formatterOptions
  } = options;

  return new Intl.DateTimeFormat("ko-KR", {
    year: year ? "numeric" : undefined,
    month: "long",
    day: "numeric",
    weekday: weekday ? "short" : undefined,
    ...formatterOptions,
  }).format(date);
};

/**
 * 날짜 범위 표시
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) {
    return "";
  }

  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
};

/**
 * 캘린더 상단의 "2026년 7월" 표시
 */
export const getMonthLabel = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
  }).format(date);
};

/**
 * 월 이동
 */
export const addMonths = (date, amount) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return new Date();
  }

  return new Date(
    date.getFullYear(),
    date.getMonth() + amount,
    1
  );
};

/**
 * 달력에 표시할 42개 날짜 생성
 */
export const getCalendarDays = (monthDate) => {
  if (
    !(monthDate instanceof Date) ||
    Number.isNaN(monthDate.getTime())
  ) {
    return [];
  }

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const currentMonthLastDay = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const days = [];

  // 이전 달 날짜
  for (let index = firstDayOfWeek; index > 0; index -= 1) {
    const date = new Date(year, month, 1 - index);

    days.push({
      date,
      dateKey: toDateKey(date),
      currentMonth: false,
    });
  }

  // 현재 달 날짜
  for (let day = 1; day <= currentMonthLastDay; day += 1) {
    const date = new Date(year, month, day);

    days.push({
      date,
      dateKey: toDateKey(date),
      currentMonth: true,
    });
  }

  // 다음 달 날짜
  let nextMonthDay = 1;

  while (days.length < 42) {
    const date = new Date(year, month + 1, nextMonthDay);

    days.push({
      date,
      dateKey: toDateKey(date),
      currentMonth: false,
    });

    nextMonthDay += 1;
  }

  return days;
};

/**
 * 해당 날짜가 시작일과 종료일 사이인지 확인
 */
export const isWithinRange = (
  dateKey,
  startDate,
  endDate
) => {
  if (!dateKey || !startDate || !endDate) {
    return false;
  }

  return dateKey >= startDate && dateKey <= endDate;
};

/**
 * 오늘 날짜
 */
export const getTodayKey = () => toDateKey(new Date());

/**
 * 오늘로부터 1년 뒤 날짜
 */
export const getOneYearLaterKey = () => {
  const today = new Date();

  const oneYearLater = new Date(
    today.getFullYear() + 1,
    today.getMonth(),
    today.getDate()
  );

  return toDateKey(oneYearLater);
};