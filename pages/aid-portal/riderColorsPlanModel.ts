/**
 * «Rider · Цвета: план переработки» (presentbook-14, AID-127) — модель без DOM.
 *
 * Данные — `riderColorsPlan.json` рядом (формат — в его поле `_format`).
 * Статусы меняют владельцы шагов правкой JSON; код страницы не трогается.
 */
import raw from './riderColorsPlan.json';

export type StepStatus = 'not-started' | 'in-progress' | 'waiting-decision' | 'in-review' | 'accepted';

export const STEP_STATUSES: StepStatus[] = ['not-started', 'in-progress', 'waiting-decision', 'in-review', 'accepted'];

/** Статус словами и тоном бейджа Kit (`pf-badge--<tone>`), таблица §7 persefona-presentbook-pages: «На приёмке» — ждёт другого → warning. */
export const STATUS_META: Record<StepStatus, { label: string; tone: 'neutral' | 'info' | 'warning' | 'success' }> = {
  'not-started': { label: 'Не начат', tone: 'neutral' },
  'in-progress': { label: 'В работе', tone: 'info' },
  'waiting-decision': { label: 'Ждёт решения', tone: 'warning' },
  'in-review': { label: 'На приёмке', tone: 'warning' },
  accepted: { label: 'Принят', tone: 'success' },
};

export interface PlanLink {
  label: string;
  url: string;
}

export interface PlanStep {
  id: string;
  title: string;
  description: string;
  where: string;
  owner: string;
  comment: string;
  status: StepStatus;
  statusNote?: string;
  links?: PlanLink[];
}

export interface FigmaPage {
  name: string;
  nodeId: string;
  note?: string;
}

export interface FigmaFile {
  name: string;
  fileKey: string;
  pages: FigmaPage[];
}

export interface RiderColorsPlan {
  task: string;
  issue: string;
  updated: string;
  goal: string;
  now: { step: string; lead: string; blocker: string };
  waitingPd: { text: string; note?: string }[];
  facts: string[];
  order: string[];
  steps: PlanStep[];
  figmaFiles: FigmaFile[];
  figmaAlso: { name: string; fileKey: string }[];
}

export const PLAN = raw as RiderColorsPlan;

export function isStepStatus(value: unknown): value is StepStatus {
  return typeof value === 'string' && (STEP_STATUSES as string[]).includes(value);
}

/** Страница портала (`/rider/preview/…`): открывается в той же вкладке, адрес — через `withBase()`. */
export function isInternalUrl(url: string): boolean {
  return url.startsWith('/') && !url.startsWith('//');
}

/** Ссылка на страницу Figma: node-id через дефис, без параметра t=. */
export function figmaUrl(fileKey: string, nodeId?: string): string {
  const base = `https://www.figma.com/design/${fileKey}/`;
  return nodeId ? `${base}?node-id=${nodeId.replace(/:/g, '-')}` : base;
}

export function planProgress(steps: PlanStep[]): { accepted: number; total: number } {
  return { accepted: steps.filter((s) => s.status === 'accepted').length, total: steps.length };
}

export function countByStatus(steps: PlanStep[]): Record<StepStatus, number> {
  const out = Object.fromEntries(STEP_STATUSES.map((s) => [s, 0])) as Record<StepStatus, number>;
  for (const s of steps) out[s.status] += 1;
  return out;
}

/** «2026-12-02» → «02.12.2026». */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
}

/** Ошибки данных — страница показывает их сверху, тест не пускает в main. */
export function validatePlan(plan: RiderColorsPlan): string[] {
  const errors: string[] = [];
  plan.steps.forEach((s, i) => {
    if (s.id !== `Ц${i}`) errors.push(`шаг ${i}: id «${s.id}», ожидался «Ц${i}»`);
    if (!isStepStatus(s.status)) errors.push(`${s.id}: неизвестный статус «${String(s.status)}»`);
    for (const key of ['title', 'description', 'where', 'owner'] as const) {
      if (!s[key]?.trim()) errors.push(`${s.id}: пусто поле ${key}`);
    }
    for (const l of s.links ?? []) {
      if (!/^https:\/\//.test(l.url) && !isInternalUrl(l.url)) errors.push(`${s.id}: ссылка «${l.label}» не https и не страница портала`);
      if (/[?&]t=/.test(l.url)) errors.push(`${s.id}: ссылка «${l.label}» с параметром t=`);
    }
  });
  for (const f of plan.figmaFiles) {
    for (const p of f.pages) {
      if (!/^\d+-\d+$/.test(p.nodeId)) errors.push(`${f.name} · ${p.name}: node-id «${p.nodeId}» не через дефис`);
    }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(plan.updated)) errors.push(`updated: дата «${plan.updated}»`);
  return errors;
}
