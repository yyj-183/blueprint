// 个人主页生成器的逻辑自检（不需要浏览器）
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = process.argv[2] || path.join(__dirname, '..');
const files = ['js/homepage-data.js'];
const src = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const code = src + '\n;({ renderHomepage, normalizeHomepage, HOMEPAGE_SAMPLE, HOMEPAGE_THEMES, safeUrl, esc });';

const sandbox = { console, localStorage: { getItem: () => null, setItem: () => {} } };
vm.createContext(sandbox);
const api = vm.runInContext(code, sandbox);

let failed = 0;
const fail = m => { failed++; console.log('✗ ' + m); };

for (const t of api.HOMEPAGE_THEMES) {
  const out = api.renderHomepage(Object.assign({}, api.HOMEPAGE_SAMPLE, { theme: t.id }));
  if (!out.startsWith('<!doctype html>')) fail(`${t.id}: 不是完整 HTML 文档`);
  if (!out.includes('林知夏')) fail(`${t.id}: 缺少名字`);
  if (!out.includes('t-' + t.id)) fail(`${t.id}: body 缺少主题 class`);
  if (out.includes('undefined')) fail(`${t.id}: 出现 undefined`);
  if (!out.includes('正在做的事')) fail(`${t.id}: 缺少项目区块`);
  console.log(`${t.id.padEnd(8)} ${String(out.length).padStart(5)} 字符`);
}

// 转义
const evil = api.normalizeHomepage(Object.assign({}, api.HOMEPAGE_SAMPLE, { name: '<img src=x onerror=alert(1)>', tagline: '</script><script>alert(1)</script>' }));
const evilOut = api.renderHomepage(evil);
if (evilOut.includes('<img src=x') || evilOut.includes('</script><script>')) fail('用户输入没有转义');
else console.log('转义：通过');

// 链接安全
const href = url => api.safeUrl(url);
if (href('javascript:alert(1)') !== '#') fail('javascript: 链接没有被拦掉');
if (href('github.com/abc') !== 'https://github.com/abc') fail('纯域名应自动补 https');
if (href('https://a.com') !== 'https://a.com') fail('https 链接应保持原样');
if (href('mailto:a@b.com') !== 'mailto:a@b.com') fail('mailto 应保持原样');
console.log('链接安全：通过');

// 空数据
const empty = api.normalizeHomepage({ name: '', role: '', tagline: '', summary: '', email: '', footer: '', links: [], projects: [] });
for (const t of api.HOMEPAGE_THEMES) {
  const out = api.renderHomepage(Object.assign({}, empty, { theme: t.id }));
  if (out.includes('undefined')) fail(`空数据 ${t.id} 出现 undefined`);
}
console.log('空数据：三个主题正常');

console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
