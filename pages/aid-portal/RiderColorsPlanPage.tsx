import { Fragment, useEffect, useMemo, type ReactNode } from 'react';
import { DsPageHeader } from './DsPageHeader';
import { DS_PORTAL_LAYOUT_TOKENS, DS_TOKEN_TABLE_STYLE } from './dsChangelogTable';
import { DS_PRODUCT_ACCENT_STYLE } from './dsProductAccent';
import { withBase } from './base';
import {
  PLAN,
  STATUS_META,
  STEP_STATUSES,
  countByStatus,
  figmaUrl,
  formatDate,
  isInternalUrl,
  planProgress,
  validatePlan,
  type PlanStep,
  type StepStatus,
} from './riderColorsPlanModel';

/**
 * «Rider · Цвета: план переработки» (presentbook-14, AID-127) —
 * `aidteam.pro/rider/preview/colors-plan`. Только по прямой ссылке, без ссылок из меню.
 *
 * План и текущий статус каждого шага; данные — `riderColorsPlan.json`, статусы
 * меняют владельцы шагов правкой JSON.
 *
 * Оформление — правило `products/persefona/rules/persefona-presentbook-pages.md`
 * (AID-128): шапка `DsPageHeader`, каркас 1280 на белом, `h2` — heading-m,
 * таблица `ds-token-table`, статусы — только `pf-badge--<тон>`, плашка —
 * Banner Warning, ссылки `.ds-accent-link`, только светлая тема.
 */

const PAGE_TITLE = 'Rider · Цвета: план переработки';

/** Бейдж статуса Kit: нейтральный — `pf-badge` без модификатора (§7). */
function badgeClass(tone: string): string {
  return tone === 'neutral' ? 'pf-badge' : `pf-badge pf-badge--${tone}`;
}

function StatusBadge({ status, note }: { status: StepStatus; note?: string }) {
  const meta = STATUS_META[status];
  return (
    <span className="rcp-status">
      <span className={badgeClass(meta.tone)}>{meta.label}</span>
      {note && <span className="pf-label-s rcp-muted">{note}</span>}
    </span>
  );
}

/** Внешняя ссылка (Figma, GitHub): адрес не из портала, `withBase()` не нужен. */
function ExternalLink({ link, children }: { link: { url: string }; children: ReactNode }) {
  return (
    <a className="ds-accent-link" href={link.url} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

function StepRow({ step }: { step: PlanStep }) {
  const links = step.links ?? [];
  return (
    <tr>
      <td>
        <span className="pf-code-s rcp-muted">{step.id}</span>
        <span className="pf-label-s rcp-step-title">{step.title}</span>
      </td>
      <td>{step.description}</td>
      <td>{step.where}</td>
      <td>{step.owner}</td>
      <td className="rcp-muted">
        {step.comment}
        {links.length > 0 && (
          <ul className="rcp-link-list">
            {links.map((l) => (
              <li key={l.url}>
                {isInternalUrl(l.url) ? (
                  <a className="ds-accent-link" href={withBase(l.url)}>
                    {l.label}
                  </a>
                ) : (
                  <ExternalLink link={{ url: l.url }}>{l.label}</ExternalLink>
                )}
              </li>
            ))}
          </ul>
        )}
      </td>
      <td>
        <StatusBadge status={step.status} note={step.statusNote} />
      </td>
    </tr>
  );
}

export function RiderColorsPlanPage() {
  const errors = useMemo(() => validatePlan(PLAN), []);
  const progress = planProgress(PLAN.steps);
  const counts = countByStatus(PLAN.steps);
  const pageCount = PLAN.figmaFiles.reduce((n, f) => n + f.pages.length, 0);

  useEffect(() => {
    document.title = PAGE_TITLE;
  }, []);

  return (
    <div className="rcp-root">
      <style>{RCP_STYLE}</style>
      <div className="rcp-page">
        <DsPageHeader title="Цвета: план переработки" showSearch={false} />

        <div className="rcp-meta">
          <span className="pf-badge pf-badge--warning">Не опубликовано</span>
          <span className="pf-label-s rcp-muted">только по прямой ссылке</span>
          <span className="pf-label-s rcp-muted">обновлено {formatDate(PLAN.updated)}</span>
          <span className="pf-label-s">
            <ExternalLink link={{ url: PLAN.issue }}>задача {PLAN.task}</ExternalLink>
          </span>
        </div>

        <p className="pf-body-m rcp-lead">{PLAN.goal}</p>

        {errors.length > 0 && (
          <div className="rcp-banner" role="alert">
            <h3 className="pf-heading-s rcp-banner-title">В данных ошибки — поправьте riderColorsPlan.json</h3>
            <ul className="pf-body-m">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <section className="rcp-section" aria-labelledby="rcp-summary-title">
          <h2 id="rcp-summary-title" className="pf-heading-m">
            Сводка
          </h2>
          <div className="rcp-summary">
            <div className="rcp-card">
              <h3 className="pf-heading-s">Прогресс</h3>
              <p className="pf-heading-m">
                {progress.accepted} из {progress.total}
              </p>
              <p className="pf-body-m rcp-muted">шагов принято</p>
              <ul className="rcp-counts">
                {STEP_STATUSES.slice()
                  .reverse()
                  .filter((s) => counts[s] > 0)
                  .map((s) => (
                    <li key={s}>
                      <span className={badgeClass(STATUS_META[s].tone)}>{STATUS_META[s].label}</span>
                      <span className="pf-label-s">{counts[s]}</span>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="rcp-card">
              <h3 className="pf-heading-s">Сейчас</h3>
              <dl className="rcp-dl">
                <div>
                  <dt className="pf-label-s rcp-muted">Шаг</dt>
                  <dd className="pf-body-m">{PLAN.now.step}</dd>
                </div>
                <div>
                  <dt className="pf-label-s rcp-muted">Кто ведёт</dt>
                  <dd className="pf-body-m">{PLAN.now.lead}</dd>
                </div>
                <div>
                  <dt className="pf-label-s rcp-muted">Что мешает</dt>
                  <dd className="pf-body-m">{PLAN.now.blocker || 'Ничего'}</dd>
                </div>
              </dl>
            </div>

            <div className="rcp-card">
              <div className="rcp-card-head">
                <h3 className="pf-heading-s">Ждёт PD</h3>
                {PLAN.waitingPd.length > 0 && (
                  <span className="pf-badge pf-badge--warning">{STATUS_META['waiting-decision'].label}</span>
                )}
              </div>
              {PLAN.waitingPd.length > 0 ? (
                <ol className="rcp-pd-list">
                  {PLAN.waitingPd.map((w) => (
                    <li key={w.text}>
                      <p className="pf-body-m">{w.text}</p>
                      {w.note && <p className="pf-label-s rcp-muted">{w.note}</p>}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="pf-body-m">Сейчас ничего.</p>
              )}
            </div>
          </div>
        </section>

        <section className="rcp-section" aria-labelledby="rcp-steps-title">
          <h2 id="rcp-steps-title" className="pf-heading-m">
            Шаги Ц0–Ц17
          </h2>
          <div className="ds-token-table-wrap">
            <table className="ds-token-table rcp-table">
              <thead>
                <tr>
                  <th scope="col">Шаг</th>
                  <th scope="col">Описание</th>
                  <th scope="col">Где применяется</th>
                  <th scope="col">Исполнитель</th>
                  <th scope="col">Комментарий</th>
                  <th scope="col">Статус</th>
                </tr>
              </thead>
              <tbody>
                {PLAN.steps.map((step) => (
                  <StepRow key={step.id} step={step} />
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="pf-heading-s">Порядок</h3>
          <ul className="pf-body-m rcp-list">
            {PLAN.order.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>

        <section className="rcp-section" aria-labelledby="rcp-facts-title">
          <h2 id="rcp-facts-title" className="pf-heading-m">
            Факты на старте
          </h2>
          <ul className="pf-body-m rcp-list">
            {PLAN.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        <section className="rcp-section" aria-labelledby="rcp-figma-title">
          <h2 id="rcp-figma-title" className="pf-heading-m">
            Страницы Ц1 в Figma · {pageCount}
          </h2>
          <p className="pf-body-m rcp-lead">Страницы, на которые сейчас натянуты токены и стили Rider. Открываются в Figma.</p>
          <div className="rcp-figma">
            {PLAN.figmaFiles.map((f) => (
              <div key={f.fileKey} className="rcp-figma-file">
                <h3 className="pf-heading-s">
                  <ExternalLink link={{ url: figmaUrl(f.fileKey) }}>{f.name}</ExternalLink>
                  <span className="pf-label-s rcp-muted"> · {f.pages.length} стр.</span>
                </h3>
                <ol className="pf-body-m rcp-list">
                  {f.pages.map((p) => (
                    <li key={p.nodeId}>
                      <ExternalLink link={{ url: figmaUrl(f.fileKey, p.nodeId) }}>{p.name}</ExternalLink>
                      {p.note && <span className="pf-label-s rcp-muted"> — {p.note}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p className="pf-body-m">
            <span className="rcp-muted">Также: </span>
            {PLAN.figmaAlso.map((f, i) => (
              <Fragment key={f.fileKey}>
                {i > 0 && ' · '}
                <ExternalLink link={{ url: figmaUrl(f.fileKey) }}>{f.name}</ExternalLink>
              </Fragment>
            ))}
          </p>
        </section>

        <footer className="pf-label-s rcp-muted">
          Статус шага меняет только его владелец — правкой <code className="pf-code-s">pages/aid-portal/riderColorsPlan.json</code>{' '}
          (формат — в начале файла). Шаг закрывается только приёмкой.
        </footer>
      </div>
    </div>
  );
}

const RCP_STYLE = `
${DS_TOKEN_TABLE_STYLE}
${DS_PRODUCT_ACCENT_STYLE}
.rcp-root {
  min-height: 100vh;
  background: var(--pf-bg-surface-main);
  color: var(--pf-text-primary);
  font-family: var(--pf-type-family-sans-1);
}
.rcp-page {
  box-sizing: border-box;
  max-width: 1280px;
  margin: 0 auto;
  padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingDesktop};
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-16);
}
@media (max-width: 1023px) {
  .rcp-page { padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingTablet}; }
}
@media (max-width: 767px) {
  .rcp-page { padding: ${DS_PORTAL_LAYOUT_TOKENS.pagePaddingMobile}; }
}
.rcp-root p, .rcp-root h2, .rcp-root h3, .rcp-root dl, .rcp-root dd { margin: 0; }
.rcp-root dt { font-weight: var(--pf-type-weight-400); }
.rcp-muted { color: var(--pf-text-secondary); }
.rcp-meta { display: flex; align-items: center; flex-wrap: wrap; gap: var(--pf-spacing-8); }
.rcp-lead { max-width: 640px; color: var(--pf-text-secondary); }
.rcp-section { display: flex; flex-direction: column; gap: var(--pf-spacing-16); margin-top: var(--pf-spacing-32); }
/* Banner Warning (Kit 40:54): тона Error у Banner нет — ошибка данных тоном Warning */
.rcp-banner {
  background: var(--pf-bg-accent-status-warning-main);
  border-radius: var(--pf-radius-m);
  padding: var(--pf-spacing-16) var(--pf-spacing-24);
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-8);
}
.rcp-banner-title { color: var(--pf-text-warning); }
.rcp-banner ul { margin: 0; padding-left: var(--pf-spacing-20); }
.rcp-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--pf-spacing-16); }
@media (max-width: 1023px) { .rcp-summary { grid-template-columns: 1fr 1fr; } }
@media (max-width: 767px) { .rcp-summary { grid-template-columns: 1fr; } }
.rcp-card {
  background: var(--pf-bg-surface-main);
  border: 1px solid var(--pf-line-default);
  border-radius: var(--pf-radius-l);
  padding: var(--pf-spacing-24);
  display: flex;
  flex-direction: column;
  gap: var(--pf-spacing-12);
  min-width: 0;
}
.rcp-card-head { display: flex; align-items: center; justify-content: space-between; gap: var(--pf-spacing-8); }
.rcp-counts { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--pf-spacing-8) var(--pf-spacing-16); }
.rcp-counts li { display: inline-flex; align-items: center; gap: var(--pf-spacing-6); }
.rcp-dl { display: grid; gap: var(--pf-spacing-12); }
.rcp-dl > div { display: grid; gap: var(--pf-spacing-2); }
.rcp-pd-list { margin: 0; padding-left: var(--pf-spacing-20); display: grid; gap: var(--pf-spacing-12); }
.rcp-pd-list li > p + p { margin-top: var(--pf-spacing-4); }
.rcp-list { margin: 0; padding-left: var(--pf-spacing-20); display: grid; gap: var(--pf-spacing-4); max-width: 640px; /* pf-gap: ширина списка — как у вводного абзаца §5, токена нет */ }
.rcp-table { min-width: 960px; /* pf-gap: мин. ширина таблицы шести колонок — прокрутка на узком, токена нет */ }
.rcp-table td { vertical-align: top; }
.rcp-step-title { display: block; margin-top: var(--pf-spacing-2); }
.rcp-status { display: flex; flex-direction: column; align-items: flex-start; gap: var(--pf-spacing-4); }
.rcp-link-list { margin: var(--pf-spacing-8) 0 0; padding: 0; list-style: none; display: grid; gap: var(--pf-spacing-4); }
.rcp-figma { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--pf-spacing-24); }
@media (max-width: 767px) { .rcp-figma { grid-template-columns: 1fr; } }
.rcp-figma-file { display: grid; gap: var(--pf-spacing-8); align-content: start; }
`;
