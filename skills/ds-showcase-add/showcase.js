// ds-showcase-add 0.3.1 · skills/ds-showcase-add/showcase.js — меняет страницу Showcase.
// Вставлять ПОСЛЕ skills/figma-prelude/prelude.js (нужны byId, toPage, setText, ret).
// Перед вызовом заменить CONFIG. Правило — persefona-figma-pages §6.10, справка — SKILL.md.
// Вывод — JSON { mode, done[], warn[], missing[], bad[], dups[], orphans[] }.

const CONFIG = {
  MODE: '__MODE__',          // 'add' — карточка и строка одного компонента; 'sync' — значки и имена всех, отчёт
  PAGE_ID: '__PAGE_ID__',    // для 'add': id страницы компонента (сборка, readyfordev или зона 2)
  CATEGORY: '__CATEGORY__',  // для 'add': категория из component-categories-guide §2, как в таблице
  SECTION_GAP: 80,           // зазор между секциями (§6.3)
};

// component-categories-guide §2, порядок таблицы = порядок на витрине
const S_CATS = ['Controls', 'Inputs', 'Indicators', 'Media', 'Surfaces', 'Data display: metrics',
  'Data display: tabular', 'Navigation', 'Overlays', 'Layout', 'Feedback', 'Documentation utilities'];
if (!['add', 'sync'].includes(CONFIG.MODE) || (CONFIG.MODE === 'add' && (CONFIG.PAGE_ID.startsWith('__') || CONFIG.CATEGORY.startsWith('__'))))
  throw new Error('ds-showcase-add: CONFIG не заменён (MODE, PAGE_ID, CATEGORY)');
if (CONFIG.MODE === 'add' && !S_CATS.includes(CONFIG.CATEGORY))
  throw new Error(`ds-showcase-add: категория «${CONFIG.CATEGORY}» не из component-categories-guide §2: ${S_CATS.join(', ')}`);
const out = { mode: CONFIG.MODE, done: [], warn: [], missing: [], bad: [], dups: [], orphans: [] };

// ── отбор витрины ── один блок в showcase.js и persefona-figma-lint/lint.js, сверяет showcase.test.mjs
// Страница → { object, status, needMain } — на витрину; { bad } — в отчёт, имя не по §4.1; { skip } — не для витрины.
const SC_SERVICE = ['Cover', 'Showcase', 'Mapping', 'Маппинг', 'Doc blocks', 'Drafts', 'Archive', 'Thumbnail',
  'Обложка', 'Оформление', 'Черновики', 'Draft', 'Идеи', 'Архив', '_archive'];
const SC_entry = name => {
  const raw = name.replace(/💬/g, '').replace(/\s+/g, ' ').trim();
  if (/^-{3,}$/.test(raw) || SC_SERVICE.includes(raw) || /^Changes( |$)/.test(raw) || /^(🔍 PRD audit|💡 PRD idea) · /.test(raw)) return { skip: true };
  let rest = raw, st = '';
  for (const s of ['✅', '🚧', '👀', '⚠️']) if (rest.startsWith(s + ' ')) { st = s; rest = rest.slice(s.length + 1); break; }
  const m = rest.match(/^(.+) · ([^·]+)$/), object = m ? m[1] : rest, kind = m ? m[2] : null;
  if (['audit', 'update', 'proposals', 'аудит', 'правка', 'предложения'].includes(kind)) return { skip: true };
  if (!/^[\p{L}\d]/u.test(object) || /\p{Extended_Pictographic}/u.test(object)) return { object, bad: 'значок не из §5 или объект не с буквы' };
  if (kind === 'construction' && ['🚧', '✅'].includes(st)) return { object, status: st };
  if (kind === 'readyfordev' && st === '✅') return { object, status: '✅' };
  if (kind === 'construction' || kind === 'readyfordev') return { object, bad: `у «${kind}» значок «${st || 'нет'}» (§5)` };
  if (kind) return { object, bad: `вид «${kind}» не из словаря (§4.2)` };
  if (st === '🚧' || st === '👀') return { object, bad: `${st} без вида (§4.1)` };
  // без вида — опубликованное; ✅ без вида — опубликованное до правила (PD 2026-11-30, вопрос 14)
  return { object, status: st === '⚠️' ? '⚠️' : '✅', needMain: true, legacy: st === '✅' };
};
// Мастер страницы: имя объекта, пробелы и регистр не различаются (`Icon Surface` и `IconSurface`); точное имя важнее.
const SC_key = v => v.replace(/\s/g, '').toLowerCase();
const SC_main = async (pg, object) => {
  await pg.loadAsync();
  const all = pg.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })
    .filter(n => SC_key(n.name) === SC_key(object) && !(n.type === 'COMPONENT' && n.parent?.type === 'COMPONENT_SET'));
  const exact = all.filter(n => n.name === object);
  return exact.length ? exact : all;
};
// Окончательный отбор: у страницы без вида нужен мастер с её именем, иначе это не страница компонента.
const SC_pick = async pg => {
  const e = SC_entry(pg.name);
  if (e.needMain && !(await SC_main(pg, e.object)).length) return { object: e.object, bad: `нет мастера «${e.object}» — не страница компонента или имя не как у мастера (§4.1)` };
  return e;
};
// Узлы своей разметки витрины: в экземпляры (превью-мастер) и в _templates не заходит.
const SC_all = (root, pred) => { const r = []; walk(root, n => {
  if (n === root) return;
  if (n.name === '_templates') return false;
  if (pred(n)) r.push(n);
  if (n.type === 'INSTANCE') return false;
}); return r; };
const SC_cards = root => SC_all(root, n => /^Card · /.test(n.name) && n.parent?.name === 'Cards');
const SC_rows = root => SC_all(root, n => /^Row · /.test(n.name) && /^Letter · /.test(n.parent?.name || ''));
// ── конец отбора витрины ──

const S_key = s => s.toLowerCase();
const S_letter = s => { const c = s.trim()[0]?.toUpperCase() || '#'; return /\p{L}/u.test(c) ? c : '#'; };

// Шрифты всех текстов под root, и внутри экземпляров, и скрытых: без них Figma не даёт вставить или переставить узел.
// hasMissingFont не годится: до загрузки, на нетекущей странице он бывает true. Вернёт незагруженные.
const fontSeen = new Map();
const loadFonts = async root => {
  const skip = figma.skipInvisibleInstanceChildren, miss = new Set();
  figma.skipInvisibleInstanceChildren = false;
  try {
    for (const t of root.findAllWithCriteria({ types: ['TEXT'] })) {
      for (const f of t.characters.length ? t.getRangeAllFontNames(0, t.characters.length) : [t.fontName]) {
        if (typeof f === 'symbol') continue;
        const k = JSON.stringify(f);
        if (!fontSeen.has(k)) fontSeen.set(k, await figma.loadFontAsync(f).then(() => true, () => false));
        if (!fontSeen.get(k)) miss.add(`${f.family} ${f.style}`);
      }
    }
  } finally { figma.skipInvisibleInstanceChildren = skip; }
  return [...miss];
};

// ── разметка страницы Showcase ───────────────────────────────────────────────
const S_page = figma.root.children.find(p => p.name.replace(/💬/g, '').trim() === 'Showcase');
if (!S_page) throw new Error('нет страницы `Showcase` — сначала Designer · Persefona собирает её по §6.10');
await figma.setCurrentPageAsync(S_page);
const S_miss = await loadFonts(S_page); // карточки с превью переставляются вместе с текстами мастера
if (S_miss.length) throw new Error(`Showcase: не загружаются шрифты ${S_miss.join(', ')} — карточки с ними не переставить`);
let tplsRoot = null;
const S_one = (root, name) => { // только своя разметка, не слои мастера в превью
  const r = root === tplsRoot ? root.children.filter(n => n.name === name) : SC_all(root, n => n.name === name);
  if (r.length !== 1) throw new Error(`Showcase: «${name}» — ${r.length} узлов, ждём 1 (§6.10)`);
  return r[0];
};
const S_sec = name => { const r = S_page.findChildren(n => n.type === 'SECTION' && n.name === name); if (r.length !== 1) throw new Error(`Showcase: секция «${name}» — ${r.length}, ждём 1 (§6.10)`); return r[0]; };
const secBC = S_sec('By category');
const secAZ = S_sec('A–Z');
const boxCats = S_one(secBC, 'Categories');
const boxIdx = S_one(secAZ, 'Index');
const tplsAll = secBC.children.filter(n => n.name === '_templates');
if (tplsAll.length !== 1) throw new Error(`Showcase: «_templates» — ${tplsAll.length} узлов, ждём 1 прямо в секции By category (§6.10)`);
const tpls = tplsRoot = tplsAll[0];
const T = { cat: S_one(tpls, 'Category · _template'), card: S_one(tpls, 'Card · _template'),
  letter: S_one(tpls, 'Letter · _template'), row: S_one(tpls, 'Row · _template') };
// Поиск внутри своей разметки, не заходя в экземпляры (в Preview — мастер компонента со своими слоями).
const own = (root, pred) => { let r = null; walk(root, n => { if (r) return false; if (n !== root && pred(n)) { r = n; return false; } if (n !== root && n.type === 'INSTANCE') return false; }); return r; };
const txt = (n, name) => n.type === 'TEXT' ? n : own(n, c => c.type === 'TEXT' && (!name || c.name === name));
const linkOf = n => { // id страницы из гиперссылки текста
  const t = n && txt(n, n.type === 'TEXT' ? null : 'Name');
  if (!t) return null;
  try { return t.getStyledTextSegments(['hyperlink']).find(s => s.hyperlink?.type === 'NODE')?.hyperlink.value ?? null; } catch (e) { return null; }
};
const cards = () => SC_cards(boxCats), rows = () => SC_rows(boxIdx);
const cardsOf = c => c.children.filter(n => n.name === 'Cards')[0] ?? own(c, n => n.name === 'Cards');
// Проверка разметки до первой записи: сбой на середине оставил бы полкарточки.
for (const [tp, ok, what] of [
  [T.cat, txt(T.cat, 'Title') && cardsOf(T.cat), 'текст Title и рамка Cards'],
  [T.card, txt(T.card, 'Name') && own(T.card, n => n.name === 'Preview' && 'children' in n && n.type !== 'INSTANCE'), 'текст Name и рамка Preview'],
  [T.letter, 'children' in T.letter && txt(T.letter, 'Letter'), 'текст Letter'],
  [T.row, txt(T.row, 'Name'), 'текст Name'],
]) if (!ok) throw new Error(`Showcase: в шаблоне «${tp.name}» нет: ${what} (§6.10)`);
const S_cat = cat => boxCats.children.find(n => n.name === 'Category · ' + cat);
if (CONFIG.MODE === 'add' && S_cat(CONFIG.CATEGORY) && !cardsOf(S_cat(CONFIG.CATEGORY))) throw new Error(`Showcase: в «Category · ${CONFIG.CATEGORY}» нет рамки Cards (§6.10)`);
const made = []; // созданное этим прогоном: при сбое убирается
const moved = []; // стоявшее до прогона и переставленное: { node, parent, index }, первое место
const born = n => { made.push(n); if (!n.visible) n.visible = true; return n; };

// Текст «<значок> <Компонент>», ссылка — только на имени (§6.10).
const label = async (t, e, pageId) => {
  const s = `${e.status} ${e.object}`;
  const was = t.characters, link = linkOf(t), from = was.indexOf(' ') + 1;
  try {
    await setText(t, s);
    t.setRangeHyperlink(0, s.length, null);
    t.setRangeHyperlink(e.status.length + 1, s.length, { type: 'NODE', value: pageId });
  } catch (err) { // подпись и ссылка — как были: без ссылки карточку не найти
    try { await setText(t, was); if (link) t.setRangeHyperlink(from, was.length, { type: 'NODE', value: link }); } catch (e2) {}
    throw err;
  }
};
const sortedInsert = (parent, node, key, skip = () => false) => {
  if (!made.some(m => m.id === node.id) && !moved.some(m => m.node.id === node.id)) moved.push({ node, parent: node.parent, index: node.parent.children.findIndex(c => c.id === node.id) });
  parent.appendChild(node); // сначала в конец: индекс after ниже не зависит от прежнего места node
  const after = parent.children.find(c => c !== node && !skip(c) && S_key(key(c)).localeCompare(S_key(key(node))) > 0);
  if (after) parent.insertChild(parent.children.indexOf(after), node);
};
const objOf = n => n.name.replace(/^(Card|Row|Letter|Category) · /, '');

// Превью: экземпляр мастера (вариант по умолчанию), уменьшенный до поля Preview.
const preview = async (card, pg, object) => {
  const pv = own(card, n => n.name === 'Preview');
  if (!pv) { out.warn.push(`${card.name}: нет рамки Preview (§6.10)`); return false; }
  if (pv.children.length) return false;
  const W = pv.width, H = pv.height; // размер поля до вставки: Preview фиксированного размера (§6.10)
  const ms = await SC_main(pg, object), m = ms[0];
  if (ms.length !== 1) { out.warn.push(`${object}: мастеров с этим именем на странице — ${ms.length}, ждём 1; превью пустое, поставит sync`); return false; }
  const src = m.type === 'COMPONENT_SET' ? m.defaultVariant : m;
  const srcMiss = await loadFonts(src);
  const inst = srcMiss.length ? null : born(src.createInstance());
  const miss = inst ? await loadFonts(inst) : srcMiss; // у экземпляра режим переменных витрины: шрифт может быть не как у мастера
  if (miss.length) {
    if (inst) inst.remove();
    out.warn.push(`${object}: не загружаются шрифты ${miss.join(', ')} — превью пустое`);
    return false;
  }
  pv.appendChild(inst);
  const pad = pv.layoutMode !== 'NONE' ? Math.max(pv.paddingLeft + pv.paddingRight, pv.paddingTop + pv.paddingBottom) : 0;
  const k = Math.min((W - pad) / inst.width, (H - pad) / inst.height, 1);
  if (k < 1) inst.rescale(k);
  if (pv.layoutMode === 'NONE') { inst.x = (W - inst.width) / 2; inst.y = (H - inst.height) / 2; }
  return true;
};

// Категория: рамка Category · <Категория> по порядку S_CATS.
const catBox = async cat => {
  let c = S_cat(cat);
  if (c) return c;
  c = born(T.cat.clone()); c.name = 'Category · ' + cat;
  await setText(txt(c, 'Title'), cat);
  for (const k of [...cardsOf(c).children]) k.remove(); // образцы шаблона
  boxCats.appendChild(c);
  const after = boxCats.children.find(n => n !== c && S_CATS.indexOf(objOf(n)) > S_CATS.indexOf(cat));
  if (after) boxCats.insertChild(boxCats.children.indexOf(after), c);
  return c;
};
const letterBox = async L => {
  let b = boxIdx.children.find(n => n.name === 'Letter · ' + L);
  if (b) return b;
  b = born(T.letter.clone()); b.name = 'Letter · ' + L;
  await setText(txt(b, 'Letter'), L);
  for (const r of b.children.filter(n => /^Row · /.test(n.name))) r.remove(); // строки-образцы шаблона
  sortedInsert(boxIdx, b, objOf);
  return b;
};
// Пустую категорию и букву убирать, только если дерево — точная копия шаблона (типы, имена, тексты); иначе оставить и назвать в warn.
const sig = (n, tpl, skip, root = true) => JSON.stringify([n.type, root ? '' : n.name, n.type === 'TEXT' ? (tpl && n.id === tpl.text.id ? tpl.value : n.characters) : '',
  'children' in n ? n.children.filter(c => !skip(c)).map(c => sig(c, tpl, skip, false)) : []]);
const isRow = c => /^Row · /.test(c.name);
const dropEmpty = () => {
  const tCards = cardsOf(T.cat);
  for (const c of boxCats.children.filter(n => /^Category · /.test(n.name) && S_CATS.includes(objOf(n)))) {
    const cs = cardsOf(c);
    if (!cs || cs.children.length) continue;
    if (sig(c, null, () => false) === sig(T.cat, { text: txt(T.cat, 'Title'), value: objOf(c) }, n => n.parent.id === tCards.id)) c.remove();
    else out.warn.push(`${c.name}: пустая, но не как шаблон — оставлена, решить руками`);
  }
  for (const b of boxIdx.children.filter(n => /^Letter · (#|\p{L})$/u.test(n.name) && 'children' in n && !n.children.some(isRow))) {
    if (sig(b, null, () => false) === sig(T.letter, { text: txt(T.letter, 'Letter'), value: objOf(b) }, isRow)) b.remove();
    else out.warn.push(`${b.name}: пустая, но не как шаблон — оставлена, решить руками`);
  }
};
// Сбой: стоявшее раньше — на прежнее место, затем убрать созданное; рамку с чужим узлом внутри не трогать.
const rollback = () => {
  for (const { node, parent, index } of [...moved].reverse())
    if (!node.removed && !parent.removed) parent.insertChild(Math.min(index, parent.children.filter(c => c.id !== node.id).length), node);
  const inside = (n, root) => { for (let a = n; a; a = a.parent) if (a.id === root.id) return true; return false; };
  for (const n of [...made].reverse()) if (!n.removed && !moved.some(m => !m.node.removed && inside(m.node, n))) n.remove();
};

// Карточка и строка одного компонента: создать или обновить, поставить по алфавиту.
const place = async (pg, e, cat) => {
  const mine = cards().filter(n => linkOf(n) === pg.id), lines = rows().filter(n => linkOf(n) === pg.id);
  for (const [a, what] of [[mine, 'карточек'], [lines, 'строк']]) if (a.length > 1) out.dups.push({ page: pg.name, what, nodes: a.map(n => n.id) });
  let row = lines[0], rowNew = false;
  if (row || cat || mine.length) { // строку по карточке восстановит и sync: категория ей не нужна
    if (!row) { row = born(T.row.clone()); rowNew = true; }
    row.name = 'Row · ' + e.object;
    await label(txt(row, 'Name'), e, pg.id);
    sortedInsert(await letterBox(S_letter(e.object)), row, objOf, c => !/^Row · /.test(c.name));
  }
  let card = mine[0];
  const isNew = !card;
  if (isNew) { if (!cat) return 'missing'; card = born(T.card.clone()); }
  card.name = 'Card · ' + e.object;
  await label(txt(card, 'Name'), e, pg.id);
  if (cat || isNew) {
    const cb = await catBox(cat);
    const cs = cardsOf(cb);
    if (card.parent !== cs) sortedInsert(cs, card, objOf);
  }
  sortedInsert(card.parent, card, objOf);
  await preview(card, pg, e.object);

  if (e.legacy) out.warn.push(`${pg.name}: ✅ без вида — на витрине как опубликованная, имя страницы исправить: значок снять (§5)`);
  if (rowNew && !isNew) out.warn.push(`${e.object}: строки A–Z не было — поставлена`);
  return isNew ? 'added' : 'updated';
};

// Секции под содержимое (§6.3): By category слева, A–Z справа верх к верху, зазор 80.
const fit = s => {
  const kids = s.children.filter(n => n.visible !== false);
  if (!kids.length) return;
  const pad = Math.min(...kids.map(n => Math.min(n.x, n.y)));
  const w = Math.max(...kids.map(n => n.x + n.width)) + pad, h = Math.max(...kids.map(n => n.y + n.height)) + pad;
  s.resizeWithoutConstraints(w, h);
};
const layout = () => { fit(secBC); fit(secAZ); secAZ.x = secBC.x + secBC.width + CONFIG.SECTION_GAP; secAZ.y = secBC.y; };

try {
// ══ add ═════════════════════════════════════════════════════════════════════
if (CONFIG.MODE === 'add') {
  const pg = await byId(CONFIG.PAGE_ID, 'PAGE');
  const e = await SC_pick(pg);
  if (!e.status) throw new Error(`страница «${pg.name}» на витрину не идёт: ${e.bad || 'не сборка, не readyfordev и не опубликованный компонент'} (§6.10)`);
  const same = [];
  for (const q of figma.root.children) {
    const x = SC_entry(q.name);
    if (x.object && SC_key(x.object) === SC_key(e.object) && (await SC_pick(q)).status) same.push(q);
  }
  if (same.length > 1) out.dups.push({ page: same.map(q => q.name).join(' | '), what: 'страниц одного компонента', nodes: same.map(q => q.id) });
  const r = await place(pg, e, CONFIG.CATEGORY);
  out.done.push({ page: pg.name, pageId: pg.id, result: r, category: CONFIG.CATEGORY, status: e.status });
}

// ══ sync — значки, имена, превью и порядок всех; missing — без карточки ═════
if (CONFIG.MODE === 'sync') {
  const seen = new Set(), bad = new Map(), same = new Map();
  for (const pg of figma.root.children) {
    const e = await SC_pick(pg);
    if (e.bad) { out.bad.push({ page: pg.name, pageId: pg.id, why: e.bad }); bad.set(pg.id, e.bad); }
    if (!e.status) continue;
    seen.add(pg.id);
    const sk = SC_key(e.object);
    same.set(sk, [...(same.get(sk) || []), pg]);
    const r = await place(pg, e, null);
    if (r === 'missing') out.missing.push({ page: pg.name, pageId: pg.id, published: !!e.needMain, row: rows().some(n => linkOf(n) === pg.id) });
    else out.done.push({ page: pg.name, pageId: pg.id, result: r, status: e.status });
  }
  for (const n of [...cards(), ...rows()]) {
    const id = linkOf(n);
    if (id && bad.has(id)) { out.bad.find(b => b.pageId === id).onShowcase = true; continue; } // имя страницы исправить, карточка остаётся
    if (!id || !seen.has(id)) {
      const tg = id && await figma.getNodeByIdAsync(id);
      out.orphans.push({ node: n.id, name: n.name, target: id, why: !id ? 'нет ссылки' : !tg ? 'страница удалена' : `«${tg.name}» не для витрины` });
    }
  }
  for (const a of same.values()) if (a.length > 1) out.dups.push({ page: a.map(p => p.name).join(' | '), what: 'страниц одного компонента', nodes: a.map(p => p.id) });
}
} catch (err) {
  rollback();
  throw err;
}
// Всё на местах: уборка и подгонка секций откат уже не запускают
dropEmpty();
try { layout(); } catch (err) { out.warn.push(`секции не подогнаны (§6.3): ${err.message}`); }
return ret(out);
