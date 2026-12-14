const padDatePart = (value) => String(value).padStart(2, '0');

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

const buildDateKey = (year, monthIndex, day) => `${year}-${padDatePart(monthIndex + 1)}-${padDatePart(day)}`;

const keyFromUtcDate = (date) => buildDateKey(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

export const formatWibDateKey = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return keyFromUtcDate(new Date(date.getTime() + WIB_OFFSET_MS));
};

export const toWibDateKey = (value) => {
  if (value == null || value === '') return '';
  if (value instanceof Date) return formatWibDateKey(value);
  const raw = String(value).trim();
  const plainDate = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (plainDate) return `${plainDate[1]}-${plainDate[2]}-${plainDate[3]}`;
  const isoWithTime = raw.match(/^(\d{4}-\d{2}-\d{2})[T ]\d{2}:\d{2}/);
  if (isoWithTime) {
    const parsedIso = new Date(raw);
    return Number.isNaN(parsedIso.getTime()) ? isoWithTime[1] : formatWibDateKey(parsedIso);
  }
  const slashDate = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slashDate) return buildDateKey(Number(slashDate[3]), Number(slashDate[2]) - 1, Number(slashDate[1]));
  return formatWibDateKey(raw);
};

export const getTodayWibKey = () => formatWibDateKey(new Date());

const parseDateTimeValue = (value) => {
  if (value == null || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const raw = String(value).trim();
  if (!raw) return null;
  const plainDate = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (plainDate) return new Date(`${plainDate[1]}-${plainDate[2]}-${plainDate[3]}T00:00:00+07:00`);
  const slashDateTime = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,]+(\d{1,2})[:.](\d{2}))?/);
  if (slashDateTime) {
    const hour = padDatePart(slashDateTime[4] ?? '0');
    const minute = padDatePart(slashDateTime[5] ?? '0');
    return new Date(`${slashDateTime[3]}-${padDatePart(slashDateTime[2])}-${padDatePart(slashDateTime[1])}T${hour}:${minute}:00+07:00`);
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const formatWibDateTime = (value) => {
  const date = parseDateTimeValue(value);
  if (!date) return '-';
  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const pick = (type) => parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('day')} ${pick('month')} ${pick('year')}, ${pick('hour')}.${pick('minute')}`;
};

export const getPeriodRange = (period) => {
  const now = new Date(Date.now() + WIB_OFFSET_MS);
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = now.getUTCDate();
  const weekday = now.getUTCDay();
  if (period === 'Hari ini') {
    const today = buildDateKey(year, month, day);
    return [today, today];
  }
  if (period === 'Minggu') {
    const startDay = day - ((weekday + 6) % 7);
    const start = new Date(Date.UTC(year, month, startDay));
    const end = new Date(Date.UTC(year, month, startDay + 6));
    return [keyFromUtcDate(start), keyFromUtcDate(end)];
  }
  if (period === 'Bulan') {
    return [buildDateKey(year, month, 1), keyFromUtcDate(new Date(Date.UTC(year, month + 1, 0)))];
  }
  if (period === 'Tahun') return [`${year}-01-01`, `${year}-12-31`];
  return null;
};

export const matchesFilter = (dateKey, range, searchDate) => {
  if (searchDate) return dateKey === searchDate;
  if (!range) return true;
  return Boolean(dateKey) && dateKey >= range[0] && dateKey <= range[1];
};
