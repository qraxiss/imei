/**
 * IMEI / IMEISV structural parsing and validation.
 *
 * References (public):
 * - 3GPP TS 23.003 §6.2 "Identification of ME" — IMEI structure:
 *   8-digit TAC + 6-digit serial number + 1 check digit (Luhn, 15 digits total).
 *   IMEISV is 16 digits: 8-digit TAC + 6-digit SN + 2-digit software version,
 *   and carries no check digit.
 * - ISO/IEC 7812 / Luhn mod-10 check digit (the same algorithm as credit cards).
 * - GSMA TAC allocation: TAC is assigned per model, reporting body identifier is
 *   the first 2 digits of the TAC.
 */

export type ImeiKind = "imei" | "imeisv";

export interface ParsedImei {
  /** normalized digit string, 15 (IMEI) or 16 (IMEISV) chars */
  value: string;
  kind: ImeiKind;
  /** first 8 digits */
  tac: string;
  /** 2-digit reporting body identifier (leading digits of the TAC) */
  reportingBody: string;
  /** 6-digit device serial number, unique within the TAC */
  serial: string;
  /** IMEI only: the 15th digit */
  checkDigit?: string;
  /** IMEISV only: 2-digit software version */
  softwareVersion?: string;
  /** true when the IMEI check digit is correct; always true for IMEISV */
  valid: boolean;
  /** false when the input contained separators that were stripped */
  normalized: boolean;
}

/** Strip the visual separators people paste in (spaces, dashes, dots). */
export function normalizeImei(input: string): string {
  return input.replace(/[\s\-.]/g, "");
}

/**
 * Luhn check digit for a payload of digits.
 *
 * For a 15-digit IMEI the rightmost digit (the check digit) is not doubled and
 * doubling alternates leftwards. The 14-digit payload therefore has its
 * odd-indexed digits (0-based from the left) doubled: idx 1, 3, ... 13.
 */
export function luhnCheckDigit(payload: string): number {
  if (!/^\d+$/.test(payload)) throw new Error("payload must be digits only");
  let sum = 0;
  for (let i = 0; i < payload.length; i++) {
    const digit = payload.charCodeAt(i) - 48;
    // position from the right within the full (payload + check) number
    const fromRight = payload.length - i;
    let value = digit;
    if (fromRight % 2 === 1) {
      value = digit * 2;
      if (value > 9) value -= 9;
    }
    sum += value;
  }
  return (10 - (sum % 10)) % 10;
}

/** True when `input` is a syntactically valid 15-digit IMEI with good Luhn. */
export function isValidImei(input: string): boolean {
  const value = normalizeImei(input);
  if (!/^\d{15}$/.test(value)) return false;
  return luhnCheckDigit(value.slice(0, 14)) === value.charCodeAt(14) - 48;
}

/** True when `input` is 14 digits + correct check digit, i.e. a full IMEI. */
export function completeImei(payload14: string): string {
  const payload = normalizeImei(payload14);
  if (!/^\d{14}$/.test(payload)) {
    throw new Error(`expected 14 digits, got ${payload.length}`);
  }
  return payload + String(luhnCheckDigit(payload));
}

/**
 * Parse an IMEI (15) or IMEISV (16). Structural parse never throws on a
 * well-formed digit string; `valid` reports the Luhn result instead.
 */
export function parseImei(input: string): ParsedImei {
  const raw = normalizeImei(input);
  const normalized = raw !== input;

  if (!/^\d+$/.test(raw)) throw new Error("IMEI must contain digits only");
  if (raw.length !== 15 && raw.length !== 16) {
    throw new Error(`IMEI must be 15 or 16 digits, got ${raw.length}`);
  }

  const tac = raw.slice(0, 8);
  const serial = raw.slice(8, 14);
  const common = {
    value: raw,
    tac,
    reportingBody: tac.slice(0, 2),
    serial,
    normalized,
  };

  if (raw.length === 16) {
    return {
      ...common,
      kind: "imeisv",
      softwareVersion: raw.slice(14, 16),
      valid: true,
    };
  }

  const checkDigit = raw.slice(14, 15);
  return {
    ...common,
    kind: "imei",
    checkDigit,
    valid: luhnCheckDigit(raw.slice(0, 14)) === checkDigit.charCodeAt(0) - 48,
  };
}

/** 490154203237518 — synthetic 15-digit test value, Luhn-valid. */
export function prettyImei(parsed: ParsedImei): string {
  return `${parsed.tac}-${parsed.serial}-${parsed.value.slice(14)}`;
}
