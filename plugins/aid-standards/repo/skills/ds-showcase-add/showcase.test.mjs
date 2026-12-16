// node skills/ds-showcase-add/showcase.test.mjs — showcase.js и L22 на заглушке Figma API (основа — Review, #664).
// В сеть и файлы не пишет. Заглушка упрощена: раскладки, шрифтов и отката use_figma нет — живой прогон не заменяет.
import { readFileSync } from 'node:fs';
const rd = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const SHOW = rd('showcase.js'), LINT = rd('../persefona-figma-lint/lint.js'), PRE = rd('../figma-prelude/prelude.js');
let seq = 0, IDX = new Map(), FONTS = null; // FONTS — загруженные шрифты прогона, null — проверка выключена
const need = k => { if (FONTS) for (const t of [k, ...k._all()]) if (t.type === 'TEXT' && !FONTS.has(t.fontName.family)) throw new Error(`unloaded font ${t.fontName.family}`); };
class N {
  constructor(type, name, kids = [], x = {}) {
    Object.assign(this, { id: 'n' + (++seq), type, name, parent: null, visible: true, x: 0, y: 0, width: 100, height: 50, layoutMode: 'NONE', removed: false });
    if (type !== 'TEXT') this.children = [];
    Object.assign(this, x);
    if (type === 'TEXT') { this.characters = x.characters ?? ''; this.link = x.link ?? null; this.fontName = { family: 'a', style: 'b' }; }
    IDX.set(this.id, this); for (const k of kids) this.appendChild(k);
  }
  _det() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  appendChild(k) { need(k); k._det(); this.children.push(k); k.parent = this; }
  insertChild(i, k) { need(k); const was = this.children.indexOf(k); k._det(); if (was >= 0 && was < i) i--; this.children.splice(i, 0, k); k.parent = this; }
  _all() { return (this.children || []).flatMap(c => [c, ...c._all()]); }
  findAll(f = () => true) { return this._all().filter(f); } findOne(f) { return this._all().find(f) ?? null; }
  findChildren(f) { return this.children.filter(f); }
  findAllWithCriteria({ types }) { return this._all().filter(n => types.includes(n.type)); }
  remove() { this._det(); this.removed = true; } async loadAsync() {}
  clone() { const { id, parent, children, ...x } = this; const c = new N(this.type, this.name, [], x); for (const k of children || []) c.appendChild(k.clone()); c.parent = null; return c; }
  createInstance() { const c = this.clone(); c.type = 'INSTANCE'; for (const t of c._all()) if (t.mode) t.fontName = { family: t.mode, style: 'Medium' }; return c; }
  rescale(k) { this.width *= k; this.height *= k; } resizeWithoutConstraints(w, h) { this.width = w; this.height = h; }
  getRangeAllFontNames() { return [this.fontName]; }
  setRangeHyperlink(a, b, v) { this.link = v ? v.value : null; }
  getStyledTextSegments() { return [{ characters: this.characters, hyperlink: this.link ? { type: 'NODE', value: this.link } : null }]; }
}
const n = (...a) => new N(...a), T = (nm, o = {}) => n('TEXT', nm, [], o), F = (nm, ...k) => n('FRAME', nm, k);
const Fn = Object.getPrototypeOf(async function () {}).constructor;
function file(names = []) {
  IDX = new Map();
  const tp = F('_templates', F('Category · _template', T('Title'), F('Cards')), F('Card · _template', F('Preview'), T('Name')), F('Letter · _template', T('Letter')), F('Row · _template', T('Name')));
  tp.visible = false;
  const bc = n('SECTION', 'By category', [F('HeaderPage'), F('Categories'), tp]), az = n('SECTION', 'A–Z', [F('Index')]);
  const sc = n('PAGE', 'Showcase', [bc, az]);
  return { pages: [n('PAGE', 'Cover'), sc, ...names.map(x => n('PAGE', x))], sc, bc, az };
}
const api = f => ({ root: { children: f.pages, id: '0:0', name: 'x' }, currentPage: f.sc, setCurrentPageAsync: async () => {}, loadFontAsync: async f => { if (f.family === 'Нет') throw new Error('no font'); FONTS?.add(f.family); }, variables: {}, getStyleByIdAsync: async () => null,
  getNodeByIdAsync: async i => { const z = IDX.get(i); return z && !z.removed ? z : null; } });
async function run(f, mode, pg, cat) {
  const s = SHOW.replace("'__MODE__'", `'${mode}'`).replace("'__PAGE_ID__'", `'${pg?.id ?? 'x'}'`).replace("'__CATEGORY__'", `'${cat ?? 'x'}'`);
  FONTS = new Set();
  try { return await new Fn('figma', PRE + '\n' + s)(api(f)); } catch (e) { return { THROW: e.message }; } finally { FONTS = null; }
}
async function lint(f) {
  const s = LINT.replace(/MODE: '[^']*'/, "MODE: 'file'").replace(/PRODUCT: '[^']*'/, "PRODUCT: 'Rider'").replace(/KIND: '[^']*'/, "KIND: 'components'").replace('SHOWCASE: false', 'SHOWCASE: true');
  try { return (await new Fn('figma', PRE + '\n' + s)(api(f))).findings.filter(x => x.code === 'L22').map(x => `${x.level} ${x.page}: ${x.msg}`); } catch (e) { return ['THROW ' + e.message]; }
}
let fails = 0;
const eq = (t, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) { fails++; console.log('✗ ' + t + '\n   есть  ' + a + '\n   ждали ' + b); } else console.log('✓ ' + t); };
const uc = f => ({ cards: f.bc.findAll(x => /^Card · /.test(x.name) && !/_template/.test(x.name)).map(x => x.name), rows: f.az.findAll(x => /^Row · /.test(x.name)).map(x => x.name) });
const cats = f => f.bc.findOne(x => x.name === 'Categories');
const mk = (nm, o, ...x) => n('PAGE', nm, [n('COMPONENT', o, x)]);
async function one(...inner) { const f = file(), p = mk('🚧 Chip · construction', 'Chip', ...inner); f.pages.push(p); return { f, p, first: await run(f, 'add', p, 'Controls') }; }
const blk = s => s.slice(s.indexOf('// ── отбор витрины ──'), s.indexOf('// ── конец отбора витрины ──'));
eq('0 отбор одинаков в showcase.js и lint.js', blk(SHOW) === blk(LINT) && blk(SHOW).length > 500, true);

// ── случаи Review (#664, 13 проб) ──
let { f, p, first: r } = await one(T('Name', { characters: 'внутри' }));
eq('1 add', [r.done?.[0]?.result, uc(f), await lint(f)], ['added', { cards: ['Card · Chip'], rows: ['Row · Chip'] }, []]);
await run(f, 'add', p, 'Controls'); eq('2 повтор add', uc(f), { cards: ['Card · Chip'], rows: ['Row · Chip'] });
await run(f, 'add', p, 'Inputs'); eq('3 другая категория', cats(f).children.map(c => c.name), ['Category · Inputs']);
p.name = '✅ Chip · readyfordev'; r = await run(f, 'sync'); eq('4 sync после ✅', [r.done[0].status, await lint(f)], ['✅', []]);
p.name = '✅ Chip'; r = await run(f, 'sync'); eq('5 ✅ без вида: на витрине, имя — в отчёте', [r.done.length, r.orphans, r.warn.length, await lint(f)], [1, [], 1, []]);
f = file(['❄️ Icons', '🤓 Rules', 'Changes', 'Examples', '----', '↳ Parts', '🚧 Chip', '👀 Chip · audit', 'Chip · update', '🚧 Chip · update', 'Chip', '⚠️ Old', 'Doc blocks', 'Mapping', 'Changes 2026-11-01']);
r = await run(f, 'sync'); eq('6 посторонние — в bad, не в missing', [r.missing, r.bad.map(b => b.page), (await lint(f)).map(x => x.split(' ')[0])],
  [[], ['❄️ Icons', '🤓 Rules', 'Examples', '↳ Parts', '🚧 Chip', 'Chip', '⚠️ Old'], ['info']]);
({ f, p } = await one()); f.az.findOne(x => x.name === 'Row · Chip').remove(); r = await run(f, 'sync'); eq('7 строки нет — поставлена', [uc(f).rows, r.warn.length], [['Row · Chip'], 1]);
f = file(); p = mk('🚧 Chip · construction', 'Chip'); const q = mk('🚧 Tabs · construction', 'Tabs', F('Categories'), F('Index'), F('_templates')); f.pages.push(p, q);
await run(f, 'add', q, 'Navigation'); r = await run(f, 'add', p, 'Controls'); eq('8 слои мастера с именами разметки', r.THROW ?? 'ок', 'ок');
({ f, p } = await one()); cats(f).appendChild(F('Category · Моя рамка', F('Список', T('ручной текст')))); cats(f).appendChild(F('Category · Inputs', F('Список', T('ручной текст'))));
cats(f).appendChild(F('Category · Media', F('Cards'), T('Заметка'))); cats(f).appendChild(F('Category · Мои', F('Cards')));
f.az.findOne(x => x.name === 'Index').appendChild(F('Letter · Я', T('Letter'), T('Заметка'))); await run(f, 'sync');
eq('9 чужие рамки на месте', [cats(f).children.map(c => c.name), !!f.az.findOne(x => x.name === 'Letter · Я')], [['Category · Controls', 'Category · Моя рамка', 'Category · Inputs', 'Category · Media', 'Category · Мои'], true]);
({ f, p } = await one()); f.bc.findOne(x => x.name === 'Cards' && x.parent.name === 'Category · Controls').appendChild(f.bc.findOne(x => x.name === 'Card · Chip').clone());
r = await run(f, 'sync'); eq('10 дубль карточки назван', [r.dups.map(d => [d.what, d.nodes.length]), (await lint(f)).length], [[['карточек', 2]], 1]);
({ f, p } = await one(F('Card · Inner'), F('Cards', F('Card · Deep')))); eq('12 слои «Card · …» мастера', [await lint(f), uc(f).rows], [[], ['Row · Chip']]);
for (const [tp, kid] of [['Card · _template', 'Preview'], ['Card · _template', 'Name'], ['Row · _template', 'Name'], ['Letter · _template', 'Letter'], ['Category · _template', 'Cards'], ['Category · _template', 'Title']]) {
  f = file(); p = mk('🚧 Chip · construction', 'Chip'); f.pages.push(p); f.bc.findOne(x => x.name === tp).children.find(c => c.name === kid).name = 'Pic';
  r = await run(f, 'add', p, 'Controls'); eq(`13 шаблон ${tp} без ${kid}`, [!!r.THROW, uc(f)], [true, { cards: [], rows: [] }]);
}

// ── свои случаи ──
f = file(); const old = mk('⚠️ Old', 'Old'), ic = mk('✅ Icon Surface', 'IconSurface'), sys = mk('✅ System Elements', 'Overlay'), pub = mk('Badge', 'Badge'), em = n('PAGE', '🚧 Empty · construction', []), au = mk('👀 Menu · audit', 'Menu');
f.pages.push(old, ic, sys, pub, em, au);
for (const [pg, c] of [[old, 'Controls'], [ic, 'Media'], [pub, 'Indicators'], [em, 'Controls']]) await run(f, 'add', pg, c);
const nm = x => f.bc.findOne(c => c.name === 'Card · ' + x).children.find(c => c.name === 'Name').characters;
eq('14 значки ⚠️ и ✅ (PD 2026-11-30, вопросы 13 и 14)', [nm('Old'), nm('Icon Surface'), nm('Badge'), nm('Empty')], ['⚠️ Old', '✅ Icon Surface', '✅ Badge', '🚧 Empty']);
eq('15 порядок категорий', cats(f).children.map(c => c.name), ['Category · Controls', 'Category · Indicators', 'Category · Media']);
const pv = x => f.bc.findOne(c => c.name === 'Card · ' + x).children.find(c => c.name === 'Preview').children.length;
eq('16 превью: IconSurface найден, у Empty пусто', [pv('Icon Surface'), pv('Empty')], [1, 0]);
em.appendChild(n('COMPONENT', 'Empty')); await run(f, 'sync'); eq('17 превью ставит sync', pv('Empty'), 1);
eq('18 System Elements и аудит отклонены', [!!(await run(f, 'add', sys, 'Layout')).THROW, !!(await run(f, 'add', au, 'Layout')).THROW], [true, true]);
eq('19 L22 чисто, посторонние — info', (await lint(f)).map(x => x.split(' ')[0]), ['info']);
pub.name = '⚠️ Badge'; eq('20 L22 ловит старый значок', (await lint(f)).filter(x => /^error/.test(x)).length, 2);
await run(f, 'sync'); eq('21 sync правит значок', [nm('Badge'), (await lint(f)).filter(x => /^error/.test(x)).length], ['⚠️ Badge', 0]);
pub.name = 'Badge · build'; r = await run(f, 'sync'); eq('22 имя не по §4.1 — карточка не orphan', [r.orphans, r.bad.find(b => b.page === 'Badge · build')?.onShowcase], [[], true]);
pub.name = 'Badge'; const nw = mk('Toast', 'Toast'); f.pages.push(nw); r = await run(f, 'sync');
eq('23 опубликованная без карточки — missing и L22 error', [r.missing.map(m => m.page), (await lint(f)).filter(x => /^error Toast/.test(x)).length], [['Toast'], 2]);
f.pages.splice(f.pages.indexOf(old), 1); old.removed = true; r = await run(f, 'sync'); eq('24 удалённая страница — orphans', r.orphans.map(o => o.why), ['страница удалена', 'страница удалена']);
f = file(); p = mk('🚧 Chip · construction', 'Chip'); f.pages.push(p); f.sc.name = 'Showcase 💬'; eq('25 Showcase 💬', (await run(f, 'add', p, 'Controls')).THROW ?? 'ок', 'ок');
({ f, p } = await one()); const z = mk('🚧 Zip · construction', 'Zip'); f.pages.push(z); const keep = N.prototype.setRangeHyperlink; let calls = 0;
N.prototype.setRangeHyperlink = function (...a) { if (++calls === 3) throw new Error('сбой API'); return keep.apply(this, a); };
r = await run(f, 'add', z, 'Media'); N.prototype.setRangeHyperlink = keep;
eq('26 сбой на записи — созданное убрано', [r.THROW, uc(f), cats(f).children.map(c => c.name), f.az.findAll(x => /^Letter · /.test(x.name)).map(x => x.name)], ['сбой API', { cards: ['Card · Chip'], rows: ['Row · Chip'] }, ['Category · Controls'], ['Letter · C']]);
({ f, p } = await one()); f.bc.findOne(x => x.name === 'Category · Controls').children.find(c => c.name === 'Cards').name = 'X'; const z2 = mk('🚧 Zip · construction', 'Zip'); f.pages.push(z2);
eq('27 категория без Cards — отказ до записи', [!!(await run(f, 'add', z2, 'Controls')).THROW, uc(f).rows], [true, ['Row · Chip']]);
// Б1 (#697): откат не уносит стоявшее раньше
const boom = (m, k) => { const keep = N.prototype[m]; let c = 0; N.prototype[m] = function (...a) { if (++c === k) throw new Error('сбой API'); return keep.apply(this, a); }; return () => { N.prototype[m] = keep; }; };
for (const [m, k, t] of [['createInstance', 1, 'превью'], ['setRangeHyperlink', 2, 'ссылка строки'], ['setRangeHyperlink', 4, 'ссылка карточки']]) {
  ({ f, p } = await one()); f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').children[0].remove(); let undo = boom(m, k); r = await run(f, 'add', p, 'Inputs'); undo();
  eq(`28 смена категории, сбой: ${t}`, [r.THROW, uc(f), (await run(f, 'sync')).missing], ['сбой API', { cards: ['Card · Chip'], rows: ['Row · Chip'] }, []]);
}
{ ({ f, p } = await one()); f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').children[0].remove(); const undo = boom('createInstance', 1); r = await run(f, 'add', p, 'Inputs'); undo();
  eq('29 смена категории, сбой createInstance — карточка на прежнем месте', [r.THROW, cats(f).children.map(c => c.name), uc(f).cards], ['сбой API', ['Category · Controls'], ['Card · Chip']]); }
{ ({ f, p } = await one()); f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').children[0].remove(); p.name = '🚧 Zip · construction'; p.children[0].name = 'Zip'; const undo = boom('createInstance', 1); r = await run(f, 'sync'); undo();
  eq('30 переименование, новая буква, сбой — строка на прежнем месте', [r.THROW, uc(f).rows.length, f.az.findAll(x => /^Letter · /.test(x.name)).map(x => x.name), uc(f).cards.length], ['сбой API', 1, ['Letter · C'], 1]); }
{ ({ f, p } = await one()); const q3 = mk('🚧 Alt · construction', 'Alt'); f.pages.push(q3); await run(f, 'add', q3, 'Controls'); f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').children[0].remove(); const undo = boom('createInstance', 1); r = await run(f, 'add', p, 'Controls'); undo();
  eq('31 порядок после отката', [r.THROW, uc(f).cards], ['сбой API', ['Card · Alt', 'Card · Chip']]); }
{ ({ f, p } = await one()); const undo = boom('resizeWithoutConstraints', 1); r = await run(f, 'add', p, 'Inputs'); undo();
  eq('31а сбой подгонки секций — warn, карточка переехала', [r.THROW, r.warn?.length, cats(f).children.map(c => c.name), uc(f).cards], [undefined, 1, ['Category · Inputs'], ['Card · Chip']]); }
// Б2 (#697): пустая рамка с правкой внутри остаётся и названа
for (const [t, edit] of [
  ['заметка в Header', c => c.children.find(x => x.name === 'Header').appendChild(T('Заметка'))],
  ['второй Title', c => c.appendChild(T('Title'))],
  ['правленый Title', c => { c.findOne(x => x.name === 'Title').characters = 'Моё'; }],
]) {
  f = file(); p = mk('🚧 Chip · construction', 'Chip'); f.pages.push(p); const tc = f.bc.findOne(x => x.name === 'Category · _template'); const hd = F('Header', T('Подпись', { characters: 'x' })); tc.insertChild(0, hd);
  await run(f, 'add', p, 'Controls'); edit(cats(f).children[0]); r = await run(f, 'add', p, 'Inputs');
  eq('32 ' + t, [cats(f).children.map(c => c.name), r.warn.length], [['Category · Controls', 'Category · Inputs'], 1]);
}
{ f = file(); p = mk('🚧 Chip · construction', 'Chip'); f.pages.push(p); await run(f, 'add', p, 'Controls'); f.az.findOne(x => x.name === 'Letter').characters = 'моё'; p.name = '🚧 Zip · construction'; r = await run(f, 'sync');
  eq('33 правленая буква остаётся', [!!f.az.findOne(x => x.name === 'Letter · C'), r.warn.length], [true, 1]); }
{ f = file(); p = mk('🚧 Chip · construction', 'Chip'); const z3 = mk('✅ Chip', 'Chip'); f.pages.push(p, z3); await run(f, 'add', p, 'Controls'); const a3 = await run(f, 'add', z3, 'Controls'); eq('34а то же в add', a3.dups.map(d => d.nodes.length), [2]); r = await run(f, 'sync');
  eq('34 две страницы одного компонента — dups и L22', [r.dups.map(d => d.what), (await lint(f)).map(x => x.split(' ')[0])], [['страниц одного компонента'], ['warn']]); }
// Шрифты мастера (первый add в Rider Components, TabBar на SF Pro)
const sf = (nm = 'SF Pro') => { const t = T('Label', { characters: 'x' }); t.fontName = { family: nm, style: 'Medium' }; return t; };
{ const { f, p, first: a } = await one(F('Tab', sf())); eq('35 шрифт мастера загружен до вставки', [a.THROW, a.done?.[0].result, a.warn], [undefined, 'added', []]);
  const q5 = mk('🚧 Alt · construction', 'Alt'); f.pages.push(q5); eq('36 перестановка карточки с текстом мастера', [(await run(f, 'add', q5, 'Controls')).THROW, (await run(f, 'sync')).THROW, (await run(f, 'add', p, 'Inputs')).THROW, uc(f).cards.length], [undefined, undefined, undefined, 2]); }
{ const { f, first: a } = await one(F('Tab', sf('Нет'))); eq('37 шрифта нет — warn, превью пустое', [a.THROW, a.warn.length, f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').children.length], [undefined, 1, 0]); }
{ const t = sf('Roboto'); t.mode = 'SF Pro'; const { f, first: a } = await one(F('Tab', t)); eq('37а у экземпляра другой шрифт (режим) — загружен', [a.THROW, a.warn, f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').children.length], [undefined, [], 1]); }
{ const t = sf('Roboto'); t.mode = 'Нет'; const { f, first: a } = await one(F('Tab', t)); eq('37б шрифта экземпляра нет — warn, экземпляр убран', [a.THROW, a.warn.length, f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').children.length], [undefined, 1, 0]); }
{ const { f, p } = await one(); f.bc.findOne(x => x.name === 'Preview' && x.parent.name === 'Card · Chip').appendChild(sf('Нет')); eq('38 незагружаемый шрифт на витрине — отказ до записи', [/Нет Medium/.test((await run(f, 'add', p, 'Inputs')).THROW), cats(f).children.map(c => c.name)], [true, ['Category · Controls']]); }
console.log(fails ? `ошибок: ${fails}` : 'все случаи прошли'); process.exit(fails ? 1 : 0);
