import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { DsPageHeader } from './DsPageHeader';
import { DS_PORTAL_LAYOUT_TOKENS, DS_TOKEN_TABLE_STYLE } from './dsChangelogTable';
import { DS_PRODUCT_ACCENT_STYLE } from './dsProductAccent';
import {
  DEFAULT_PARAMS,
  DEVICE_RADII,
  FIT_META,
  STRATEGIES,
  cornerGap,
  fitOf,
  radiusToken,
  resolveChain,
  roundedRectPath,
  uniform,
  type Chain,
  type CornerMode,
  type CornerRadii,
  type Params,
  type Strategy,
} from './cornerRadiusModel';

/**
 * «Rider · Скругления: диалог и угол экрана» (presentbook-16, AID-153) —
 * `aidteam.pro/rider/preview/corner-radius`. Только по прямой ссылке.
 *
 * Стенд для решения PD: какая стратегия держит концентричность цепочки
 * R_screen ─ inset ─ R_dialog ─ padding ─ R_button. Расчёт — `cornerRadiusModel.ts`.
 *
 * Оформление — `products/persefona/rules/persefona-presentbook-pages.md`:
 * `DsPageHeader`, каркас 1280 на белом, `h2` — heading-m, `h3` — heading-s,
 * таблица `ds-token-table`, статусы — `pf-badge`, только светлая тема.
 * Рамки устройств — контент стенда, не тема страницы.
 */

const PAGE_TITLE = 'Rider · Скругления: диалог и угол экрана';
const ISSUE = { url: 'https://github.com/RickOBrian/aid/issues/769' };

/** Логический экран, pt (iPhone 6.1″) и масштаб рамки на странице. */
const SCREEN_W = 393;
const SCREEN_H = 852;
const SCALE = 0.55;
/** Содержимое диалога без полей и кнопки, pt: иконка 48 + 16 + заголовок 24 + 8 + текст 2×20 + 24. */
const DIALOG_BODY = 160;
/** Зазор между двумя кнопками — spacing-8. */
const BUTTON_GAP = 8;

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
  return token ? <code className="pf-code-s">{token}</code> : <span className="pf-label-s crp-muted">нет токена</span>;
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

function buttonRadii(chain: Chain, buttons: Buttons, rInner: number): CornerRadii[] {
  if (buttons === 'one') return [uniform(chain.rButton)];
  return [
    { tl: rInner, tr: rInner, br: rInner, bl: chain.rButton },
    { tl: rInner, tr: rInner, br: chain.rButton, bl: rInner },
  ];
}

function Device({
  label,
  rScreen,
  chain,
  params,
  mode,
  buttons,
}: {
  label: string;
  rScreen: number;
  chain: Chain;
  params: Params;
  mode: CornerMode;
  buttons: Buttons;
}) {
  const h = params.buttonHeight;
  const dialogW = SCREEN_W - 2 * chain.inset;
  const dialogH = 2 * params.padding + DIALOG_BODY + h;
  const dialogX = chain.inset;
  const dialogY = SCREEN_H - chain.inset - dialogH;
  const innerW = dialogW - 2 * params.padding;
  const btnW = buttons === 'one' ? innerW : (innerW - BUTTON_GAP) / 2;
  const radii = buttonRadii(chain, buttons, params.rInner);

  const dialogFit = fitOf(rScreen, chain.inset, chain.rDialog);
  const buttonFit = fitOf(chain.rDialog, params.padding, chain.rButton);
  const screenPath = roundedRectPath(SCREEN_W, SCREEN_H, uniform(rScreen), mode);
  const dialogPath = roundedRectPath(dialogW, dialogH, uniform(chain.rDialog), mode);
  const btnPaths = radii.map((r) => roundedRectPath(btnW, h, r, mode));

  return (
    <figure className="crp-device">
      <div className="crp-device-head">
        <h3 className="pf-heading-s">{label}</h3>
        <span className="pf-label-s crp-muted">R_screen {rScreen}</span>
      </div>
      <div className="crp-frame" style={{ width: SCREEN_W * SCALE, height: SCREEN_H * SCALE }}>
        <div className="crp-stage" style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${SCALE})` }}>
          <div className="crp-screen" style={clipStyle(screenPath)}>
            <div
              className="crp-dialog"
              style={{ ...clipStyle(dialogPath), left: dialogX, top: dialogY, width: dialogW, height: dialogH, padding: params.padding }}
            >
              <span className="crp-icon" aria-hidden="true">
                !
              </span>
              <p className="pf-heading-s crp-title">Выйдите заранее</p>
              <p className="pf-body-m crp-text">Водитель будет через 3 минуты. Ожидание бесплатно 5 минут, дальше — по тарифу.</p>
              <div className="crp-buttons" style={{ height: h }}>
                {btnPaths.map((path, i) => (
                  <span key={i} className="crp-button pf-label-s" style={{ ...clipStyle(path), width: btnW, height: h }}>
                    {buttons === 'two' && i === 0 ? 'Позже' : 'Понятно'}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <svg className="crp-outline" width={SCREEN_W} height={SCREEN_H} aria-hidden="true">
            <path d={screenPath} className="crp-outline-screen" />
            <path
              d={dialogPath}
              transform={`translate(${dialogX} ${dialogY})`}
              className={dialogFit === 'narrows' ? 'crp-outline-error' : 'crp-outline-none'}
            />
            {btnPaths.map((path, i) => (
              <path
                key={i}
                d={path}
                transform={`translate(${dialogX + params.padding + i * (btnW + BUTTON_GAP)} ${dialogY + dialogH - params.padding - h})`}
                className={buttonFit === 'narrows' ? 'crp-outline-error' : 'crp-outline-none'}
              />
            ))}
          </svg>
        </div>
      </div>
      <figcaption className="crp-device-meta">
        <span className="pf-label-s">
          inset {fmt(chain.inset)} · R_dialog {fmt(chain.rDialog)} · R_button {fmt(chain.rButton)}
        </span>
        <span className="crp-fit">
          <span className="pf-label-s crp-muted">Диалог</span>
          <span className={badgeClass(FIT_META[dialogFit].tone)}>{FIT_META[dialogFit].label}</span>
        </span>
        <span className="crp-fit">
          <span className="pf-label-s crp-muted">Кнопка</span>
          <span className={badgeClass(FIT_META[buttonFit].tone)}>{FIT_META[buttonFit].label}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function CornerRadiusPage() {
  const [strategy, setStrategy] = useState<Strategy>('A');
  const [mode, setMode] = useState<CornerMode>('smooth');
  const [buttons, setButtons] = useState<Buttons>('one');
  const [params, setParams] = useState<Params>(DEFAULT_PARAMS);

  useEffect(() => {
    document.title = PAGE_TITLE;
  }, []);

  const set = (key: keyof Params, v: number) => setParams((p) => ({ ...p, [key]: v }));
  const devices = useMemo(
    () => [{ label: 'Свой угол', radius: params.rScreen }, ...DEVICE_RADII],
    [params.rScreen],
  );
  const chain = resolveChain(strategy, params.rScreen, params);
  const pill = strategy === 'G';
  const rows: { link: string; value: number; token: boolean; pill?: boolean; fit?: ReturnType<typeof fitOf>; gap?: number }[] = [
    { link: 'R_screen', value: params.rScreen, token: false },
    { link: 'inset', value: chain.inset, token: false },
    {
      link: 'R_dialog',
      value: chain.rDialog,
      token: true,
      fit: fitOf(params.rScreen, chain.inset, chain.rDialog),
      gap: cornerGap(params.rScreen, chain.inset, chain.rDialog),
    },
    { link: 'padding', value: params.padding, token: false },
    {
      link: 'R_button',
      value: chain.rButton,
      token: true,
      pill,
      fit: fitOf(chain.rDialog, params.padding, chain.rButton),
      gap: cornerGap(chain.rDialog, params.padding, chain.rButton),
    },
  ];

  return (
    <div className="crp-root">
      <style>{CRP_STYLE}</style>
      <div className="crp-page">
        <DsPageHeader title="Скругления: диалог и угол экрана" showSearch={false} />

        <div className="crp-meta">
          <span className="pf-badge pf-badge--warning">Ждёт решения</span>
          <span className="pf-label-s crp-muted">стенд для выбора стратегии</span>
          <span className="pf-label-s">
            <IssueLink link={ISSUE} />
          </span>
        </div>

        <p className="pf-body-m crp-lead">
          Цепочка R_screen ─ inset ─ R_dialog ─ padding ─ R_button концентрична, когда каждый внутренний радиус равен внешнему
          минус отступ между ними. Одно звено обязано плавать — стратегия решает какое. Старт — макет Dialog Rider: inset 16,
          padding 16.
        </p>

        <section className="crp-section" aria-labelledby="crp-controls-title">
          <h2 id="crp-controls-title" className="pf-heading-m">
            Настройки
          </h2>
          <div className="crp-controls">
            <Segment
              id="crp-strategy"
              label="Стратегия"
              value={strategy}
              options={STRATEGIES.map((s) => ({ value: s.value, label: s.label }))}
              onChange={setStrategy}
            />
            <Segment
              id="crp-mode"
              label="Угол"
              value={mode}
              options={[
                { value: 'arc', label: 'Дуга' },
                { value: 'smooth', label: 'Плавная' },
              ]}
              onChange={setMode}
            />
            <Segment
              id="crp-buttons"
              label="Кнопки"
              value={buttons}
              options={[
                { value: 'one', label: 'Одна' },
                { value: 'two', label: 'Две в ряд' },
              ]}
              onChange={setButtons}
            />
          </div>
          <p className="pf-body-m crp-muted">{STRATEGIES.find((s) => s.value === strategy)?.hint}</p>
          <div className="crp-sliders">
            <Slider id="rScreen" label="R_screen — свой угол" value={params.rScreen} min={0} max={62} onChange={set} />
            <Slider id="inset" label={strategy === 'B' ? 'inset — минимум' : 'inset'} value={params.inset} min={0} max={40} onChange={set} />
            {strategy === 'B' && <Slider id="insetMax" label="inset — максимум" value={params.insetMax} min={0} max={62} onChange={set} />}
            <Slider id="padding" label="padding" value={params.padding} min={0} max={32} onChange={set} />
            {strategy === 'A' && <Slider id="rMin" label="Минимум радиуса" value={params.rMin} min={0} max={32} onChange={set} radius />}
            {strategy === 'B' && <Slider id="rButton" label="R_button" value={params.rButton} min={0} max={32} onChange={set} radius />}
            <Slider id="buttonHeight" label="Высота кнопки h" value={params.buttonHeight} min={32} max={64} onChange={set} />
            {buttons === 'two' && (
              <Slider id="rInner" label="Внутренние углы кнопок" value={params.rInner} min={0} max={32} onChange={set} radius />
            )}
          </div>
        </section>

        <section className="crp-section" aria-labelledby="crp-devices-title">
          <h2 id="crp-devices-title" className="pf-heading-m">
            Устройства
          </h2>
          <p className="pf-body-m crp-lead">
            Красная обводка и метка «Зазор сужается» — внутренний радиус меньше концентричного: в углу зазор уже отступа, угол
            диалога или кнопки лезет к краю. «Допустимо» — радиус больше концентричного, зазор в углу шире отступа.
          </p>
          <div className="crp-devices">
            {devices.map((d) => (
              <Device
                key={d.label}
                label={d.label}
                rScreen={d.radius}
                chain={resolveChain(strategy, d.radius, params)}
                params={params}
                mode={mode}
                buttons={buttons}
              />
            ))}
          </div>
        </section>

        <section className="crp-section" aria-labelledby="crp-chain-title">
          <h2 id="crp-chain-title" className="pf-heading-m">
            Цепочка для своего угла · R_screen {params.rScreen}
          </h2>
          <div className="ds-token-table-wrap">
            <table className="ds-token-table crp-table">
              <thead>
                <tr>
                  <th scope="col">Звено</th>
                  <th scope="col">Значение, pt</th>
                  <th scope="col">Токен Rider</th>
                  <th scope="col">Зазор в углу, pt</th>
                  <th scope="col">Сверка</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.link}>
                    <td>
                      <code className="pf-code-s">{r.link}</code>
                    </td>
                    <td>{fmt(r.value)}</td>
                    <td>{r.token ? <TokenNote value={r.value} pill={r.pill} /> : <span className="crp-muted">—</span>}</td>
                    <td>{r.gap === undefined ? <span className="crp-muted">—</span> : fmt(Math.round(r.gap * 10) / 10)}</td>
                    <td>
                      {r.fit ? (
                        <span className={badgeClass(FIT_META[r.fit].tone)}>{FIT_META[r.fit].label}</span>
                      ) : (
                        <span className="crp-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="pf-label-s crp-muted">
            Зазор считается по диагонали для дуги; у плавного угла он близок, но не равен. Токены — шкала Rider radius-2…32 и
            radius-pill; значение вне шкалы помечено «нет токена».
          </p>
        </section>
      </div>
    </div>
  );
}

const CRP_STYLE = `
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
  grid-template-columns: repeat(auto-fill, minmax(${SCREEN_W * SCALE}px, 1fr)); /* pf-gap: рамка 393 pt × 0,55 */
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
}
.crp-icon {
  width: 48px; height: 48px; /* pf-gap: иконка в круге диалога Rider, 48 pt */
  border-radius: var(--pf-radius-pill);
  background: var(--pf-bg-accent-status-warning-main);
  color: var(--pf-text-warning);
  display: inline-flex; align-items: center; justify-content: center;
  font: var(--pf-font-heading-s);
  flex-shrink: 0;
}
.crp-title { margin-top: var(--pf-spacing-16) !important; height: 24px; /* pf-gap: строка заголовка в расчёте высоты */ }
.crp-text {
  margin-top: var(--pf-spacing-8) !important;
  height: 40px; /* pf-gap: две строки текста в расчёте высоты */
  overflow: hidden;
  color: var(--pf-text-secondary);
}
.crp-buttons { margin-top: auto; display: flex; gap: ${BUTTON_GAP}px; /* spacing-8 */ }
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
