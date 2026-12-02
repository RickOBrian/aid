/**
 * «Rider · Цвета: снимок Ц2» (presentbook-15, AID-149) — модель без DOM.
 *
 * Данные — снимок `changes/rider/baseline/rider-colors-sem-2026-12-02.json`
 * с `main`: импортируется как есть, без перепечатки. Снимок заморожен до Ц13
 * (`rider-colors-c2-freeze-2026-12-02.md`); новый снимок — новый файл и
 * правка импорта ниже. Статус Ц2 — из `riderColorsPlan.json`.
 */
import raw from '../../changes/rider/baseline/rider-colors-sem-2026-12-02.json';
import { PLAN, type PlanStep } from './riderColorsPlanModel';

export type VariableType = 'COLOR' | 'BOOLEAN' | 'STRING';

export interface BaselineVariable {
  id: string;
  key: string;
  name: string;
  type: VariableType;
  day: string | boolean;
  night: string | boolean;
  description: string;
  scopes: string[];
  hiddenFromPublishing: boolean;
}

export interface BaselineSnapshot {
  task: string;
  issue: string;
  epic: string;
  taken: string;
  source: { file: string; fileKey: string; collection: string };
  check: { fnv1a: string; length: number };
  summary: {
    total: number;
    color: number;
    service: string[];
    groups: Record<string, number>;
    colorWithoutDescription: number;
    duplicateValueGroups: number;
    emptyScopes: string[];
    version: string;
  };
  variables: BaselineVariable[];
}

export const SNAPSHOT = raw as BaselineSnapshot;

/** Путь снимка в репозитории — для подписи на странице. */
export const SNAPSHOT_PATH = 'changes/rider/baseline/rider-colors-sem-2026-12-02.json';
export const FREEZE_PATH = 'changes/rider/baseline/rider-colors-c2-freeze-2026-12-02.md';

/** Группа служебных переменных (не цвета: STRING и BOOLEAN). */
export const SERVICE_GROUP = 'Служебные';

/** Значение цвета для образца: `#RRGGBB` и непрозрачность 0–100 (как `ColorModeValue`). */
export interface ParsedColor {
  hex: string;
  opacity: number;
}

/** `#RRGGBB` или `#RRGGBB@0.1200` (формат снимка, поле `valueFormat`) → hex и проценты. */
export function parseColor(value: string): ParsedColor | null {
  const m = /^(#[0-9A-Fa-f]{6})(?:@(0(?:\.\d+)?|1(?:\.0+)?))?$/.exec(value);
  if (!m) return null;
  const alpha = m[2] === undefined ? 1 : Number(m[2]);
  return { hex: m[1].toUpperCase(), opacity: Math.round(alpha * 1000) / 10 };
}

export function groupOf(v: BaselineVariable): string {
  return v.type === 'COLOR' ? v.name.split('/')[0] : SERVICE_GROUP;
}

export interface BaselineRow extends BaselineVariable {
  group: string;
  /** Другие цвета с тем же Day и Night; пусто — дублей нет. */
  duplicates: string[];
}

function valueKey(v: BaselineVariable): string {
  return `${String(v.day).toUpperCase()}|${String(v.night).toUpperCase()}`;
}

export function buildRows(variables: BaselineVariable[]): BaselineRow[] {
  const byValue = new Map<string, string[]>();
  for (const v of variables) {
    if (v.type !== 'COLOR') continue;
    const k = valueKey(v);
    byValue.set(k, [...(byValue.get(k) ?? []), v.name]);
  }
  return variables.map((v) => ({
    ...v,
    group: groupOf(v),
    duplicates: v.type === 'COLOR' ? (byValue.get(valueKey(v)) ?? []).filter((n) => n !== v.name) : [],
  }));
}

/** Число групп цветов с одинаковыми Day и Night (в группе два цвета и больше). */
export function duplicateGroupCount(variables: BaselineVariable[]): number {
  const counts = new Map<string, number>();
  for (const v of variables) {
    if (v.type === 'COLOR') counts.set(valueKey(v), (counts.get(valueKey(v)) ?? 0) + 1);
  }
  return [...counts.values()].filter((n) => n > 1).length;
}

export type ShowFilter = 'all' | 'no-description' | 'duplicates' | 'empty-scopes';

export const SHOW_FILTERS: { value: ShowFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'no-description', label: 'Без описания' },
  { value: 'duplicates', label: 'Дубли' },
  { value: 'empty-scopes', label: 'Без scopes' },
];

export interface RowFilter {
  query: string;
  group: string;
  show: ShowFilter;
}

function matchesShow(row: BaselineRow, show: ShowFilter): boolean {
  switch (show) {
    case 'no-description':
      return row.type === 'COLOR' && !row.description.trim();
    case 'duplicates':
      return row.duplicates.length > 0;
    case 'empty-scopes':
      return row.scopes.length === 0;
    default:
      return true;
  }
}

/** Поиск — по имени, описанию, значениям Day/Night, scopes и ключу; без учёта регистра. */
export function filterRows(rows: BaselineRow[], { query, group, show }: RowFilter): BaselineRow[] {
  const q = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (group !== 'all' && row.group !== group) return false;
    if (!matchesShow(row, show)) return false;
    if (!q) return true;
    const haystack = [row.name, row.description, String(row.day), String(row.night), row.scopes.join(' '), row.key]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

/** Группы в порядке первого появления в снимке, с числом переменных. */
export function groupCounts(rows: BaselineRow[]): { group: string; count: number }[] {
  const out = new Map<string, number>();
  for (const r of rows) out.set(r.group, (out.get(r.group) ?? 0) + 1);
  return [...out].map(([group, count]) => ({ group, count }));
}

/** Шаг Ц2 плана: статус страницы берётся отсюда, не дублируется. */
export function stepC2(): PlanStep | undefined {
  return PLAN.steps.find((s) => s.id === 'Ц2');
}

/**
 * Сверка снимка с его же сводкой (`summary`). Расхождение — ошибка данных:
 * страница показывает её плашкой, тест не пускает в main.
 */
export function validateSnapshot(snap: BaselineSnapshot): string[] {
  const errors: string[] = [];
  const vars = snap.variables;
  const colors = vars.filter((v) => v.type === 'COLOR');
  const s = snap.summary;
  if (vars.length !== s.total) errors.push(`переменных ${vars.length}, в сводке ${s.total}`);
  if (colors.length !== s.color) errors.push(`цветов ${colors.length}, в сводке ${s.color}`);
  const service = vars.filter((v) => v.type !== 'COLOR').map((v) => v.name);
  if (service.join('|') !== s.service.join('|')) errors.push(`служебные: ${service.join(', ')}`);
  for (const [group, count] of Object.entries(s.groups)) {
    const n = colors.filter((v) => groupOf(v) === group).length;
    if (n !== count) errors.push(`группа ${group}: ${n}, в сводке ${count}`);
  }
  const noDesc = colors.filter((v) => !v.description.trim()).length;
  if (noDesc !== s.colorWithoutDescription) errors.push(`без описания ${noDesc}, в сводке ${s.colorWithoutDescription}`);
  const dup = duplicateGroupCount(vars);
  if (dup !== s.duplicateValueGroups) errors.push(`групп дублей ${dup}, в сводке ${s.duplicateValueGroups}`);
  const empty = vars.filter((v) => v.scopes.length === 0).map((v) => v.name);
  if (empty.join('|') !== s.emptyScopes.join('|')) errors.push(`пустые scopes: ${empty.join(', ')}`);
  for (const v of colors) {
    for (const mode of ['day', 'night'] as const) {
      const value = v[mode];
      if (typeof value !== 'string' || !parseColor(value)) errors.push(`${v.name}: ${mode} «${String(value)}» не #RRGGBB[@альфа]`);
    }
  }
  if (new Set(vars.map((v) => v.name)).size !== vars.length) errors.push('имена переменных повторяются');
  return errors;
}
