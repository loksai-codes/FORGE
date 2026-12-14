import { formatINR, parseMoney, parseWeight } from './format';

describe('format', () => {
  it('Indian grouping', () => {
    expect(formatINR(8450)).toBe('₹8,450');
    expect(formatINR(1234567)).toBe('₹12,34,567');
    expect(formatINR(0)).toBe('₹0');
  });
  it('parseMoney', () => {
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('250')).toBe(250);
    expect(parseMoney('-5')).toBeUndefined();
    expect(parseMoney('abc')).toBeUndefined();
  });
  it('parseWeight rounds to 1 decimal and enforces 30–200', () => {
    expect(parseWeight('71.46')).toBe(71.5);
    expect(parseWeight('29')).toBeUndefined();
    expect(parseWeight('201')).toBeUndefined();
    expect(parseWeight('')).toBeNull();
  });
});
