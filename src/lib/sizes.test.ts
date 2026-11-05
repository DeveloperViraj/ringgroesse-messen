import { describe, expect, it } from 'vitest';
import {
  circumferenceFromDiameter,
  circumferenceFromItalian,
  circumferenceFromSystem,
  circumferenceFromUkIndex,
  circumferenceFromUs,
  diameterFromCircumference,
  formatUk,
  formatUs,
  interpretSizeNumber,
  isPlausibleCircumference,
  italianFromCircumference,
  nearestSize,
  parseUkSize,
  parseUsSize,
  sizeFromCircumference,
  sizeFromDiameter,
  sizeTable,
  usFromCircumference,
} from './sizes';

describe('German size (inner circumference in mm)', () => {
  // Diameter = size / π, worked by hand to one decimal. Gübelin's table prints the first two rows:
  // 44 mm = 14,0 mm, 45 mm = 14,3 mm.
  it.each([
    [44, 14.0],
    [45, 14.3],
    [50, 15.9],
    [54, 17.2],
    [58, 18.5],
    [62, 19.7],
  ])('size %s is %s mm across', (size, mm) => {
    expect(diameterFromCircumference(size)).toBeCloseTo(mm, 1);
  });

  it('is the circumference rounded to the nearest mm', () => {
    expect(sizeFromCircumference(54).de.size).toBe(54);
    expect(sizeFromCircumference(54.4).de.size).toBe(54);
    expect(sizeFromDiameter(17.2).de.size).toBe(54);
    expect(sizeFromDiameter(17.83).de.size).toBe(56);
  });

  it('round-trips mm → size → mm for every size', () => {
    for (let size = 44; size <= 74; size++) {
      expect(sizeFromDiameter(diameterFromCircumference(size)).de.size).toBe(size);
    }
  });

  it('flags sizes outside 44 to 74', () => {
    expect(sizeFromCircumference(43).outOfRange).toBe(true);
    expect(sizeFromCircumference(44).outOfRange).toBe(false);
    expect(sizeFromCircumference(74).outOfRange).toBe(false);
    expect(sizeFromCircumference(75).outOfRange).toBe(true);
  });
});

describe('Italy, Spain and the older Swiss scale (circumference − 40)', () => {
  // Gübelin's Swiss column: 44 mm = 4, 45 mm = 5, 46 mm = 6, 47 mm = 7.
  it.each([
    [44, 4],
    [45, 5],
    [46, 6],
    [47, 7],
  ])('Gübelin: %s mm is Swiss size %s', (mm, swiss) => {
    expect(italianFromCircumference(mm)).toBe(swiss);
  });

  it('puts German 54 at 14 and back', () => {
    expect(sizeFromCircumference(54).it).toBe(14);
    expect(circumferenceFromItalian(14)).toBe(54);
  });
});

describe('US / Canada sizes', () => {
  // Retail charts (Kendra Scott, Olive & Piper, Solvar): US 5/6/7/8 = 15,7/16,5/17,3/18,2 mm.
  it.each([
    [5, 15.7],
    [6, 16.5],
    [7, 17.3],
    [8, 18.2],
  ])('US %s is about %s mm across', (us, mm) => {
    expect(Math.abs(diameterFromCircumference(circumferenceFromUs(us)) - mm)).toBeLessThanOrEqual(
      0.1,
    );
  });

  // NBS Circular 43 (1921): gauge makers used 0.485-0.491 in for size 1, 0.877 in for size 13.
  it('sits inside the 1921 Bureau of Standards gauge range', () => {
    const inches = (us: number) => diameterFromCircumference(circumferenceFromUs(us)) / 25.4;
    expect(inches(1)).toBeGreaterThanOrEqual(0.48);
    expect(inches(1)).toBeLessThanOrEqual(0.491);
    expect(inches(13)).toBeGreaterThanOrEqual(0.87);
    expect(inches(13)).toBeLessThanOrEqual(0.878);
  });

  // Gübelin: 44 mm = US 3. Worked from the US formula: 54 mm = US 6.84, 57 mm = 8.02, 60 mm = 9.19.
  it.each([
    [44, '3'],
    [54, '7'],
    [57, '8'],
    [60, '9'],
  ])('German %s is US %s', (size, us) => {
    expect(sizeFromCircumference(size).us).toBe(us);
  });

  it('round-trips', () => {
    for (const us of [3, 4.5, 7, 9.5, 13]) {
      expect(usFromCircumference(circumferenceFromUs(us))).toBeCloseTo(us, 9);
    }
  });

  it.each([
    [7, '7'],
    [7.4, '7½'],
    [7.6, '7½'],
    [7.8, '8'],
    [0.5, '½'],
    [-1, '—'],
  ])('formats %s as %s', (us, text) => {
    expect(formatUs(us)).toBe(text);
  });
});

describe('UK / Australia letters', () => {
  // BS 6820: C = 40 mm; third-party chart: K = 50,0, K½ = 50,6, L = 51,2.
  it('follows BS 6820 and published charts', () => {
    expect(circumferenceFromUkIndex(2)).toBe(40);
    expect(circumferenceFromUkIndex(10)).toBe(50);
    expect(Math.abs(circumferenceFromUkIndex(10.5) - 50.6)).toBeLessThan(0.05);
    expect(Math.abs(circumferenceFromUkIndex(11) - 51.2)).toBeLessThanOrEqual(0.05);
  });

  // Wikipedia's US-aligned chart: US 5 = J½, US 7 = N½, US 9 = R½, US 10 = T½.
  it.each([
    [5, 'J½'],
    [7, 'N½'],
    [9, 'R½'],
    [10, 'T½'],
  ])('US %s converts to %s', (us, uk) => {
    expect(sizeFromCircumference(circumferenceFromUs(us)).uk).toBe(uk);
  });

  it('formats letters past Z', () => {
    expect(formatUk(25)).toBe('Z');
    expect(formatUk(27)).toBe('Z+2');
    expect(formatUk(13.5)).toBe('N½');
  });
});

describe('nearestSize', () => {
  it('reports both neighbours near the midpoint', () => {
    expect(nearestSize(54.5)).toEqual({ size: 55, between: [54, 55] });
    expect(nearestSize(54.35)).toEqual({ size: 54, between: [54, 55] });
  });

  it('gives a single size when the reading is clear', () => {
    expect(nearestSize(54.1)).toEqual({ size: 54 });
    expect(nearestSize(54.9)).toEqual({ size: 55 });
  });
});

describe('sizeTable', () => {
  it('covers size 44 to 74 with consistent rows', () => {
    const rows = sizeTable();
    expect(rows).toHaveLength(31);
    expect(rows[0]).toMatchObject({ size: 44, it: 4, us: '3' });
    const size54 = rows.find((r) => r.size === 54)!;
    expect(size54.diameterMm).toBeCloseTo(17.19, 2);
    expect(size54.it).toBe(14);
    expect(size54.us).toBe('7');
    // BS 6820: N = 53.75 mm, N½ = 54.375 mm, so 54 mm is N (US 7, at 54.35 mm, is N½).
    expect(size54.uk).toBe('N');
  });
});

describe('parseUsSize', () => {
  it.each([
    ['7', 7],
    ['7,5', 7.5],
    ['7.5', 7.5],
    ['7½', 7.5],
    ['7 ½', 7.5],
    ['7 1/2', 7.5],
    ['7 3/4', 7.75],
    ['7 1/4', 7.25],
    ['½', 0.5],
    [' 10 ', 10],
  ])('reads %s', (input, value) => {
    expect(parseUsSize(input)).toBe(value);
  });

  it.each(['', 'sieben', '7 5/4', '7/2', '123', '7..5'])('rejects %s', (input) => {
    expect(parseUsSize(input)).toBeNaN();
  });
});

describe('parseUkSize', () => {
  it.each([
    ['A', 0],
    ['n', 13],
    ['N½', 13.5],
    ['N 1/2', 13.5],
    ['Z', 25],
    ['Z+2', 27],
    ['z2', 27],
  ])('reads %s', (input, value) => {
    expect(parseUkSize(input)).toBe(value);
  });

  it.each(['', 'NN', 'N¼', 'Z+9', '14'])('rejects %s', (input) => {
    expect(parseUkSize(input)).toBeNaN();
  });

  it('round-trips through formatUk', () => {
    for (const letter of ['F', 'K½', 'P', 'T½', 'Z', 'Z+3']) {
      expect(formatUk(parseUkSize(letter))).toBe(letter);
    }
  });
});

describe('circumferenceFromSystem (the converter)', () => {
  it.each([
    ['de', '54', 54],
    ['de', '54,5', 54.5],
    ['diameter', '17,2', 17.2 * Math.PI],
    ['it', '14', 54],
    ['us', '7 1/2', circumferenceFromUs(7.5)],
    ['uk', 'P', circumferenceFromUkIndex(15)],
  ] as const)('%s %s', (system, input, expected) => {
    expect(circumferenceFromSystem(system, input)).toBeCloseTo(expected, 2);
  });

  it('agrees across systems for one ring', () => {
    const viaDiameter = circumferenceFromSystem('diameter', String(56 / Math.PI));
    const viaItalian = circumferenceFromSystem('it', '16');
    expect(sizeFromCircumference(viaDiameter).de.size).toBe(56);
    expect(sizeFromCircumference(viaItalian).de.size).toBe(56);
    expect(circumferenceFromDiameter(56 / Math.PI)).toBeCloseTo(56, 9);
  });

  it.each([
    ['de', ''],
    ['de', 'vierundfünfzig'],
    ['de', '5,4'], // centimetres typed where millimetres are expected
    ['diameter', '54'], // a circumference typed as a diameter
    ['it', '54'], // a German size typed as an Italian one
    ['us', '40'],
    ['uk', '7'],
  ] as const)('rejects %s "%s"', (system, input) => {
    expect(circumferenceFromSystem(system, input)).toBeNaN();
  });
});

describe('isPlausibleCircumference', () => {
  it('accepts fingers and rejects typos', () => {
    expect(isPlausibleCircumference(54)).toBe(true);
    expect(isPlausibleCircumference(5.4)).toBe(false);
    expect(isPlausibleCircumference(540)).toBe(false);
    expect(isPlausibleCircumference(Number.NaN)).toBe(false);
  });
});

describe('interpretSizeNumber (which number does the shop mean?)', () => {
  const readings = (value: number) =>
    interpretSizeNumber(value).map((i) => [i.reading, i.size] as const);

  it('reads 54 only as a circumference', () => {
    expect(readings(54)).toEqual([['circumference', 54]]);
  });

  it('warns that 17 is size 53 as a diameter but 57 as an Italian size', () => {
    expect(readings(17)).toEqual([
      ['diameter', 53],
      ['italian', 57],
    ]);
  });

  it('reads a decimal such as 17,2 only as a diameter', () => {
    expect(readings(17.2)).toEqual([['diameter', 54]]);
  });

  it('reads 7 as Italian 47 or US 7 (54)', () => {
    expect(readings(7)).toEqual([
      ['italian', 47],
      ['us', 54],
    ]);
  });

  it('returns nothing for nonsense', () => {
    expect(interpretSizeNumber(0)).toEqual([]);
    expect(interpretSizeNumber(Number.NaN)).toEqual([]);
    expect(interpretSizeNumber(500)).toEqual([]);
  });
});
