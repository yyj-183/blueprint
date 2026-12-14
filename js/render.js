/* ============================================================
   渲染层：数据 → HTML
   三个布局函数，共用一套「零件」（sec / item / bullets / chips）
   ============================================================ */

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const linesOf = v => String(v ?? '').split('\n').map(t => t.trim()).filter(Boolean);
const hasText = v => String(v ?? '').trim() !== '';

const TITLES = {
  summary: '个人简介',
  education: '教育经历',
  experience: '实习 / 工作经历',
  projects: '项目经历',
  campus: '校园经历',
  skills: '技能',
  honors: '荣誉 / 证书'
};

function sec(title, body) {
  return `<section class="sec"><h3 class="sec-title">${title}</h3>${body}</section>`;
}

function bullets(detail) {
  const list = linesOf(detail);
  if (!list.length) return '';
  return `<ul class="bullets">${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

function items(arr, mainKey, roleKey) {
  if (!Array.isArray(arr) || !arr.length) return '';
  return arr.map(it => {
    const main = it[mainKey], role = it[roleKey];
    if (!hasText(main) && !hasText(role) && !hasText(it.time) && !linesOf(it.detail).length) return '';
    return `<div class="item">
      <div class="row"><b>${esc(main)}</b><span class="time">${esc(it.time)}</span></div>
      ${hasText(role) ? `<p class="role">${esc(role)}</p>` : ''}
      ${bullets(it.detail)}
    </div>`;
  }).join('');
}

/* 每个章节对应一个小函数，加章节只要在这里加一条 */
const BUILDERS = {
  summary: s => hasText(s.summary) ? sec(TITLES.summary, `<p class="p-summary">${esc(s.summary)}</p>`) : '',
  education: s => {
    const body = items(s.education, 'school', 'major');
    return body ? sec(TITLES.education, body) : '';
  },
  experience: s => {
    const body = items(s.experience, 'org', 'role');
    return body ? sec(TITLES.experience, body) : '';
  },
  projects: s => {
    const body = items(s.projects, 'name', 'role');
    return body ? sec(TITLES.projects, body) : '';
  },
  campus: s => {
    const body = items(s.campus, 'org', 'role');
    return body ? sec(TITLES.campus, body) : '';
  },
  skills: s => {
    const list = linesOf(s.skills);
    if (!list.length) return '';
    return sec(TITLES.skills, `<div class="chips">${list.map(x => `<span>${esc(x)}</span>`).join('')}</div>`);
  },
  honors: s => {
    const list = linesOf(s.honors);
    if (!list.length) return '';
    return sec(TITLES.honors, `<ul class="bullets">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
  }
};

/* 主函数：换一个预设，只是换 class + 换章节顺序 */
function renderResume(state) {
  const preset = getPreset(state.preset);
  const cls = `paper ${preset.palette} t-${preset.layout}`;
  const contactItems = [state.phone, state.email, state.city, state.link].filter(hasText).map(esc);
  const nameBlock = `<h1 class="cv-name">${esc(state.name) || '你的姓名'}</h1>
    ${hasText(state.title) ? `<p class="cv-title">${esc(state.title)}</p>` : ''}`;

  if (preset.layout === 'sidebar') {
    /* 双栏的侧栏很窄，联系方式竖着排，不然会被折断 */
    const contact = contactItems.length
      ? `<div class="cv-contact">${contactItems.map(x => `<div>${x}</div>`).join('')}</div>` : '';
    const sideKeys = preset.side || [];
    const sideHtml = sideKeys.map(k => BUILDERS[k](state)).filter(Boolean).join('');
    const mainKeys = preset.order.filter(k => !sideKeys.includes(k));
    const mainHtml = mainKeys.map(k => BUILDERS[k](state)).filter(Boolean).join('');
    return `<article class="${cls}">
      <aside class="cv-side">${nameBlock}${contact}${sideHtml}</aside>
      <div class="cv-main">${mainHtml}</div>
    </article>`;
  }

  const contact = contactItems.length
    ? `<div class="cv-contact">${contactItems.join('<i>·</i>')}</div>` : '';
  const body = preset.order.map(k => BUILDERS[k](state)).filter(Boolean).join('');
  return `<article class="${cls}">
    <header class="cv-head">${nameBlock}${contact}</header>
    <div class="cv-flow">${body}</div>
  </article>`;
}
