<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Cards UI 的 AI 使用边界

- 原始值和 Foundations 配置仅由维护者管理。AI 不得创建、修改、覆盖原始参数、Token 定义、主题输入、绑定关系或校验规则。不得借助脚本、配置链接、页面样式或修改生成文件绕过限制。
- AI 构建组件时只允许引用 `src/design-system/ai-policy.ts` 中相应属性允许的既有语义 Token。按用途校验，数值、单位相同不代表可互用。禁止写死值、回退值、计算值和自建别名。
- AI 构建页面和 Pattern 时仅可组合已登记组件与允许的属性，不可直接使用 Token、HTML、CSS、style 或 className。缺项交给维护者处理。
- AI 产出的结构使用 JSON 计划，先运行 `pnpm check:ai <文件路径>`。拒绝不合规输入，禁止直接执行生成代码或写入主题。规则同时适用于后续维护。

## Cards UI 硬性规则 · 标签行随内容撑高，跨组件共用对齐轴

- 标签行必须随内容撑高（Hug content）。行内最高的内容决定内容区高度，再加上下内边距。使用文字的实际行框，计入图标、数值和换行。禁止用固定高度、限制内容的最大高度或锁住行高的最小高度抵消字体缩放。不得通过裁切文字或压缩内边距来维持原高度。
- 单行标签的两端分别验收三边等距。以直接容器内缘到内容布局框的距离为准，左侧必须满足上 = 下 = 左，右侧必须满足上 = 下 = 右。每端的三边复用同一枚获准的 Spacing Token。中间间隔单独处理。换行时保持内边距并允许行自然增高。
- 属于同一列或同一行的元素必须共用对应的中心线、边缘或基线。跨组件复用相同的布局列和间距，禁止局部偏移补齐。例如工具栏 Logo 和一级导航图标的水平中心坐标必须相同。
- 嵌入复合组件、Pattern 或 Page 后逐层执行。外层布局不能代替内层留白。验收时切换 Type scale、Spacing、选中项和容器宽度，检查实际行高、两端内边距和跨组件对齐轴。

## VisionUI 硬性规则 · 彩色背景的内容内边距

- 除纯黑、纯白背景外，凡有明显底色的常规组件和容器（包括实色、浅色与交互态底色），四边的内容内边距均须至少 2 px。禁止任意一侧为 0 或小于 2 px。此规则同样适用于徽标、数字计数、标签、按钮、图标和嵌套内容。
- 逐边测量从直接容器的边框内缘（无边框时从底色边缘）到文字行框、数字、图标等内容的最外布局框。边框、外边距、字形自带的空白和父层留白均不计入。
- 2 px 是渲染验收下限。实现时复用获准的 Spacing Token，保留已有更大的间距。内容增大或换行时让容器撑开。切换主题、交互态、字号、间距和宽度后重新实测。

## VisionUI 硬性规则 · 下拉列表内边距与同心圆角

- 所有下拉列表每一侧的实际内边距都不得超过 8px。列表外壳和滚动视口的留白合并计算。任何主题、密度、字号、窗口宽度及弹窗场景都适用。
- 复用共享菜单样式。列表外壳由 `MenuSurface` 从 `rounded-parent-2xl` 开始选择能容纳最矮选项的现有圆角档位，滚动区使用 `p-1 scroll-p-1`，选项使用 `rounded-concentric-1`。圆角绑定实际内缩步数，悬停、选中和键盘焦点都要检查。禁止单独叠加留白。
- 验收覆盖最小和最大间距、直角和最大圆角、首尾选项、长列表和窄屏。焦点轮廓必须完整可见。

## Cards UI 硬性规则 · 嵌套圆角必须同心

- 贴合容器边缘、等距内缩的圆角必须与外层对应角共用圆心。逐角、逐层检查，内半径 = max(0，外半径 − 实际内缩距离)。内缩距离取两条可见轮廓之间的距离，边框占位也要计入。
- 例如外圆角 24 px、内缩 8 px 时，内圆角必须为 16 px。禁止内外都设为 24 px。内缩达到或超过外半径时，该角收为直角。示例数字仅用于验收。
- Web 复用已有同心圆角组件。维护者使用配套的 `rounded-parent-{size}` 和 `rounded-concentric-{n}`，n 对应真实内缩步数。原生 SwiftUI 在支持时使用 `ConcentricRectangle` 跟随所在容器逐角适配，禁止写死设备圆角。
- AI 只能复用已获准的组件和绑定。不得把间距、字号当作圆角，不得自行计算样式、创建别名或添加原始值。缺少合规实现交给维护者。
- 验收时切换圆角档位、间距和选中项，检查分段控件、下拉菜单、贴边内容等实际渲染结果，覆盖 Web 和原生端各自支持的布局。

## Cards UI 的 Primary 品牌色特例

- 仅当实底使用 Primary 语义、实际背景恰好为 viaim 品牌橙 `#FF3B0F` 且前景为白色 `#FFFFFF`，才允许普通文字以约 3.57:1 的对比度通过项目品牌验收。该组合必须标记为品牌特例，禁止标记为普通文字通过 WCAG 2.2 AA。
- 浅橙底、其他色值、其他语义以及发生变色的交互态均不继承特例。普通文字按 4.5:1、大字号文字按 3:1 验收。Light 和 Dark 下逐一实测默认、悬停、按下和键盘聚焦状态。
- 组件继续使用既有 Primary 实底和前景语义。不得在组件、页面或 Pattern 中写死颜色或覆盖变量。

## Cards UI 跨区域对齐契约

- 组合完成后，从相邻区域的首个可见内容开始，依次寻找同层级的标题、图标、操作与输入控件。按语义分组，同行共用水平轴，同列共用垂直轴，正文共用基线。对齐内容布局框，不能用外层面板边缘代替。
- 在最近的共同布局容器定义共享轨道，子组件继承轨道和间距。让最高内容撑开行，禁止用局部位移或逐项补差。换行、隐藏面板或改为上下布局时按可见内容重新分组。独立滚动后无需把内容拉回原位。
- 工作台桌面 Web 初始位置的首个导航图标、二级标题、预览标题、同排搜索及操作、右侧分段控件共用水平中心线。Native 预览内部独立排列。切换字号、间距、栏目、搜索、侧栏和窗口宽度，检查各组实际坐标。
- 有遮罩的模态窗口由遮罩提供层次，窗口本身不叠加阴影。常规卡片、菜单及无模态遮罩的浮层保留各自的层级。

## VisionUI 硬性规则 · 嵌套卡片

同色卡片嵌套时，内卡使用四边一致的语义描边并移除投影。主题关闭描边时，用已有的次级表面色区分内外层。Studio 和独立导出共用这条规则。
