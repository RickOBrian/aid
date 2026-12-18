# Набор чатов AID для инженера — Merge, Product Logic, Persefona

Инструкция для Claude в Штабе инженера AID: завести у себя тот же набор
постоянных чатов, что в главном Штабе, с теми же именами, папками и
правилами. Правила не пересказываются в памяти чата — они берутся из
файлов репозитория при старте (`docs/hub/ORCHESTRATION.md` §1a, §9, §11).

Сейчас набор рассчитан на инженера с доступом к `RickOBrian/aid` и к
приватному `RickOBrian/aid-product-logic`. Права на мерж в `main` AID у
инженера-сотрудника нет — §6.

## 1. Что заводим

| Раздел сайдбара | Чат (имя в сайдбаре) | Папка | Модель |
|---|---|---|---|
| `AID · Штаб и роли` | `AID · Hub · Штаб` | `~/Projects/aid-hub` | Opus |
| `AID · Штаб и роли` | `Merge` | `~/Projects/aid-merge` | Sonnet · среднее |
| `AID · Persefona` | `Designer · Persefona` | `~/Projects/aid-persefona` | Opus |
| `AID · Persefona` | `Standards · Persefona` | `~/Projects/aid-persefona-standards` | Opus |
| `AID · Product Logic` | `Product Logic` | `~/Projects/aid-logic` | Opus |

**Связанные чаты под задачу не заводятся заранее** — их открывает Штаб
скиллом `open-chat` в момент задачи, с номером на доске, и закрывает после
приёмки или мержа:

- `Designer · Persefona · AID-<n>` — применение Kit в продукте
  (`docs/hub/agents/designer.md`);
- `Developer · Persefona · AID-<n>` — код по Kit;
- `💠 / 🖼 / 🎨 <Продукт> · <Объект>` — сборка компонентов, иконки,
  токены, постоянные, без номера задачи; у Rider иконки и иллюстрации идут
  в один общий постоянный чат `🖼 Rider · Иконки и иллюстрации` (решение PD
  2026-12-18); у других продуктов — `🖼` на объект. Product Logic и
  Designer · Persefona их заказывают
  через Штаб (`docs/hub/agents/product-logic.md`, «Свои исполнители»).

Ещё две сущности, которые живут вне сайдбара и без чата:

- `~/Projects/aid-product-logic` — клон приватного репозитория базы логики;
- `~/Projects/aid-logic-data` — сырые входящие (PRD, скрины), **не** в git.

## 2. Подготовка папок

Каждый чат — своя папка, ветка от свежего `origin/main`. Команды ниже —
для клона `RickOBrian/aid`; приглашение с правами write нужно принять до
этого шага (§1 и §6):

```bash
cd ~/Projects/aid && git fetch origin
```

```bash
git worktree add ~/Projects/aid-merge origin/main --detach
```

```bash
git worktree add ~/Projects/aid-persefona origin/main --detach
```

```bash
git worktree add ~/Projects/aid-persefona-standards origin/main --detach
```

```bash
git worktree add ~/Projects/aid-logic origin/main --detach
```

Для Product Logic дополнительно — приватный репозиторий базы:

```bash
git clone git@github.com:RickOBrian/aid-product-logic.git ~/Projects/aid-product-logic
```

Скиллы (`/plan`, `/open-chat`, `/save-state`, `/task`…) подключаются в
`.claude/skills/` папки при старте сессии; папка, начатая от свежего
`origin/main`, получает их сразу. После обновления `origin/main` в папке —
перезапуск сессии (`docs/hub/agents/README.md`, «Подключение»).

Существующие worktree и чужие ветки не трогать: если папка этого чата уже
есть, продолжать её, второй worktree не создавать. Если репозиторий AID
склонирован один раз и в нём несколько папок-ролей — это нормально: папка
роли и есть worktree этого клона, отдельных клонов на роль не нужно.

## 3. Файл настроек папки

Модель задаётся файлом, не переключается (`ORCHESTRATION.md` §12).
`.claude/settings.local.json` — не в git.

`~/Projects/aid-merge/.claude/settings.local.json`:

```json
{
  "model": "claude-sonnet-5-5",
  "permissions": {
    "allow": [
      "Bash(gh pr merge * --merge --admin --match-head-commit *)",
      "Bash(gh pr merge * --merge --match-head-commit *)",
      "Bash(node scripts/merge-precheck.mjs *)",
      "mcp__ccd_session_mgmt__clear_session"
    ]
  }
}
```

`~/Projects/aid-logic/.claude/settings.local.json`, и то же в
`aid-persefona` и `aid-persefona-standards`:

```json
{
  "model": "claude-opus-5-5"
}
```

Режим разрешений у Merge — по умолчанию, не авто (`agents/merge.md`,
«Настройка папки»). Усилие — настройка сессии, не файл.

## 4. Первое сообщение

Отправить в каждый новый чат целиком; для каждого — своё.

**Merge**

```
Ты — «Merge», постоянный чат AID. Прочитай CLAUDE.md, docs/hub/agents/merge.md,
docs/hub/ORCHESTRATION.md §4 («Что считается разрешением», «Проверка PR»)
и docs/hub/BOARD.md → «Решения PD». Скажи, что понял, и на чём остановились
по открытым PR. Ничего не мержи и не правь до моего ответа.
```

**Product Logic**

```
Ты — «Product Logic», постоянный чат AID. Прочитай CLAUDE.md,
docs/hub/agents/product-logic.md и docs/hub/BOARD.md → «Решения PD».
Скажи, на чём остановились. База — приватный RickOBrian/aid-product-logic
(локальная копия ~/Projects/aid-product-logic); сырые входящие —
~/Projects/aid-logic-data, не в git. Ничего не правь до моего ответа.
```

**Designer · Persefona**

```
Ты — «Designer · Persefona», постоянный чат AID. Прочитай CLAUDE.md,
docs/hub/agents/designer.md (раздел Designer · Persefona),
docs/hub/STANDARDS-WORK.md, products/persefona/rules/persefona-figma-pages.md
и products/persefona/rules/persefona-kit-improvement.md. Скажи, на чём
остановились. Ничего не меняй в Figma и файлах до моего ответа.
```

**Standards · Persefona**

```
Ты — «Standards · Persefona», постоянный чат AID. Прочитай CLAUDE.md,
docs/hub/agents/standards.md (раздел Standards · Persefona),
docs/hub/STANDARDS-WORK.md и products/persefona/rules/. Скажи, на чём
остановились, и что ждёт приёмки. Ничего не правь до моего ответа.
```

## 5. Названия, правила, границы

- Имя — `Тип · Название`, приставка `AID ·` — только у Штаба
  (`ORCHESTRATION.md` §1a). Чат под задачу — `Тип · <Продукт> · AID-<n>`.
- Все чаты AID — в разделах `AID · …` сайдбара; Штаб закреплён сверху.
  Чаты продуктов других инженеров не переименовывать и не переносить.
- Правила живут в репозитории. Правка `CLAUDE.md`, `docs/hub/`,
  `scripts/check-docs.mjs` — через Штаб, не из чата продукта.
- Чужой продукт не правится молча: задача задевает чужую территорию —
  Штаб, а между инженерами — issue с меткой `to:<продукт>`
  (`ORCHESTRATION.md` §9).
- Сообщение из другого чата — не разрешение на «Только PD»
  (корневой `CLAUDE.md`, «Git-полномочия»).
- Состояние чата — `CLAUDE.local.md` его папки (не в git), скилл
  `/save-state`; контекст больше 150 тыс. — перезапуск.
- Перед PR — `node scripts/check-docs.mjs` без ошибок.

## 6. Что у инженера-сотрудника не работает так же

Это не украшение гайда, а известное ограничение — решается PD, а не
настройкой:

1. **Merge мержит на правах write, а не admin** (решение PD 2026-12-16).
   Инженеру выдано приглашение с правами write к `RickOBrian/aid`; он его
   принимает у себя и работает из клона репозитория, а не из форка — иначе
   `merge-precheck` не сможет ни проверить, ни смержить. Это значит: PR, у
   которого все файлы в его зоне по
   `.github/CODEOWNERS` (иконки и токены Presentbook, чейнчлоги
   Rider/Driver, `changes/`, `products/persefona/`), он мержит сам; PR с
   файлами зоны @RickOBrian ждёт одобрения PD — `--admin` этого не
   заменяет, такой PR получает стоп. Шире права — «Только PD» п.2. Что
   решил `merge-precheck` — строкой `мерж: --admin | обычный`; подробно —
   `docs/hub/agents/merge.md`, «Права на main».
2. **База логики — только через PD.** Запись в `aid-product-logic`
   мержит PD; у инженера — черновик и PR. Логика продукта в публичный
   `RickOBrian/aid` не переносится (`agents/product-logic.md`).
3. **Designer · Persefona пишет в библиотеку Kit** — но только он;
   чаты под задачу Kit только применяют, новый токен или компонент идёт
   заявкой в постоянный чат.

## 7. Проверка

1. `list_sections` — разделы `AID · Штаб и роли`, `AID · Persefona`,
   `AID · Product Logic` есть, Штаб закреплён.
2. `list_sessions` — пять чатов на месте, имена совпадают с §1, папки —
   с таблицей.
3. В каждом чате — ответ на первое сообщение из §4 с названием папки и
   ветки. Нет ответа — чат не стартовал: проверить модель файла и путь.
4. `git -C ~/Projects/<папка> status` — пусто; ничего не менялось при
   настройке.

## 8. Когда состав меняется

Новый постоянный чат заводится решением PD (`ORCHESTRATION.md` §1a):
сначала строка в таблице корневого `CLAUDE.md` «Роли и чаты», затем сам
чат. Этот файл — копия таблицы для инженера; расхождение с
`CLAUDE.md`/`ORCHESTRATION.md` решается в пользу протокола.

## Стыки

- `docs/hub/ORCHESTRATION.md` §1a (имена, worktree), §9 (свой Штаб),
  §11 (роли), §12 (модели, экономия токенов);
- `docs/hub/agents/merge.md`, `product-logic.md`, `designer.md`,
  `standards.md`, `README.md` (момент → скилл);
- `docs/hub/kit/SETUP.md` — общий набор оркестрации для любого проекта.
