/**
 * Ring size maths. Every size system is defined from the ring's inner circumference in mm, the
 * quantity ISO 8653:2016 uses, so one measurement converts to every scale without drift.
 *
 * Sources (read November 2026):
 * - ISO 8653:2016, "Jewellery — Ring-sizes — Definition, measurement and designation": size is the
 *   inner circumference in mm, designated rounded to the nearest mm. https://www.iso.org/standard/65408.html
 * - Germany and Austria: the size is that circumference in mm (Größe 54 = 54 mm), as in the size
 *   tables of Wempe, 123gold, Baur and Gübelin. France uses the same numbers.
 * - Italy, Spain and part of the Swiss trade: circumference − 40. Gübelin's table lists 44 mm as
 *   Swiss size 4 and 47 mm as 7. https://www.gubelin.com/media/pdf_attachments/Ringgroessen_Gubelin_V2_DE.pdf
 * - US/Canada: diameter = 0.458 in + 0.032 in per size (Wikipedia "Ring size"; adin.be; NBS Circular
 *   43, 1921), i.e. 11.6332 mm + 0.8128 mm per size.
 * - UK/Ireland/Australia: BS 6820:1987 letters, size C = 40 mm, 1.25 mm of circumference per letter.
 *   Charts aligned to US sizes run up to 0.4 mm larger, so UK sizes are shown as approximate.
 */

/** Italy, Spain and the older Swiss scale: size = inner circumference − this. */
export const ITALIAN_OFFSET_MM = 40;

/** US/Canada: inner diameter of size 0 (0.458 in) and the step per size (0.032 in). */
export const US_BASE_DIAMETER_MM = 0.458 * 25.4;
export const US_STEP_DIAMETER_MM = 0.032 * 25.4;

/** UK: circumference of letter A (C = 40 mm, two letters below) and the step per letter. */
export const UK_BASE_CIRCUMFERENCE_MM = 37.5;
export const UK_STEP_CIRCUMFERENCE_MM = 1.25;

/** The sizes German jewellers actually sell: Gübelin's table starts at 44, few shops pass 74. */
export const SIZE_MIN = 44;
export const SIZE_MAX = 74;

/** Measurements outside this band are not a finger: a typo or a calibration slip. */
export const MIN_CIRCUMFERENCE_MM = 38;
export const MAX_CIRCUMFERENCE_MM = 82;

export const circumferenceFromDiameter = (diameterMm: number): number => diameterMm * Math.PI;
export const diameterFromCircumference = (circumferenceMm: number): number =>
  circumferenceMm / Math.PI;

export const isPlausibleCircumference = (circumferenceMm: number): boolean =>
  Number.isFinite(circumferenceMm) &&
  circumferenceMm >= MIN_CIRCUMFERENCE_MM &&
  circumferenceMm <= MAX_CIRCUMFERENCE_MM;

/** Continuous Italian/Spanish/Swiss size (circumference − 40). */
export const italianFromCircumference = (circumferenceMm: number): number =>
  circumferenceMm - ITALIAN_OFFSET_MM;

export const circumferenceFromItalian = (size: number): number => size + ITALIAN_OFFSET_MM;

export function usFromCircumference(circumferenceMm: number): number {
  return (diameterFromCircumference(circumferenceMm) - US_BASE_DIAMETER_MM) / US_STEP_DIAMETER_MM;
}

export const circumferenceFromUs = (us: number): number =>
  circumferenceFromDiameter(US_BASE_DIAMETER_MM + us * US_STEP_DIAMETER_MM);

/** Continuous UK index: 0 = A, 1 = B … 25 = Z, 26 = Z+1. */
export const ukIndexFromCircumference = (circumferenceMm: number): number =>
  (circumferenceMm - UK_BASE_CIRCUMFERENCE_MM) / UK_STEP_CIRCUMFERENCE_MM;

export const circumferenceFromUkIndex = (index: number): number =>
  UK_BASE_CIRCUMFERENCE_MM + index * UK_STEP_CIRCUMFERENCE_MM;

const roundTo = (value: number, step: number): number => Math.round(value / step) * step;

/** "7½" style: whole sizes and halves, as US shops sell them. */
export function formatUs(us: number): string {
  const half = roundTo(us, 0.5);
  if (half < 0) return '—';
  const whole = Math.floor(half);
  return half - whole === 0.5 ? `${whole === 0 ? '' : whole}½` : String(whole);
}

/** "N½", "Z+2": UK letters to the nearest half. */
export function formatUk(index: number): string {
  const half = roundTo(index, 0.5);
  if (half < 0) return '—';
  const whole = Math.floor(half);
  const letter = whole <= 25 ? String.fromCharCode(65 + whole) : `Z+${whole - 25}`;
  return half - whole === 0.5 ? `${letter}½` : letter;
}

const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75 };

/**
 * Reads a US size as people type it: "7", "7,5", "7.5", "7½", "7 1/2", "7 3/4". Returns NaN for
 * anything else, so the page can say so instead of guessing.
 */
export function parseUsSize(input: string): number {
  const s = input.trim().replace(',', '.');
  const glyph = s.match(/^(\d{1,2})?\s*([½¼¾])$/);
  if (glyph) return Number(glyph[1] ?? 0) + FRACTIONS[glyph[2]];
  const fraction = s.match(/^(\d{1,2})\s+([13])\/([24])$/);
  if (fraction) {
    const value = Number(fraction[2]) / Number(fraction[3]);
    return value < 1 ? Number(fraction[1]) + value : Number.NaN;
  }
  return /^\d{1,2}(\.\d{1,2})?$/.test(s) ? Number(s) : Number.NaN;
}

/**
 * Reads a UK/Australian size: a letter with an optional half ("N", "n½", "N 1/2") or a size past Z
 * ("Z+2", "Z2"). Returns the index used by circumferenceFromUkIndex (A = 0), or NaN.
 */
export function parseUkSize(input: string): number {
  const s = input.trim().toUpperCase().replace(/\s+/g, ' ');
  const past = s.match(/^Z\s*\+?\s*([1-6])$/);
  if (past) return 25 + Number(past[1]);
  const letter = s.match(/^([A-Z])\s*(½|1\/2)?$/);
  if (!letter) return Number.NaN;
  return letter[1].charCodeAt(0) - 65 + (letter[2] ? 0.5 : 0);
}

export type SizeSystem = 'de' | 'diameter' | 'it' | 'us' | 'uk';

/**
 * Inner circumference in mm for a size typed in any system, or NaN when the input is not a size
 * in that system (or not a plausible finger). The converter builds every other system from this.
 */
export function circumferenceFromSystem(system: SizeSystem, input: string): number {
  const number = Number(input.trim().replace(',', '.'));
  let circumference: number;
  switch (system) {
    case 'de':
      circumference = number;
      break;
    case 'diameter':
      circumference = circumferenceFromDiameter(number);
      break;
    case 'it':
      circumference = circumferenceFromItalian(number);
      break;
    case 'us':
      circumference = circumferenceFromUs(parseUsSize(input));
      break;
    case 'uk':
      circumference = circumferenceFromUkIndex(parseUkSize(input));
      break;
  }
  if (input.trim() === '' || !isPlausibleCircumference(circumference)) return Number.NaN;
  return circumference;
}

export interface Neighbours {
  /** Nearest whole size. */
  size: number;
  /** Set when the measurement sits close to halfway, so both sizes are plausible. */
  between?: [number, number];
}

/**
 * Nearest whole size, plus the pair either side when the reading is within `band` of the midpoint.
 * A ring measured at 54.5 mm is honestly "54 or 55", and saying only one of them hides that.
 */
export function nearestSize(continuous: number, band = 0.2): Neighbours {
  const size = Math.round(continuous);
  const fraction = continuous - Math.floor(continuous);
  if (Math.abs(fraction - 0.5) <= band) {
    const low = Math.floor(continuous);
    return { size, between: [low, low + 1] };
  }
  return { size };
}

export interface SizeResult {
  circumferenceMm: number;
  diameterMm: number;
  /** The German size: the circumference rounded to the nearest mm, with its neighbours. */
  de: Neighbours;
  /** Italy, Spain and the older Swiss scale (circumference − 40). */
  it: number;
  us: string;
  uk: string;
  /** True when the size sits outside the 44-74 range shops sell, so the page can say so. */
  outOfRange: boolean;
}

export function sizeFromCircumference(circumferenceMm: number): SizeResult {
  return {
    circumferenceMm,
    diameterMm: diameterFromCircumference(circumferenceMm),
    de: nearestSize(circumferenceMm),
    it: Math.round(italianFromCircumference(circumferenceMm)),
    us: formatUs(usFromCircumference(circumferenceMm)),
    uk: formatUk(ukIndexFromCircumference(circumferenceMm)),
    outOfRange: circumferenceMm < SIZE_MIN - 0.5 || circumferenceMm > SIZE_MAX + 0.5,
  };
}

export const sizeFromDiameter = (diameterMm: number): SizeResult =>
  sizeFromCircumference(circumferenceFromDiameter(diameterMm));

export type Reading = 'circumference' | 'diameter' | 'italian' | 'us';

export interface Interpretation {
  reading: Reading;
  circumferenceMm: number;
  /** The German size the number stands for if it is meant this way. */
  size: number;
}

/**
 * Every way a bare size number from a shop can be meant, with the German size for each. "17" is
 * the trap: as a diameter it is size 53, as an Italian or Swiss size it is 57. Readings that land
 * outside a plausible finger are left out.
 */
export function interpretSizeNumber(value: number): Interpretation[] {
  if (!Number.isFinite(value) || value <= 0) return [];
  const candidates: [Reading, number][] = [
    ['circumference', value],
    ['diameter', circumferenceFromDiameter(value)],
    ['italian', circumferenceFromItalian(value)],
    ['us', circumferenceFromUs(value)],
  ];
  return candidates
    .filter(([reading, circumference]) => {
      if (!isPlausibleCircumference(circumference)) return false;
      // Italian and US sizes are whole or half numbers; 17,2 is only ever a diameter.
      if (reading === 'italian') return Number.isInteger(value);
      // US sizes stop around 16; past that the number is something else.
      if (reading === 'us') return Number.isInteger(value * 4) && value <= 16;
      return true;
    })
    .map(([reading, circumferenceMm]) => ({
      reading,
      circumferenceMm,
      size: Math.round(circumferenceMm),
    }));
}

export interface SizeRow {
  /** The German size, which is also the circumference in mm. */
  size: number;
  diameterMm: number;
  it: number;
  us: string;
  uk: string;
}

/** The full table, size 44 to 74, for the table page and the home page. */
export function sizeTable(from = SIZE_MIN, to = SIZE_MAX): SizeRow[] {
  const rows: SizeRow[] = [];
  for (let size = from; size <= to; size++) {
    rows.push({
      size,
      diameterMm: diameterFromCircumference(size),
      it: size - ITALIAN_OFFSET_MM,
      us: formatUs(usFromCircumference(size)),
      uk: formatUk(ukIndexFromCircumference(size)),
    });
  }
  return rows;
}
