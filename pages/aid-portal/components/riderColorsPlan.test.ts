import { describe, expect, it } from 'vitest';
import { PLAN, countByStatus, figmaUrl, formatDate, planProgress, validatePlan } from '../riderColorsPlanModel';

describe('riderColorsPlan.json (presentbook-14)', () => {
  it('данные без ошибок: 18 шагов Ц0–Ц17, известные статусы, node-id через дефис', () => {
    expect(validatePlan(PLAN)).toEqual([]);
    expect(PLAN.steps).toHaveLength(18);
  });

  it('28 страниц Ц1', () => {
    expect(PLAN.figmaFiles.reduce((n, f) => n + f.pages.length, 0)).toBe(28);
  });

  it('ссылка Figma — с дефисом и без t=', () => {
    expect(figmaUrl('abc', '2001:68545')).toBe('https://www.figma.com/design/abc/?node-id=2001-68545');
    expect(figmaUrl('abc')).toBe('https://www.figma.com/design/abc/');
  });

  it('ловит неизвестный статус и id не по порядку', () => {
    const broken = { ...PLAN, steps: [{ ...PLAN.steps[0], id: 'Ц1', status: 'done' as never }] };
    const errors = validatePlan(broken);
    expect(errors.some((e) => e.includes('ожидался «Ц0»'))).toBe(true);
    expect(errors.some((e) => e.includes('неизвестный статус'))).toBe(true);
  });

  it('прогресс и счёт по статусам', () => {
    const p = planProgress(PLAN.steps);
    expect(p.total).toBe(18);
    expect(countByStatus(PLAN.steps).accepted).toBe(p.accepted);
    expect(formatDate('2026-12-02')).toBe('02.12.2026');
  });
});
