/* ============================================================
   个人主页生成器 · 数据层
   一份数据 → 三个主题 → 一个可以直接上传 GitHub Pages 的单文件 HTML
   ============================================================ */

const HOMEPAGE_STORE_KEY = 'blueprint-homepage-v1';

const HOMEPAGE_SAMPLE = {
  theme: 'garden',
  name: '林知夏',
  role: '信息管理与信息系统 · 大三',
  tagline: '把模糊的问题，拆成可执行的步骤。',
  summary: '在认真生活的日子里，收藏成长的点滴，也记录平凡日常里的小小浪漫。',
  email: 'zhixia@example.com',
  footer: 'Grow gently, bloom freely.',
  links: [
    { label: 'GitHub', url: 'https://github.com/yyj-183' },
    { label: '写邮件', url: 'mailto:zhixia@example.com' }
  ],
  projects: [
    { name: '我的数字档案', desc: '把经历、项目、学习笔记整理成一个可以长期更新的数字档案。' },
    { name: '校园二手交易平台', desc: '和 3 位同学合作的课程项目，负责需求调研与前端页面。' },
    { name: '简历生成器「蓝图」', desc: '一份数据，九套模板，浏览器里直接导出 A4 PDF。' }
  ]
};

const HOMEPAGE_THEMES = [
  { id: 'garden', name: '小花园', note: '奶油白、鼠尾草绿、衬线，温柔耐看' },
  { id: 'card', name: '名片', note: '浅蓝、圆角、干净，适合大多数求职场景' },
  { id: 'folio', name: '档案', note: '墨色、衬线、细线分隔，偏文艺与作品集' }
];

const HOMEPAGE_THEME_COLOR = { garden: '#8b9b79', card: '#2f6fb2', folio: '#3a3f3c' };

function esc(v) {
  return String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function normalizeHomepage(input) {
  const d = Object.assign(JSON.parse(JSON.stringify(HOMEPAGE_SAMPLE)), input || {});
  ['name', 'role', 'tagline', 'summary', 'email', 'footer'].forEach(k => { if (typeof d[k] !== 'string') d[k] = ''; });
  if (!HOMEPAGE_THEMES.some(t => t.id === d.theme)) d.theme = 'garden';
  if (!Array.isArray(d.links)) d.links = [];
  if (!Array.isArray(d.projects)) d.projects = [];
  d.links = d.links.map(l => ({ label: String(l.label || ''), url: String(l.url || '') }));
  d.projects = d.projects.map(p => ({ name: String(p.name || ''), desc: String(p.desc || '') }));
  /* 旧示例里有一条「个人主页」链接指向 personal-homepage-v3，容易被误会成生成的就是那个页面，顺手清掉 */
  d.links = d.links.filter(l => !(l.label === '个人主页' && /personal-homepage-v3/.test(l.url)));
  return d;
}

function loadHomepage() {
  try {
    const raw = localStorage.getItem(HOMEPAGE_STORE_KEY);
    if (raw) return normalizeHomepage(JSON.parse(raw));
  } catch (e) { /* 读不到就用示例 */ }
  return normalizeHomepage(null);
}

function saveHomepage(d) {
  try { localStorage.setItem(HOMEPAGE_STORE_KEY, JSON.stringify(d)); return true; }
  catch (e) { return false; }
}

/* 只允许 http(s) / mailto / 站内相对链接，防止 javascript: 之类的写法 */
function safeUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '#';
  if (/^(https?:\/\/|mailto:)/i.test(s)) return s;
  if (/^(\/|#|\.\/|\.\.\/)/.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(s)) return 'https://' + s; // 只写了域名（可带路径）
  return '#';
}

/* 生成一个完整的、可以单独打开的单文件 HTML */
function renderHomepage(input) {
  const d = normalizeHomepage(input);
  const theme = d.theme;
  const name = d.name || '你的名字';
  const initial = esc((name.trim()[0] || '你').toUpperCase());

  const linkItems = d.links.filter(l => l.label || l.url);
  /* 填了邮箱但没加 mailto 链接时，自动补一个「写邮件」按钮 */
  if (d.email && !linkItems.some(l => /^mailto:/i.test(l.url))) {
    linkItems.push({ label: '写邮件', url: 'mailto:' + d.email });
  }
  const links = linkItems.map(l =>
    `<li><a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label || l.url)}</a></li>`
  ).join('');

  const projects = d.projects.filter(p => p.name || p.desc).map(p =>
    `<article class="proj"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p></article>`
  ).join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title>
<style>${HP_BASE_CSS}${HP_THEME_CSS[theme]}</style>
</head>
<body class="t-${theme}">
<main class="wrap">
  <header class="hero">
    <div class="avatar">${initial}</div>
    <div class="hero-text">
      <p class="eyebrow">PERSONAL PAGE</p>
      <h1>${esc(name)}</h1>
      ${d.role ? `<p class="role">${esc(d.role)}</p>` : ''}
    </div>
  </header>
  ${d.tagline ? `<p class="tagline">${esc(d.tagline)}</p>` : ''}
  ${d.summary ? `<p class="summary">${esc(d.summary)}</p>` : ''}
  ${links ? `<ul class="links">${links}</ul>` : ''}
  ${projects ? `<section class="sec"><h2>正在做的事</h2>${projects}</section>` : ''}
  ${d.footer ? `<footer class="foot">${esc(d.footer)}</footer>` : ''}
</main>
</body>
</html>`;
}

/* ---------- 主题样式 ---------- */
const HP_BASE_CSS = `*{box-sizing:border-box}
body{margin:0}
img{max-width:100%}
a:hover{opacity:.82}
`;

const HP_THEME_CSS = {
  garden: `
body{background:#fffdf7;color:#4f5748;line-height:1.85;
  font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  background-image:radial-gradient(ellipse at 8% 0%,rgba(202,220,178,.25),transparent 42%),radial-gradient(ellipse at 95% 100%,rgba(246,211,214,.3),transparent 42%);min-height:100vh}
.wrap{max-width:760px;margin:0 auto;padding:76px 24px 56px}
.hero{display:flex;gap:26px;align-items:center;flex-wrap:wrap}
.avatar{width:96px;height:96px;border-radius:50%;background:linear-gradient(140deg,#e7eddd,#f7e5e5);border:1px solid #cfd6c2;display:grid;place-items:center;font-family:"Songti SC","Noto Serif SC",serif;font-size:38px;color:#7f8f6d}
.eyebrow{margin:0;font-size:10px;letter-spacing:.24em;color:#9ba38c}
h1{margin:6px 0 2px;font-family:"Songti SC","Noto Serif SC",serif;font-weight:400;font-size:46px;letter-spacing:.08em;color:#555d4e}
.role{margin:0;color:#8b9c7c;font-size:14px}
.tagline{margin:26px 0 0;font-family:"Songti SC","Noto Serif SC",serif;font-style:italic;color:#7d8770;font-size:16px}
.summary{margin:12px 0 0;color:#77796d;max-width:560px}
.links{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 0;padding:0;list-style:none}
.links a{display:inline-block;padding:7px 16px;border:1px solid #d9dfce;border-radius:30px;color:#5f6d52;text-decoration:none;font-size:13px;background:rgba(255,255,255,.62)}
.links a:hover{background:#edf1e7;opacity:1}
.sec{margin-top:56px}
.sec h2{margin:0 0 18px;font-family:"Songti SC","Noto Serif SC",serif;font-weight:400;font-size:24px;letter-spacing:.08em;color:#68765c}
.sec h2:before{content:"\\273F  ";color:#c9d6b8;font-size:15px}
.proj{background:rgba(255,255,255,.74);border:1px solid #ece6d8;border-radius:16px;padding:20px 24px;margin-bottom:14px}
.proj h3{margin:0;font-size:16px;font-weight:600}
.proj p{margin:6px 0 0;color:#7b7f6d;font-size:13.5px}
.foot{margin-top:64px;text-align:center;color:#aaa998;font-size:12px;letter-spacing:.08em}
`,
  card: `
body{background:linear-gradient(180deg,#eaf3fc,#f7fbff 62%);color:#1e2a38;line-height:1.8;
  font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;min-height:100vh}
.wrap{max-width:720px;margin:0 auto;padding:64px 24px 56px}
.hero{display:flex;align-items:center;gap:22px}
.avatar{width:86px;height:86px;border-radius:24px;background:linear-gradient(140deg,#8fc0ea,#2f6fb2);color:#fff;display:grid;place-items:center;font-size:34px;font-weight:600;flex:0 0 auto}
.eyebrow{display:none}
h1{margin:0;font-size:38px;letter-spacing:.02em}
.role{margin:4px 0 0;color:#2f6fb2;font-size:14px}
.tagline{margin:22px 0 0;color:#3d4d5f;font-size:15px}
.summary{margin:10px 0 0;color:#61738a}
.links{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin:24px 0 0}
.links a{display:inline-block;padding:8px 16px;background:#fff;border:1px solid #d3e4f6;border-radius:999px;font-size:13px;color:#23548a;text-decoration:none;box-shadow:0 2px 8px rgba(40,78,118,.06)}
.sec{margin-top:54px}
.sec h2{display:flex;align-items:center;gap:10px;margin:0 0 16px;font-size:13px;letter-spacing:.16em;color:#6b7c8f;font-weight:600}
.sec h2:after{content:"";flex:1;height:1px;background:#dbe7f4}
.proj{background:#fff;border:1px solid #e4ebf4;border-radius:16px;padding:20px 22px;margin-bottom:14px;box-shadow:0 8px 24px rgba(40,78,118,.05)}
.proj h3{margin:0;font-size:15.5px}
.proj p{margin:6px 0 0;color:#6b7c8f;font-size:13.5px}
.foot{margin-top:60px;text-align:center;color:#9aa9b8;font-size:12px}
`,
  folio: `
body{background:#1f2321;color:#e6e2d8;line-height:1.9;
  font-family:"Songti SC","Noto Serif SC","SimSun",serif;min-height:100vh}
.wrap{max-width:720px;margin:0 auto;padding:80px 24px 60px}
.hero{display:flex;align-items:center;gap:22px}
.avatar{width:84px;height:84px;border-radius:50%;border:1px solid rgba(230,226,216,.35);display:grid;place-items:center;font-size:32px;color:#d8c8a8;flex:0 0 auto}
.eyebrow{display:none}
h1{margin:0;font-size:42px;font-weight:400;letter-spacing:.12em;color:#f0ece1}
.role{margin:6px 0 0;color:#b9a888;font-size:13px;letter-spacing:.1em}
.tagline{margin:26px 0 0;color:#c9b28a;font-style:italic}
.summary{margin:12px 0 0;color:#a9a598}
.links{list-style:none;padding:0;margin:26px 0 0;display:flex;gap:18px;flex-wrap:wrap}
.links a{color:#d8c8a8;text-decoration:none;font-size:13px;border-bottom:1px solid rgba(216,200,168,.4);padding-bottom:2px}
.links a:hover{opacity:1;color:#fff}
.sec{margin-top:56px;border-top:1px solid rgba(230,226,216,.15);padding-top:28px}
.sec h2{margin:0 0 16px;font-weight:400;font-size:20px;letter-spacing:.14em;color:#d8c8a8}
.proj{padding:0 0 18px;margin-bottom:18px;border-bottom:1px dashed rgba(230,226,216,.18)}
.proj h3{margin:0;font-size:16px;font-weight:400;color:#f0ece1;letter-spacing:.04em}
.proj p{margin:6px 0 0;color:#a9a598;font-size:13.5px}
.foot{margin-top:60px;text-align:center;color:#7d7c72;font-size:12px;letter-spacing:.1em}
`
};
