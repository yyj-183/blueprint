/* ============================================================
   界面层：把「输入」接到「数据」上，再接到「渲染」上
   ============================================================ */

const $ = s => document.querySelector(s);
const PALETTE_COLOR = {
  'pd-blue': '#2f6fb2', 'pd-navy': '#1e3350', 'pd-ink': '#24282d',
  'pd-sage': '#6f8464', 'pd-sky': '#2f6fb2', 'pd-cream': '#b3837f',
  'pd-morandi': '#8f7f88', 'pd-inkwash': '#3d4441', 'pd-lively': '#d9773f'
};

/* 多份简历：library.items 里存着全部简历，state 永远是「当前打开的那一份」的数据 */
let library = loadLibrary();
function activeItem() {
  return library.items.find(i => i.id === library.activeId) || library.items[0];
}
let state = activeItem().data;

/* 允许用链接指定模板：app.html?preset=sprout */
const wanted = new URLSearchParams(location.search).get('preset');
if (wanted && PRESETS.some(p => p.id === wanted)) state.preset = wanted;

/* ---------- 小工具 ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

let saveTimer;
function save() {
  const el = $('#saveState');
  el.textContent = '保存中…';
  el.classList.remove('ok');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const it = activeItem();
    it.data = state;
    it.updatedAt = Date.now();
    const ok = saveLibrary(library);
    const t = new Date();
    el.textContent = ok ? `已保存 ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}` : '保存失败';
    el.classList.toggle('ok', ok);
  }, 350);
}

/* ---------- 渲染 ---------- */
function paintPreview() {
  $('#paper').innerHTML = renderResume(state);
  if (typeof fitPaper === 'function') fitPaper();
}

function paintChips() {
  $('#presetChips').innerHTML = PRESETS.map(p => `
    <button class="pchip ${p.id === state.preset ? 'on' : ''}" data-preset="${p.id}">
      <i class="dot" style="--c:${PALETTE_COLOR[p.palette]}"></i>${p.name}
    </button>`).join('');
}

function paintLists() {
  Object.keys(LIST_DEFS).forEach(key => {
    const def = LIST_DEFS[key];
    const box = $('#list-' + key);
    if (!box) return;
    box.innerHTML = state[key].map((item, i) => `
      <div class="card">
        <div class="card-head">
          <span>${def.title} ${i + 1}</span>
          <button class="del" data-del="${key}:${i}">删除</button>
        </div>
        <label class="f">${def.main.l}<input data-path="${key}.${i}.${def.main.k}" value="${esc(item[def.main.k])}" placeholder="${def.main.ph}"></label>
        ${def.fields.map(f => `
          <label class="f">${f.l}<input data-path="${key}.${i}.${f.k}" value="${esc(item[f.k])}" placeholder="${f.ph}"></label>`).join('')}
        <label class="f">${def.detail.l}
          <textarea data-path="${key}.${i}.detail" rows="3" placeholder="${def.detail.ph}">${esc(item.detail)}</textarea>
        </label>
      </div>`).join('');
  });
}

function paintForm() {
  document.querySelectorAll('[data-path]').forEach(el => {
    if (el.closest('.card')) return;          // 列表项由 paintLists 负责
    const v = state[el.dataset.path];
    if (el.type === 'checkbox') el.checked = !!v;
    else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') el.value = v ?? '';
  });
}

/* 一次完整的「重画」：数据变了才调用 */
function paintAll() {
  paintForm();
  paintLists();
  paintChips();
  paintPreview();
  save();
}

/* ---------- 输入：改数据 → 重画预览 ---------- */
const editor = $('#editor');

function onEdit(e) {
  const el = e.target.closest('[data-path]');
  if (!el) return;
  const parts = el.dataset.path.split('.');
  let obj = state;
  for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
  obj[parts[parts.length - 1]] = el.type === 'checkbox' ? el.checked : el.value;

  /* 勾选「加一页自荐信」但正文还是空的：自动填一段通用示例 */
  if (el.dataset.path === 'letterOn' && el.checked && !state.letter.trim()) {
    state.letter = LETTER_SAMPLES[0].text;
    paintForm();
  }
  paintPreview();     // 只重画纸张，不重画表单（否则光标会丢）
  save();
}
editor.addEventListener('input', onEdit);
editor.addEventListener('change', onEdit);

editor.addEventListener('click', e => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    state[addBtn.dataset.add].push(blankItem(addBtn.dataset.add));
    paintLists();
    paintPreview();
    save();
    return;
  }
  const delBtn = e.target.closest('[data-del]');
  if (delBtn) {
    const [key, idx] = delBtn.dataset.del.split(':');
    state[key].splice(Number(idx), 1);
    paintLists();
    paintPreview();
    save();
  }
});

/* 点模板按钮 */
function choosePreset(id) {
  if (!getPreset(id)) return;
  state.preset = id;
  paintChips();
  paintPreview();
  save();
}
document.addEventListener('click', e => {
  const chip = e.target.closest('.pchip[data-preset]');
  if (chip) choosePreset(chip.dataset.preset);
});

/* ---------- 模板库弹层 ---------- */
function glyph(p) {
  const c = PALETTE_COLOR[p.palette];
  if (p.layout === 'sidebar') {
    const sideBg = p.palette === 'pd-sky' ? '#e9f2fb' : c;
    return `<div class="glyph g-sidebar" style="--gc:${c}">
      <div class="gl-side" style="background:${sideBg}"></div>
      <div class="gl-main"><div class="gl-t"></div><div class="gl-l" style="width:88%"></div><div class="gl-l" style="width:70%"></div><div class="gl-l" style="width:80%"></div><div class="gl-l" style="width:52%"></div></div>
    </div>`;
  }
  if (p.layout === 'timeline') {
    return `<div class="glyph g-timeline" style="--gc:${c}">
      <div class="gl-band"></div>
      <div class="gl-l" style="width:62%"></div><div class="gl-l" style="width:80%"></div><div class="gl-l" style="width:48%"></div>
    </div>`;
  }
  return `<div class="glyph g-classic" style="--gc:${c}">
    <div class="gl-t"></div><div class="gl-l" style="width:52%"></div>
    <div class="gl-r"></div><div class="gl-r w60"></div><div class="gl-r" style="width:88%"></div>
  </div>`;
}

let galleryTag = '全部';

function paintGallery() {
  $('#galleryFilters').innerHTML = PRESET_TAGS.map(t =>
    `<button class="chip ${t === galleryTag ? 'on' : ''}" data-tag="${t}">${t}</button>`).join('');
  const list = PRESETS.filter(p => galleryTag === '全部' || p.tags.includes(galleryTag));
  $('#galleryGrid').innerHTML = list.map(p => `
    <button class="g-card ${p.id === state.preset ? 'on' : ''}" data-preset="${p.id}">
      ${glyph(p)}
      <h3>${p.name} <small>${p.en}</small></h3>
      <p>${p.note}</p>
      <div class="g-tags">${p.tags.map(t => `<i>${t}</i>`).join('')}</div>
    </button>`).join('') || '<p style="color:var(--muted);font-size:13px">这个分类下暂时没有模板。</p>';
}

const gallery = $('#gallery');
function openGallery() {
  galleryTag = '全部';
  paintGallery();
  gallery.hidden = false;
}
function closeGallery() { gallery.hidden = true; }
$('#btnGallery').addEventListener('click', openGallery);
$('#btnGallery2').addEventListener('click', openGallery);
$('#btnCloseGallery').addEventListener('click', closeGallery);
gallery.addEventListener('click', e => {
  if (e.target === gallery) { closeGallery(); return; }   // 点背景关闭
  const tag = e.target.closest('[data-tag]');
  if (tag) { galleryTag = tag.dataset.tag; paintGallery(); }
  const card = e.target.closest('.g-card');
  if (card) { choosePreset(card.dataset.preset); closeGallery(); toast('已换成「' + getPreset(card.dataset.preset).name + '」'); }
});

/* ---------- 顶栏按钮 ---------- */
$('#btnPrint').addEventListener('click', () => window.print());
$('#btnExport').addEventListener('click', () => { store.export(state); toast('已导出 JSON 备份'); });

$('#fileImport').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    state = await store.importFile(file);
    paintAll();
    toast('导入成功');
  } catch (err) {
    toast('这个文件不是有效的 JSON');
  }
  e.target.value = '';
});

$('#btnReset').addEventListener('click', () => {
  if (!confirm('会清空当前填写的内容，换成示例，确定吗？')) return;
  state = store.reset();
  paintAll();
  toast('已恢复示例');
});

/* ---------- 我的简历：同时保存多份 ---------- */
const libModal = $('#library');
function fmtTime(ts) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function renderLibrary() {
  $('#libList').innerHTML = library.items.map(it => `
    <div class="lib-item ${it.id === library.activeId ? 'on' : ''}">
      <button class="lib-open" data-open="${it.id}">
        <b>${esc(it.title)}</b>
        <span>${esc(it.data.name || '未填姓名')} · ${getPreset(it.data.preset).name} · ${fmtTime(it.updatedAt)}${it.id === library.activeId ? ' · 当前' : ''}</span>
      </button>
      <div class="lib-ops">
        <button data-dup="${it.id}">复制</button>
        <button data-rename="${it.id}">改名</button>
        <button data-rm="${it.id}">删除</button>
      </div>
    </div>`).join('');
}

function openLibrary() { renderLibrary(); libModal.hidden = false; }
function closeLibrary() { libModal.hidden = true; }

function switchTo(id) {
  const it = library.items.find(i => i.id === id);
  if (!it) return;
  library.activeId = id;
  state = it.data;
  saveLibrary(library);
  paintAll();
  closeLibrary();
  toast('已切换到「' + it.title + '」');
}

$('#btnLibrary').addEventListener('click', openLibrary);
$('#btnCloseLib').addEventListener('click', closeLibrary);
libModal.addEventListener('click', e => {
  if (e.target === libModal) { closeLibrary(); return; }

  const open = e.target.closest('[data-open]');
  if (open) { switchTo(open.dataset.open); return; }

  const dup = e.target.closest('[data-dup]');
  if (dup) {
    const src = library.items.find(i => i.id === dup.dataset.dup);
    if (!src) return;
    const copy = makeItem(JSON.parse(JSON.stringify(src.data)), src.title + ' 副本');
    library.items.splice(library.items.indexOf(src) + 1, 0, copy);
    library.activeId = copy.id;
    state = copy.data;
    saveLibrary(library);
    paintAll();
    closeLibrary();
    toast('已复制并打开副本');
    return;
  }

  const ren = e.target.closest('[data-rename]');
  if (ren) {
    const it = library.items.find(i => i.id === ren.dataset.rename);
    if (!it) return;
    const name = prompt('给这份简历起个名字（方便区分投不同岗位的版本）', it.title);
    if (name === null) return;
    it.title = name.trim() || it.title;
    saveLibrary(library);
    renderLibrary();
    return;
  }

  const rm = e.target.closest('[data-rm]');
  if (rm) {
    const it = library.items.find(i => i.id === rm.dataset.rm);
    if (!it) return;
    if (library.items.length <= 1) { toast('至少留一份简历哦'); return; }
    if (!confirm(`确定删除「${it.title}」吗？删除后找不回来。`)) return;
    library.items = library.items.filter(x => x.id !== it.id);
    if (library.activeId === it.id) {
      library.activeId = library.items[0].id;
      state = activeItem().data;
      paintAll();
    }
    saveLibrary(library);
    renderLibrary();
  }
});

$('#btnNewResume').addEventListener('click', () => {
  const it = makeItem(emptyResume(), '新简历');
  library.items.push(it);
  library.activeId = it.id;
  state = it.data;
  saveLibrary(library);
  paintAll();
  closeLibrary();
  toast('已新建一份空白简历');
});

$('#btnNewSample').addEventListener('click', () => {
  const it = makeItem(SAMPLE, '示例简历');
  library.items.push(it);
  library.activeId = it.id;
  state = it.data;
  saveLibrary(library);
  paintAll();
  closeLibrary();
  toast('已用示例新建一份');
});

/* ---------- 自荐信示例 ---------- */
function paintLetterSamples() {
  const sel = $('#letterSample');
  if (!sel) return;
  sel.innerHTML = LETTER_SAMPLES.map(s => `<option value="${s.id}">${esc(s.label)}</option>`).join('');
}

$('#btnApplySample').addEventListener('click', () => {
  const id = $('#letterSample').value;
  const sample = LETTER_SAMPLES.find(s => s.id === id) || LETTER_SAMPLES[0];
  state.letter = sample.text;
  state.letterOn = true;
  paintForm();
  paintPreview();
  save();
  toast('已套用示例，记得把【】里的内容改成自己的');
});

/* ---------- 手机端：编辑 / 预览 切换 + 自动缩放纸张 ---------- */
const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

function fitPaper() {
  const wrap = document.querySelector('.paper-wrap');
  const paper = $('#paper');
  if (!wrap || !paper) return;
  if (wrap.clientWidth === 0) return;            // 预览还没显示出来，先不管
  const scale = Math.min(1, (wrap.clientWidth - 24) / 794);
  paper.style.zoom = scale < 1 ? scale : '';
}

function setView(view) {
  document.body.classList.toggle('view-edit', view === 'edit');
  document.body.classList.toggle('view-preview', view === 'preview');
  document.querySelectorAll('.m-tab').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  window.scrollTo(0, 0);
  if (view === 'preview') {
    requestAnimationFrame(fitPaper);
    setTimeout(fitPaper, 120);
  }
}

document.querySelectorAll('.m-tab').forEach(b => {
  b.addEventListener('click', () => setView(b.dataset.view));
});
window.addEventListener('resize', () => { if (isMobile()) fitPaper(); });

/* ---------- 启动 ---------- */
paintLetterSamples();
paintAll();
setView('edit');
fitPaper();
/* 用链接直接打开预览（手机上也方便）：app.html?view=preview */
if (new URLSearchParams(location.search).get('view') === 'preview') setTimeout(() => setView('preview'), 60);
/* 用链接直接打开模板库：app.html?gallery=1 */
if (new URLSearchParams(location.search).get('gallery')) openGallery();
/* 用链接直接打开「我的简历」：app.html?library=1 */
if (new URLSearchParams(location.search).get('library')) openLibrary();
