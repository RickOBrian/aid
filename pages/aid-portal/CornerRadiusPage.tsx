import { useEffect, useState, type CSSProperties } from 'react';
import { DsPageHeader } from './DsPageHeader';
import { DS_PORTAL_LAYOUT_TOKENS, DS_TOKEN_TABLE_STYLE } from './dsChangelogTable';
import { DS_PRODUCT_ACCENT_STYLE } from './dsProductAccent';
import {
  DEFAULT_PARAMS,
  DEVICE_RADII,
  DIALOG,
  FIT_META,
  CORNER_MODES,
  STRATEGIES,
  bottomInset,
  cornerElements,
  cornerGap,
  dialogRadiusLimit,
  fitOf,
  radiusToken,
  resolveChain,
  roundedRectPath,
  uniform,
  type Chain,
  type CornerMode,
  type Fit,
  type Params,
  type Strategy,
} from './cornerRadiusModel';

/**
 * «Rider · Скругления: диалог и угол экрана» (presentbook-16, AID-153) —
 * `aidteam.pro/rider/preview/corner-radius`. Только по прямой ссылке.
 *
 * Стенд для решения PD относительно реального Dialog Rider (слово PD 07.12):
 * остров, IconSurface, Content, Footer и крестик — по спецификации чата
 * 💠 Rider · Dialog (мастер 1576:8287). Расчёт — `cornerRadiusModel.ts`.
 *
 * Оформление — `products/persefona/rules/persefona-presentbook-pages.md`:
 * `DsPageHeader`, каркас 1280 на белом, `h2` — heading-m, `h3` — heading-s,
 * таблица `ds-token-table`, статусы — `pf-badge`, только светлая тема.
 * Рамки устройств — контент стенда, не тема страницы.
 */

const PAGE_TITLE = 'Rider · Скругления: диалог и угол экрана';
const ISSUE = { url: 'https://github.com/RickOBrian/aid/issues/769' };

const SCREEN_W = DIALOG.screen.w;
const SCREEN_H = DIALOG.screen.h;
const SCALE = 0.55;
/** Высота строк текста в расчёте высоты острова: Title — 1 строка, Subtitle — 2. Без токена. */
const TITLE_H = 24;
const SUBTITLE_H = 40;

type Buttons = 'one' | 'two';

/** Внешняя ссылка (GitHub): адрес не из портала, `withBase()` не нужен. */
function IssueLink({ link }: { link: { url: string } }) {
  return (
    <a className="ds-accent-link" href={link.url} target="_blank" rel="noreferrer">
      задача AID-153
    </a>
  );
}

function badgeClass(tone: string): string {
  return tone === 'neutral' ? 'pf-badge' : `pf-badge pf-badge--${tone}`;
}

function FitBadge({ fit }: { fit: Fit }) {
  return <span className={badgeClass(FIT_META[fit].tone)}>{FIT_META[fit].label}</span>;
}

function Segment<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (next: T) => void;
}) {
  return (
    <div className="crp-field">
      <span id={id} className="pf-label-s crp-muted">
        {label}
      </span>
      <div className="crp-segment" role="group" aria-labelledby={id}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TokenNote({ value, pill = false }: { value: number; pill?: boolean }) {
  const token = radiusToken(value, pill);
  return token ? <code className="pf-code-s">{token}</code> : <span className="pf-label-s crp-muted">без токена</span>;
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  onChange,
  radius = false,
}: {
  id: keyof Params;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (key: keyof Params, v: number) => void;
  radius?: boolean;
}) {
  return (
    <div className="crp-slider">
      <label className="pf-label-s" htmlFor={`crp-${id}`}>
        {label}
      </label>
      <input
        id={`crp-${id}`}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(id, Number(e.target.value))}
      />
      <span className="crp-slider-value">
        <span className="pf-code-s">{value} pt</span>
        {radius && <TokenNote value={value} />}
      </span>
    </div>
  );
}

function clipStyle(path: string): CSSProperties {
  return { clipPath: `path('${path}')` };
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

interface Options {
  mode: CornerMode;
  buttons: Buttons;
  showIcon: boolean;
  showClose: boolean;
}

/** Геометрия острова Dialog на экране для одной рамки. */
function layout(chain: Chain, rScreen: number, p: Params, o: Options) {
  const n = o.buttons === 'one' ? 1 : 2;
  const footerH = DIALOG.footerTop + n * DIALOG.buttonHeight + (n - 1) * DIALOG.buttonGap;
  const contentH = DIALOG.contentTop + TITLE_H + DIALOG.titleGap + SUBTITLE_H + DIALOG.contentBottom;
  const h = DIALOG.padTop + (o.showIcon ? DIALOG.icon : 0) + contentH + footerH + DIALOG.padBottom;
  const w = SCREEN_W - 2 * chain.inset;
  const bottom = bottomInset(rScreen, chain.inset);
  return { w, h, x: chain.inset, y: SCREEN_H - bottom - h, bottom, n, btnW: w - 2 * chain.padding };
}

function Device({
  label,
  rScreen,
  chain,
  params,
  options,
}: {
  label: string;
  rScreen: number;
  chain: Chain;
  params: Params;
  options: Options;
}) {
  const g = layout(chain, rScreen, params, options);
  const elements = cornerElements(chain, options.showClose);
  const dialogFit = fitOf(rScreen, g.x, g.bottom, chain.rDialog);
  const fits = elements.map((e) => fitOf(chain.rDialog, e.ox, e.oy, e.radius, e.shape));
  const buttonFit = fits[0];
  const closeFit = options.showClose ? fits[1] : null;
  const screenPath = roundedRectPath(SCREEN_W, SCREEN_H, uniform(rScreen), options.mode);
  const dialogPath = roundedRectPath(g.w, g.h, uniform(chain.rDialog), options.mode);
  const btnPath = roundedRectPath(g.btnW, DIALOG.buttonHeight, uniform(chain.rButton), options.mode);
  const isError = (f: Fit | null) => f === 'narrows' || f === 'clipped';
  const btnY = (i: number) => g.h - DIALOG.padBottom - (g.n - i) * DIALOG.buttonHeight - (g.n - 1 - i) * DIALOG.buttonGap;

  return (
    <figure className="crp-device">
      <div className="crp-device-head">
        <h3 className="pf-heading-s">{label}</h3>
      </div>
      <div className="crp-frame" style={{ width: SCREEN_W * SCALE, height: SCREEN_H * SCALE }}>
        <div className="crp-stage" style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${SCALE})` }}>
          <div className="crp-screen" style={clipStyle(screenPath)}>
            <div className="crp-dialog" style={{ ...clipStyle(dialogPath), left: g.x, top: g.y, width: g.w, height: g.h }}>
              {options.showIcon && (
                <span className="crp-icon" aria-hidden="true">
                  !
                </span>
              )}
              <div className="crp-content">
                <p className="pf-heading-s crp-title">Выйдите заранее</p>
                <p className="pf-body-m crp-text">Водитель будет через 3 минуты. Ожидание бесплатно 5 минут, дальше — по тарифу.</p>
              </div>
              {options.showClose && (
                <span
                  className="crp-close"
                  aria-hidden="true"
                  style={{ top: DIALOG.close.top, left: g.w - DIALOG.close.right - DIALOG.close.size }}
                >
                  ✕
                </span>
              )}
              {Array.from({ length: g.n }, (_, i) => (
                <span
                  key={i}
                  className={`crp-button pf-label-s${i === 1 ? ' crp-button--secondary' : ''}`}
                  style={{
                    ...clipStyle(btnPath),
                    position: 'absolute',
                    left: chain.padding,
                    top: btnY(i),
                    width: g.btnW,
                    height: DIALOG.buttonHeight,
                  }}
                >
                  {i === 0 ? 'Понятно' : 'Позже'}
                </span>
              ))}
            </div>
          </div>
          <svg className="crp-outline" width={SCREEN_W} height={SCREEN_H} aria-hidden="true">
            <path d={screenPath} className="crp-outline-screen" />
            <path d={dialogPath} transform={`translate(${g.x} ${g.y})`} className={isError(dialogFit) ? 'crp-outline-error' : 'crp-outline-none'} />
            {Array.from({ length: g.n }, (_, i) => (
              <path
                key={i}
                d={btnPath}
                transform={`translate(${g.x + chain.padding} ${g.y + btnY(i)})`}
                className={isError(buttonFit) ? 'crp-outline-error' : 'crp-outline-none'}
              />
            ))}
          </svg>
        </div>
      </div>
      <figcaption className="crp-device-meta">
        <span className="crp-fit">
          <span className="pf-label-s crp-muted">Окно</span>
          <FitBadge fit={dialogFit} />
        </span>
        <span className="crp-fit">
          <span className="pf-label-s crp-muted">Кнопка</span>
          <FitBadge fit={buttonFit} />
        </span>
        {closeFit && (
          <span className="crp-fit">
            <span className="pf-label-s crp-muted">Крестик</span>
            <FitBadge fit={closeFit} />
          </span>
        )}
      </figcaption>
    </figure>
  );
}

function VariantCard({
  variant,
  active,
  onPick,
}: {
  variant: { title: string; meaning: string; pros: string[]; cons: string[] };
  active: boolean;
  onPick: () => void;
}) {
  return (
    <article className="crp-variant" aria-current={active ? 'true' : undefined}>
      <div className="crp-variant-head">
        <h3 className="pf-heading-s">{variant.title}</h3>
        <button
          type="button"
          className="crp-pick pf-label-s"
          aria-pressed={active}
          aria-label={`Показать на макетах: ${variant.title}`}
          onClick={onPick}
        >
          {active ? 'На макетах' : 'Показать'}
        </button>
      </div>
      <p className="pf-body-m">{variant.meaning}</p>
      <div className="crp-proscons">
        <div>
          <p className="pf-label-s crp-muted">Плюсы</p>
          <ul className="pf-body-m crp-list">
            {variant.pros.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="pf-label-s crp-muted">Минусы</p>
          <ul className="pf-body-m crp-list">
            {variant.cons.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function CornerRadiusPage() {
  const [strategy, setStrategy] = useState<Strategy>('D');
  const [mode, setMode] = useState<CornerMode>('smooth');
  const [buttons, setButtons] = useState<Buttons>('two');
  const [showIcon, setShowIcon] = useState<'on' | 'off'>('on');
  const [showClose, setShowClose] = useState<'on' | 'off'>('off');
  const [params, setParams] = useState<Params>(DEFAULT_PARAMS);

  useEffect(() => {
    document.title = PAGE_TITLE;
  }, []);

  const set = (key: keyof Params, v: number) => setParams((p) => ({ ...p, [key]: v }));
  const options: Options = { mode, buttons, showIcon: showIcon === 'on', showClose: showClose === 'on' };
  const devices = [{ label: 'Свой угол', radius: params.rScreen }, ...DEVICE_RADII];
  const chain = resolveChain(strategy, params.rScreen, params);
  const g = layout(chain, params.rScreen, params, options);
  const elements = cornerElements(chain, options.showClose);
  const limit = dialogRadiusLimit(elements);
  const limitOk = limit === null || chain.rDialog <= limit + 0.5;

  const rows: { what: string; shape: string; value: number; pill?: boolean; offset?: string; gap?: number; fit?: Fit }[] = [
    { what: 'Угол экрана', shape: '—', value: params.rScreen },
    {
      what: 'Остров Dialog',
      shape: 'прямоугольник',
      value: chain.rDialog,
      offset: `${fmt(g.x)} сбоку / ${fmt(g.bottom)} снизу`,
      gap: cornerGap(params.rScreen, g.x, g.bottom, chain.rDialog),
      fit: fitOf(params.rScreen, g.x, g.bottom, chain.rDialog),
    },
    ...elements.map((e) => ({
      what: e.name,
      shape: e.shape === 'rect' ? 'прямоугольник' : e.shape === 'pill' ? 'капсула' : 'круг',
      value: e.radius,
      pill: e.shape !== 'rect',
      offset: `${fmt(e.ox)} сбоку / ${fmt(e.oy)} ${e.name.startsWith('Крестик') ? 'сверху' : 'снизу'}`,
      gap: cornerGap(chain.rDialog, e.ox, e.oy, e.radius),
      fit: fitOf(chain.rDialog, e.ox, e.oy, e.radius, e.shape),
    })),
  ];

  return (
    <div className="crp-root">
      <style>{CRP_STYLE}</style>
      <div className="crp-page">
        <DsPageHeader title="Скругления: диалог и угол экрана" showSearch={false} />

        <div className="crp-meta">
          <span className="pf-badge pf-badge--warning">Ждёт решения</span>
          <span className="pf-label-s crp-muted">стенд по Dialog Rider</span>
          <span className="pf-label-s">
            <IssueLink link={ISSUE} />
          </span>
        </div>

        <p className="pf-body-m crp-lead">
          Наш диалог Rider на телефонах с разными углами экрана. Красиво, когда отступ в углу такой же, как по краям: угол окна
          повторяет угол экрана, а угол кнопки — угол окна. Ниже — варианты, как этого добиться, с плюсами и минусами;
          переключайте и смотрите на макетах.
        </p>

        <section className="crp-section" aria-labelledby="crp-controls-title">
          <h2 id="crp-controls-title" className="pf-heading-m">
            Настройки
          </h2>
          <div className="crp-controls">
            <Segment
              id="crp-strategy"
              label="Вариант"
              value={strategy}
              options={STRATEGIES.map((s) => ({ value: s.value, label: s.label }))}
              onChange={setStrategy}
            />
            <Segment
              id="crp-buttons"
              label="Кнопки"
              value={buttons}
              options={[
                { value: 'one', label: 'Одна' },
                { value: 'two', label: 'Две столбиком' },
              ]}
              onChange={setButtons}
            />
            <Segment
              id="crp-icon"
              label="Иконка сверху"
              value={showIcon}
              options={[
                { value: 'on', label: 'Да' },
                { value: 'off', label: 'Нет' },
              ]}
              onChange={setShowIcon}
            />
            <Segment
              id="crp-close"
              label="Крестик"
              value={showClose}
              options={[
                { value: 'on', label: 'Да' },
                { value: 'off', label: 'Нет' },
              ]}
              onChange={setShowClose}
            />
            <Segment
              id="crp-mode"
              label="Вид угла"
              value={mode}
              options={CORNER_MODES.map((m) => ({ value: m.value, label: m.label }))}
              onChange={setMode}
            />
          </div>
          <div className="crp-sliders">
            <Slider id="rScreen" label="Скругление экрана — свой телефон" value={params.rScreen} min={0} max={62} onChange={set} />
            <Slider id="inset" label={strategy === 'B' ? 'Отступ окна от краёв — не меньше' : 'Отступ окна от краёв экрана'} value={params.inset} min={0} max={40} onChange={set} />
            {strategy === 'B' && <Slider id="insetMax" label="Отступ окна от краёв — не больше" value={params.insetMax} min={0} max={62} onChange={set} />}
            {strategy !== 'D' && <Slider id="padding" label="Отступ кнопок от краёв окна" value={params.padding} min={0} max={32} onChange={set} />}
            {strategy === 'A' && <Slider id="rMin" label="Наименьшее скругление" value={params.rMin} min={0} max={32} onChange={set} />}
            {strategy === 'B' && <Slider id="rButton" label="Скругление кнопок" value={params.rButton} min={0} max={32} onChange={set} />}
          </div>
        </section>

        <section className="crp-section" aria-labelledby="crp-variants-title">
          <h2 id="crp-variants-title" className="pf-heading-m">
            Варианты
          </h2>
          <div className="crp-variants">
            {STRATEGIES.map((v) => (
              <VariantCard key={v.value} variant={v} active={v.value === strategy} onPick={() => setStrategy(v.value)} />
            ))}
          </div>
          <div className="crp-variants crp-variants--two">
            {CORNER_MODES.map((v) => (
              <VariantCard key={v.value} variant={v} active={v.value === mode} onPick={() => setMode(v.value)} />
            ))}
          </div>
        </section>

        <section className="crp-section" aria-labelledby="crp-devices-title">
          <h2 id="crp-devices-title" className="pf-heading-m">
            Как это выглядит
          </h2>
          <p className="pf-body-m crp-lead">
            «Ровно» — отступ в углу такой же, как по краям. «Допустимо» — в углу отступ чуть больше, это не бросается в глаза.
            «Угол тесный» (красная обводка) — угол окна или кнопки подходит к краю ближе, чем остальные стороны. «Обрезается» —
            элемент не помещается в угол и срезается.
          </p>
          <div className="crp-devices">
            {devices.map((d) => (
              <Device key={d.label} label={d.label} rScreen={d.radius} chain={resolveChain(strategy, d.radius, params)} params={params} options={options} />
            ))}
          </div>
        </section>

        <section className="crp-section" aria-labelledby="crp-chain-title">
          <h2 id="crp-chain-title" className="pf-heading-m">
            Числа для сверки
          </h2>
          <div className="crp-limit">
            <span className="pf-body-m">
              Ограничение: R_dialog ≤ мин. радиус прямоугольника в углу + отступ ={' '}
              {limit === null ? 'нет — в углах только круг и капсула' : `${fmt(limit)} pt`}
            </span>
            {limit !== null && (
              <span className={badgeClass(limitOk ? 'success' : 'error')}>
                {limitOk ? `R_dialog ${fmt(chain.rDialog)} — в пределах` : `R_dialog ${fmt(chain.rDialog)} — больше`}
              </span>
            )}
          </div>
          <div className="ds-token-table-wrap">
            <table className="ds-token-table crp-table">
              <thead>
                <tr>
                  <th scope="col">Что в углу</th>
                  <th scope="col">Форма</th>
                  <th scope="col">Радиус, pt</th>
                  <th scope="col">Токен Rider</th>
                  <th scope="col">Отступ от края, pt</th>
                  <th scope="col">Зазор в углу, pt</th>
                  <th scope="col">Сверка</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.what}>
                    <td>{r.what}</td>
                    <td>{r.shape}</td>
                    <td>{fmt(r.value)}</td>
                    <td>
                      <TokenNote value={r.value} pill={r.pill} />
                    </td>
                    <td>{r.offset ?? <span className="crp-muted">—</span>}</td>
                    <td>{r.gap === undefined ? <span className="crp-muted">—</span> : fmt(Math.round(r.gap * 10) / 10)}</td>
                    <td>{r.fit ? <FitBadge fit={r.fit} /> : <span className="crp-muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="pf-label-s crp-muted">
            Числа — мастер Dialog 1576:8287 (Rider Components). Без токена: низ 34 (safe area), высота кнопки 56, круг крестика 28,
            строки текста. Зазор считается по дуге; у плавного угла он близок, но не равен.
          </p>
        </section>
      </div>
    </div>
  );
}

const CRP_STYLE = `
.crp-variants { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); /* §8: не больше трёх карточек в ряд */ gap: var(--pf-spacing-16); }
@media (max-width: 767px) { .crp-variants, .crp-variants--two { grid-template-columns: 1fr; } }
.crp-variant {
  background: var(--pf-bg-surface-main);
  border: 1px solid var(--pf-line-default);
  border-radius: var(--pf-radius-l);
  padding: var(--pf-spacing-24);
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-12);
  min-width: 0;
}
.crp-variant[aria-current="true"] { border-color: var(--ds-accent); }
.crp-variant-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--pf-spacing-8); }
.crp-pick {
  margin: 0; padding: 0; border: none; background: none; cursor: pointer;
  color: var(--ds-accent); text-decoration: var(--ds-link-decoration);
}
.crp-pick:hover { text-decoration: underline; }
.crp-pick[aria-pressed="true"] { color: var(--pf-text-secondary); cursor: default; text-decoration: none; }
.crp-pick:focus-visible { outline: var(--pf-focus-ring); outline-offset: var(--pf-focus-offset); }
.crp-proscons { display: grid; gap: var(--pf-spacing-12); }
.crp-list { margin: var(--pf-spacing-4) 0 0; padding-left: var(--pf-spacing-20); display: grid; gap: var(--pf-spacing-4); }
${DS_TOKEN_TABLE_STYLE}
${DS_PRODUCT_ACCENT_STYLE}
.crp-root {
  min-height: 100vh;
  background: var(--pf-bg-surface-main);
  color: var(--pf-text-primary);
  font-family: var(--pf-type-family-sans-1);
}
.crp-page {
  box-sizing: border-box;
  max-width: 1280px;
  margin: 0 auto;
  padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingDesktop};
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-16);
}
@media (max-width: 1023px) { .crp-page { padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingTablet}; } }
@media (max-width: 767px) { .crp-page { padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingMobile}; } }
.crp-root p, .crp-root h2, .crp-root h3, .crp-root figure { margin: 0; }
.crp-muted { color: var(--pf-text-secondary); }
.crp-meta { display: flex; align-items: center; flex-wrap: wrap; gap: var(--pf-spacing-8); }
.crp-lead { max-width: 640px; color: var(--pf-text-secondary); }
.crp-section { display: flex; flex-direction: column; gap: var(--pf-spacing-16); margin-top: var(--pf-spacing-32); }
.crp-controls { display: flex; flex-wrap: wrap; gap: var(--pf-spacing-16) var(--pf-spacing-24); }
.crp-field { display: flex; flex-direction: column; gap: var(--pf-spacing-6); min-width: 0; }
/* Сегмент — как у страниц компонентов (SwitchPage, dsw-sandbox-segment) */
.crp-segment {
  display: inline-flex;
  flex-wrap: wrap;
  border: 1px solid var(--pf-line-default);
  border-radius: var(--pf-radius-m);
  background: var(--pf-bg-surface-main);
}
.crp-segment > button:first-child { border-top-left-radius: inherit; border-bottom-left-radius: inherit; }
.crp-segment > button:last-child { border-top-right-radius: inherit; border-bottom-right-radius: inherit; border-right: none; }
.crp-segment button {
  margin: 0;
  min-height: 34px; /* pf-gap: высота сегмента 36 минус рамка, токена нет */
  padding: var(--pf-spacing-6) var(--pf-spacing-12);
  border: none;
  border-right: 1px solid var(--pf-line-default);
  background: transparent;
  font: var(--pf-font-label-s);
  font-weight: var(--pf-type-weight-400);
  color: var(--pf-text-primary);
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease;
}
.crp-segment button[aria-pressed="true"] {
  background: var(--ds-selected-bg);
  color: var(--ds-selected-text);
  font-weight: var(--pf-type-weight-500);
}
.crp-segment button:focus-visible { position: relative; z-index: 1; outline: var(--pf-focus-ring); outline-offset: var(--pf-focus-offset); }
.crp-sliders {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); /* pf-gap: ширина ползунка, токена нет */
  gap: var(--pf-spacing-16) var(--pf-spacing-24);
}
.crp-slider { display: grid; gap: var(--pf-spacing-4); }
.crp-slider input { width: 100%; margin: 0; accent-color: var(--ds-accent); }
.crp-slider input:focus-visible { outline: var(--pf-focus-ring); outline-offset: var(--pf-focus-offset); }
.crp-slider-value { display: flex; align-items: center; gap: var(--pf-spacing-8); }
.crp-devices {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(${SCREEN_W * SCALE}px, 1fr)); /* pf-gap: рамка 390 pt × 0,55 */
  gap: var(--pf-spacing-16);
}
.crp-device { display: flex; flex-direction: column; gap: var(--pf-spacing-8); min-width: 0; }
.crp-device-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--pf-spacing-8); }
.crp-frame { position: relative; overflow: hidden; }
.crp-stage { position: absolute; top: 0; left: 0; transform-origin: top left; }
.crp-screen { position: absolute; inset: 0; background: var(--pf-bg-surface-muted); }
.crp-dialog {
  position: absolute;
  box-sizing: border-box;
  background: var(--pf-bg-surface-main);
  display: flex;
  flex-direction: column;
  padding-top: ${DIALOG.padTop}px; /* space-20 Dialog */
}
.crp-content { padding: ${DIALOG.contentTop}px ${DIALOG.contentSide}px ${DIALOG.contentBottom}px; /* space-16 / 20 / 8 Dialog */ }
.crp-icon {
  align-self: center;
  width: ${DIALOG.icon}px; height: ${DIALOG.icon}px; /* IconSurface 68 Dialog: иконка + space-20 */
  border-radius: var(--pf-radius-pill);
  background: var(--pf-bg-accent-status-warning-main);
  color: var(--pf-text-warning);
  display: inline-flex; align-items: center; justify-content: center;
  font: var(--pf-font-heading-s);
  flex-shrink: 0;
}
.crp-dialog .crp-title { height: ${TITLE_H}px; text-align: center; /* pf-gap: строка заголовка в расчёте высоты */ }
.crp-dialog .crp-text {
  margin-top: ${DIALOG.titleGap}px; /* space-6 Dialog */
  height: ${SUBTITLE_H}px; /* pf-gap: две строки подзаголовка в расчёте высоты */
  overflow: hidden;
  text-align: center;
  color: var(--pf-text-secondary);
}
.crp-button.crp-button--secondary { background: var(--pf-bg-surface-muted); color: var(--pf-text-primary); }
.crp-close {
  position: absolute;
  width: ${DIALOG.close.size}px; height: ${DIALOG.close.size}px; /* круг крестика 28 — без токена */
  border-radius: var(--pf-radius-pill);
  background: var(--pf-bg-surface-muted);
  color: var(--pf-text-secondary);
  display: inline-flex; align-items: center; justify-content: center;
  font: var(--pf-font-label-s);
}
.crp-limit { display: flex; flex-wrap: wrap; align-items: center; gap: var(--pf-spacing-8); }
.crp-button {
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--pf-bg-accent-main);
  color: var(--pf-text-inverse);
  font-weight: var(--pf-type-weight-500);
}
.crp-outline { position: absolute; top: 0; left: 0; overflow: visible; pointer-events: none; }
.crp-outline path { fill: none; }
.crp-outline-screen { stroke: var(--pf-line-default); stroke-width: 2; }
.crp-outline-error { stroke: var(--pf-text-error); stroke-width: 3; }
.crp-outline-none { stroke: none; }
.crp-device-meta { display: flex; flex-direction: column; gap: var(--pf-spacing-4); }
.crp-fit { display: flex; align-items: center; gap: var(--pf-spacing-8); }
.crp-table { min-width: 640px; /* pf-gap: мин. ширина таблицы — прокрутка на узком, токена нет */ }
`;
