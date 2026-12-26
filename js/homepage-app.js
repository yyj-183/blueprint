/* ============================================================
   个人主页生成器 · 界面层
   和简历生成器同一套思路：改数据 → 重新渲染 iframe
   ============================================================ */

const $ = s => document.querySelector(s);
let hp = loadHomepage();

/* 用链接指定主题：homepage.html?theme=card */
const hpTheme = new URLSearchParams(location.search).get('theme');
if (hpTheme && HOMEPAGE_THEMES.some(t => t.id === hpTheme)) hp.theme = hpTheme;

const HP_LISTS = {
  links: {
    title: '链接',
    fields: [
      { k: 'label', l: '显示文字', ph: 'GitHub' },
      { k: 'url', l: '链接地址', ph: 'https://github.com/yourname' }
    ]
  },
  projects: {
    title: '项目',
    fields: [
      { k: 'name', l: '名称', ph: '个人主页 V3' },
      { k: 'desc', l: '一句话说明', ph: '把经历、项目、学习笔记整理成一个数字档案。', big: true }
    ]
  }
};

/* ---------- 提示 ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 保存 ---------- */
let saveTimer;
function save() {
  const el = $('#saveState');
  el.textContent = '保存中…';
  el.classList.remove('ok');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const ok = saveHomepage(hp);
    const t = new Date();
    el.textContent = ok ? `已保存 ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}` : '保存失败';
    el.classList.toggle('ok', ok);
  }, 350);
}

/* ---------- 渲染 ---------- */
const preview = $('#preview');

function paintPreview() {
  preview.srcdoc = renderHomepage(hp);
  save();
}

function fitFrame() {
  try {
    const h = preview.contentDocument.documentElement.scrollHeight;
    preview.style.height = Math.max(h, 460) + 'px';
  } catch (e) { /* 忽略 */ }
}
preview.addEventListener('load', fitFrame);

function paintChips() {
  $('#themeChips').innerHTML = HOMEPAGE_THEMES.map(t => `
    <button class="pchip ${t.id === hp.theme ? 'on' : ''}" data-theme="${t.id}">
      <i class="dot" style="--c:${HOMEPAGE_THEME_COLOR[t.id]}"></i>${t.name}
    </button>`).join('');
}

function paintLists() {
  Object.keys(HP_LISTS).forEach(key => {
    const def = HP_LISTS[key];
    const box = $('#list-' + key);
    if (!box) return;
    box.innerHTML = hp[key].map((item, i) => `
      <div class="card">
        <div class="card-head">
          <span>${def.title} ${i + 1}</span>
          <button class="del" data-del="${key}:${i}">删除</button>
        </div>
        ${def.fields.map(f => `
          <label class="f">${f.l}
            ${f.big
              ? `<textarea data-path="${key}.${i}.${f.k}" rows="2" placeholder="${f.ph}">${esc(item[f.k])}</textarea>`
              : `<input data-path="${key}.${i}.${f.k}" value="${esc(item[f.k])}" placeholder="${f.ph}">`}
          </label>`).join('')}
      </div>`).join('');
  });
}

function paintForm() {
  document.querySelectorAll('[data-path]').forEach(el => {
    if (el.closest('.card')) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.value = hp[el.dataset.path] ?? '';
  });
}

function paintAll() {
  paintForm();
  paintLists();
  paintChips();
  paintPreview();
}

/* ---------- 事件 ---------- */
const editor = $('#editor');

function onEdit(e) {
  const el = e.target.closest('[data-path]');
  if (!el) return;
  const parts = el.dataset.path.split('.');
  let obj = hp;
  for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
  obj[parts[parts.length - 1]] = el.value;
  paintPreview();
}
editor.addEventListener('input', onEdit);
editor.addEventListener('change', onEdit);

editor.addEventListener('click', e => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    const key = addBtn.dataset.add;
    const blank = {};
    HP_LISTS[key].fields.forEach(f => blank[f.k] = '');
    hp[key].push(blank);
    paintLists();
    paintPreview();
    return;
  }
  const delBtn = e.target.closest('[data-del]');
  if (delBtn) {
    const [key, idx] = delBtn.dataset.del.split(':');
    hp[key].splice(Number(idx), 1);
    paintLists();
    paintPreview();
  }
});

$('#themeChips').addEventListener('click', e => {
  const chip = e.target.closest('.pchip');
  if (!chip) return;
  hp.theme = chip.dataset.theme;
  paintChips();
  paintPreview();
});

/* ---------- 下载 / 导入 / 重置 ---------- */
function download() {
  const blob = new Blob([renderHomepage(hp)], { type: 'text/html;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (hp.name || 'homepage') + '.html';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('已下载，传到 GitHub 仓库就能打开');
}
$('#btnDownload').addEventListener('click', download);
$('#btnDownload2').addEventListener('click', download);

$('#btnReset').addEventListener('click', () => {
  if (!confirm('会清空当前填写的主页内容，换成示例，确定吗？')) return;
  hp = normalizeHomepage(null);
  paintAll();
  toast('已恢复示例');
});

$('#btnImport').addEventListener('click', () => {
  try {
    const lib = loadLibrary();                     // 来自 data.js：读取简历库
    const item = lib.items.find(i => i.id === lib.activeId) || lib.items[0];
    if (!item) { toast('还没有简历数据'); return; }
    const r = item.data;
    if (r.name) hp.name = r.name;
    if (r.title) hp.role = r.title;
    if (r.summary) hp.summary = r.summary;
    if (r.email) hp.email = r.email;
    if (r.link) {
      hp.links = hp.links.filter(l => l.label !== '个人主页');
      hp.links.unshift({ label: '个人主页', url: r.link });
    }
    hp.projects = (r.projects || []).filter(p => p.name).map(p => ({
      name: p.name,
      desc: [p.role, (p.detail || '').split('\n').filter(Boolean).slice(0, 2).join('；')].filter(Boolean).join('：') || p.role || ''
    }));
    paintAll();
    toast('已从当前简历导入；没填满的地方可以再改');
  } catch (e) {
    toast('导入失败，请检查简历数据');
  }
});

/* ---------- 启动 ---------- */
paintAll();

/* ---------- 手机端：编辑 / 预览 切换 ---------- */
function setView(view) {
  document.body.classList.toggle('view-edit', view === 'edit');
  document.body.classList.toggle('view-preview', view === 'preview');
  document.querySelectorAll('.m-tab').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  window.scrollTo(0, 0);
  if (view === 'preview') {
    requestAnimationFrame(fitFrame);
    setTimeout(fitFrame, 150);
  }
}
document.querySelectorAll('.m-tab').forEach(b => {
  b.addEventListener('click', () => setView(b.dataset.view));
});
setView('edit');
/* 用链接直接打开预览：homepage.html?view=preview */
if (new URLSearchParams(location.search).get('view') === 'preview') setTimeout(() => setView('preview'), 60);
