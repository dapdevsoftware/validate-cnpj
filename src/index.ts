/**
 * validate-cnpj — Validate, format, and parse Brazilian CNPJs.
 * Supports both numeric and alphanumeric formats (IN RFB nº 2.229/2024).
 *
 * @see https://checkpj.app
 * @license MIT
 * @author DAPDEV Software Solutions
 */

const WEIGHTS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] as const;
const WEIGHTS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] as const;

const KNOWN_INVALID = new Set([
  "00000000000000", "11111111111111", "22222222222222",
  "33333333333333", "44444444444444", "55555555555555",
  "66666666666666", "77777777777777", "88888888888888",
  "99999999999999",
]);

function charValue(c: string): number {
  return c.charCodeAt(0) - 48;
}

function calcDigit(slice: string, weights: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += charValue(slice[i]!) * weights[i]!;
  }
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

/**
 * Strip formatting characters from a CNPJ string.
 */
export function clean(cnpj: string): string {
  return cnpj.replace(/[.\-\/\s]/g, "").toUpperCase();
}

/**
 * Validate a CNPJ (numeric or alphanumeric).
 * Accepts formatted (XX.XXX.XXX/XXXX-XX) or plain (14 chars).
 *
 * @example
 * validate("11.222.333/0001-81") // true
 * validate("11222333000181")     // true
 * validate("00000000000000")     // false (known invalid)
 */
export function validate(cnpj: string): boolean {
  const c = clean(cnpj);
  if (c.length !== 14) return false;
  if (!/^\d{2}$/.test(c.slice(12))) return false;
  if (!/^[A-Z0-9]{12}\d{2}$/.test(c)) return false;
  if (KNOWN_INVALID.has(c)) return false;

  const d1 = calcDigit(c.slice(0, 12), WEIGHTS_1);
  if (d1 !== parseInt(c[12]!)) return false;

  const d2 = calcDigit(c.slice(0, 13), WEIGHTS_2);
  if (d2 !== parseInt(c[13]!)) return false;

  return true;
}

/**
 * Format a CNPJ into XX.XXX.XXX/XXXX-XX.
 */
export function format(cnpj: string): string {
  const c = clean(cnpj);
  if (c.length !== 14) return cnpj;
  return `${c.slice(0,2)}.${c.slice(2,5)}.${c.slice(5,8)}/${c.slice(8,12)}-${c.slice(12)}`;
}

/**
 * Parse a CNPJ into its components.
 */
export function parse(cnpj: string): { root: string; branch: string; digits: string } | null {
  const c = clean(cnpj);
  if (c.length !== 14) return null;
  return { root: c.slice(0, 8), branch: c.slice(8, 12), digits: c.slice(12) };
}

/**
 * Generate check digits for a 12-character CNPJ base.
 */
export function generateDigits(base: string): string {
  const c = base.replace(/[.\-\/\s]/g, "").toUpperCase();
  if (c.length !== 12 || !/^[A-Z0-9]{12}$/.test(c)) {
    throw new Error("Base must be exactly 12 alphanumeric characters");
  }
  const d1 = calcDigit(c, WEIGHTS_1);
  const d2 = calcDigit(c + d1, WEIGHTS_2);
  return `${d1}${d2}`;
}

/**
 * Check if a CNPJ uses the new alphanumeric format.
 */
export function isAlphanumeric(cnpj: string): boolean {
  const c = clean(cnpj);
  if (c.length !== 14) return false;
  return /[A-Z]/.test(c.slice(0, 12));
}

export default validate;
