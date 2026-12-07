/**
 * Стенд концентрических скруглений (presentbook-16, AID-153) — модель без DOM.
 *
 * Цепочка: R_screen ─ inset ─ R_dialog ─ padding ─ R_button.
 * Концентрично: R_dialog = R_screen − inset, R_button = R_dialog − padding.
 * Одно звено плавает — какое, задаёт стратегия (А, Б, Г).
 *
 * Радиусы сверяются со шкалой Rider (`products/rider/radiusData.ts`):
 * значение вне шкалы помечается «нет токена», ничего не подставляется.
 */
import { riderRadiusTokens } from './products/rider/radiusData';

export type Strategy = 'A' | 'B' | 'G';

export const STRATEGIES: { value: Strategy; label: string; hint: string }[] = [
  { value: 'A', label: 'А · каскад', hint: 'R_dialog = R_screen − inset, R_button = R_dialog − padding, не меньше минимума' },
  { value: 'B', label: 'Б · радиусы постоянные', hint: 'R_dialog = R_button + padding; плавает inset = clamp(R_screen − R_dialog, min, max)' },
  { value: 'G', label: 'Г · кнопка-капсула', hint: 'R_button = h / 2, R_dialog = h / 2 + padding' },
];

/** Рамки устройств: угол экрана, pt. «Свой» — ползунок R_screen. */
export const DEVICE_RADII: { label: string; radius: number }[] = [
  { label: 'Без скругления', radius: 0 },
  { label: '~47', radius: 47 },
  { label: '~55', radius: 55 },
  { label: '~62', radius: 62 },
];

export interface Params {
  rScreen: number;
  /** А и Г — отступ диалога от края экрана; Б — нижняя граница clamp. */
  inset: number;
  /** Б — верхняя граница clamp. */
  insetMax: number;
  padding: number;
  /** Б — постоянный радиус кнопки. */
  rButton: number;
  /** А — нижняя граница радиусов каскада. */
  rMin: number;
  /** Высота кнопки (Г: R_button = h / 2). */
  buttonHeight: number;
  /** Две кнопки в ряд: радиус внутренних углов. */
  rInner: number;
}

/** Старт — макет Dialog Rider: inset 16, padding 16 (бриф Штаба 04.12). Остальное — значения шкалы Rider. */
export const DEFAULT_PARAMS: Params = {
  rScreen: 55,
  inset: 16,
  insetMax: 32,
  padding: 16,
  rButton: 16,
  rMin: 8,
  buttonHeight: 48,
  rInner: 12,
};

export interface Chain {
  inset: number;
  rDialog: number;
  rButton: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export function resolveChain(strategy: Strategy, rScreen: number, p: Params): Chain {
  if (strategy === 'A') {
    const rDialog = Math.max(p.rMin, rScreen - p.inset);
    return { inset: p.inset, rDialog, rButton: Math.max(p.rMin, rDialog - p.padding) };
  }
  if (strategy === 'B') {
    const rDialog = p.rButton + p.padding;
    const max = Math.max(p.inset, p.insetMax);
    return { inset: clamp(rScreen - rDialog, p.inset, max), rDialog, rButton: p.rButton };
  }
  const rButton = p.buttonHeight / 2;
  return { inset: p.inset, rDialog: rButton + p.padding, rButton };
}

/**
 * Зазор в углу по диагонали между внешней дугой (R_out) и внутренней (R_in),
 * сдвинутой на offset: offset·√2 + (√2 − 1)·(R_in − R_out). При концентричности
 * (R_in = R_out − offset) зазор равен offset. Внешняя дуга не короче нуля.
 */
export function cornerGap(rOut: number, offset: number, rIn: number): number {
  const k = Math.SQRT2 - 1;
  return offset * Math.SQRT2 + k * (rIn - Math.max(0, rOut));
}

export type Fit = 'concentric' | 'narrows' | 'widens';

/**
 * Сверка пары «внешний — внутренний угол»:
 * — concentric: R_in = max(0, R_out − offset) с допуском 0,5 pt;
 * — narrows: R_in меньше концентричного — зазор в углу уже отступа, угол лезет к краю (ошибка);
 * — widens: R_in больше концентричного — зазор шире отступа (допустимо).
 */
export function fitOf(rOut: number, offset: number, rIn: number): Fit {
  const target = Math.max(0, rOut - offset);
  if (Math.abs(rIn - target) <= 0.5) return 'concentric';
  return rIn < target ? 'narrows' : 'widens';
}

export const FIT_META: Record<Fit, { label: string; tone: 'success' | 'error' | 'neutral' }> = {
  concentric: { label: 'Концентрично', tone: 'success' },
  narrows: { label: 'Зазор сужается', tone: 'error' },
  widens: { label: 'Допустимо', tone: 'neutral' },
};

const TOKEN_BY_VALUE = new Map(
  riderRadiusTokens.filter((t) => t.valueLabel !== '50%').map((t) => [Number(t.valueLabel), t.name]),
);

/** Имя токена Rider для радиуса или null — «нет токена». Капсула (h / 2) — `radius-pill`. */
export function radiusToken(value: number, isPill = false): string | null {
  if (isPill) return 'radius-pill';
  return Number.isInteger(value) ? (TOKEN_BY_VALUE.get(value) ?? null) : null;
}

export type CornerMode = 'arc' | 'smooth';

/** Сглаживание плавного угла — как «corner smoothing» в Figma (60 % — «iOS»). */
export const SMOOTHING = 0.6;

interface Corner {
  r: number;
  p: number;
  a: number;
  b: number;
  c: number;
  d: number;
  arc: number;
}

function corner(radius: number, smoothing: number, limit: number): Corner {
  const r = Math.max(0, Math.min(radius, limit));
  if (r === 0) return { r: 0, p: 0, a: 0, b: 0, c: 0, d: 0, arc: 0 };
  const p = Math.min((1 + smoothing) * r, limit);
  const s = Math.max(0, Math.min(smoothing, p / r - 1));
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const arcMeasure = 90 * (1 - s);
  const arc = Math.sin(rad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3ToP4 = r * Math.tan(rad(alpha / 2));
  const beta = 45 * s;
  const c = p3ToP4 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  const b = (p - arc - c - d) / 3;
  return { r, p, a: 2 * b, b, c, d, arc };
}

export interface CornerRadii {
  tl: number;
  tr: number;
  br: number;
  bl: number;
}

export function uniform(r: number): CornerRadii {
  return { tl: r, tr: r, br: r, bl: r };
}

const f = (n: number) => Number(n.toFixed(3));

/**
 * SVG-путь прямоугольника w×h со скруглением углов. `smooth` — плавная кривая
 * (суперэллипс по алгоритму corner smoothing Figma), `arc` — обычная дуга.
 */
export function roundedRectPath(w: number, h: number, radii: CornerRadii, mode: CornerMode): string {
  const s = mode === 'smooth' ? SMOOTHING : 0;
  const limit = Math.min(w, h) / 2;
  const tl = corner(radii.tl, s, limit);
  const tr = corner(radii.tr, s, limit);
  const br = corner(radii.br, s, limit);
  const bl = corner(radii.bl, s, limit);
  const parts: string[] = [`M ${f(w - tr.p)} 0`];
  if (tr.r) {
    parts.push(
      `c ${f(tr.a)} 0 ${f(tr.a + tr.b)} 0 ${f(tr.a + tr.b + tr.c)} ${f(tr.d)}`,
      `a ${f(tr.r)} ${f(tr.r)} 0 0 1 ${f(tr.arc)} ${f(tr.arc)}`,
      `c ${f(tr.d)} ${f(tr.c)} ${f(tr.d)} ${f(tr.b + tr.c)} ${f(tr.d)} ${f(tr.a + tr.b + tr.c)}`,
    );
  }
  parts.push(`L ${f(w)} ${f(h - br.p)}`);
  if (br.r) {
    parts.push(
      `c 0 ${f(br.a)} 0 ${f(br.a + br.b)} ${f(-br.d)} ${f(br.a + br.b + br.c)}`,
      `a ${f(br.r)} ${f(br.r)} 0 0 1 ${f(-br.arc)} ${f(br.arc)}`,
      `c ${f(-br.c)} ${f(br.d)} ${f(-(br.b + br.c))} ${f(br.d)} ${f(-(br.a + br.b + br.c))} ${f(br.d)}`,
    );
  }
  parts.push(`L ${f(bl.p)} ${f(h)}`);
  if (bl.r) {
    parts.push(
      `c ${f(-bl.a)} 0 ${f(-(bl.a + bl.b))} 0 ${f(-(bl.a + bl.b + bl.c))} ${f(-bl.d)}`,
      `a ${f(bl.r)} ${f(bl.r)} 0 0 1 ${f(-bl.arc)} ${f(-bl.arc)}`,
      `c ${f(-bl.d)} ${f(-bl.c)} ${f(-bl.d)} ${f(-(bl.b + bl.c))} ${f(-bl.d)} ${f(-(bl.a + bl.b + bl.c))}`,
    );
  }
  parts.push(`L 0 ${f(tl.p)}`);
  if (tl.r) {
    parts.push(
      `c 0 ${f(-tl.a)} 0 ${f(-(tl.a + tl.b))} ${f(tl.d)} ${f(-(tl.a + tl.b + tl.c))}`,
      `a ${f(tl.r)} ${f(tl.r)} 0 0 1 ${f(tl.arc)} ${f(-tl.arc)}`,
      `c ${f(tl.c)} ${f(-tl.d)} ${f(tl.b + tl.c)} ${f(-tl.d)} ${f(tl.a + tl.b + tl.c)} ${f(-tl.d)}`,
    );
  }
  parts.push('Z');
  return parts.join(' ');
}
