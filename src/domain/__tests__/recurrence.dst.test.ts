import { occurrences } from '../recurrence';

// Roda com TZ=America/New_York (ver jest.config.js).
describe('occurrences em fuso com horario de verao', () => {
  it('roda no fuso de Nova York', () => {
    expect(new Date(2026, 9, 30).getTimezoneOffset()).toBe(240);
    expect(new Date(2026, 10, 2).getTimezoneOffset()).toBe(300);
  });

  it('nao repete nem desloca datas no fim do horario de verao', () => {
    const now = new Date(2026, 10, 4, 12);
    const task = { createdAt: '2026-10-30', repeat: 'daily' as const };
    expect(occurrences(task, now)).toEqual([
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
      '2026-11-02',
      '2026-11-03',
      '2026-11-04',
    ]);
  });

  it('nao pula datas no inicio do horario de verao', () => {
    const now = new Date(2026, 2, 10, 0, 30);
    const task = { createdAt: '2026-03-03', repeat: 'weekly' as const };
    expect(occurrences(task, now)).toEqual(['2026-03-03', '2026-03-10']);
  });
});
