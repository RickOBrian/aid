---
destination: skills/_shared/standards/
name: component-naming-registry
metadata:
  version: "1.1.0"
  kind: standard
  status: draft
  lastReviewed: "2026-12-28"
  machineFile: component-naming-registry.json
  platforms: [web, ios, android]
  owner: design-system-team
description: >
  Единый источник реестра имён компонентов: какое имя в библиотеке сейчас и
  как компонент должен называться по стандартам. Общий для всех инженеров
  и всех кабинетов стандартов, чтобы на один и тот же вопрос об имени
  приходил один и тот же ответ.
---

# Реестр имён компонентов

> Статус: Draft · v1.1.0 · обновлено 2026-12-28

---

## 1. Зачем реестр

Инженеров несколько, у каждого свой кабинет стандартов. Если каждый кабинет
отвечает на «как назвать компонент» сам, на один вопрос приходят разные
ответы — и продукты расходятся именами. Поэтому решение об имени хранится
**здесь, в общем корпусе**, а не в памяти чата и не в переписке:

- кабинет, которому задали вопрос об имени компонента, **сначала ищет имя в
  этом реестре** и в `component-naming-registry.json`;
- **нашлось** — отвечает строкой реестра, дословно, без своих вариантов;
- **не нашлось** — не придумывает: отвечает «в реестре нет, нужен
  Standards» и передаёт вопрос в чат Standards;
- **в реестре `?`** — не решает сам: отвечает «ждёт решения PD» и
  называет id из `pendingDecisions` в `component-naming-registry.json`
  (колонка `pendingDecision` строки).

Реестр — не предложение, а **состояние решения**: строка без `?` уже
принята и обязательна для всех продуктов. Расходятся два продукта —
правится реестр, а не ответы кабинетов.

## 2. Как читать

- **Сейчас** — имя набора или компонента в библиотеке Figma как есть.
- **По стандартам** — имя по `naming-conventions.md` §4,
  `ds-component-architecture-guide.md` §6/§9 и
  `component-categories-guide.md`. Роль первой, слитно, без пробелов — и в
  Figma, и в коде: `FieldSearch`, `CardTariff`. `Row` и `Bar` стоят
  последними: `ListRow`, `ActionBar`.
- **Rider** — как тот же тип называется в библиотеке Rider; **один тип —
  одно имя в обоих продуктах**, даже если вид разный. Колонка показывает имя как есть: имена с пробелами
  ждут решения (`rider-names`).
- **?** — нужен разбор поведения или решение PD, не принимать молча.
- **—** — аналога нет.

Источник строк — файл Figma Driver Components
`o0IUYIS7vadbmXPXd81ql9` (обновлено 2026-12-25), Rider Components
`79UryRdexwKAv8vDIV5v4v`.

## 3. Главное

1. `alert` (Widgets) — это окно **с кнопками**, 8 вариантов по осям
   Buttons × Description. По стандартам это **Dialog**, а не Alert.
   Имя Alert на него вешать нельзя.
2. Тип «постоянное сообщение без кнопок» у Driver уже есть дважды:
   `push` и `StatusInfo`. У Rider этот тип называется **Banner Status**.
   Второе имя для него — лишнее.
3. Старые страницы (`Buttons`, `Cards`, `Chat`, `Controls`, `Dialogues`,
   `Fields`, `Headers`, `Layers`, `Pins`, `Rows`, `System`, `Tabs`,
   `Widgets`) названы по-старому: вариация в имени набора, `snake_case`,
   префиксы `pin_`, суффиксы `/order`.

## 4. Реестр

### Buttons

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `big` | ButtonText, size=lg | Button | [89-6054](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6054) |
| `default` | ButtonText | Button | [89-6001](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6001) |
| `wide` | ButtonText, width=fill | Button | [89-6029](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6029) |
| `full` | ButtonText | Button | [89-6114](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6114) |
| `set` | ButtonGroup **?** | — | [89-6026](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6026) |
| `selector` | OptionRow или Chip **?** | OptionRow, Chip | [89-6218](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6218) |
| `slider` | Slider | — | [89-6142](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6142) |
| `floating` | ButtonTextFloating | Button Floating | [89-6211](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6211) |
| `fab/primary` | ButtonIconFloating | Button Floating | [89-6194](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6194) |
| `fab/secondary` | ButtonIconFloating | Button Floating | [89-6177](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6177) |
| `fab/zoom` | ButtonIconFloating (zoom) **?** | — | [89-6173](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-6173) |
| `Motivation` | TagMotivation | — | [89-5998](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5998) |
| `_counter` | Stepper (кнопки ±) **?** | — | [89-2859](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2859) |

### Cards

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `review` | CardReview **?** | — | [89-3727](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3727) |
| `tariff` | CardTariff | — | [89-3384](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3384) |

### Chat

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `Left` | Message | — | [89-4088](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4088) |
| `Right` | Message | — | [89-4115](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4115) |

### Controls

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `Selection Control` | Checkbox или Radio **?** | — | [89-2915](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2915) |
| `amount` | FieldText (price) **?** | — | [89-2910](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2910) |
| `balance` | ActionBarItem (в коде — `ActionBar.Item`) | — | [89-2876](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2876) |
| `bar/button` | ActionBar | — | [89-2891](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2891) |
| `bar/slider` | SlideControl **?** | — | [89-2930](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2930) |
| `counter` | Counter | — | [89-2873](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2873) |
| `done` | ButtonText (done) **?** | — | [89-2903](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2903) |
| `switch` | Switch | Switch | [89-3083](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3083) |

### Dialogues, Fields

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `default` (Dialogues) | Dialog | Dialog | [89-2760](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-2760) |
| `search` | FieldSearch | Search Field | [89-4037](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4037) |
| `textfield` | FieldText | — | [89-3968](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3968) |

### Headers

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `center` | NavBar | NavBar | [89-4261](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4261) |
| `navigation` | NavBar, route=on | NavBar | [89-4571](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4571) |
| `order` | NavBar, order state **?** | — | [89-4589](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4589) |
| `selector` | Calendar или DateSelector **?** | — | [89-4445](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4445) |
| `small` | NavBar, size=small | NavBar | [89-4340](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4340) |
| `story` | StoryBar **?** | — | [89-4601](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4601) |

### Layers, Pins

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `Hexagon` | LayerMap **?** | Map | [89-3908](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3908) |
| `Driver` (Pins) | PinDriver **?** | — | [89-5852](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5852) |
| `Driver arrow small` | ArrowLocation | — | [89-5932](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5932) |
| `GeoM` | MarkerGeo **?** | MapPin | [89-5827](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5827) |
| `Location markers` | MarkerLocation | My Location | [89-5894](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5894) |
| `Next maneuver` | PinManeuver **?** | — | [89-5958](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5958) |
| `Pre-order` | PinPreOrder **?** | — | [89-5800](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5800) |
| `Road restriction` | SignRoad | — | [89-5913](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5913) |
| `Road sign warning` | SignRoadWarning **?** | — | [89-5971](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5971) |
| `Route Progress` | ProgressRoute **?** | Route Point Row | [89-5939](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5939) |
| `Street/route badge` | BadgeStreet **?** | — | [89-5989](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5989) |
| `Surge` | BadgeSurge | — | [89-5362](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5362) |
| `legend` | Legend | — | [89-5329](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5329) |
| `parking_badges` | BadgeParking | — | [89-5757](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5757) |
| `pin_lane_directions` | PinLaneDirection **?** | — | [89-5502](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5502) |
| `pin_long_tail` | PinLongTail **?** | — | [89-5382](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5382) |
| `pin_order` | PinOrder **?** | MapPin | [89-5773](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5773) |
| `pin_round` | PinRound **?** | MapPin | [89-5365](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5365) |
| `pin_round` (второй) | PinRound **?** дубль имени | MapPin | [89-5525](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5525) |
| `pin_round_big` | PinRound, size=big | MapPin | [89-5595](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5595) |

### Rows

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `ActiveOrderClientView` | OrderRow **?** | — | [89-4949](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4949) |
| `Booster Section` | BoosterRow **?** | — | [280-830](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=280-830) |
| `_parameters` | ParametersRow **?** | — | [89-4943](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4943) |
| `address` | AddressRow | — | [89-5059](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5059) |
| `adresses/offer` | AddressRow, type=offer | — | [89-5103](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5103) |
| `adresses/order` | AddressRow, type=order | — | [89-5109](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5109) |
| `attention` | **не Banner Status** — 360×56, текст «2 кресла: 9–18 кг и 10–15 кг», это строка факта. **InfoRow** | — | [89-5045](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5045) |
| `avatar` | Avatar | Avatar | [89-4931](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4931) |
| `booster` | BoosterRow **?** | — | [89-4995](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4995) |
| `card` | Card **?** | — | [89-5118](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5118) |
| `info` | InfoRow **?** | — | [89-5053](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5053) |
| `line` | ListRow | ListRow | [89-5009](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5009) |
| `options` | OptionRow | OptionRow | [89-4965](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4965) |
| `price` | PriceRow **?** | — | [89-4985](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4985) |
| `reference point` | ReferencePoint **?** | — | [89-5048](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5048) |
| `single line` | ListRow | ListRow | [89-5042](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5042) |
| `subtitle` | SubtitleRow **?** | — | [89-5056](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5056) |
| `suggest` | SuggestionRow **?** | — | [89-5002](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5002) |
| `tarif` | TariffRow | — | [89-4981](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4981) |
| `time-distance` | TimeDistanceRow **?** | — | [89-4998](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4998) |

### System, Tabs

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `Divider` | Divider | Divider | [194-3050](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=194-3050) |
| `Notification` | **?** системное уведомление iOS | Alert iOS (System Elements) | [89-3868](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3868) |
| `Tooltips` | Tooltip | — | [89-3874](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3874) |
| `bottombar` | BottomBar (системная панель Android, не навигация приложения) | — | [89-3899](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3899) |
| `description` | Description **?** служебное | — | [89-3810](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3810) |
| `keyboard/number` | Keyboard | Keyboard - iPhone | [89-3763](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3763) |
| `keyboard/qwerty` | Keyboard | Keyboard - iPhone | [89-3812](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3812) |
| `statusbar` | StatusBar | Status Bar iOS | [89-3876](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3876) |
| `Tab` (Tabs) | Chip | Chip | [89-5270](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5270) |
| `Tabs` (два набора) | TabBar **?** два набора одного типа | TabBar | [89-5234](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5234) |
| `Tabs` (второй) | TabBar **?** | TabBar | [89-5279](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-5279) |

### Widgets — здесь и решается вопрос Alert

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `alert` | **Dialog** (у него кнопки: Buttons=Set/Wide/Double wide/None) | Dialog | [89-3165](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3165) |
| `push` | **BannerStatus** **?** | Banner Status | [89-3230](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3230) |
| `push/motivation` | PushMotivation **?** | — | [263-625](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=263-625) |
| `StatusInfo` | **BannerStatus** **?** | Banner Status | [89-3300](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3300) |
| `Demand` | WidgetDemand | — | [89-3327](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3327) |
| `comment/order` | Comment | — | [89-3272](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3272) |
| `instruction/rounded` | Instruction | — | [89-3249](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3249) |
| `progress` | Progress **?** | — | [89-3316](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3316) |
| `way_progress` | **не Route Progress** — 328×48, текст «01:13:35 / 46 км / 1 ч. 16 мин.», это счётчик времени и расстояния. **WidgetTimeDistance** | — | [89-3291](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3291) |

### `🚧`-сборки (новые, но имена расходятся)

| Сейчас | По стандартам | Rider | Ссылка |
|---|---|---|---|
| `.ButtonText` | ButtonText (внутренний мастер) | Button | [550-520](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=550-520) |
| `.ButtonIconFloating` | ButtonIconFloating (внутренний) | Button Floating | [551-118](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=551-118) |
| `.ButtonTextFloating` | ButtonTextFloating (внутренний) | Button Floating | [564-4159](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=564-4159) |
| `Checkbox` | Checkbox | — | [89-3071](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3071) |
| `Spinner` | Spinner | Spinner | [709-186](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=709-186) |
| `.Spinner/Arc` | Spinner (внутренний слой) | `.Spinner/Arc` | [709-77](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=709-77) |
| `.Switch`, `Switch` | Switch | Switch | [570-124](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=570-124) |
| `Avatar` | Avatar | Avatar | [1018-1505](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=1018-1505) |
| `IconSurface` | IconSurface | IconSurface | [1018-1533](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=1018-1533) |
| `Badge` | Badge | Badge | [939-1409](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=939-1409) |
| `BadgeCount` | BadgeCount | BadgeCount | [89-4214](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4214) |
| `BadgeDot` | BadgeDot | BadgeDot | [89-4216](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4216) |
| `Tag` | Tag | — | [89-4205](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-4205) |
| `Comment` | Comment | — | [89-3277](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=89-3277) |
| `Driver Arrow` | ArrowLocation | — | [863-2300](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=863-2300) |
| `ArrowLane` | ArrowLane | — | [1272-20020](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=1272-20020) |
| `IconManeuver` | IconManeuver | — | [1037-2600](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=1037-2600) |
| `TagMotivation` | TagMotivation **?** | — | [1048-18989](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=1048-18989) |
| `.Proto/Search Field · состояния` | служебный прототип | Search Field | [464-491](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=464-491) |
| `.Tab · прототип` | служебный прототип | Chip | [465-512](https://www.figma.com/design/o0IUYIS7vadbmXPXd81ql9/?node-id=465-512) |

### Archive (не трогаем, но заметно)

`.Comment · рабочий`, `.Spinner · audit`, `notification`, `reward` — в
`Archive`. Первые два — рабочие копии, кандидаты на удаление отдельной
задачей.

## 5. Что ждёт решения

Не решается кабинетом. Id — поле `pendingDecision` строки в
`component-naming-registry.json`.

1. **`push-vs-statusinfo`** — `push` (89:3230) и `StatusInfo` (89:3300) — один тип (BannerStatus) или два? Если два — как различить по поведению
2. **`system-notification`** — `Notification` (89:3868) — имя для системного уведомления iOS или убрать
3. **`duplicate-names`** — Дубли имён в файле: два `Tabs` (89:5234, 89:5279), два `pin_round` (89:5365, 89:5525) — какие схлопываются в оси
4. **`pin-naming`** — Группа пинов: `GeoM`, `Next maneuver`, `Pre-order`, `Road sign warning`, `Street/route badge`, `pin_lane_directions`, `pin_long_tail`, `pin_order`, `Hexagon`, `Driver` — как имя Pin + ось (PD/разбор)
5. **`three-progresses`** — `progress`, `Route Progress`, `Demand` — три разных прогресса, роль каждого
6. **`row-naming`** — Строки без партнёра у Rider: `info`, `subtitle`, `suggest`, `price`, `card`, `reference point`, `time-distance`, `booster`, `_parameters`, `Booster Section`, `ActiveOrderClientView`
7. **`card-naming`** — `review` — CardReview или другое
8. **`control-naming`** — `selector` (Buttons и Headers), `set`, `_counter`, `done`, `amount`, `bar/slider`, `fab/zoom`, `Selection Control` — какой тип по поведению
9. **`header-naming`** — `order`, `story`, `selector` (Headers) — самостоятельные компоненты или оси NavBar
10. **`motivation-naming`** — `push/motivation`, `TagMotivation` — семейство Motivation и его имена
11. **`rider-names`** — Имена библиотеки Rider не по формуле или с пробелами (`Button`, `Button Floating`, `Search Field`, `Banner Status`, `My Location`, `MapPin`, `Card Service`, `Pin Label`, `Map Zone`, `Route Point Row`, `Status Bar iOS`, `Keyboard - iPhone`): переименовать в Rider или оставить как исключение продукта

## 6. Связи с другими гайдами

| Гайд | Что берём оттуда |
|---|---|
| `naming-conventions.md` §4 | формула имени, устоявшиеся имена, Row последним |
| `ds-component-architecture-guide.md` §6, §9 | уровни архитектуры, различие типов (Alert / Toast / Banner / Dialog) |
| `component-categories-guide.md` | категорию компонента для навигации |
| `conformance-levels.md` | как читать расхождение, когда имя не по реестру |

## 7. Проверка в этом PR

- `node scripts/check-docs.mjs` — 0 ошибок;
- `component-naming-registry.json` сверен с таблицами §4 по `figmaId`:
  каждая строка таблицы есть в `aliases`, у каждого `decided: false` есть
  существующий `pendingDecision`;
- копии в `plugins/aid-standards/repo/` совпадают с источниками;
- `node scripts/sync-registry.mjs` — запись реестра соответствует файлу.

---

## 8. Changelog

- **1.1.0** — 2026-12-28. Имена колонки «По стандартам» приведены к формуле
  `naming-conventions.md` §4: роль первой, без пробелов; у строк с `?` —
  только написание, вопросы остались. Решение arturuxui 2026-12-28: «Надо
  делать по формуле и правилам (включая, "роль стоит первой"), убирая
  пробелы в том числе». `balance` — ActionBarItem, снят с `row-naming`;
  `IconManeuver` принят и снят с `motivation-naming`. `ArrowLane` — новый
  набор 1272:20020, прежний `Lane_arrow` 89:5487 в Archive. Кнопки — по
  принятому аудиту #498: `ButtonText`, `ButtonTextFloating`,
  `ButtonIconFloating`. `Tab` — Chip, как в Rider (arturuxui
  2026-12-28), вместо `ChipSelect` из аудита #504. Новый вопрос `rider-names`.
  Колонка Rider сверена с файлом 2026-12-28: `Location markers` — это
  My Location, `Tab` — Chip, у `bottombar` аналога нет.
- **1.0.0** — 2026-12-25. Реестр создан: 114 строк файла Driver
  Components сверены с Rider Components и стандартами именования;
  «сейчас → по стандартам», 10 пунктов `pendingDecisions`.
