/**
 * Стенд концентрических скруглений (presentbook-16, AID-153) — модель без DOM.
 *
 * Относительно реального Dialog Rider (слово PD 07.12): числа и токены — из
 * спецификации чата 💠 Rider · Dialog по мастеру 1576:8287 (Rider Components).
 * Цепочка: R_screen ─ inset ─ R_dialog ─ padding ─ R_button.
 * Концентрично: R_dialog = R_screen − inset, R_button = R_dialog − padding.
 *
 * Радиусы сверяются со шкалой Rider (`products/rider/radiusData.ts`):
 * значение вне шкалы помечается «без токена», ничего не подставляется.
 */
import { riderRadiusTokens } from './products/rider/radiusData';

/** Dialog Rider по мастеру — все числа из спецификации 07.12. */
export const DIALOG = {
  screen: { w: 390, h: 844 },
  /** Остров: radius-32. */
  radius: 32,
  /** От края экрана: бока space-16; низ 34 — без токена (safe area), без скругления экрана — space-16. */
  insetSide: 16,
  insetBottomSafeArea: 34,
  /** Паддинги острова: верх space-20, низ space-16. */
  padTop: 20,
  padBottom: 16,
  /** IconSurface 68×68, radius-pill. */
  icon: 68,
  /** Content: верх space-16, бока space-20, низ space-8; Title → Subtitle space-6. */
  contentTop: 16,
  contentSide: 20,
  contentBottom: 8,
  titleGap: 6,
  /** Footer: верх space-16, бока space-16; между кнопками space-8. */
  footerTop: 16,
  footerSide: 16,
  buttonGap: 8,
  /** Кнопка: высота 56 — без токена, radius-16. */
  buttonHeight: 56,
  buttonRadius: 16,
  /** Крестик: круг 28 (без токена), 20 сверху и 16 справа. */
  close: { size: 28, top: 20, right: 16 },
} as const;

export type Strategy = 'D' | 'A' | 'B' | 'G';

export interface Variant {
  value: Strategy;
  /** Короткое название для переключателя. */
  label: string;
  /** Название человеческим языком. */
  title: string;
  /** Что это значит — одна-две фразы. */
  meaning: string;
  pros: string[];
  cons: string[];
}

/** Варианты для решения PD — без технических обозначений (правка sergej 07.12). */
export const STRATEGIES: Variant[] = [
  {
    value: 'D',
    label: 'Как сейчас',
    title: 'Как сейчас в Dialog',
    meaning: 'Скругление окна и кнопок не зависит от телефона. Скругление окна подобрано под кнопку, а не под экран.',
    pros: ['Ничего не меняем ни в макетах, ни в коде', 'Кнопка внутри окна стоит ровно, с одинаковым отступом в углу'],
    cons: [
      'На телефонах с сильно скруглённым экраном угол окна выглядит острее угла экрана',
      'На экране без скругления окно кажется слишком круглым',
    ],
  },
  {
    value: 'A',
    label: 'Под экран',
    title: 'Окно повторяет экран',
    meaning: 'Скругление окна подстраивается под скругление экрана, а скругление кнопок — под окно. Как будто окно — уменьшенная копия экрана.',
    pros: ['Отступ в углу такой же, как по краям окна, — выглядит как родной системный элемент', 'Хорошо смотрится на любом скруглённом экране'],
    cons: [
      'На каждом телефоне своё скругление — сложнее в коде и в макетах',
      'Не задать одним значением в библиотеке — правило вместо токена',
      'На экране без скругления окно и кнопки становятся почти прямыми',
    ],
  },
  {
    value: 'B',
    label: 'Сдвигаем окно',
    title: 'Окно не меняется, меняется отступ',
    meaning: 'Скругление окна и кнопок одно на всех телефонах. Чтобы угол окна не упирался в угол экрана, окно отодвигается от краёв сильнее там, где экран скруглён сильнее.',
    pros: ['Одни и те же значения скругления везде', 'Отступ подбирается так, чтобы угол окна не лез в угол экрана'],
    cons: [
      'На сильно скруглённых экранах окно уже и меньше места для текста',
      'Отступ от краёв экрана разный на разных телефонах',
    ],
  },
  {
    value: 'G',
    label: 'Кнопка-капсула',
    title: 'Кнопки-капсулы',
    meaning: 'Кнопки полностью круглые по бокам, а окно скруглено ровно под них.',
    pros: ['Капсула всегда ровно вписывается в угол окна', 'Мягкий, современный вид'],
    cons: [
      'Меняется вид кнопок: сейчас в Dialog у кнопок скругление 16, а не капсула — придётся менять кнопку и в других местах',
      'Окно получается очень круглым и хуже смотрится на экране без скругления',
    ],
  },
];

/** Вид угла — для сравнения рядом со стратегиями. */
export const CORNER_MODES: { value: 'arc' | 'smooth'; label: string; title: string; meaning: string; pros: string[]; cons: string[] }[] = [
  {
    value: 'arc',
    label: 'Обычный',
    title: 'Обычное скругление',
    meaning: 'Угол — четверть круга, как по умолчанию в вебе и на Android.',
    pros: ['Просто сделать на любой платформе'],
    cons: ['Там, где дуга переходит в прямую, заметен «перелом»; рядом с углом экрана iPhone выглядит грубее'],
  },
  {
    value: 'smooth',
    label: 'Плавный',
    title: 'Плавное скругление',
    meaning: 'Угол переходит в прямую постепенно, как углы экрана и иконок iPhone.',
    pros: ['Угол окна выглядит родным рядом с углом экрана'],
    cons: ['В вебе и на Android нужен отдельный способ отрисовки'],
  },
];

/** Рамки устройств: угол экрана, pt. «Свой» — ползунок R_screen. */
export const DEVICE_RADII: { label: string; radius: number }[] = [
  { label: 'Экран без скругления', radius: 0 },
  { label: 'Небольшое скругление', radius: 47 },
  { label: 'Среднее скругление', radius: 55 },
  { label: 'Сильное скругление', radius: 62 },
];

export interface Params {
  rScreen: number;
  /** Отступ острова от боков экрана; в Б — нижняя граница clamp. */
  inset: number;
  /** Б — верхняя граница clamp. */
  insetMax: number;
  /** Отступ кнопок от боков острова (Footer); низ острова — DIALOG.padBottom, не двигается. */
  padding: number;
  /** Б — постоянный радиус кнопки. */
  rButton: number;
  /** А — нижняя граница радиусов каскада. */
  rMin: number;
}

export const DEFAULT_PARAMS: Params = {
  rScreen: 55,
  inset: DIALOG.insetSide,
  insetMax: 32,
  padding: DIALOG.footerSide,
  rButton: DIALOG.buttonRadius,
  rMin: 8,
};

export interface Chain {
  inset: number;
  rDialog: number;
  rButton: number;
  /** Отступ кнопок от боков острова (Footer); в «Dialog сейчас» — space-16 мастера. */
  padding: number;
  /** Кнопка-капсула (Г). */
  pill: boolean;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export function resolveChain(strategy: Strategy, rScreen: number, p: Params): Chain {
  if (strategy === 'D') return { inset: DIALOG.insetSide, rDialog: DIALOG.radius, rButton: DIALOG.buttonRadius, padding: DIALOG.footerSide, pill: false };
  if (strategy === 'A') {
    const rDialog = Math.max(p.rMin, rScreen - p.inset);
    return { inset: p.inset, rDialog, rButton: Math.max(p.rMin, rDialog - p.padding), padding: p.padding, pill: false };
  }
  if (strategy === 'B') {
    const rDialog = p.rButton + p.padding;
    const max = Math.max(p.inset, p.insetMax);
    return { inset: clamp(rScreen - rDialog, p.inset, max), rDialog, rButton: p.rButton, padding: p.padding, pill: false };
  }
  const rButton = DIALOG.buttonHeight / 2;
  return { inset: p.inset, rDialog: rButton + p.padding, rButton, padding: p.padding, pill: true };
}

/** Низ острова: safe area 34 на экране со скруглением, иначе — как бока (space-16 в мастере). */
export function bottomInset(rScreen: number, sideInset: number): number {
  return rScreen > 0 ? Math.max(DIALOG.insetBottomSafeArea, sideInset) : sideInset;
}

/** Расстояние от точки (в осях угла: x, y ≥ 0 от вершины) до края внешней формы радиуса R; < 0 — снаружи. */
function insideDistance(R: number, x: number, y: number): number {
  if (x < R && y < R) return R - Math.hypot(R - x, R - y);
  return Math.min(x, y);
}

/**
 * Зазор в углу между внешней формой (радиус rOut) и внутренним элементом
 * (радиус rIn), сдвинутым на ox по горизонтали и oy по вертикали: наименьшее
 * расстояние от дуги элемента до дуги формы (дуга — по 91 точке). При
 * концентричности и равных отступах равен отступу. Отрицательный — элемент
 * выходит за форму и обрезается.
 */
export function cornerGap(rOut: number, ox: number, oy: number, rIn: number): number {
  const R = Math.max(0, rOut);
  const r = Math.max(0, rIn);
  let gap = Math.min(ox, oy);
  for (let i = 0; i <= 90; i += 1) {
    const t = (i * Math.PI) / 180;
    gap = Math.min(gap, insideDistance(R, ox + r - r * Math.cos(t), oy + r - r * Math.sin(t)));
  }
  return gap;
}

export type Shape = 'rect' | 'circle' | 'pill';

export type Fit = 'concentric' | 'narrows' | 'widens' | 'clipped';

/**
 * Метка углового элемента (бриф Штаба 07.12):
 * — элемент выходит за форму — «Обрезается»;
 * — круг и капсула — всегда «Допустимо»;
 * — прямоугольник: радиус меньше (R_out − отступ) — «Зазор сужается»,
 *   равен — «Концентрично», больше — «Допустимо». При разных отступах
 *   (низ острова 34, бока 16) «сужается» — только если зазор по кривой
 *   действительно меньше меньшего отступа.
 */
export function fitOf(rOut: number, ox: number, oy: number, rIn: number, shape: Shape = 'rect'): Fit {
  const gap = cornerGap(rOut, ox, oy, rIn);
  if (gap < -0.01) return 'clipped';
  if (shape !== 'rect') return 'widens';
  const m = Math.min(ox, oy);
  const target = Math.max(0, rOut - m);
  if (Math.abs(rIn - target) <= 0.5 && Math.abs(gap - m) <= 0.5) return 'concentric';
  return gap < m - 0.5 ? 'narrows' : 'widens';
}

export const FIT_META: Record<Fit, { label: string; tone: 'success' | 'error' | 'neutral' }> = {
  concentric: { label: 'Ровно', tone: 'success' },
  narrows: { label: 'Угол тесный', tone: 'error' },
  widens: { label: 'Допустимо', tone: 'neutral' },
  clipped: { label: 'Обрезается', tone: 'error' },
};

export interface CornerElement {
  name: string;
  shape: Shape;
  radius: number;
  /** Отступ от края острова: по горизонтали и вертикали. */
  ox: number;
  oy: number;
}

/** Элементы в углах острова для текущего варианта Dialog. */
export function cornerElements(chain: Chain, showClose: boolean): CornerElement[] {
  const out: CornerElement[] = [
    { name: 'Кнопка (нижние углы)', shape: chain.pill ? 'pill' : 'rect', radius: chain.rButton, ox: chain.padding, oy: DIALOG.padBottom },
  ];
  if (showClose) {
    out.push({ name: 'Крестик (правый верхний)', shape: 'circle', radius: DIALOG.close.size / 2, ox: DIALOG.close.right, oy: DIALOG.close.top });
  }
  return out;
}

/** R_dialog ≤ мин. радиус прямоугольного углового элемента + его отступ; null — прямоугольников в углах нет. */
export function dialogRadiusLimit(elements: CornerElement[]): number | null {
  const rects = elements.filter((e) => e.shape === 'rect');
  if (rects.length === 0) return null;
  return Math.min(...rects.map((e) => e.radius + Math.min(e.ox, e.oy)));
}

const TOKEN_BY_VALUE = new Map(
  riderRadiusTokens.filter((t) => t.valueLabel !== '50%').map((t) => [Number(t.valueLabel), t.name]),
);

/** Имя токена Rider для радиуса или null — «без токена». Капсула и круг — `radius-pill`. */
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
