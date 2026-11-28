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

function splitIso(date: IsoDate): [number, number, number] {
  const [year, month, day] = date.split('-').map(Number);
  return [year, month, day];
}

/**
 * Aritmetica de calendario: as contas sao feitas em UTC, onde todo dia tem 24h,
 * entao o horario de verao do fuso local nao repete nem pula datas.
 */
function isoToUtcMs(date: IsoDate): number {
  const [year, month, day] = splitIso(date);
  return Date.UTC(year, month - 1, day);
}

function utcMsToIso(ms: number): IsoDate {
  const date = new Date(ms);
  return isoFromParts(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Soma (ou subtrai) dias de calendario. */
export function addDays(date: IsoDate, days: number): IsoDate {
  return utcMsToIso(isoToUtcMs(date) + days * DAY_MS);
}

/** Dias de calendario de `from` ate `to` (negativo se `to` vier antes). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((isoToUtcMs(to) - isoToUtcMs(from)) / DAY_MS);
}

/**
 * Soma meses de calendario mantendo o dia. Quando o mes nao tem esse dia, usa
 * o ultimo dia do mes (31/01 + 1 mes = 28/02; + 2 meses = 31/03).
 */
export function addMonths(date: IsoDate, months: number): IsoDate {
  const [year, month, day] = splitIso(date);
  const index = year * 12 + (month - 1) + months;
  const targetYear = Math.floor(index / 12);
  const targetMonth = (index % 12) + 1;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  return isoFromParts(targetYear, targetMonth, Math.min(day, lastDay));
}

/** Meia-noite local da data. */
export function isoToLocalDate(date: IsoDate): Date {
  const [year, month, day] = splitIso(date);
  return new Date(year, month - 1, day);
}

/** "dd/mm/aaaa", como as telas mostram as datas das atividades. */
export function formatDateBR(date: IsoDate): string {
  const [year, month, day] = splitIso(date);
  return `${pad2(day)}/${pad2(month)}/${year}`;
}

/**
 * "d/mm/aaaa", sem zero a esquerda no dia: e como o app antigo gravava (e
 * mostrava) a data de criacao de metas e habitos. Mantido ate a etapa de
 * correcoes para nao mudar o que aparece na tela.
 */
export function formatCreatedAtLegacy(date: IsoDate): string {
  const [year, month, day] = splitIso(date);
  return `${day}/${pad2(month)}/${year}`;
}
