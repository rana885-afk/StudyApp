// Date helpers shared by Home, Progress and Reminders.

export const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];
export const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n) => String(n).padStart(2, '0');

// Date -> "YYYY-MM-DD" (local time)
export const toDateString = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayString = () => toDateString(new Date());

export const addDays = (date, n) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + n);
  return copy;
};

// "YYYY-MM-DD" -> Date at midnight (local time)
export const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const dayName = (date) => DAY_NAMES[date.getDay()];

// Returns "YYYY-MM-DD" of `dayNameStr` (e.g. "Tuesday") inside the current week.
// The week starts on `weekStartName` (use days[0] from useSchedule, so it matches the tabs).
export const dateStringForDayInWeek = (dayNameStr, weekStartName, today = new Date()) => {
  const startIndex = DAY_NAMES.indexOf(weekStartName);
  const targetIndex = DAY_NAMES.indexOf(dayNameStr);
  if (startIndex < 0 || targetIndex < 0) return null;

  const back = (today.getDay() - startIndex + 7) % 7;      // days since the week started
  const weekStart = addDays(today, -back);
  const offset = (targetIndex - startIndex + 7) % 7;       // days from week start to target
  return toDateString(addDays(weekStart, offset));
};