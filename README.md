# 蓝图 Blueprint · 简历生成器

**线上地址：https://yyj-183.github.io/blueprint/** · 仓库：https://github.com/yyj-183/blueprint

填一次信息，得到一份 A4 简历。九套版式、九种气质，数据只存在浏览器里。

**当前状态：v0.3，简历生成器 + 个人主页生成器都可以用了。**

## 已实现

- 9 套版式（3 种布局 × 9 套配色：浅蓝 / 藏青 / 墨黑 / 鼠尾草 / 浅蓝双栏 / 暖米 / 莫兰迪 / 水墨 / 跃动）
- 多份简历管理（新建 / 复制 / 改名 / 删除 / 切换）
- **多页简历**：封面 + 正文 + 自荐信 + 尾页，四种页面可自由勾选
- **封面按模板自动分风格**：蓝图 / 稳固 / 书卷 / 水墨 = 素净封面；微风 / 生长 / 纸感 / 静谧 / 跃动 = 水彩花饰封面
- **自荐信**：5 套示例文案（通用 / 互联网 / 国企银行 / 教育 / 科研），按人群一键套用；正文每行一段，称呼和落款自动生成
- **花饰**：`assets/floral-corner.svg`、`assets/wash.svg`，原创矢量图，放大不糊
- 正文页可选「水彩底纹」
- **个人主页生成器**（`homepage.html`）：填内容 → 3 个主题（小花园 / 名片 / 档案）→ 下载单文件 HTML；支持「从简历导入」
- 打印成 A4 PDF（实测：4 页组合 = 4 张 A4）
- 数据只存本地 localStorage，可导出 / 导入 JSON

---

## 怎么预览

双击 `index.html` 就能看（落地页）。但生成器用了 `localStorage`，
在 `file://` 下 Chrome 有时会禁用存储，**建议起一个本地服务**：

```bash
cd resume-studio
python -m http.server 8000
```

然后打开 <http://127.0.0.1:8000/>。

- `/` 落地页
- `/app.html` 生成器
- `/app.html?preset=sprout` 直接打开某个模板
- `/app.html?gallery=1` 直接打开模板库

---

## 目录里都是什么

```
resume-studio/
├── index.html            落地页
├── app.html              生成器（左表单 / 右预览）
├── homepage.html         ★ 个人主页生成器
├── css/
│   ├── base.css          ← 所有颜色、字体、按钮、落地页样式（改这里 = 换整套配色）
│   ├── templates.css     ← 九套简历模板的排版（A4 真实尺寸）
│   ├── app.css           ← 生成器界面 + 打印样式
│   └── homepage.css      ← 主页生成器的少量样式
├── js/
│   ├── data.js           ← 简历数据结构、示例数据、localStorage、导入导出、简历库
│   ├── presets.js        ← 九个预设（布局 × 配色 × 章节顺序 × 封面风格）
│   ├── render.js         ← 数据 → HTML，三个布局函数 + 封面 / 自荐信 / 尾页
│   ├── app.js            ← 简历界面逻辑
│   ├── homepage-data.js  ← 主页数据、三个主题、生成单文件 HTML
│   └── homepage-app.js   ← 主页界面逻辑
├── assets/               原创 SVG 花饰
├── test/                 render.test.js / homepage.test.js / pages-preview.html
└── shots/                截图与打印出来的 PDF
```

## 三句话理解这个项目

1. **数据**（`data.js` 里的一个 JSON）是唯一真相。
2. **模板**（`presets.js` + `render.js`）只是把数据换个顺序、换个外框。
3. **界面**（`app.js`）只做一件事：用户一改，就重画。

## 怎么加一套新模板

不需要写新页面。打开 `js/presets.js`，复制一条改四个参数：

```js
{
  id: 'my-style',            // 唯一 id
  name: '我的模板', en: 'MINE',
  layout: 'classic',         // classic 单栏 / sidebar 双栏 / timeline 时间轴
  palette: 'pd-blue',        // pd-blue pd-navy pd-ink pd-sage pd-sky pd-cream
  font: 'sans',              // 暂时由 palette 决定字体
  tags: ['清新'],
  note: '一句话说明适合谁',
  order: ['summary', 'projects', 'education', 'skills']
}
```

保存 → 刷新 → 模板库里就多了一套。**这就是「217 套模板」的真相：不是 217 个页面，是四个参数。**

## 怎么测试

```bash
node test/render.test.js .
```

会检查：九个预设都能渲染、章节顺序真的生效、空数据不崩、用户输入被转义（防 XSS）。

---

## 部署到 GitHub（做出独立网址）

1. 在 GitHub 右上角 `+` → **New repository**，名字填 **`blueprint`**，勾选 **Add a README**，Create。
2. 把 `resume-studio` 里的**全部文件**上传到这个仓库（网页上 Add file → Upload files，或者用 GitHub Desktop）。
3. 仓库 **Settings → Pages → Source 选 `main` / `root` → Save**。
4. 等 1–2 分钟，打开 `https://yyj-183.github.io/blueprint/`。

> 为什么不放在 `personal-homepage-v3/pages/resume/`：
> 那样网址会是 `.../personal-homepage-v3/pages/resume/`，又长又不像产品；
> 而且生成器以后会长大，单独一个仓库更安全，也不会改坏你的主页。
> 这个文件夹是自包含的，整包搬走就能用，两边互不影响。

---

## 接下来 18 天（12/13 – 12/31）

| 日期 | 目标 | 你做什么 | 我做什么 |
| --- | --- | --- | --- |
| 12/13–12/14 | **先有网址** | 建仓库、上传、开 Pages | 已交付 v0.1 |
| 12/15–12/17 | 内容打磨 | 用真实简历试填，记录哪里别扭 | 按反馈改模板、改文案 |
| 12/18–12/20 | 手机 + 打印 | 手机上填一遍，打印 6 份 PDF | 修手机端、修分页 |
| 12/21–12/24 | **主页生成器** | 想清楚主页要展示什么 | 做「填一次 → 同时导出主页」 |
| 12/25–12/28 | 展示页 | 找 2 个同学试用 | 做项目介绍页 + 使用说明 |
| 12/29–12/31 | 缓冲 | 收尾、发给 5 个人 | 修 bug |

**每天 30 分钟就够了**：打开看一眼、填一遍、把不舒服的地方截图发我。

## 已知限制（刻意留的）

- 只有简历，还没有主页生成
- 不能上传照片
- 不能分享链接（数据只在本机）
- 内容超一页会自动分页，但双栏模板的侧栏底色只覆盖第一页
- 没有 AI 润色（等核心稳了再加，且必须走后端，key 不能放前端）

## 下一版要做的三件事

1. **主页生成器**：同一份数据 → 一个可以下载的单文件 `index.html`
2. **空状态引导**：第一次打开时，用「引导式提问」代替空白输入框
3. **打印分页**：长简历的侧栏底色延续到第二页
