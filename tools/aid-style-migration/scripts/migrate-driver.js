// Перенос стилей New Driver DEV (XddnBR2XdC4l5HX7pPzTxF) на «🚕 AID Driver Tokens & Styles».
// Маппинг и решения — mappings/New-Driver-DEV-style_migration_mapping.md (§7, arturuxui 22.12).
// Тело для use_figma, в начало вставить:
//   const PAGE_ID='<страница>', DRY=true, START=0, BUDGET=38000, SPLIT=[], PIN=null;
// DRY=true — только счётчики. DRY=false — боевой режим: замены делаются (только по «да» arturuxui,
//   версию файла перед прогоном сохраняет arturuxui). После прогона — контрольный DRY: замен 0.
// PIN — пин заказа `pin_order`: null — не трогать (ждёт решения); 'static' — середина Icons/Primary Light Ind,
//   тело и флаг Icons/Primary Dark Ind; 'map' — по маппингу (Icons/Primary Inverted, Icons/Primary).
//   Решение arturuxui 23.12: «Статичный пин» → PIN='static'.
// Возврат: {next, total, r:{"тип|правило|где":n}, s:{"причина":[n,[id…]]}, e:[ошибки]}; next=null — страница пройдена.
// Решения arturuxui 23.12 (отчёт New-Driver-DEV-dry-2026-12-23.md): экземпляры библиотек — переопределять;
//   отступ 46 (Safari View Controller) и отступ 1 — не привязывать; секции WB на Theme:* — исключить;
//   🟡 — по проверке ночи (бейдж tx-accent/purple/alt и маски-затухания не трогаем).
// где: own — свой слой; il — внутри экземпляра локального компонента; ir — внутри экземпляра из библиотеки.
// Категории правил: ✅ — по маппингу и решениям §7; 🟡 — в маппинге 🟡, ждёт подтверждения;
//   🟣 — ответы дизайнера Driver 23.12 на странице «— Daniil-to-check» 11370:31860 (карточки 1, 2, 7, 12–15).
//   Карточка 7: фон бейджа #e1d5f0/50 → Bg/Accent Secondary; текст и иконка бейджа tx-accent/purple/alt →
//   Texts/Accent, Icons/Accent — только внутри такой подложки (ctx.badge). Карточка 15 — только стиль, отступ макета — отдельно.
const T0 = Date.now();
const page = await figma.getNodeByIdAsync(PAGE_ID);
await figma.setCurrentPageAsync(page);
figma.skipInvisibleInstanceChildren = true;
const DCOLL = { 'ab4b6fdf7d50c01b8313adb9abf9e7a110e95c18': 1, '1b89be4f29e3de39193a84f87353fb52b57da31f': 1, '15362d012130b7ad88480da69b7f7fc6830026d0': 1 };
const DVK = new Set(), DVN = {};
for (const k of Object.keys(DCOLL)) for (const v of await figma.teamLibrary.getVariablesInLibraryCollectionAsync(k)) { DVK.add(v.key); DVN[v.name] = v.key; }
const DSK = new Set(['eca5f128da240cf84d70b6351033f5d3e9385263','19c1cd693f1b77fcdaca869251994d25b5eb8266','b1a760bf39e255aa08cf02f4be3767f2cfa5133a','d68474926dfba40846a771c614cb526d92c75985','b9641bf4fc6bd30a03ab21ea58a9b20ea18fd119','f6b47dfb62a4976305a869b3ac8067fbfef4ab37','240e9c7ffa0eeaff2eccfb126320520258a03d3f','c5a975481dd7c1dc0ce32876e4c0e7ea8ddb0af2','56c967e7af594ffe05de6934b78132b40ab61309','18d8ac9aa0aaa06608ed64a99ffb803f320d5154','77321e1609622ff876c91e548b2bf21715b90c01','c68c1c4da349a8230f6e1987b7f0cc876d94dc92','1392415fbe48cac0953e70dfa939f7bf2ea4a806','256df84f3941c75535f1f2a592c12e6467f56e9c','d63414dfa3f7d9c9ef02fb29b2a0fad5b615aad0','bfb0444ba0f10678606c392f76d76cf3149c4c32','1fc6901bc89ac4804770dd7498e53ad04aa4e88a','f7b0f00a150a4a03d69479f978c993cc65a4bca1','a74937dfd91e5f36dba0a04d6eedb78e7d25be20','1277961270f62354d74ce8bc9880d266be43d34e','5b826b5ad42f31c1e68113033605f882f590f444','7685d1e1cf4882eecc6d74f08de08bc0c79c9dc1','730c3e59daa0c072276d4c4c4cbe6253d4e137a9','c10b4ff82452e4dda37d29c2aa09ae5d57084fb9','5138173d69f3584e40b7187481619a84aee75176','9a4b3331b3754c2d20124f68ad9968df37b740a0','11f8a30ec4ed88f31fc230effdd4ef18a7ac4021','697ae7cbd3d8510d4167bf49a095afc0d066e91e','1328d4b9ceee61b0b74d9775ca48578230b7e560','1f961a304f34d72f401a3e46155e663f85bf3bf4','3c589e97daa8ce0427df9373f65db84544e611e3']);
// ---- цвет: стиль → {text, frame, shape, stroke}; Y — 🟡
const C = {};
const put = (names, rule) => { for (const n of [].concat(names)) C[n] = { ...(C[n] || {}), ...rule }; };
const FS = t => ({ frame: t, shape: t }); // решение §7.1 «C»: фигуре — тот же токен, область не мешает
put('Texts day/primary 1', { text: 'Texts/Primary', shape: 'Icons/Primary', Yshape: 1 });
put('Texts day/primary 2', { text: 'Texts/Primary Inverted', Ytext: 1 });
put(['Texts day/primary light ind.', 'Texts day/primary ind. night', 'Texts ind./primary night'], { text: 'Texts/Primary Light Ind' });
put('Texts day/secondary 1', { text: 'Texts/Secondary' });
put('Texts day/secondary ind. day', { text: 'Texts/Secondary Dark Ind' });
put('Texts day/tertiary', { text: 'Texts/Tertiary' }); put('Texts day/disabled', { text: 'Texts/Disabled' }); put('Texts day/warning', { text: 'Texts/Warning' });
put('S:a2d47cf1', { text: 'Texts/Secondary Light Ind', Ytext: 1 }); put('S:1a829a4e', { text: 'Texts/Disabled' }); put('S:fe0d5990', { text: 'Texts/Tertiary' });
put('Icons day/primary 1', { shape: 'Icons/Primary' });
put('Icons day/primary 2', { shape: 'Icons/Primary Inverted', Yshape: 1 });
put(['Icons day/primary light ind.', 'Icons day/primary ind. night'], { shape: 'Icons/Primary Light Ind' });
put('Icons day/primary dark ind.', { shape: 'Icons/Primary Dark Ind' });
put('Icons day/secondary 1', { shape: 'Icons/Secondary' }); put('Icons day/secondary 2', { shape: 'Icons/Secondary Inverted' });
put('Icons day/secondary ind. day', { shape: 'Icons/Secondary Dark Ind' }); put('Icons day/secondary light ind.', { shape: 'Icons/Secondary Light Ind' });
put('Icons day/informative', { shape: 'Icons/Informative' }); put('Icons day/inactive', { shape: 'Icons/Inactive' });
put('Icons day/accent', { shape: 'Icons/Accent' }); put('Icons day/positive', { shape: 'Icons/Positive' });
put('Icons day/warning', { shape: 'Icons/Warning' }); put('Icons day/special', { shape: 'Icons/Special' });
put('Strokes day/informative light ind.', { shape: 'Icons/Inactive Light Ind', Yshape: 1 });
put(['Bg day/primary', 'White / 900'], FS('Bg/Primary'));
put('Bg day/secondary', FS('Bg/Secondary')); put('Bg day/actions', FS('Bg/Actions'));
put('Buttons day/primary', FS('Buttons/Primary')); put('Buttons day/secondary', FS('Buttons/Secondary')); put('Buttons day/disabled', FS('Buttons/Disabled'));
put('Buttons day/fab', FS('Buttons/Floating'));
put('Strokes day/informative', { stroke: 'Strokes/Informative' }); put('Buttons day/positive', { stroke: 'Strokes/Positive' });
put('Fields day/primary 1', { stroke: 'Strokes/Primary' }); put('Fields day/secondary 1', { stroke: 'Strokes/Secondary' }); put('Fields day/warning', { stroke: 'Strokes/Warning' });
put('Pastels day/Plum', FS('Pastels/Plum')); put('Pastels day/Skin', FS('Pastels/Sand')); put(['Pastel/Nebula', 'Pastels day/Nebula'], FS('Pastels/Nebula'));
put('Pastels day/Sign', FS('Pastels/Cobalt')); put('Pastels day/Ghost', FS('Pastels/Mist')); put('Pastels day/Corn', FS('Pastels/Corn'));
put('Pastels day/Peach', FS('Pastels/Peach')); put('Pastels day/Turquoise', FS('Pastels/Turquoise'));
put('S:d1573c04', { frame: '[Gradients/Motivation]', shape: '[Gradients/Motivation]' });
// переменные «Коллекция:имя»
put('Color:Buttons/secondary', { frame: 'Buttons/Secondary', shape: 'Buttons/Secondary', stroke: 'Buttons/Secondary' });
put('Color:Buttons/disabled', FS('Buttons/Disabled')); put('Color:Bg/primary', FS('Bg/Primary')); put('Color:Bg/secondary', FS('Bg/Secondary'));
put('Color:Texts/secondary', { text: 'Texts/Secondary' }); put('Color:Icons/warning', { shape: 'Icons/Warning' }); put('Color:Strokes/secondary', { stroke: 'Strokes/Secondary' });
// Color:tx-accent/purple/alt — бейдж: только на подложке #e1d5f0/50 (карточка 7, ctx.badge); на #8526ff/10 — не трогать
const BADGE = { 'Color:tx-accent/purple/alt': { text: 'Texts/Accent', shape: 'Icons/Accent' } };
const NUMV = { 'Spacing:SPx0': 'space-0', 'Spacing:SPx1': 'space-4', 'Spacing:SPx1,5': 'space-6', 'Spacing:SPx2': 'space-8', 'Spacing:SPx3': 'space-12', 'Spacing:SPx4': 'space-16', 'Отступы:SPx2': 'space-8', 'Отступы:SPx4': 'space-16', 'Corner Radius:CRx3': 'radius-12', 'Corner Radius:CRx4': 'radius-16', 'Corner Radius:CRx5': 'radius-20', 'Скругления:BRx5': 'radius-20' };
// сырые цвета §3: «слот|hex/непрозрачность»
const RAW = { 'frame|ffffff/100': ['Bg/Primary', 0], 'shape|8526ff/100': ['Icons/Accent', 0], 'frame|f2e9ff/100': ['Bg/Accent Secondary', 1], 'text|000000/100': ['Texts/Primary', 1],
  'frame|e1d5f0/50': ['Bg/Accent Secondary', 'D'], 'shape|e1d5f0/50': ['Bg/Accent Secondary', 'D'] }; // 'D' — карточка 7
const isBadge = n => Array.isArray(n.fills) && n.fills.some(p => p.type === 'SOLID' && p.visible !== false && !(p.boundVariables && p.boundVariables.color) && hex(p.color) === 'e1d5f0' && Math.round((p.opacity ?? 1) * 100) === 50);
const LINE = /^(line|cursor|курсор)/i;
// ---- шрифты
const TS = { 'Bodies / Body 1': 'Bodies/Body 1', 'Subtitles / Subtitle 1': 'Subtitles/Subtitle 1', 'Headlines / Headline 1': 'Headlines/Headline 1', 'Headlines / Headline 4': 'Headlines/Headline 4', 'Headlines / Headline 6': 'Headlines/Headline 6' };
// карточки дизайнера 23.12 (🟣): 1, 2, 12, 13, 14, 15
const RAWTS_D = { 'SemiBold 22/28': 'Headlines/Headline 6', 'Semi Bold 22/28': 'Headlines/Headline 6', 'Bold 26/30': 'Headlines/Headline 3', 'Bold 16/20': 'Bodies/Body 2 Medium',
  'ExtraBold 18/24': 'Subtitles/Subtitle 1 Bold', 'Extra Bold 18/24': 'Subtitles/Subtitle 1 Bold', 'Medium 45/60': 'Headlines/Headline 1', 'Medium 44/48': 'Headlines/Headline 1' };
const RAWTS = { 'Medium 18/24': 'Subtitles/Subtitle 1', 'Regular 14/16': 'Bodies/Body 3', 'Regular 18/24': 'Bodies/Body 1', 'Medium 16/20': 'Bodies/Body 2 Medium', 'Medium 22/28': 'Headlines/Headline 6', 'Medium 16/24': 'Bodies/Body 2 Tall', 'Medium 14/16': 'Subtitles/Subtitle 2', 'Bold 18/24': 'Subtitles/Subtitle 1 Bold' };
// ---- тени
const FX = { 'Shadow 1': 'Shadows/Shadow 1', 'Shadow 2': 'Shadows/Shadow 2', 'Shadow 3': 'Shadows/Shadow 3', 'Shadow 4': 'Shadows/Shadow 4', 'Shadow 6': 'Shadows/Shadow 6', 'S:b22ee8c5': 'Shadows/Shadow 7', 'Up / 1': 'Shadows/Shadow 2', 'Elevation 12': 'Shadows/Shadow 7' };
// ---- шкалы
const RSC = [0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32], SSC = [0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40, 48, 52, 64, 80];
const near = (v, sc) => { let b = sc[0]; for (const x of sc) if (Math.abs(x - v) < Math.abs(b - v) || (Math.abs(x - v) === Math.abs(b - v) && x > b)) b = x; return b; };
const FAR = 4; // дальше — не привязывать без решения, в отчёт
// ---- §6: не трогаем
const EXCL = /status ?bar|keyboard|клавиат|g-?board|^map$|карта|logo|лого|флаг|flag|illustration|иллюстрац|заглушк|arrow driver|driver arrow|стрелка водит|wb ?id|annotation|аннотац|camera|камер|android|safari/i;
// исключить целиком по id: секции WB на Theme:* (решение 6), схема «Registration / Flow Overview» (§6, проверка ночи)
const EXID = new Set(['11302:25627', '11302:28560', '11302:30740', '11302:32347', '11302:34718', '11302:37664', '8126:92753']);
// в этих секциях экраны WB — по месту: корень с переменными Theme:* или стилями Title/, Action/
const WBSEC = new Set(['11302:16313', '11302:19671']);
const SKIPT = new Set(['SHAPE_WITH_TEXT', 'STICKY', 'CONNECTOR', 'SLICE']);
// ---- учёт
const r = {}, s = {}, e = [];
const inc = k => r[k] = (r[k] || 0) + 1;
const skip = (k, id) => { const x = s[k] || (s[k] = [0, []]); x[0]++; if (x[1].length < 2) x[1].push(id); };
const sc = {}, getStyle = async id => (id in sc) ? sc[id] : (sc[id] = await figma.getStyleByIdAsync(id));
const sLabel = async id => { const st = await getStyle(id); if (st && !DSK.has(st.key)) return st.name; if (st) return '@D'; const m = /^S:([0-9a-f]{8})/.exec(id); return m ? 'S:' + m[1] : '?' + id.slice(0, 10); };
const vc = {}, vLabel = async id => { if (id in vc) return vc[id]; const v = await figma.variables.getVariableByIdAsync(id); let l = '?'; if (v) { if (DVK.has(v.key)) l = '@D'; else { const c = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId); l = (c ? c.name : '?') + ':' + v.name; } } return vc[id] = l; };
const hex = c => [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
const kindOf = n => n.type === 'TEXT' ? 'text' : ['FRAME', 'COMPONENT', 'INSTANCE', 'COMPONENT_SET'].includes(n.type) ? 'frame' : 'shape';
const ok = t => t.startsWith('[') || DVN[t] ? true : false;
const hit = (type, from, to, y, w) => inc(`${type}|${y === 'D' ? '🟣' : y ? '🟡' : '✅'} ${from} → ${to}|${w}`);
// ---- цели Driver: переменные и стили по ключу (боевой режим)
const VI = {}, getVar = async name => VI[name] || (VI[name] = await figma.variables.importVariableByKeyAsync(DVN[name]));
let DS = null; // имя → стиль Driver
const getDS = async name => { if (!DS) { DS = {}; for (const k of DSK) { try { const st = await figma.importStyleByKeyAsync(k); DS[st.name] = st; } catch (x) { e.push('стиль ' + k + ': ' + x.message); } } } return DS[name]; };
const fonts = new Set(), loadFont = async f => { const k = f.family + '|' + f.style; if (fonts.has(k)) return; await figma.loadFontAsync(f); fonts.add(k); };
const loadNodeFonts = async n => { if (n.fontName !== figma.mixed) return loadFont(n.fontName); for (const f of n.getRangeAllFontNames(0, n.characters.length)) await loadFont(f); };
const loadStyleFont = async st => { if (st.fontName) await loadFont(st.fontName); };
// замена цвета: t — имя переменной или [имя стиля заливки]; idx — номер краски (null — все сплошные)
async function setPaint(n, prop, t, idx, keepOp) {
  if (t.startsWith('[')) { const st = await getDS(t.slice(1, -1)); if (!st) throw new Error('нет стиля ' + t);
    if (prop === 'fills') await n.setFillStyleIdAsync(st.id); else await n.setStrokeStyleIdAsync(st.id); return; }
  const v = await getVar(t); const ps = JSON.parse(JSON.stringify(n[prop])); let done = 0;
  for (let i = 0; i < ps.length; i++) { if (idx !== null && i !== idx) continue; if (ps[i].type !== 'SOLID' || ps[i].visible === false) continue;
    if (!keepOp) ps[i].opacity = 1; // со стиля: альфа — в токене; с переменной — непрозрачность краски сохраняем
    ps[i] = figma.variables.setBoundVariableForPaint(ps[i], 'color', v); done++; }
  if (!done) throw new Error('нет сплошной краски');
  n[prop] = ps; // присвоение снимает старый стиль
}
const act = async (fn, id, what) => { if (DRY) return; try { await fn(); } catch (x) { e.push(id + ' ' + what + ': ' + x.message); } };
async function paints(n, prop, w, ctx) {
  const slot = prop === 'strokes' ? 'stroke' : kindOf(n);
  const ps = n[prop]; if (!Array.isArray(ps) || !ps.length) return;
  if (n.isMask) return skip('цвет: маска — цвет не виден', n.id);
  const sid = prop === 'fills' ? n.fillStyleId : n.strokeStyleId;
  if (sid === figma.mixed) return skip(`цвет: смешанный стиль|${slot}`, n.id);
  if (sid) { const l = await sLabel(sid); if (l === '@D') return inc(`цвет|уже Driver|${w}`);
    let rule = C[l], t = rule && rule[slot], y = rule && rule['Y' + slot];
    if (ctx.pin && (l === 'Icons day/primary 2' || l === 'Icons day/primary 1') && slot === 'shape') {
      if (!PIN) return skip('пин заказа: ждёт решения arturuxui', n.id);
      t = PIN === 'static' ? (l === 'Icons day/primary 2' ? 'Icons/Primary Light Ind' : 'Icons/Primary Dark Ind') : t; y = 0; }
    if (!t) return skip(`цвет: стиль без правила|${l}|${slot}`, n.id); if (!ok(t)) return skip(`цвет: нет цели ${t}`, n.id);
    hit('цвет', `[${l}] ${slot}`, t, y, w); return act(() => setPaint(n, prop, t, null), n.id, `${prop} → ${t}`); }
  for (let i = 0; i < ps.length; i++) { const p = ps[i]; if (p.visible === false) continue;
    const bv = p.boundVariables && p.boundVariables.color;
    if (bv) { const l = await vLabel(bv.id); if (l === '@D') { inc(`цвет|уже Driver|${w}`); continue; } let rule = C[l], y0 = rule && rule['Y' + slot]; if (!rule && ctx.badge && BADGE[l]) { rule = BADGE[l]; y0 = 'D'; } const t = rule && rule[slot];
      if (!t) { skip(`цвет: переменная без правила|${l}|${slot}`, n.id); continue; }
      hit('цвет', `{${l}} ${slot}`, t, y0, w); await act(() => setPaint(n, prop, t, i, true), n.id, `${prop}[${i}] → ${t}`); continue; }
    if (p.type === 'SOLID') { const k = `${slot}|${hex(p.color)}/${Math.round((p.opacity ?? 1) * 100)}`;
      let m = RAW[k]; if (!m && slot === 'shape' && k.endsWith('|000000/100') && LINE.test(n.name)) m = ['Strokes/Primary', 1];
      if (!m && prop === 'strokes' && k === 'stroke|000000/100' && LINE.test(n.name)) m = ['Strokes/Primary', 1];
      if (m) { hit('цвет', `#${k}`, m[0], m[1], w); await act(() => setPaint(n, prop, m[0], i), n.id, `${prop}[${i}] → ${m[0]}`); } else skip(`цвет: сырой без правила|${k}`, n.id); continue; }
    if (p.type.startsWith('GRADIENT')) { const st = p.gradientStops.map(x => hex(x.color) + '/' + Math.round(x.color.a * 100)).join('>');
      if (st === 'ffffff/100>ffffff/0' && ps.length === 1) { hit('цвет', '#градиент ffffff→ffffff/0', '[Gradients/Bottom]', 1, w); await act(() => setPaint(n, prop, '[Gradients/Bottom]', i), n.id, 'градиент'); }
      else skip(`цвет: градиент без правила|${st.slice(0, 40)}`, n.id); continue; }
    if (p.type !== 'IMAGE' && p.type !== 'VIDEO') skip(`цвет: ${p.type}`, n.id);
  }
}
// правило шрифта для стиля или сырого Roboto; возвращает [имя стиля Driver, 🟡, подпись] или строку-причину пропуска
async function fontRule(sid, fn, fz, lh) {
  if (sid) { const l = await sLabel(sid); if (l === '@D') return '@D';
    if (l === 'Bodies / Body 2') return fz === 14 ? ['Bodies/Body 3', 0, '[Bodies / Body 2] 14/16'] : 'шрифт: Bodies / Body 2 не 14';
    if (l === 'Bodies / Body 1' && /Bold/.test(fn.style)) return ['Subtitles/Subtitle 1 Bold', 0, '[Bodies / Body 1] вручную Bold'];
    if (l === 'Subtitles/Subtitle 2') { const st = await getStyle(sid); return st && st.key.startsWith('aaa1fc48') ? ['Subtitles/Subtitle 2', 1, '[Subtitles/Subtitle 2] чужой'] : 'шрифт: Subtitle 2 другой ключ'; }
    if (TS[l]) return [TS[l], 0, `[${l}]`];
    return `шрифт: стиль без правила|${l}`; }
  const lhv = lh.unit === 'PIXELS' ? Math.round(lh.value * 100) / 100 : lh.unit === 'AUTO' ? 'auto' : lh.value + '%';
  const k = `${fn.style} ${fz}/${lhv}`;
  if (fn.family !== 'Roboto') return `шрифт: без стиля|${fn.family} ${k}`;
  if (RAWTS[k]) return [RAWTS[k], 0, `Roboto ${k}`];
  if (RAWTS_D[k]) return [RAWTS_D[k], 'D', `Roboto ${k}`];
  if (k === 'Regular 16/20') return ['Bodies/Body 2', 1, 'Roboto Regular 16/20'];
  return `шрифт: без стиля|Roboto ${k}`;
}
async function text(n, w) {
  const sid = n.textStyleId, fn = n.fontName, fz = n.fontSize, lh = n.lineHeight;
  if (sid !== figma.mixed && fn !== figma.mixed && fz !== figma.mixed && lh !== figma.mixed) {
    const f = await fontRule(sid, fn, fz, lh);
    if (f === '@D') return inc(`шрифт|уже Driver|${w}`); if (typeof f === 'string') return skip(f, n.id);
    hit('шрифт', f[2], f[0], f[1], w);
    return act(async () => { const st = await getDS(f[0]); if (!st) throw new Error('нет стиля ' + f[0]); await loadNodeFonts(n); await loadStyleFont(st); await n.setTextStyleIdAsync(st.id); }, n.id, 'шрифт → ' + f[0]);
  }
  // смешанный текст — по отрезкам
  const segs = n.getStyledTextSegments(['fontName', 'fontSize', 'lineHeight', 'textStyleId']);
  const plan = []; let bad = null, drv = 0;
  for (const g of segs) { const f = await fontRule(g.textStyleId, g.fontName, g.fontSize, g.lineHeight);
    if (f === '@D') { drv++; continue; } if (typeof f === 'string') { bad = f; break; } plan.push([g.start, g.end, f]); }
  if (bad) return skip('шрифт: смешанный, отрезок без правила|' + bad.replace(/^шрифт: /, ''), n.id);
  if (!plan.length) return inc(`шрифт|уже Driver|${w}`);
  hit('шрифт', 'по отрезкам: ' + [...new Set(plan.map(x => x[2][2]))].join(' + '), [...new Set(plan.map(x => x[2][0]))].join(' + '), plan.some(x => x[2][1] === 'D') ? 'D' : plan.some(x => x[2][1]), w);
  return act(async () => { await loadNodeFonts(n); for (const [a, b, f] of plan) { const st = await getDS(f[0]); if (!st) throw new Error('нет стиля ' + f[0]); await loadStyleFont(st); await n.setRangeTextStyleIdAsync(a, b, st.id); } }, n.id, 'шрифт по отрезкам');
}
async function fx(n, w) {
  if (!Array.isArray(n.effects) || !n.effects.length) return;
  const sid = n.effectStyleId;
  if (sid) { const l = await sLabel(sid); if (l === '@D') return inc(`тень|уже Driver|${w}`); if (!FX[l]) return skip(`тень: стиль без правила|${l}`, n.id);
    hit('тень', `[${l}]`, FX[l], 0, w); return act(async () => { const st = await getDS(FX[l]); if (!st) throw new Error('нет стиля ' + FX[l]); await n.setEffectStyleIdAsync(st.id); }, n.id, 'тень → ' + FX[l]); }
  if (n.effects.every(x => x.boundVariables && Object.keys(x.boundVariables).length)) return inc(`тень|на переменных|${w}`);
  skip(`тень: без стиля (§7.5 не трогать)|${n.effects.map(x => x.type[0] + (x.offset ? x.offset.x + ',' + x.offset.y : '') + 'r' + x.radius).join('+')}`, n.id);
}
const CORNERS = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];
async function nums(n, w) {
  const bv = n.boundVariables || {};
  // props — свойства, к которым привязать одну переменную
  const one = async (type, props, v, scale, pill) => {
    const b = bv[props[0]];
    const bind = t => act(async () => { const vr = await getVar(t); for (const p of props) n.setBoundVariable(p, vr); }, n.id, `${props.join(',')} → ${t}`);
    if (b) { const l = await vLabel(b.id); if (l === '@D') return inc(`${type}|уже Driver|${w}`); if (!NUMV[l]) return skip(`${type}: переменная без правила|${l}`, n.id);
      hit(type, `{${l}}`, NUMV[l], 0, w); return bind(NUMV[l]); }
    if (!v || v < 0) return;
    if (w !== 'own') return skip(`${type}: внутри экземпляра — в мастере`, n.id);
    if (type === 'отступ' && v === 1) return skip('отступ: 1 — намеренно, не привязывать (решение 4)', n.id);
    const pre = type === 'радиус' ? 'radius-' : 'space-';
    let t;
    if (pill) { t = 'radius-pill'; hit(type, `${v} круглое`, t, 0, w); }
    else { const x = near(v, scale), d = Math.abs(x - v); t = pre + (x === 0 && pre === 'radius-' ? 'flat' : x);
      if (d > FAR) return skip(`${type}: далеко от шкалы|${v}`, n.id);
      hit(type, d === 0 ? 'из шкалы' : `${v} не из шкалы`, t, 0, w); }
    if (!DVN[t]) return skip(`${type}: нет цели ${t}`, n.id);
    return bind(t);
  };
  if (['FRAME', 'COMPONENT', 'INSTANCE', 'RECTANGLE'].includes(n.type) && 'cornerRadius' in n) {
    const half = Math.min(n.width, n.height) / 2;
    if (n.cornerRadius !== figma.mixed) { if (n.cornerRadius || bv.topLeftRadius) await one('радиус', CORNERS, n.cornerRadius, RSC, n.cornerRadius >= half - 0.5); }
    else { const by = {}; for (const p of CORNERS) { const v = n[p]; if (!v && !bv[p]) continue; const k = bv[p] ? 'v' + bv[p].id : 'n' + v; (by[k] || (by[k] = [v, []]))[1].push(p); }
      for (const k in by) await one('радиус', by[k][1], by[k][0], RSC, by[k][0] >= half - 0.5); }
  }
  if ('layoutMode' in n && n.layoutMode !== 'NONE' && n.type !== 'COMPONENT_SET') {
    for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'itemSpacing']) {
      const v = n[p]; if (v < 0) { skip('отступ: отрицательный, не привязывать', n.id); continue; }
      if (p === 'itemSpacing' && n.primaryAxisAlignItems === 'SPACE_BETWEEN') continue;
      await one('отступ', [p], v, SSC, false);
    }
  }
}
// экран WB (решение 6): переменные коллекции Theme* или стили Title/, Action/
async function isWB(root) {
  if (!('findAll' in root)) return false;
  const ids = new Set(), sids = new Set();
  for (const x of root.findAll(() => true)) {
    for (const pr of ['fills', 'strokes']) { const ps = x[pr]; if (Array.isArray(ps)) for (const p of ps) if (p.boundVariables && p.boundVariables.color) ids.add(p.boundVariables.color.id); }
    if (x.type === 'TEXT' && typeof x.textStyleId === 'string' && x.textStyleId) sids.add(x.textStyleId);
    if (ids.size + sids.size > 400) break; }
  for (const id of ids) if (/^Theme/.test(await vLabel(id))) return true;
  for (const id of sids) { const l = await sLabel(id); if (/^(Title|Action)\//.test(l)) return true; }
  return false;
}
async function walk(n, w, ctx) {
  if (SKIPT.has(n.type)) return skip(`§6: ${n.type}`, n.id);
  if (EXID.has(n.id)) return skip(`исключено по id: «${n.name.slice(0, 30)}»`, n.id);
  if (EXCL.test(n.name) && !(ctx.pin && /flag/i.test(n.name))) return skip(`§6: «${n.name.slice(0, 30)}»`, n.id); // иконка флага в пине — не флаг страны
  if (n.name === 'Arrow' && n.parent && n.parent.name === 'Driver') return skip('§6: стрелка водителя (Arrow < Driver)', n.id);
  if (/;10285:2[12]$/.test(n.id)) return skip('§6: стрелка водителя (слой мастера Driver 10285:21/22, переименован)', n.id);
  if (n.name === 'pin_order') ctx = { ...ctx, pin: 1 };
  if (!ctx.badge && isBadge(n)) ctx = { ...ctx, badge: 1 };
  if (n.type === 'INSTANCE' && w === 'own') { const mc = await n.getMainComponentAsync(); w = mc && mc.remote ? 'ir' : 'il'; await paints(n, 'fills', 'own', ctx); await paints(n, 'strokes', 'own', ctx); await fx(n, 'own'); await nums(n, 'own'); }
  else if (n.type !== 'SECTION') { await paints(n, 'fills', w, ctx); if ('strokes' in n) await paints(n, 'strokes', w, ctx); if (n.type === 'TEXT') await text(n, w); if ('effects' in n) await fx(n, w); await nums(n, w); }
  if ('children' in n) for (const c of n.children) await walk(c, w, ctx);
}
// корни: дети страницы, секции раскрыты; SPLIT — узлы, которые раскрыть в детей
const roots = [];
const expand = (n, sec) => { if (EXID.has(n.id)) { roots.push([n, sec]); return; } if (n.type === 'SECTION' || SPLIT.includes(n.id)) { for (const c of n.children) expand(c, n.type === 'SECTION' ? n.id : sec); } else roots.push([n, sec]); };
for (const c of page.children) expand(c, null);
let i = START;
for (; i < roots.length; i++) { if (Date.now() - T0 > BUDGET) break; const [n, sec] = roots[i];
  if (WBSEC.has(sec) && !EXID.has(n.id) && await isWB(n)) { skip('экран WB по месту (решение 6)', n.id); continue; }
  await walk(n, 'own', {}); }
return { page: page.name, dry: DRY, next: i < roots.length ? i : null, total: roots.length, ms: Date.now() - T0, r, s, e: e.slice(0, 20), errors: e.length };
