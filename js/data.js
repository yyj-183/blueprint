/* ============================================================
   数据层：一份 JSON 就是用户的全部信息
   页面只是它的「投影」——改数据，页面就变。
   ============================================================ */

const STORE_KEY = 'blueprint-resume-v1';

/* 示例数据：第一次打开时看到的内容（也是模板预览用的假数据） */
const SAMPLE = {
  preset: 'blueprint',
  cover: true,
  decor: 'none',
  name: '林知夏',
  title: '求职意向：产品运营 / 用户研究',
  phone: '138-0000-0000',
  email: 'zhixia@example.com',
  city: '湖南 · 长沙',
  link: 'yyj-183.github.io',
  summary: '信息管理与信息系统专业大三学生，做过 3 个从 0 到 1 的数据类课程项目，习惯先把模糊需求拆成可执行步骤。希望找一份产品运营 / 用户研究方向的实习。',
  education: [{
    school: '中南大学',
    major: '信息管理与信息系统 · 本科',
    time: '2023.09 – 2027.06',
    detail: '主修课程：运筹学、数据库原理、信息系统分析与设计\nGPA 3.8/4.0，专业排名前 10%'
  }],
  experience: [{
    org: '某互联网公司',
    role: '用户运营实习生',
    time: '2026.07 – 2026.09',
    detail: '负责 2 个社群的日常维护，累计服务用户 800+\n整理用户反馈 120 条，输出需求文档 1 份，其中 3 条建议被产品采纳\n用 Excel 搭建周报模板，把统计时间从 2 小时压缩到 20 分钟'
  }],
  projects: [{
    name: '校园二手交易平台（课程项目）',
    role: '需求分析 + 前端页面',
    time: '2026.03 – 2026.06',
    detail: '和 3 位同学合作，负责需求调研（访谈 12 位同学）与 5 个核心页面\n用 HTML/CSS 完成界面，按老师反馈迭代 3 版'
  }],
  campus: [{
    org: '商学院团委学生会',
    role: '干事',
    time: '2025.09 – 至今',
    detail: '参与团员档案整理、信息核验与台账更新，累计处理 300+ 份材料\n配合团课与推优入党工作，负责人员对接与记录留存'
  }],
  skills: 'Excel 数据透视表\nSQL 基础查询\nPython pandas\nFigma 基础',
  honors: '校级一等奖学金（2024）\nCET-6 553'
};

/* 编辑区里「可增删列表」的配置：改这里就能加字段 */
const LIST_DEFS = {
  education: {
    title: '教育经历', add: '添加教育经历',
    main: { k: 'school', l: '学校', ph: '中南大学' },
    fields: [
      { k: 'major', l: '专业 / 学历', ph: '信息管理与信息系统 · 本科' },
      { k: 'time', l: '起止时间', ph: '2023.09 – 2027.06' }
    ],
    detail: { l: '补充说明（每行一条，可留空）', ph: '主修课程：……\nGPA：……' }
  },
  experience: {
    title: '实习 / 工作经历', add: '添加一段经历',
    main: { k: 'org', l: '单位 / 组织', ph: '某互联网公司' },
    fields: [
      { k: 'role', l: '职位 / 角色', ph: '用户运营实习生' },
      { k: 'time', l: '起止时间', ph: '2026.07 – 2026.09' }
    ],
    detail: { l: '做了什么（每行一条，尽量写结果和数字）', ph: '负责……，累计服务用户 800+\n整理……，其中 3 条建议被采纳' }
  },
  projects: {
    title: '项目经历', add: '添加一个项目',
    main: { k: 'name', l: '项目名称', ph: '校园二手交易平台' },
    fields: [
      { k: 'role', l: '你的角色', ph: '需求分析 + 前端页面' },
      { k: 'time', l: '起止时间', ph: '2026.03 – 2026.06' }
    ],
    detail: { l: '项目说明（每行一条）', ph: '和 3 位同学合作，负责……' }
  },
  campus: {
    title: '校园经历', add: '添加一段校园经历',
    main: { k: 'org', l: '组织 / 社团', ph: '商学院团委学生会' },
    fields: [
      { k: 'role', l: '职务', ph: '干事' },
      { k: 'time', l: '起止时间', ph: '2025.09 – 至今' }
    ],
    detail: { l: '做了什么（每行一条）', ph: '参与……，累计……' }
  }
};

/* 空条目：点「添加」时插入的模板 */
function blankItem(key) {
  const item = {};
  const def = LIST_DEFS[key];
  item[def.main.k] = '';
  def.fields.forEach(f => item[f.k] = '');
  item.detail = '';
  return item;
}

/* 把任何来源的数据（旧版本 / 导入的 JSON）补齐成当前结构 */
function normalize(input) {
  const s = Object.assign(JSON.parse(JSON.stringify(SAMPLE)), input || {});
  Object.keys(LIST_DEFS).forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
  ['skills', 'honors', 'summary', 'name', 'title', 'phone', 'email', 'city', 'link']
    .forEach(k => { if (typeof s[k] !== 'string') s[k] = ''; });
  if (typeof s.cover !== 'boolean') s.cover = false;
  if (!['none', 'wash'].includes(s.decor)) s.decor = 'none';
  return s;
}

/* ---------- 本地保存 / 导入导出 ---------- */
const store = {
  load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return normalize(JSON.parse(raw));
    } catch (e) { /* 读不到就用示例 */ }
    return normalize(SAMPLE);
  },
  save(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }
  },
  export(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (state.name || 'resume') + '-数据.json';
    a.click();
    URL.revokeObjectURL(a.href);
  },
  async importFile(file) {
    const text = await file.text();
    return normalize(JSON.parse(text));
  },
  reset() {
    return normalize(SAMPLE);
  }
};

/* ============================================================
   多份简历（v2）：一个「简历库」存在 localStorage 里
   { activeId, items: [ { id, title, updatedAt, data } ] }
   旧版本只有一份简历（blueprint-resume-v1），会自动迁移成第一份。
   ============================================================ */
const LIB_KEY = 'blueprint-library-v2';
const LEGACY_KEY = 'blueprint-resume-v1';

function newId() {
  return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function emptyResume() {
  return normalize({
    preset: 'blueprint', name: '', title: '', phone: '', email: '', city: '', link: '',
    summary: '', education: [], experience: [], projects: [], campus: [], skills: '', honors: ''
  });
}

function makeItem(data, title) {
  const d = normalize(data);
  return {
    id: newId(),
    title: title || ((d.name || '未命名') + ' 的简历'),
    updatedAt: Date.now(),
    data: d
  };
}

function loadLibrary() {
  try {
    const raw = localStorage.getItem(LIB_KEY);
    if (raw) {
      const lib = JSON.parse(raw);
      if (lib && Array.isArray(lib.items) && lib.items.length) {
        lib.items = lib.items.map(it => ({
          id: it.id || newId(),
          title: it.title || '未命名简历',
          updatedAt: it.updatedAt || Date.now(),
          data: normalize(it.data)
        }));
        if (!lib.items.some(i => i.id === lib.activeId)) lib.activeId = lib.items[0].id;
        return lib;
      }
    }
  } catch (e) { /* 读不到就重建 */ }

  /* 迁移：旧版本只有一份简历 */
  let old = null;
  try { const raw = localStorage.getItem(LEGACY_KEY); if (raw) old = JSON.parse(raw); } catch (e) {}
  const item = old ? makeItem(old) : makeItem(SAMPLE, '示例简历');
  return { activeId: item.id, items: [item] };
}

function saveLibrary(lib) {
  try { localStorage.setItem(LIB_KEY, JSON.stringify(lib)); return true; }
  catch (e) { return false; }
}
