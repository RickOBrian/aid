// Короткий прогон только правил 🟣 (ответы дизайнера 23.12, карточки 1, 2, 7, 12–15) — для страниц,
// где полный migrate-driver.js уже дал контрольный DRY 0. Те же правила и исключения, без обхода всех свойств.
// В начало вставить: const PAGE_ID='<страница>', DRY=true;
// Возврат: {r:{"правило":n}, left:{…}, e:[ошибки]}; DRY=true с r={} — контроль пройден.
const page = await figma.getNodeByIdAsync(PAGE_ID); await figma.setCurrentPageAsync(page);
figma.skipInvisibleInstanceChildren = true;
const DSK = new Set(['eca5f128da240cf84d70b6351033f5d3e9385263','19c1cd693f1b77fcdaca869251994d25b5eb8266','b1a760bf39e255aa08cf02f4be3767f2cfa5133a','d68474926dfba40846a771c614cb526d92c75985','b9641bf4fc6bd30a03ab21ea58a9b20ea18fd119','f6b47dfb62a4976305a869b3ac8067fbfef4ab37','240e9c7ffa0eeaff2eccfb126320520258a03d3f','c5a975481dd7c1dc0ce32876e4c0e7ea8ddb0af2','56c967e7af594ffe05de6934b78132b40ab61309','18d8ac9aa0aaa06608ed64a99ffb803f320d5154','77321e1609622ff876c91e548b2bf21715b90c01','c68c1c4da349a8230f6e1987b7f0cc876d94dc92','1392415fbe48cac0953e70dfa939f7bf2ea4a806','256df84f3941c75535f1f2a592c12e6467f56e9c','d63414dfa3f7d9c9ef02fb29b2a0fad5b615aad0','bfb0444ba0f10678606c392f76d76cf3149c4c32','1fc6901bc89ac4804770dd7498e53ad04aa4e88a','f7b0f00a150a4a03d69479f978c993cc65a4bca1','a74937dfd91e5f36dba0a04d6eedb78e7d25be20','1277961270f62354d74ce8bc9880d266be43d34e']);
const RAWTS_D = { 'SemiBold 22/28': 'Headlines/Headline 6', 'Semi Bold 22/28': 'Headlines/Headline 6', 'Bold 26/30': 'Headlines/Headline 3', 'Bold 16/20': 'Bodies/Body 2 Medium', 'ExtraBold 18/24': 'Subtitles/Subtitle 1 Bold', 'Extra Bold 18/24': 'Subtitles/Subtitle 1 Bold', 'Medium 45/60': 'Headlines/Headline 1', 'Medium 44/48': 'Headlines/Headline 1' };
const RAWTS = { 'Medium 18/24': 'Subtitles/Subtitle 1', 'Regular 14/16': 'Bodies/Body 3', 'Regular 18/24': 'Bodies/Body 1', 'Medium 16/20': 'Bodies/Body 2 Medium', 'Medium 22/28': 'Headlines/Headline 6', 'Medium 16/24': 'Bodies/Body 2 Tall', 'Medium 14/16': 'Subtitles/Subtitle 2', 'Bold 18/24': 'Subtitles/Subtitle 1 Bold', 'Regular 16/20': 'Bodies/Body 2' };
const EXCL = /status ?bar|keyboard|клавиат|g-?board|^map$|карта|logo|лого|флаг|flag|illustration|иллюстрац|заглушк|arrow driver|driver arrow|стрелка водит|wb ?id|annotation|аннотац|camera|камер|android|safari/i;
const EXID = new Set(['11302:25627', '11302:28560', '11302:30740', '11302:32347', '11302:34718', '11302:37664', '8126:92753']);
const hex = c => [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
const isBadgeFill = p => p.type === 'SOLID' && p.visible !== false && !(p.boundVariables && p.boundVariables.color) && hex(p.color) === 'e1d5f0' && Math.round((p.opacity ?? 1) * 100) === 50;
const excluded = n => { let pin = false; for (let x = n; x && x.type !== 'PAGE'; x = x.parent) { if (x.name === 'pin_order') pin = true; } for (let x = n; x && x.type !== 'PAGE'; x = x.parent) { if (EXID.has(x.id) || ['SHAPE_WITH_TEXT', 'STICKY', 'CONNECTOR'].includes(x.type)) return true; if (EXCL.test(x.name) && !(pin && /flag/i.test(x.name))) return true; if (x.name === 'Arrow' && x.parent && x.parent.name === 'Driver') return true; if (/;10285:2[12]$/.test(x.id)) return true; } return false; };
const r = {}, left = {}, e = []; const inc = (o, k) => o[k] = (o[k] || 0) + 1;
const stc = {}; const isD = async id => { if (!id) return false; if (!(id in stc)) { const s = await figma.getStyleByIdAsync(id); stc[id] = !!(s && DSK.has(s.key)); } return stc[id]; };
const DS = {}; const getDS = async name => { if (!Object.keys(DS).length) for (const k of DSK) { try { const s = await figma.importStyleByKeyAsync(k); DS[s.name] = s; } catch (x) {} } return DS[name]; };
const key = g => { const lh = g.lineHeight.unit === 'PIXELS' ? Math.round(g.lineHeight.value * 100) / 100 : 'x'; return `${g.fontName.style} ${g.fontSize}/${lh}`; };
// шрифты
for (const t of page.findAllWithCriteria({ types: ['TEXT'] })) {
  const segs = t.getStyledTextSegments(['fontName', 'fontSize', 'lineHeight', 'textStyleId']);
  if (!segs.some(g => !g.textStyleId && g.fontName.family === 'Roboto' && RAWTS_D[key(g)])) continue;
  if (excluded(t)) continue;
  const plan = []; let bad = null;
  for (const g of segs) { if (g.textStyleId && await isD(g.textStyleId)) continue; const k = key(g);
    if (g.textStyleId || g.fontName.family !== 'Roboto' || !(RAWTS_D[k] || RAWTS[k])) { bad = (g.textStyleId ? 'стиль' : g.fontName.family) + ' ' + k; break; }
    plan.push([g.start, g.end, RAWTS_D[k] || RAWTS[k], k]); }
  if (bad) { inc(left, 'шрифт: отрезок без правила|' + bad); continue; }
  inc(r, 'шрифт|' + [...new Set(plan.map(x => x[3] + ' → ' + x[2]))].join(' + '));
  if (!DRY) try { for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f);
    for (const [a, b, sn] of plan) { const st = await getDS(sn); await figma.loadFontAsync(st.fontName); await t.setRangeTextStyleIdAsync(a, b, st.id); } } catch (x) { e.push(t.id + ' ' + x.message); }
}
// бейдж: подложка #e1d5f0/50 → Bg/Accent Secondary; внутри — tx-accent/purple/alt → Texts/Accent, Icons/Accent
const DV = {}; for (const v of await figma.teamLibrary.getVariablesInLibraryCollectionAsync('ab4b6fdf7d50c01b8313adb9abf9e7a110e95c18')) DV[v.name] = v.key;
const VI = {}; const gv = async n => VI[n] || (VI[n] = await figma.variables.importVariableByKeyAsync(DV[n]));
const bind = async (n, i, name, keepOp) => { const ps = JSON.parse(JSON.stringify(n.fills)); if (!keepOp) ps[i].opacity = 1; ps[i] = figma.variables.setBoundVariableForPaint(ps[i], 'color', await gv(name)); n.fills = ps; };
const badges = page.findAll(n => Array.isArray(n.fills) && n.fills.some(isBadgeFill)).filter(n => !excluded(n));
for (const b of badges) {
  const i = b.fills.findIndex(isBadgeFill); inc(r, 'цвет|#e1d5f0/50 → Bg/Accent Secondary');
  if (!DRY) try { await bind(b, i, 'Bg/Accent Secondary', false); } catch (x) { e.push(b.id + ' ' + x.message); }
  if (!('findAll' in b)) continue;
  for (const n of b.findAll(x => Array.isArray(x.fills))) for (let j = 0; j < n.fills.length; j++) { const p = n.fills[j], bv = p.boundVariables && p.boundVariables.color; if (!bv) continue;
    const v = await figma.variables.getVariableByIdAsync(bv.id); if (!v || v.name !== 'tx-accent/purple/alt') continue;
    const c = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId); if (!c || c.name !== 'Color') continue;
    const tg = n.type === 'TEXT' ? 'Texts/Accent' : 'Icons/Accent'; inc(r, 'цвет|tx-accent/purple/alt → ' + tg);
    if (!DRY) try { await bind(n, j, tg, true); } catch (x) { e.push(n.id + ' ' + x.message); } }
}
return { page: page.name, dry: DRY, r, left, e: e.slice(0, 20), errors: e.length };
