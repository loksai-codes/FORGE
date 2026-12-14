import { bestStreak, currentStreak, monthConsistency, moneyStats, movingAverage7, score, weightStats } from './stats';
import { mk, toMap } from './testUtils';

describe('score', () => {
  it('counts true goals', () => {
    expect(score(mk('2027-01-01', ['amazon', 'noFap']))).toBe(2);
    expect(score(mk('2027-01-01', true))).toBe(6);
    expect(score(undefined)).toBe(0);
  });
});

describe('currentStreak', () => {
  const e = toMap([
    mk('2027-01-01', ['noFap']),
    mk('2027-01-02', ['noFap']),
    mk('2027-01-03', ['noFap']),
  ]);
  it('counts back from today when today has an entry', () => {
    expect(currentStreak({ ...e, '2027-01-04': mk('2027-01-04', ['noFap']) }, 'noFap', '2027-01-04')).toBe(4);
  });
  it('starts from yesterday if today is empty', () => {
    expect(currentStreak(e, 'noFap', '2027-01-04')).toBe(3);
  });
  it('is 0 if today is checked in with this goal false', () => {
    expect(currentStreak({ ...e, '2027-01-04': mk('2027-01-04', ['amazon']) }, 'noFap', '2027-01-04')).toBe(0);
  });
  it('ignores a today-entry with no goals ticked yet (weight-only morning log)', () => {
    const morning = { ...e, '2027-01-04': mk('2027-01-04', [], { weight: 71 }) };
    expect(currentStreak(morning, 'noFap', '2027-01-04')).toBe(3);
  });
  it('a missing day breaks the streak', () => {
    const gap = toMap([mk('2027-01-01', ['amazon']), mk('2027-01-03', ['amazon']), mk('2027-01-04', ['amazon'])]);
    expect(currentStreak(gap, 'amazon', '2027-01-04')).toBe(2);
    // yesterday and today both missing → 0
    expect(currentStreak(gap, 'amazon', '2027-01-06')).toBe(0);
  });
});

describe('bestStreak', () => {
  it('finds the longest consecutive run', () => {
    const e = toMap([
      mk('2027-01-01', ['accent']),
      mk('2027-01-02', ['accent']),
      mk('2027-01-03', []),
      mk('2027-01-04', ['accent']),
      mk('2027-01-05', ['accent']),
      mk('2027-01-06', ['accent']),
      mk('2027-01-08', ['accent']), // gap on 07
    ]);
    expect(bestStreak(e, 'accent')).toBe(3);
    expect(bestStreak(e, 'noJunk')).toBe(0);
  });
});

describe('monthConsistency', () => {
  it('divides by days elapsed in the month so far', () => {
    const e = toMap([mk('2027-01-01', ['noJunk']), mk('2027-01-02', []), mk('2027-01-03', ['noJunk'])]);
    expect(monthConsistency(e, 'noJunk', '2027-01', '2027-01-04')).toBeCloseTo(2 / 4);
  });
  it('counts the full month for past months', () => {
    const e = toMap([mk('2027-02-01', ['noJunk'])]);
    expect(monthConsistency(e, 'noJunk', '2027-02', '2027-03-15')).toBeCloseTo(1 / 28);
  });
  it('is 0 before the start date', () => {
    expect(monthConsistency({}, 'noJunk', '2026-12', '2026-12-20')).toBe(0);
  });
});

describe('moneyStats', () => {
  it('totals, averages over logged days, highest', () => {
    const e = toMap([
      mk('2027-01-01', [], { money: 100 }),
      mk('2027-01-02', [], { money: 0 }),
      mk('2027-01-05', [], { money: 500 }),
      mk('2027-02-01', [], { money: 999 }),
    ]);
    const s = moneyStats(e, '2027-01', '2027-01-05');
    expect(s.monthTotal).toBe(600);
    expect(s.dailyAverage).toBe(200);
    expect(s.highest).toEqual({ date: '2027-01-05', amount: 500 });
    expect(s.today).toBe(500);
    expect(s.daily).toHaveLength(31);
  });
});

describe('weight', () => {
  const e = toMap([
    mk('2027-01-01', [], { weight: 72 }),
    mk('2027-01-04', [], { weight: 71.5 }),
    mk('2027-01-08', [], { weight: 71.2 }),
  ]);
  it('latest, change vs a week ago, distance to target', () => {
    const s = weightStats(e, 65);
    expect(s.latest).toEqual({ date: '2027-01-08', weight: 71.2 });
    expect(s.changeVsWeek).toBe(-0.8); // vs 2027-01-01
    expect(s.toTarget).toBe(6.2);
  });
  it('7-day moving average', () => {
    const avg = movingAverage7([
      { date: '2027-01-01', weight: 72 },
      { date: '2027-01-04', weight: 71 },
      { date: '2027-01-08', weight: 70 },
    ]);
    expect(avg.map((p) => p.weight)).toEqual([72, 71.5, 70.5]);
  });
});
