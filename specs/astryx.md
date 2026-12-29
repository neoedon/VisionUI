# VisionUI 如何借鉴 Astryx

设计师可以从一颗 [Button](http://127.0.0.1:3000/#components/button) 开始，查看 Properties，试改状态，沿着 Overview 里的 Used in templates 打开 [Login card](http://127.0.0.1:3000/#templates/login-card)。在模板的 Reuse 中点击 Input OTP，就能回到验证码组件的使用说明。每一段都有独立链接，方便评审时定位到具体问题。

## 对照源码后的取舍

本次参考 [Astryx 源码快照](https://github.com/meta/astryx/tree/4b448dfac8d11c6d63106f70193194f2e4032494) 和官网的 Button、Templates、Themes。文档结构沿用 Astryx 的分工。界面、交互和模板继续使用 VisionUI 的组件。

| 在 Astryx 里看到的做法 | 在 VisionUI 里的实现 | 这样做的原因 |
| --- | --- | --- |
| [文档站从包、组件和示例提取目录](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/apps/docsite/README.md) | 模板导航、搜索、复用和组件反查共用[一份目录](../src/design-system/template-catalog.ts)。组件说明、示例和实际设置分别读取各自的现有数据 | 模板改名或计划替换后，相关入口一起更新。增加组件时，TypeScript 会提示缺少的使用建议和检查内容 |
| [Button 的使用说明、最佳实践和无障碍要求放在组件资料里](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/core/src/Button/Button.doc.mjs) | 186 个组件各有一条设计建议、一个语义检查和一个操作检查。Copy prompt 也带上[同一份内容](../src/design-system/docs/guidance.ts) | 设计评审和开发交接能用同样的例子判断，例如图标按钮脱离提示后是否仍能被读懂 |
| [组件详情可直接进入指定页签](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/apps/docsite/src/components/component-detail/ComponentDetailClient.tsx) | 三个页签支持直达链接、浏览器历史、键盘和 Web / Native 切换。Properties 分开展示 React 属性、当前设置和 AI 可用属性 | React 接口能接受的值可能比 JSON 计划允许的范围更广。只把已获准的值放进可复制计划 |
| [模板包含用途、关键词和分类](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/cli/assets/templates/pages/login-card/template.doc.mjs) | 39 套模板按 10 类组织。可按名称、用途、类别或计划内组件检索。卡片用组件片段做预览，打开后再挂载实际工作区 | 首屏无需同时运行音频、表单、表格和聊天。沿用旧页面状态与全屏行为 |
| [主题包](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes/README.md)与[主题浏览器](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/apps/docsite/src/components/ThemePackagePage.tsx)分开 | [预设库](http://127.0.0.1:3000/#themes/all-presets)和右侧 Style 共用六款可编辑预设。点选即应用，比较两款时保持当前主题 | 预设使用 VisionUI 现有的主题格式与组件，保留工作台的布局、语义 Token 和校验规则 |

## 组件文档怎么用

| 页面 | 能做什么 | 范围 |
| --- | --- | --- |
| [Overview](http://127.0.0.1:3000/#components/button) | 点示例名获取直达链接，点 Try in Properties 复现同一个示例。在 Usage 中操作示例，查 Best practices、Anatomy、代码、Examples、相关组件和模板 | Used in templates 按 JSON 计划显式声明的主组件反查，组件内部的间接依赖不计入 |
| [Properties](http://127.0.0.1:3000/#components/button/properties) | 搜索属性、类型或默认值，核对当前主题下的设置。切换示例观察效果 | Button、Input、Badge、Calendar 可直接试改获准的属性并复制校验过的 JSON。其他组件使用现有示例切换。右侧设置面板会改变当前主题，页签里的试调只影响当前示例 |
| [Accessibility](http://127.0.0.1:3000/#components/button/accessibility) | 逐项检查语义、交互、放大与重排、主题与焦点 | Copy review 可复制组件名、平台、主题、明暗模式、勾选状态和评审笔记。记录只在当前预览中有效。切换页面或相关设置后重新检查。结果不代表 WCAG 认证 |

键盘焦点进入页签后，左右方向键切换相邻项，Home 和 End 跳到首尾。也可直接分享 [Native 下的 Properties](http://127.0.0.1:3000/#components/button/native/properties) 或 [Button 的最佳实践](http://127.0.0.1:3000/#components/button/best-practices)。这里的 Native 是窄屏 React DOM 预览。

## 从 Pages 到 Templates

[All templates](http://127.0.0.1:3000/#templates/all-templates) 支持按 `/` 聚焦搜索。输入 `Prompt Input` 可同时找到新手首次提问的 AI chat landing 和连续对话的 Chat。输入 `Chat` 后按回车优先打开同名模板。每个模板可复制 JSON，Reuse 提供新项目和已有项目两种交接说明，并按计划列出可访问的组件指南。

原有 12 个页面都保留了，包括客服工作台、录音工作台、邮件、日程、聊天、个人资料、通知、仪表盘、财务、钱包、健身和 CRM。旧链接 `#pages/…` 仍可打开。新的分享路径使用 `#templates/…`，客服和录音工作台支持 `/full`。

本次核对的 Astryx 模板目录有 53 个案例。VisionUI 用自己的组件实现其中 27 个（50.9%），加上原有 12 个页面，模板库现有 39 项。前一批的 10 项包括以下案例。Gallery 类参考卡片网格，采用可搜索的提示词库。Shell 类把导航示例做成文档评审工作区。画布可显式保存和导入工程，结账回执、咨询单、文档评审、提示词、课程练习与看板记录保存在当前浏览器。结账和登录均使用演示方式。

| 模板 | 可走通的路径 | 验收时容易漏掉的情况 |
| --- | --- | --- |
| [Canvas editor](http://127.0.0.1:3000/#templates/canvas-editor) | 在海报上选层、拖动、调整文字和印色、改变叠放顺序、撤销重做、保存工程和导出 PNG | 键盘移动、锁定、导入无效文件和导出时隐藏选框 |
| [Checkout wizard](http://127.0.0.1:3000/#templates/checkout-wizard) | 改购物袋、用折扣码、选配送、演示卡或采购单、复核、生成和重开回执 | 空购物袋、偏远地区配送、退回修改以及回执金额 |
| [AI chat landing](http://127.0.0.1:3000/#templates/ai-chat-landing) | 选问题、编辑、发出、继续追问、清空对话 | 替换会议记录后从新材料提取答复。检查选中建议后输入焦点、中文输入法确认和新会话清空 |
| [Login card](http://127.0.0.1:3000/#templates/login-card) | 邮箱、演示验证码、登录、退出 | 用错误码后纠正为 `246810`，再返回修改邮箱。此处不发送邮件，也不创建账号 |
| [Contact form](http://127.0.0.1:3000/#templates/contact-form) | 选择咨询主题、填写、预览、返回编辑、复制 | 验证空白消息和无效邮箱。返回编辑保留草稿，复制不会发送给收件人 |
| [Form wizard](http://127.0.0.1:3000/#templates/form-wizard) | 定义团队、选择工具、复核、建立本地示例 | 零项选择应阻止下一步。回退保留选择，重新开始清空旧值 |
| [Kanban board](http://127.0.0.1:3000/#templates/kanban-board) | 新增任务、拖动或选列移动、撤销 | 新增后用键盘移动，核对进度和撤销后的顺序 |
| [Course detail](http://127.0.0.1:3000/#templates/course-detail) | 展开练习、勾选完成、调整每周课数、复制计划 | 已完成的课不出现在计划中，全部完成后显示完成状态 |
| [Prompt library](http://127.0.0.1:3000/#templates/prompt-library) | 按分类和正文筛选、收藏、复制 | 在收藏视图移除最后一项，再清除筛选 |
| [Shell nav](http://127.0.0.1:3000/#templates/shell-nav) | 切换工作区、搜索文档、写批注、复制 | 切换工作区、清空搜索后，每份文档的批注仍独立保留 |

### 新增的 17 个案例

| 可在 Templates 搜索的名称 | 案例中可以完成的工作 |
| --- | --- |
| Service monitoring dashboard、Incident console | 切换服务和观测窗口，从延迟及错误率追到具体事故，认领、记录修复、关闭或重新打开。监控页同步读取未解决事故。 |
| Project status dashboard、Work item detail | 从里程碑下钻到工作项，分配负责人，签核验收项，记录交接并导出工单。项目进度按验收结果更新。 |
| Grouped table、Order detail、Searchable table | 按地区展开清单，核对单价、运费和总额，添加装箱备注并确认发货。按客户、地区、履约状态筛选台账并导出 CSV。 |
| Comparison table | 选择印厂，对比单价、交期和损耗，标出最优条款并下载入围名单。 |
| File explorer、Page editor | 查看出版档案及修订记录，下载源文档。编辑公告的标题、段落和引语，调整块顺序并导出 Markdown。 |
| Documentation catalog、Documentation technical | 搜索或筛选手册，打开选定的制作流程，复制配置示例、逐步签核、下载交接清单。 |
| Analytics dashboard、Data dashboard、Executive summary dashboard | 使用同一组示例阅读数据查看趋势、比较渠道与周期、检查目标缺口并导出数据或简报。 |
| Settings panels、Dialog wizard | 设置审稿负责人及送审方式，在预约窗口内选择时段、核对预约，保存后可修改或取消。 |

新案例使用本地示例数据。各模板通过相同的预览源码进入独立项目，跨页记录按业务用途在当前浏览器保存。

## 切换主题

打开 [Butter](http://127.0.0.1:3000/#themes/butter) 会同时切换工作台、图表、表单和右侧参数。在 Report、Sign in、Prompts、Course 中选定场景，点左侧其他预设可以继续操作同一份数据。改换场景会重新加载示例。查看组件或模板时，在右侧 **Style → Theme preset** 切换主题即可留在当前页面。窄屏先打开 Global settings。

第一次选择预设会新建一个本地草稿，沿用当前品牌、标识、文案与组件设置。已有同名主题会保留，新草稿自动加编号。再次选择会打开上次保存的草稿。顶部 Reset theme 恢复这款预设的视觉设置，保留当前明暗模式和品牌、组件设置。删除草稿后仍可从预设库重新开始。复制或导入的主题按独立主题保存。

[六款配置](../src/design-system/theme-presets.ts) 参考 [Astryx 的原始色板与字体](../THIRD_PARTY_NOTICES.md)，按 VisionUI 已有字体、圆角和控件能力适配。所有预设共用现有的间距、字号缩放与层级规则。Gothic 初次使用深色，另配了适合 VisionUI 的浅色模式。

| 预设 | VisionUI 标题 / 正文 | 适合查看的场景 |
| --- | --- | --- |
| Neutral | Figtree / Figtree | Dashboard 的密集数据行 |
| Stone | Manrope / Figtree | Profile 的标签、输入和次操作 |
| Gothic | Playfair Display / Instrument Sans | Recording workspace 的波形、进度和字幕 |
| Matcha | Fraunces / DM Sans | AI chat landing 从空白到长对话 |
| Y2K | Newsreader / Plus Jakarta Sans | Fitness 的趋势和图例 |
| Butter | Outfit / Outfit | Form wizard 每一步的主要按钮 |

## 同一张表单看六种组件外观

在 [Weekly report](http://127.0.0.1:3000/#themes/neutral) 修改邮箱，关闭 Include chart，依次切换左侧主题。Save preferences 和 Reset 共用同一套 Button，主操作、次操作和表单状态随处可比。表单里的 Reset 只恢复示例邮箱与开关。顶部的 Reset theme 会恢复整套预设的视觉参数，保留当前明暗模式、品牌和组件设置。

| 主题与 Astryx 源码 | VisionUI 里的观察点 |
| --- | --- |
| [Neutral](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes/neutral/src/neutralTheme.ts) | 主按钮保留原有立体高光，次按钮和选择器有轻投影，卡片层次更明显 |
| [Stone](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes/stone/src/stoneTheme.ts) | 胶囊按钮，透明描边次操作，输入框弱化投影 |
| [Gothic](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes/gothic/src/gothicTheme.ts) | 衬线卡片标题，浅色主操作与灰底次操作，按钮去除投影 |
| [Matcha](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes/matcha/src/matchaTheme.ts) | 胶囊按钮加宽水平留白，次操作带浅色底，卡片使用较大的圆角档位 |
| [Y2K](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes/y2k/src/y2kTheme.ts) | 卡片、徽标、开关和按钮使用直角轮廓。次操作使用现有浅色表面，保留绿色的成功语义 |
| [Butter](https://github.com/meta/astryx/blob/4b448dfac8d11c6d63106f70193194f2e4032494/packages/themes/butter/src/butterTheme.ts) | 小圆角按钮，次操作和选择器共用强调色轮廓，中号按钮使用更大的 UI 文字 |

这次只调整了 Stone、Gothic、Butter 的 Button shape 初始选项。已有草稿沿用保存值。只想更改按钮形状时，在 Style → Radius 中为 Stone 选 Pill buttons，为 Gothic、Butter 选 Match radius。无需重置其他参数。

工作台按内置预设 ID 启用组件外观。重命名后仍然生效，同名自建主题维持原有样式。组件设置仍优先，导航行保留原来的对齐轨道，下拉选项继续使用共享菜单。主题 JSON、复制、分享和独立安装使用相同的公开预设标识。复制与导入保留外观，各有独立的草稿身份和历史。旧文件缺少预设标识时保持原来的默认外观。

## 独立交付与回归

在 **Export → Download standalone ZIP** 下载当前主题。解压到独立目录，运行 `pnpm install --frozen-lockfile --ignore-scripts`，再运行 `pnpm dev`。项目使用同一份 Weekly report 源码，内含 React 组件、样式、锁文件、初始明暗模式和字体链接。浏览器本地加入当前主题，下载项目源码的请求不会携带品牌资料。根目录的 `theme.json` 供 Studio 恢复，可能包含文字和标识，请勿直接放入公开资源目录。

- 首页保留 Weekly report。打开 `/preview` 浏览与 Studio 同源的组件示例和模板，例如 `/preview#components/button` 和 `/preview#templates/login-card`。导出时只带入当前品牌名和标识供预览使用。公开部署前如需隐藏预览，请移除 `src/app/preview` 和首页入口。
- 视觉比对时在独立目录运行导出的项目。在仓库根目录执行 `STUDIO_ORIGIN=http://127.0.0.1:3000 KIT_ORIGIN=http://127.0.0.1:3461 node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tests/standalone-visual.mjs gothic`，端口及预设名按实际情况替换。脚本比较预览区的截图、元素位置与计算样式，结果写入 `output/playwright/parity/results`。设置 `NARROW=1` 测试 390 px 视口，设置 `AUDIT_DIR` 单独存放复测记录。像素差异需检查原图，脚本只对布局、计算样式和页面错误等做硬性断言。

- 预设独立安装时，`src/lib/visionui-components.json` 外层携带公开的 `preset` 与实际 `buttonShape`，内层 `componentSettings` 仍交由原来的组件读取器验证。首屏、嵌套控件、弹层都使用同一套默认值。
- 分享链接、安装命令和 Skill 在有预设时带 `p`。缺失标识的旧链接按原格式打开。未知标识和重复标识会被拒绝。同名、同色、同配置均不足以推断预设。
- CSS 与 Tailwind 单文件只交付对应样式。搬入现有应用时配套更新组件、组件快照、样式和字体，检查全局 CSS、字体可用性和根节点明暗模式。切换整套项目文件后重新启动开发服务，避免热更新沿用先前的编译结果。
- 比对时固定浏览器、字体、控件状态和内容宽度。对六款主题分别冷启动，测量卡片、标题、描述、输入外框和文字、开关、主次操作的计算样式。对照默认、悬停、按下和键盘焦点。截图还会受子像素位置和浏览器栅格化影响。
- Brand → General 的色板和 Foundations 的色板共用堆叠布局。使用父级圆角与一级内缩的同心圆角，避免按钮胶囊挤出色值。普通按钮保留用户选择。

## 后续优先级

1. **保留独立导出的回归检查。** 示例或模板变化后，重新导出六款预设，比对相同内容、宽度与交互状态。
2. **补充复杂组件的状态示例。** 优先做 Data grid 的批量选择与错误恢复、Dialog 的焦点返回、Prompt input 的输入法与中断场景。这些情况只看属性表很难判断。
3. **让实例和说明同步更新。** 用真实导出类型和示例对照属性表，记录每次新增与废弃的接口。发布前区分有文档、有可操作示例、已经过浏览器和读屏验收三种状态。

## 检查与维护

- 新结构先写 JSON 计划，执行 `pnpm check:ai plans/studio/login-card.json` 一类的逐文件检查。页面只挂载经过审核的组件组合，JSON 作为交接资料。
- `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tests/theme-presets.mjs` 检查预设隔离、旧主题保留、书签、跨标签同步、导出和浅深色文字对比度。
- `node tests/standalone.mjs` 通过浏览器下载六个 ZIP，核对组件源码、安装快照、Skill 和错误标识，并在 1280、360、320 px 检查 Gothic 胶囊按钮下的色板。
- `node tests/astryx-workflows.mjs` 检查四个新增流程、跨主题预览、示例链接与浏览器后退、复制手动评审和日历计划。测试浏览器内的剪贴板独立模拟。
- 在本地工作台运行时，执行 `node tests/preset-controls.mjs`，用隔离浏览器检查六种外观、跨主题保留表单、按钮形状、刷新和重置。可使用 `STUDIO_ORIGIN` 指定本地服务，`CHROME_CHANNEL` 指定浏览器通道。
- `NODE_ENV=production node tests/studio-catalog.mjs` 使用项目的 TypeScript 和 React 做路由及服务端渲染回归。覆盖两个预览尺寸下的 187 × 3 个组件文档、39 个模板及目录、6 个预设及目录，共 1,216 组。它不会操作浏览器。
- `pnpm build --webpack` 会运行现有发布检查并生成生产文件。默认的 Turbopack 和可选的 Webpack 均使用已安装的 Tailwind 处理器。
- 浏览器内还要检查实际交互和几何。切换平台、主题、字号、间距及圆角，验证选中态、窄屏换行、标签两端等距和跨区对齐。下拉列表检查首尾选项、内缩和焦点轮廓，带遮罩的对话框检查层次和焦点返回。参见[项目验收说明](verification.md)及 [W3C 的页签交互模式](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)。
- 分别测量浅深色下的默认、悬停、按下和键盘焦点。仅当 Primary 实底恰为品牌橙 `#FF3B0F`、前景为白色 `#FFFFFF` 时，普通文字约 3.57:1 只记为品牌特例。其他情况按 [WCAG 2.2 文字对比度](https://www.w3.org/TR/WCAG22/#contrast-minimum)与[非文字对比度](https://www.w3.org/TR/WCAG22/#non-text-contrast)检查。
