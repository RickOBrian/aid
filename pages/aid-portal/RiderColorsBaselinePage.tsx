import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { DsPageHeader } from './DsPageHeader';
import { DS_PORTAL_LAYOUT_TOKENS, DS_TOKEN_TABLE_STYLE } from './dsChangelogTable';
import { ColorModeValueDisplay, DS_COLOR_SWATCH_STYLE } from './dsColorSwatch';
import { DS_PRODUCT_ACCENT_STYLE } from './dsProductAccent';
import { DS_VALUE_META_STYLE } from './dsValueMeta';
import { STATUS_META, formatDate } from './riderColorsPlanModel';
import {
  FREEZE_PATH,
  SHOW_FILTERS,
  SNAPSHOT,
  SNAPSHOT_PATH,
  buildRows,
  filterRows,
  groupCounts,
  parseColor,
  stepC2,
  validateSnapshot,
  type BaselineRow,
  type ShowFilter,
} from './riderColorsBaselineModel';

/**
 * «Rider · Цвета: снимок Ц2» (presentbook-15, AID-149) —
 * `aidteam.pro/rider/preview/colors-baseline`. Только по прямой ссылке:
 * со шага Ц2 страницы плана (`/rider/preview/colors-plan`), без ссылок из меню.
 *
 * Все 165 переменных коллекции `color-sem` Rider Tokens из снимка
 * `changes/rider/baseline/` (импорт, без перепечатки): Day и Night, описание,
 * scopes, дубли значений; поиск и фильтры. Статус — шага Ц2 из `riderColorsPlan.json`.
 *
 * Оформление — `products/persefona/rules/persefona-presentbook-pages.md`:
 * `DsPageHeader`, каркас 1280 на белом, `h2` — heading-m, `h3` — heading-s,
 * таблица `ds-token-table` с прокруткой на узком, статусы — `pf-badge`,
 * плашка — Banner Warning, ссылки `.ds-accent-link`, только светлая тема.
 */

const PAGE_TITLE = 'Rider · Цвета: снимок Ц2';

function badgeClass(tone: string): string {
  return tone === 'neutral' ? 'pf-badge' : `pf-badge pf-badge--${tone}`;
}

/** Внешняя ссылка (GitHub): адрес не из портала, `withBase()` не нужен. */
function ExternalLink({ link, children }: { link: { url: string }; children: ReactNode }) {
  return (
    <a className="ds-accent-link" href={link.url} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

function ModeValue({ value }: { value: string | boolean }) {
  const color = typeof value === 'string' ? parseColor(value) : null;
  if (color) return <ColorModeValueDisplay value={color} />;
  return <code className="pf-code-s">{String(value)}</code>;
}

function VariableRow({ row }: { row: BaselineRow }) {
  return (
    <tr>
      <td className="rcb-col-name">
        <span className="rcb-name">{row.name}</span>
        {row.type !== 'COLOR' && <span className="pf-label-s rcb-muted">{row.type}</span>}
        {row.hiddenFromPublishing && <span className="pf-badge">Скрыта</span>}
      </td>
      <td>
        <ModeValue value={row.day} />
      </td>
      <td>
        <ModeValue value={row.night} />
      </td>
      <td className="rcb-col-description">
        {row.description.trim() ? row.description : <span className="rcb-muted">Нет описания</span>}
      </td>
      <td>
        {row.scopes.length > 0 ? (
          <ul className="rcb-plain-list">
            {row.scopes.map((s) => (
              <li key={s}>
                <code className="pf-code-s">{s}</code>
              </li>
            ))}
          </ul>
        ) : (
          <span className="rcb-muted">Пусто</span>
        )}
      </td>
      <td>
        {row.duplicates.length > 0 ? (
          <ul className="rcb-plain-list">
            {row.duplicates.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        ) : (
          <span className="rcb-muted">—</span>
        )}
      </td>
    </tr>
  );
}

export function RiderColorsBaselinePage() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const [show, setShow] = useState<ShowFilter>('all');

  const errors = useMemo(() => validateSnapshot(SNAPSHOT), []);
  const rows = useMemo(() => buildRows(SNAPSHOT.variables), []);
  const groups = useMemo(() => groupCounts(rows), [rows]);
  const visible = useMemo(() => filterRows(rows, { query, group, show }), [rows, query, group, show]);
  const step = stepC2();
  const s = SNAPSHOT.summary;
  const duplicateColors = rows.filter((r) => r.duplicates.length > 0).length;
  const filtered = query.trim() !== '' || group !== 'all' || show !== 'all';

  useEffect(() => {
    document.title = PAGE_TITLE;
  }, []);

  return (
    <div className="rcb-root">
      <style>{RCB_STYLE}</style>
      <div className="rcb-page">
        <DsPageHeader
          title="Цвета: снимок Ц2"
          backHref="/preview/colors-plan"
          backAriaLabel="Назад к плану переработки цветов"
          searchValue={query}
          onSearchChange={setQuery}
          searchPlaceholder="Имя, описание, значение"
          searchAriaLabel="Поиск по переменным"
        />

        <div className="rcb-meta">
          {step && <span className={badgeClass(STATUS_META[step.status].tone)}>{STATUS_META[step.status].label}</span>}
          <span className="pf-label-s rcb-muted">шаг Ц2 · только по прямой ссылке</span>
          <span className="pf-label-s rcb-muted">снимок {formatDate(SNAPSHOT.taken)}</span>
          <span className="pf-label-s">
            <ExternalLink link={{ url: SNAPSHOT.issue }}>задача {SNAPSHOT.task}</ExternalLink>
          </span>
        </div>

        <p className="pf-body-m rcb-lead">
          Все переменные коллекции {SNAPSHOT.source.collection} файла {SNAPSHOT.source.file} на {formatDate(SNAPSHOT.taken)} —
          база переработки цветов Rider для шагов Ц3–Ц13. Значения — литералы, алиасов нет.
        </p>

        {errors.length > 0 && (
          <div className="rcb-banner" role="alert">
            <h3 className="pf-heading-s rcb-banner-title">Снимок расходится со своей сводкой</h3>
            <ul className="pf-body-m">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="rcb-banner">
          <h3 className="pf-heading-s rcb-banner-title">Коллекция заморожена до Ц13</h3>
          <p className="pf-body-m">
            С {formatDate(SNAPSHOT.taken)} в color-sem — никаких новых переменных, переименований, правок значений, описаний и scopes вне
            шагов эпика {SNAPSHOT.epic}. Расхождение Figma с этим снимком — сигнал остановиться. Подробно —{' '}
            <code className="pf-code-s">{FREEZE_PATH}</code>.
          </p>
        </div>

        <section className="rcb-section" aria-labelledby="rcb-summary-title">
          <h2 id="rcb-summary-title" className="pf-heading-m">
            Сводка
          </h2>
          <div className="rcb-card">
            <dl className="rcb-figures">
              <div>
                <dt className="pf-label-s rcb-muted">Переменных</dt>
                <dd className="pf-heading-m">{s.total}</dd>
                <dd className="pf-label-s rcb-muted">
                  {s.color} цветов и {s.service.length} служебные
                </dd>
              </div>
              <div>
                <dt className="pf-label-s rcb-muted">Без описания</dt>
                <dd className="pf-heading-m">{s.colorWithoutDescription}</dd>
                <dd className="pf-label-s rcb-muted">цветов</dd>
              </div>
              <div>
                <dt className="pf-label-s rcb-muted">Групп дублей</dt>
                <dd className="pf-heading-m">{s.duplicateValueGroups}</dd>
                <dd className="pf-label-s rcb-muted">{duplicateColors} цветов с одинаковыми Day и Night</dd>
              </div>
              <div>
                <dt className="pf-label-s rcb-muted">Пустые scopes</dt>
                <dd className="pf-heading-m">{s.emptyScopes.length}</dd>
                <dd className="pf-label-s rcb-muted">только для мастеров</dd>
              </div>
            </dl>
            <p className="pf-body-m">
              <span className="rcb-muted">Версия: </span>
              {s.version}.
            </p>
          </div>
        </section>

        <section className="rcb-section" aria-labelledby="rcb-table-title">
          <h2 id="rcb-table-title" className="pf-heading-m">
            Переменные · {filtered ? `${visible.length} из ${rows.length}` : rows.length}
          </h2>
          <div className="rcb-filters">
            <div className="rcb-field">
              <label className="pf-label-s rcb-muted" htmlFor="rcb-group">
                Группа
              </label>
              <select id="rcb-group" className="rcb-select" value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="all">Все · {rows.length}</option>
                {groups.map((g) => (
                  <option key={g.group} value={g.group}>
                    {g.group} · {g.count}
                  </option>
                ))}
              </select>
            </div>
            <div className="rcb-field">
              <span id="rcb-show-label" className="pf-label-s rcb-muted">
                Показать
              </span>
              <div className="rcb-segment" role="group" aria-labelledby="rcb-show-label">
                {SHOW_FILTERS.map((f) => (
                  <button key={f.value} type="button" aria-pressed={show === f.value} onClick={() => setShow(f.value)}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {visible.length > 0 ? (
            <div className="ds-token-table-wrap">
              <table className="ds-token-table rcb-table">
                <thead>
                  <tr>
                    <th scope="col">Имя</th>
                    <th scope="col">День</th>
                    <th scope="col">Ночь</th>
                    <th scope="col">Описание</th>
                    <th scope="col">Scopes</th>
                    <th scope="col">Дубли</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row) => (
                    <VariableRow key={row.id} row={row} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="pf-body-m rcb-muted">Ничего не нашлось — измените поиск или фильтры.</p>
          )}
        </section>

        <footer className="pf-label-s rcb-muted">
          Источник — <code className="pf-code-s">{SNAPSHOT_PATH}</code>, сверен контрольной суммой FNV-1a{' '}
          <code className="pf-code-s">{SNAPSHOT.check.fnv1a}</code>. Страница читает файл как есть; новый снимок — новый
          файл.
        </footer>
      </div>
    </div>
  );
}

const RCB_STYLE = `
${DS_TOKEN_TABLE_STYLE}
${DS_PRODUCT_ACCENT_STYLE}
${DS_VALUE_META_STYLE}
${DS_COLOR_SWATCH_STYLE}
.rcb-root {
  min-height: 100vh;
  background: var(--pf-bg-surface-main);
  color: var(--pf-text-primary);
  font-family: var(--pf-type-family-sans-1);
}
.rcb-page {
  box-sizing: border-box;
  max-width: 1280px;
  margin: 0 auto;
  padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingDesktop};
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-16);
}
@media (max-width: 1023px) {
  .rcb-page { padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingTablet}; }
}
@media (max-width: 767px) {
  .rcb-page { padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingMobile}; }
}
.rcb-root p, .rcb-root h2, .rcb-root h3, .rcb-root dl, .rcb-root dd { margin: 0; }
.rcb-root dt { font-weight: var(--pf-type-weight-400); }
.rcb-muted { color: var(--pf-text-secondary); }
.rcb-meta { display: flex; align-items: center; flex-wrap: wrap; gap: var(--pf-spacing-8); }
.rcb-lead { max-width: 640px; color: var(--pf-text-secondary); }
.rcb-section { display: flex; flex-direction: column; gap: var(--pf-spacing-16); margin-top: var(--pf-spacing-32); }
/* Banner Warning (Kit 40:54) */
.rcb-banner {
  background: var(--pf-bg-accent-status-warning-main);
  border-radius: var(--pf-radius-m);
  padding: var(--pf-spacing-16) var(--pf-spacing-24);
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-8);
}
.rcb-banner-title { color: var(--pf-text-warning); }
.rcb-banner ul { margin: 0; padding-left: var(--pf-spacing-20); }
.rcb-banner code { overflow-wrap: anywhere; }
.rcb-card {
  background: var(--pf-bg-surface-main);
  border: 1px solid var(--pf-line-default);
  border-radius: var(--pf-radius-l);
  padding: var(--pf-spacing-24);
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-16);
}
.rcb-figures { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--pf-spacing-24); }
@media (max-width: 1023px) { .rcb-figures { grid-template-columns: 1fr 1fr; } }
@media (max-width: 479px) { .rcb-figures { grid-template-columns: 1fr; } }
.rcb-figures > div { display: grid; gap: var(--pf-spacing-2); align-content: start; }
.rcb-filters { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--pf-spacing-16) var(--pf-spacing-24); }
.rcb-field { display: flex; flex-direction: column; gap: var(--pf-spacing-6); min-width: 0; }
.rcb-select {
  min-height: 36px; /* pf-gap: высота поля — как у сегмента и поиска шапки, токена нет */
  padding: var(--pf-spacing-6) var(--pf-spacing-12);
  font: var(--pf-font-label-s);
  color: var(--pf-text-primary);
  background: var(--pf-bg-surface-main);
  border: 1px solid var(--pf-line-default);
  border-radius: var(--pf-radius-m);
}
.rcb-select:focus-visible { outline: var(--pf-focus-ring); outline-offset: var(--pf-focus-offset); }
/* Сегмент — как у страниц компонентов (SwitchPage, dsw-sandbox-segment) */
.rcb-segment {
  display: inline-flex;
  flex-wrap: wrap;
  border: 1px solid var(--pf-line-default);
  border-radius: var(--pf-radius-m);
  background: var(--pf-bg-surface-main);
}
.rcb-segment > button:first-child { border-top-left-radius: inherit; border-bottom-left-radius: inherit; }
.rcb-segment > button:last-child { border-top-right-radius: inherit; border-bottom-right-radius: inherit; border-right: none; }
.rcb-segment button {
  margin: 0;
  min-height: 34px; /* pf-gap: высота поля 36 минус рамка — как у select */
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
.rcb-segment button[aria-pressed="true"] {
  background: var(--ds-selected-bg);
  color: var(--ds-selected-text);
  font-weight: var(--pf-type-weight-500);
}
.rcb-segment button:focus-visible { position: relative; z-index: 1; outline: var(--pf-focus-ring); outline-offset: var(--pf-focus-offset); }
.rcb-table { min-width: 1080px; /* pf-gap: мин. ширина таблицы шести колонок — прокрутка на узком, токена нет */ }
.rcb-table td { vertical-align: top; }
.rcb-col-name { min-width: 200px; /* pf-gap: колонка имени, токена нет */ }
.rcb-col-name > * { display: block; }
.rcb-col-name > * + * { margin-top: var(--pf-spacing-4); }
.rcb-col-name > .pf-badge { display: inline-flex; }
.rcb-name { font-weight: var(--pf-type-weight-500); overflow-wrap: anywhere; }
.rcb-col-description { min-width: 240px; color: var(--pf-text-secondary); /* pf-gap: колонка описания, токена нет */ }
.rcb-plain-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--pf-spacing-2); }
`;
