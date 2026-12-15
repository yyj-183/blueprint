// 不依赖浏览器的自检：把 data.js / presets.js / render.js 拼起来跑一遍
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = process.argv[2] || path.join(__dirname, '..');
const files = ['js/data.js', 'js/presets.js', 'js/render.js'];
const src = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const code = src + '\n;({ renderResume, PRESETS, SAMPLE, normalize, blankItem, LIST_DEFS, esc, linesOf, LETTER_SAMPLES });';

const sandbox = { console, localStorage: { getItem: () => null, setItem: () => {} }, Blob: function () {}, URL: {} };
vm.createContext(sandbox);
const api = vm.runInContext(code, sandbox);

let failed = 0;
const fail = msg => { failed++; console.log('✗ ' + msg); };

// 1. 六个预设都能渲染
for (const p of api.PRESETS) {
  const state = api.normalize(Object.assign({}, api.SAMPLE, { preset: p.id }));
  const out = api.renderResume(state);
  const checks = {
    '非空': out.length > 400,
    '含姓名': out.includes('林知夏'),
    '含电话号码': out.includes('138-0000-0000'),
    '无 undefined': !out.includes('undefined'),
    'div 闭合': (out.match(/<div/g) || []).length === (out.match(/<\/div>/g) || []).length,
    'section 闭合': (out.match(/<section/g) || []).length === (out.match(/<\/section>/g) || []).length,
    'ul 闭合': (out.match(/<ul/g) || []).length === (out.match(/<\/ul>/g) || []).length
  };
  for (const [k, ok] of Object.entries(checks)) if (!ok) fail(`${p.id} ${p.name}：${k}`);
  console.log(`${p.id.padEnd(10)} ${String(out.length).padStart(5)} 字符`);
}

// 2. 章节顺序真的按预设生效：蓝图「经历在前」，书卷「教育在前」
const renderOne = id => api.renderResume(api.normalize(Object.assign({}, api.SAMPLE, { preset: id })));
const bp = renderOne('blueprint');
const fo = renderOne('folio');
if (!(bp.indexOf('教育经历') > bp.indexOf('实习 / 工作经历'))) fail('蓝图：教育经历应排在实习之后');
if (!(fo.indexOf('教育经历') < fo.indexOf('实习 / 工作经历'))) fail('书卷：教育经历应排在实习之前');
console.log('章节顺序：蓝图 / 书卷 均按预设生效');

// 3. 空数据不崩、不出现空标题
const empty = api.normalize({ preset: 'steady', name: '', title: '', phone: '', email: '', city: '', link: '', summary: '', education: [], experience: [], projects: [], campus: [], skills: '', honors: '' });
for (const p of api.PRESETS) {
  const out = api.renderResume(Object.assign({}, empty, { preset: p.id }));
  if (out.includes('undefined')) fail(`${p.id} 空数据出现 undefined`);
  if (out.includes('sec-title">')) fail(`${p.id} 空数据出现空标题`);
}
console.log('空数据：六个预设均正常');

// 4. 转义
const evil = api.normalize(Object.assign({}, api.SAMPLE, { name: '<img src=x onerror=alert(1)>', summary: '<script>alert(1)</script>' }));
const evilOut = api.renderResume(evil);
if (evilOut.includes('<img src=x') || evilOut.includes('<script>alert')) fail('用户输入没有被转义');
else console.log('转义：通过');

// 5. 封面与花饰
const withCover = api.renderResume(api.normalize(Object.assign({}, api.SAMPLE, { preset: 'breeze', cover: true })));
if (!withCover.includes('cv-cover')) fail('cover:true 时没有渲染封面');
if ((withCover.match(/<article/g) || []).length !== 2) fail('封面+正文应当是两页');
const noCover = api.renderResume(api.normalize(Object.assign({}, api.SAMPLE, { preset: 'breeze', cover: false })));
if (noCover.includes('cv-cover')) fail('cover:false 时不应出现封面');
const wash = api.renderResume(api.normalize(Object.assign({}, api.SAMPLE, { preset: 'morandi', cover: false, decor: 'wash' })));
if (!wash.includes('wash-bg')) fail('decor:wash 时没有水彩底纹');
console.log('封面 / 花饰：通过');

// 5.5 四页组合：封面 + 正文 + 自荐信 + 尾页
const four = api.renderResume(api.normalize(Object.assign({}, api.SAMPLE, {
  preset: 'breeze', cover: true, letterOn: true, letter: api.LETTER_SAMPLES[0].text, closing: true
})));
if ((four.match(/<article/g) || []).length !== 4) fail('四页组合应当有 4 页');
if (!four.includes('自 荐 信')) fail('缺少自荐信页');
if (!four.includes('敬礼！')) fail('自荐信缺少结尾');
if (!four.includes('感 谢 阅 读')) fail('缺少尾页');
const plainCover = api.renderResume(api.normalize(Object.assign({}, api.SAMPLE, { preset: 'blueprint', cover: true, letterOn: false, closing: false })));
if (!plainCover.includes('is-plain')) fail('蓝图封面应为素净款');
if (plainCover.includes('cover-floral')) fail('素净封面不应带花饰');
const floralCover = api.renderResume(api.normalize(Object.assign({}, api.SAMPLE, { preset: 'breeze', cover: true, letterOn: false, closing: false })));
if (!floralCover.includes('cover-floral')) fail('创意模板封面应带花饰');
console.log('多页组合（封面/正文/自荐信/尾页）：通过');

// 6. 六个预设的布局/配色组合不重复
const combos = api.PRESETS.map(p => p.layout + '|' + p.palette);
if (new Set(combos).size !== combos.length) fail('存在完全重复的布局+配色组合');

console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
