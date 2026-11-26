import type { IsoDate } from '../data/schema';

const LEGACY_DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

function pad2(value: number): string {
  return value.toString().padStart(2, '0');
}

function isRealDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  // dia 0 do mes seguinte = ultimo dia do mes
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= lastDay;
}

/** Monta "AAAA-MM-DD" a partir do ano, mes (1 a 12) e dia. */
export function isoFromParts(year: number, month: number, day: number): IsoDate {
  return `${year.toString().padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
}

/** Data local (sem hora) de um `Date` em "AAAA-MM-DD". */
export function toIsoDate(date: Date): IsoDate {
  return isoFromParts(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/**
 * Le uma data do formato antigo "d/m/aaaa", com ou sem zero a esquerda no dia e
 * no mes. Retorna `null` se o texto nao for uma data de calendario valida.
 */
export function parseLegacyDate(value: unknown): IsoDate | null {
  if (typeof value !== 'string') return null;
  const match = LEGACY_DATE.exec(value.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  return isRealDate(year, month, day) ? isoFromParts(year, month, day) : null;
}
