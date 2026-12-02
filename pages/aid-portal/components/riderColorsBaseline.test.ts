import { describe, expect, it } from 'vitest';
import {
  SNAPSHOT,
  buildRows,
  filterRows,
  groupCounts,
  parseColor,
  stepC2,
  validateSnapshot,
  SERVICE_GROUP,
} from '../riderColorsBaselineModel';
import { validatePlan, PLAN } from '../riderColorsPlanModel';

describe('снимок цветов Rider Ц2 (presentbook-15)', () => {
  const rows = buildRows(SNAPSHOT.variables);

  it('снимок сходится со своей сводкой: 165 переменных, 162 цвета, 55 без описания, 28 групп дублей', () => {
    expect(validateSnapshot(SNAPSHOT)).toEqual([]);
    expect(rows).toHaveLength(165);
  });

  it('значение цвета: hex и альфа через @', () => {
    expect(parseColor('#ffffff')).toEqual({ hex: '#FFFFFF', opacity: 100 });
    expect(parseColor('#FF7200@0.1000')).toEqual({ hex: '#FF7200', opacity: 10 });
    expect(parseColor('#FF7200@0.1250')).toEqual({ hex: '#FF7200', opacity: 12.5 });
    expect(parseColor('red')).toBeNull();
  });

  it('дубли: у цвета из группы дублей перечислены остальные, у служебных — нет', () => {
    const withDup = rows.filter((r) => r.duplicates.length > 0);
    expect(withDup).toHaveLength(70);
    expect(rows.filter((r) => r.group === SERVICE_GROUP).every((r) => r.duplicates.length === 0)).toBe(true);
  });

  it('фильтры и поиск', () => {
    expect(filterRows(rows, { query: '', group: 'all', show: 'no-description' })).toHaveLength(55);
    expect(filterRows(rows, { query: '', group: 'all', show: 'empty-scopes' }).map((r) => r.name)).toEqual(
      SNAPSHOT.summary.emptyScopes,
    );
    expect(filterRows(rows, { query: '', group: 'Background', show: 'all' })).toHaveLength(46);
    expect(filterRows(rows, { query: '', group: SERVICE_GROUP, show: 'all' })).toHaveLength(3);
    expect(filterRows(rows, { query: 'background/PRIMARY', group: 'all', show: 'all' }).length).toBeGreaterThan(0);
    expect(filterRows(rows, { query: '#202024', group: 'all', show: 'all' }).length).toBeGreaterThan(0);
    expect(groupCounts(rows).reduce((n, g) => n + g.count, 0)).toBe(165);
  });

  it('статус берётся из плана, а шаг Ц2 ведёт на эту страницу', () => {
    const step = stepC2();
    expect(step).toBeDefined();
    expect(step?.links?.some((l) => l.url === '/rider/preview/colors-baseline')).toBe(true);
    expect(validatePlan(PLAN)).toEqual([]);
  });
});
