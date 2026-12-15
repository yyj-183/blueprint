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

/* 正文页：换一个预设，只是换 class + 换章节顺序 */
function contentHTML(state, preset) {
  const cls = `paper ${preset.palette} t-${preset.layout}` + (state.decor === 'wash' ? ' has-wash' : '');
  const wash = state.decor === 'wash' ? '<img class="wash-bg" src="assets/wash.svg" alt="">' : '';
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
      ${wash}
      <aside class="cv-side">${nameBlock}${contact}${sideHtml}</aside>
      <div class="cv-main">${mainHtml}</div>
    </article>`;
  }

  const contact = contactItems.length
    ? `<div class="cv-contact">${contactItems.join('<i>·</i>')}</div>` : '';
  const body = preset.order.map(k => BUILDERS[k](state)).filter(Boolean).join('');
  return `<article class="${cls}">
    ${wash}
    <header class="cv-head">${nameBlock}${contact}</header>
    <div class="cv-flow">${body}</div>
  </article>`;
}

/* 封面页：素净（plain）或水彩花饰（floral），由模板的 coverStyle 决定 */
function coverHTML(state, preset) {
  const items = [state.phone, state.email, state.city, state.link].filter(hasText).map(esc);
  const floral = preset.coverStyle === 'floral';
  return `<article class="paper cv-cover ${preset.palette} ${floral ? 'is-floral' : 'is-plain'}">
    ${floral ? `<img class="cover-wash" src="assets/wash.svg" alt="">
    <img class="cover-floral" src="assets/floral-corner.svg" alt="">
    <img class="cover-floral-2" src="assets/floral-corner.svg" alt="">` : ''}
    <div class="cover-inner">
      <p class="cover-kicker">PERSONAL RESUME</p>
      <h1 class="cover-name">${esc(state.name) || '你的姓名'}</h1>
      ${hasText(state.title) ? `<p class="cover-title">${esc(state.title)}</p>` : ''}
      <span class="cover-rule"></span>
      ${items.length ? `<p class="cover-contact">${items.join(' · ')}</p>` : ''}
    </div>
    <p class="cover-foot">${esc(state.link || (state.name || ''))}</p>
  </article>`;
}

/* 日期：2026 年 12 月 */
function dateLabel() {
  const d = new Date();
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月`;
}

/* 自荐信页：每行一段，称呼 / 此致敬礼 / 署名自动生成 */
function letterHTML(state, preset) {
  const paragraphs = linesOf(state.letter);
  if (!state.letterOn || !paragraphs.length) return '';
  const floral = preset.coverStyle === 'floral';
  return `<article class="paper cv-letter ${preset.palette} ${floral ? 'has-wash' : ''}">
    ${floral ? '<img class="wash-bg" src="assets/wash.svg" alt="">' : ''}
    <header class="letter-head">
      <h2>自 荐 信</h2>
      <p>COVER LETTER</p>
    </header>
    <div class="letter-body">
      <p class="letter-salute">尊敬的招聘负责人：</p>
      <p>您好！</p>
      ${paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
      <p class="letter-end">此致</p>
      <p class="letter-honor">敬礼！</p>
      <div class="letter-sign">
        <p>${esc(state.name || '您的姓名')}</p>
        <p>${dateLabel()}</p>
      </div>
    </div>
  </article>`;
}

/* 尾页：感谢阅读 */
function closingHTML(state, preset) {
  if (!state.closing) return '';
  const floral = preset.coverStyle === 'floral';
  const items = [state.phone, state.email, state.city].filter(hasText).map(esc);
  return `<article class="paper cv-cover cv-ending ${preset.palette} ${floral ? 'is-floral' : 'is-plain'}">
    ${floral ? `<img class="cover-wash" src="assets/wash.svg" alt="">
    <img class="cover-floral" src="assets/floral-corner.svg" alt="">
    <img class="cover-floral-2" src="assets/floral-corner.svg" alt="">` : ''}
    <div class="cover-inner">
      <p class="cover-kicker">THANK YOU</p>
      <h2 class="ending-title">感 谢 阅 读</h2>
      <p class="ending-sub">期待与您进一步交流</p>
      <span class="cover-rule"></span>
      ${items.length ? `<p class="cover-contact">${items.join(' · ')}</p>` : ''}
    </div>
    <p class="cover-foot">${esc(state.name || '')}</p>
  </article>`;
}

/* 总入口：封面 → 正文 → 自荐信 → 尾页（都可选） */
function renderResume(state) {
  const preset = getPreset(state.preset);
  return [
    state.cover ? coverHTML(state, preset) : '',
    contentHTML(state, preset),
    letterHTML(state, preset),
    closingHTML(state, preset)
  ].join('');
}
