import { occurrences } from '../recurrence';

// Roda com TZ=America/New_York (ver jest.config.js).
describe('occurrences em fuso com horario de verao', () => {
  it('roda no fuso de Nova York', () => {
    expect(new Date(2026, 9, 30).getTimezoneOffset()).toBe(240);
    expect(new Date(2026, 10, 2).getTimezoneOffset()).toBe(300);
  });

  it('repete a data do fim do horario de verao e desloca as seguintes', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = { createdAt: '2026-10-30', repeat: 'daily' as const };
    expect(occurrences(task, now)).toEqual([
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
      '2026-11-01',
      '2026-11-02',
      '2026-11-03',
    ]);
  });
});
