import { describe, it, expect } from 'vitest';
import { approvalWaitMinutes, isOffDay } from '../../src/lib/holidays.js';

describe('plazo de la aprobación manual', () => {
  it('día hábil: 25 minutos', () => {
    expect(approvalWaitMinutes(new Date('2026-12-10T15:00:00Z'))).toBe(25); // jueves
  });
  it('sábado y domingo: 60 minutos', () => {
    expect(approvalWaitMinutes(new Date('2026-12-12T15:00:00Z'))).toBe(60);
    expect(approvalWaitMinutes(new Date('2026-12-13T15:00:00Z'))).toBe(60);
  });
  it('festivo entre semana: 60 minutos', () => {
    expect(approvalWaitMinutes(new Date('2026-12-25T15:00:00Z'))).toBe(60); // viernes, Navidad
    expect(approvalWaitMinutes(new Date('2027-05-21T15:00:00Z'))).toBe(60); // viernes, Glorias Navales
  });
  it('usa la hora de Chile, no la UTC', () => {
    // 2026-12-12 01:00 UTC = viernes 11 de diciembre 22:00 en Chile (verano, UTC-3)
    expect(isOffDay(new Date('2026-12-12T01:00:00Z'))).toBe(false);
    // 2026-12-14 02:00 UTC = domingo 13 en Chile
    expect(isOffDay(new Date('2026-12-14T02:00:00Z'))).toBe(true);
  });
});
