import {
  addDays, addMonths, dayNumber, daysInMonth, diffDays, formatLong, greeting, isDateKey,
  isEditable, istMidnightMs, lastNDays, todayKey, weekday,
} from './dates';

const utc = (iso: string) => Date.parse(iso);

describe('todayKey (Asia/Kolkata)', () => {
  it('is still the previous day just before IST midnight', () => {
    // 2027-01-01 23:59 IST = 18:29 UTC
    expect(todayKey(utc('2027-01-01T18:29:59Z'))).toBe('2027-01-01');
  });
  it('rolls over exactly at IST midnight, while UTC is still the previous day', () => {
    // 2027-01-02 00:00 IST = 2027-01-01 18:30 UTC
    expect(todayKey(utc('2027-01-01T18:30:00Z'))).toBe('2027-01-02');
  });
  it('early-morning IST is the next day compared to UTC date', () => {
    expect(todayKey(utc('2026-12-31T19:00:00Z'))).toBe('2027-01-01');
  });
  it('handles year/leap boundaries', () => {
    expect(todayKey(utc('2028-02-28T20:00:00Z'))).toBe('2028-02-29');
  });
  it('istMidnightMs round-trips', () => {
    expect(todayKey(istMidnightMs('2027-03-10'))).toBe('2027-03-10');
    expect(todayKey(istMidnightMs('2027-03-10') - 1)).toBe('2027-03-09');
  });
});

describe('calendar helpers', () => {
  it('dayNumber', () => {
    expect(dayNumber('2027-01-01')).toBe(1);
    expect(dayNumber('2027-01-14')).toBe(14);
    expect(dayNumber('2027-12-31')).toBe(365);
    expect(dayNumber('2026-12-31')).toBe(0);
  });
  it('addDays / diffDays across months and years', () => {
    expect(addDays('2027-01-31', 1)).toBe('2027-02-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(diffDays('2027-02-27', '2027-03-01')).toBe(2);
  });
  it('weekday: 2027-01-01 is a Friday', () => {
    expect(weekday('2027-01-01')).toBe(5);
    expect(formatLong('2027-01-01')).toBe('Friday, 1 January');
  });
  it('months', () => {
    expect(daysInMonth('2027-02')).toBe(28);
    expect(daysInMonth('2028-02')).toBe(29);
    expect(addMonths('2027-12', 1)).toBe('2028-01');
    expect(addMonths('2027-01', -1)).toBe('2026-12');
  });
  it('isDateKey', () => {
    expect(isDateKey('2027-02-28')).toBe(true);
    expect(isDateKey('2027-02-30')).toBe(false);
    expect(isDateKey('27-1-1')).toBe(false);
  });
  it('editable window is today + previous 7 days', () => {
    expect(isEditable('2027-01-10', '2027-01-10')).toBe(true);
    expect(isEditable('2027-01-03', '2027-01-10')).toBe(true);
    expect(isEditable('2027-01-02', '2027-01-10')).toBe(false);
    expect(isEditable('2027-01-11', '2027-01-10')).toBe(false);
  });
  it('lastNDays newest first', () => {
    expect(lastNDays('2027-01-02', 3)).toEqual(['2027-01-02', '2027-01-01', '2026-12-31']);
  });
  it('greeting uses IST hour', () => {
    expect(greeting(utc('2027-01-01T02:00:00Z'))).toBe('Good morning'); // 07:30 IST
    expect(greeting(utc('2027-01-01T08:00:00Z'))).toBe('Good afternoon'); // 13:30 IST
    expect(greeting(utc('2027-01-01T16:00:00Z'))).toBe('Good evening'); // 21:30 IST
  });
});
