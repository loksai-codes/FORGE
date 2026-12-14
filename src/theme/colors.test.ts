import { colors, palette } from './colors';

// Guard for the hard rule: only Warm Ivory, Electric Black, Terracotta (+ opacity).
const ALLOWED_RGB = ['41, 41, 41', '243, 239, 230', '231, 130, 96'];
const ALLOWED_HEX = ['#F3EFE6', '#292929', '#E78260'];

describe('theme colours', () => {
  it('palette is exactly the three brand colours', () => {
    expect(Object.values(palette).sort()).toEqual([...ALLOWED_HEX].sort());
  });

  it('every token is a brand colour or an opacity variant of one', () => {
    for (const [name, value] of Object.entries(colors)) {
      const hexOk = ALLOWED_HEX.includes(value);
      const rgba = /^rgba\((\d+, \d+, \d+), (0(\.\d+)?|1)\)$/.exec(value);
      const rgbaOk = !!rgba && ALLOWED_RGB.includes(rgba[1]);
      if (!hexOk && !rgbaOk) throw new Error(`Token ${name} uses off-palette colour ${value}`);
    }
  });
});
