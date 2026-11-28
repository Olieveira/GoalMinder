import {
  addDays,
  addMonths,
  daysBetween,
  formatCreatedAtLegacy,
  formatDateBR,
  isoToLocalDate,
  parseLegacyDate,
  toIsoDate,
} from '../dates';

describe('datas', () => {
  it('le o formato antigo com e sem zero a esquerda', () => {
    expect(parseLegacyDate('5/11/2026')).toBe('2026-11-05');
    expect(parseLegacyDate('05/11/2026')).toBe('2026-11-05');
    expect(parseLegacyDate('5/1/2026')).toBe('2026-01-05');
    expect(parseLegacyDate('29/02/2028')).toBe('2028-02-29');
  });

  it('recusa o que nao e data de calendario', () => {
    for (const value of ['29/02/2026', '32/01/2026', '0/01/2026', '1/13/2026', '2026-01-01', '']) {
      expect(parseLegacyDate(value)).toBeNull();
    }
    expect(parseLegacyDate(undefined)).toBeNull();
    expect(parseLegacyDate(5)).toBeNull();
  });

  it('converte entre Date local e AAAA-MM-DD', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    const date = isoToLocalDate('2026-01-05');
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([
      2026, 0, 5, 0,
    ]);
  });

  it('soma dias e conta a diferenca por calendario', () => {
    expect(addDays('2026-02-27', 2)).toBe('2026-03-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(daysBetween('2026-01-01', '2026-01-11')).toBe(10);
    expect(daysBetween('2026-01-11', '2026-01-01')).toBe(-10);
    expect(daysBetween('2025-01-01', '2026-01-01')).toBe(365);
  });

  it('soma meses de calendario usando o ultimo dia em mes mais curto', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-01-31', 2)).toBe('2026-03-31');
    expect(addMonths('2026-03-31', 1)).toBe('2026-04-30');
    expect(addMonths('2026-11-15', 2)).toBe('2027-01-15');
    expect(addMonths('2026-05-10', 0)).toBe('2026-05-10');
  });

  it('formata datas das atividades com zero a esquerda', () => {
    expect(formatDateBR('2026-01-05')).toBe('05/01/2026');
  });

  it('formata a data de criacao como o app antigo: dia sem zero a esquerda', () => {
    expect(formatCreatedAtLegacy('2026-11-05')).toBe('5/11/2026');
    expect(formatCreatedAtLegacy('2026-01-15')).toBe('15/01/2026');
  });
});
