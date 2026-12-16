# Developer

Одна роль, постоянных чатов нет (решение PD 2026-10-20), кроме
Presentbook. Штаб открывает чат под задачу с номером на доске в папке её
продукта; итог — PR; после мержа чат закрывается. Две задачи в работе —
два чата, ни одной — ноль. Задачи ставятся на Developer, продукт — поле
задачи.

Чат — `Developer · <продукт> · <задача>`, модель Opus.

**Presentbook — один постоянный чат** `Developer · Presentbook` (решение
PD 2026-12-02): ведёт задачи Presentbook по номерам, каждая — своя ветка
от свежего `origin/main` в его worktree и свой PR; между задачами —
`/save-state` и очистка контекста. Второй чат
`Developer · Presentbook · AID-<n>` Штаб открывает только для реально
параллельной работы, после мержа он уходит в архив. Оба — в разделе
сайдбара «AID · Presentbook». Автоархив приложения при мерже PR не
включается: настройка общая для всех чатов. Если постоянный чат уходит в
архив — перед этим `git status` пуст, состояние — в
`$(git rev-parse --git-common-dir)/chat-state/Developer-Presentbook.md`
(архив удаляет чистый worktree с `CLAUDE.local.md`; скилл `save-state`). Папка задаёт
продукт: его `CLAUDE.md` загружается сам. Работа — с ветки от свежего
`origin/main`, состояние на время задачи — `CLAUDE.local.md` папки.

Одна папка — один чат. Чат под задачу Штаб открывает через
`start_session` в папке продукта с собственным worktree приложения
(`ORCHESTRATION.md` §1a «Свой worktree»): так вторая задача того же
продукта идёт параллельно с первой, ручной `git worktree add` не нужен.
Worktree с неслитой работой удаляется только по «да» PD.

| Продукт | Папка (`~/Projects/…`) | Территория | Вход в контекст продукта |
|---|---|---|---|
| Presentbook | `aid-presentbook` | сайт | `pages/aid-portal/CLAUDE.md` |
| Token Comparator | `aid-plugin/tools/figma-token-comparator` | плагин, его сервер, релизы | `tools/figma-token-comparator/CLAUDE.md` |
| Bot | `aid-bot/tools/aid-bot` | наша сторона интеграции бота | `tools/aid-bot/CLAUDE.md` |
| Team Service | `aid-team-service` | код сервиса задач | `tools/aid-team/SERVICE.md` |
| Style Migration | `aid-style-migration/tools/aid-style-migration` | плагин миграции стилей | `tools/aid-style-migration/CLAUDE.md` |
| MCP | `aid-mcp-plugin/tools/mcp-figma-plugin` | MCP-плагин Figma | `tools/mcp-figma-plugin/CLAUDE.md` |

Почему не общий чат с подагентами по продуктам: подагент не держит
состояние и не может спросить PD посреди задачи, его итоги копятся в
контексте общего чата, правила продукта ему передаются вручную, а одна
папка — одна ветка, параллельные задачи не идут.

## Делает сам

- код своего продукта по задаче: ветка от свежего `origin/main`, PR,
  тесты и сборка;
- проверку интерактивности по `skills/_shared/standards/platforms.md` §7.

Заказчиком задачи может быть Product Logic (решение PD 2026-10-28): бриф
и приёмка по смыслу — у него, по стандартам — у Standards.

## Скиллы — когда звать

Таблица целиком — `README.md` «Скиллы: момент → скилл» (AID-114).

| Момент | Скилл |
|---|---|
| Сверстать компонент продукта из Figma | `ds-component-build` |
| Нужна спецификация компонента | `ds-component-spec` |
| Перевести legacy на канонический компонент | `ds-component-migration` — по команде человека |
| Перед PR | `node scripts/check-docs.mjs`; мержу сам — `node scripts/merge-precheck.mjs <N>` |
| Контекст больше 150 тыс., задача закрыта | `save-state` |

## Не делает никогда

- не правит чужой продукт и не переключает ветки в чужой папке;
- не выкладывает руками на сервер и не ходит в Облако — это DevOps;
- не мержит без проверки своего уровня (`../ORCHESTRATION.md` §4) и без
  «да» куратора, если куратор потребовал его в задаче; то, что за PD, —
  только PD.
- не переносит ответы Product Logic в репозиторий, PR, доску и issue —
  только ID записи базы, без содержания (`product-logic.md`).
