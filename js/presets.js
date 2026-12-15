/* ============================================================
   九个预设 = 布局 × 配色 × 字体 × 章节顺序 × 封面风格
   这就是「217 套模板」的真相：不是 217 个页面，是几个参数。
   想加新模板？复制一条，改参数就行。
   coverStyle: 'plain'（素净封面，无花）| 'floral'（水彩花饰封面）
   ============================================================ */

const PRESETS = [
  {
    id: 'blueprint',
    name: '蓝图', en: 'BLUEPRINT',
    layout: 'classic', palette: 'pd-blue', font: 'sans', coverStyle: 'plain',
    tags: ['清新', '通用'],
    note: '第一次投递、互联网网申。干净、清楚、HR 一眼能读完。',
    order: ['summary', 'experience', 'projects', 'campus', 'education', 'skills', 'honors']
  },
  {
    id: 'steady',
    name: '稳固', en: 'STEADY',
    layout: 'sidebar', palette: 'pd-navy', font: 'sans', coverStyle: 'plain',
    tags: ['正式', '通用'],
    note: '国企、银行、考公、教师岗。深色侧栏，稳。',
    order: ['summary', 'experience', 'projects', 'campus', 'education', 'skills', 'honors'],
    side: ['skills', 'education', 'honors']
  },
  {
    id: 'folio',
    name: '书卷', en: 'FOLIO',
    layout: 'classic', palette: 'pd-ink', font: 'serif', coverStyle: 'plain',
    tags: ['学术'],
    note: '保研、考研复试、科研助理。宋体 + 教育前置，把 GPA 放在最显眼的位置。',
    order: ['summary', 'education', 'honors', 'projects', 'experience', 'skills']
  },
  {
    id: 'sprout',
    name: '生长', en: 'SPROUT',
    layout: 'timeline', palette: 'pd-sage', font: 'sans', coverStyle: 'floral',
    tags: ['无实习', '通用'],
    note: '还没有实习、但项目和社团不少。时间轴让「做过的事」看起来有分量。',
    order: ['summary', 'projects', 'campus', 'experience', 'education', 'skills', 'honors']
  },
  {
    id: 'breeze',
    name: '微风', en: 'BREEZE',
    layout: 'sidebar', palette: 'pd-sky', font: 'sans', coverStyle: 'floral',
    tags: ['清新', '通用'],
    note: '浅蓝双栏，最接近你主页的气质。想显得亲切但又不失专业时用。',
    order: ['summary', 'projects', 'experience', 'campus', 'education', 'skills', 'honors'],
    side: ['skills', 'education', 'honors']
  },
  {
    id: 'paper',
    name: '纸感', en: 'PAPER',
    layout: 'timeline', palette: 'pd-cream', font: 'serif', coverStyle: 'floral',
    tags: ['创意', '通用'],
    note: '设计、新媒体、广告、教育。暖色 + 衬线，像一本小册子。',
    order: ['summary', 'projects', 'campus', 'experience', 'education', 'skills', 'honors']
  },
  {
    id: 'morandi',
    name: '静谧', en: 'MORANDI',
    layout: 'timeline', palette: 'pd-morandi', font: 'serif', coverStyle: 'floral',
    tags: ['文艺', '创意'],
    note: '莫兰迪灰粉 + 灰绿，低调有质感。适合文艺、教育、文化类岗位。',
    order: ['summary', 'projects', 'campus', 'experience', 'education', 'skills', 'honors']
  },
  {
    id: 'inkwash',
    name: '水墨', en: 'INKWASH',
    layout: 'classic', palette: 'pd-inkwash', font: 'serif', coverStyle: 'plain',
    tags: ['古风', '学术'],
    note: '墨色 + 宋体，像一张宣纸。中文、历史、教育、文化机构。',
    order: ['summary', 'education', 'honors', 'projects', 'experience', 'skills']
  },
  {
    id: 'lively',
    name: '跃动', en: 'LIVELY',
    layout: 'timeline', palette: 'pd-lively', font: 'sans', coverStyle: 'floral',
    tags: ['创意', '活泼'],
    note: '暖橘 + 浅粉，偏活泼。社团、新媒体、活动策划、教育。',
    order: ['summary', 'projects', 'campus', 'experience', 'education', 'skills', 'honors']
  }
];

const PRESET_TAGS = ['全部', '清新', '正式', '学术', '无实习', '创意', '通用', '文艺', '古风', '活泼'];

function getPreset(id) {
  return PRESETS.find(p => p.id === id) || PRESETS[0];
}
