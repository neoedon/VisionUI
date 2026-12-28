# VisionUI 六款主题的组件与模板验收

Neutral、Stone、Gothic、Matcha、Y2K、Butter 各使用独立的 Chrome 会话。每款主题从 Studio 预设入口加载，测试不会读取或写入用户草稿。

## 覆盖范围

| 场景 | 每个主题的范围 | 页面组合数 |
| --- | --- | ---: |
| Web 默认预设和反向明暗模式 | 186 个组件、20 个模板，1520 和 360 px | 4,944 |
| Web 窄屏压力测试 | 360 px，字号 125%，基础圆角 16 px，胶囊按钮，间距基数分别为 3 和 5 px | 2,472 |
| Studio 内的 Native 预览 | 186 个组件、20 个模板，1520 px 宿主窗口，预设默认明暗模式 | 1,236 |

每轮按目录进入组件的 Usage 和 Examples，共 555 个示例区，再打开 20 个完整模板。Web 明暗两种模式共记录 103,900 次可计算的文字对比度，包含重复场景。修正后按受影响的组件和模板复测。Native 通过 Studio 的浏览器预览检查，未在 iOS 或 Android 真机上验证。

## 能直接复查的变化

| 位置 | 复现条件 | 修正结果 |
| --- | --- | --- |
| [徽标](http://127.0.0.1:3000/#components/badge) | Stone 浅色，Solid 的 Success | 对比度从 2.22∶1 提升到 8.65∶1，保留状态色和四边一致的描边 |
| [徽标](http://127.0.0.1:3000/#components/badge) | Butter 浅色，Tint 的 Primary | 从 4.16∶1 提升到 13.58∶1 |
| [危险提示](http://127.0.0.1:3000/#components/alert) | Stone 浅色，付款失败提示 | 从 3.81∶1 提升到 9.16∶1 |
| [表单校验](http://127.0.0.1:3000/#components/input) | Stone 浅色，密码过短 | 从 3.81∶1 提升到 10.03∶1 |
| [日程](http://127.0.0.1:3000/#templates/schedule) 与 [日期范围](http://127.0.0.1:3000/#components/range-calendar) | 窄屏、最大字号、最小间距、胶囊按钮 | 日期格使用小圆角，为双位数字和事件标记留出空间 |
| [可选卡片](http://127.0.0.1:3000/#components/item-card) | Gothic 和 Matcha，最大圆角、最小间距 | 紧凑卡片与内部整行按钮共用轮廓，标题和说明避开拐角 |
| [空列表](http://127.0.0.1:3000/#components/list-box) 与 [邮件](http://127.0.0.1:3000/#templates/email) | 空状态、多行选项，最大圆角、最小间距 | 菜单根据最矮项目和内容边距选择已有圆角档位，保持同心，未加厚菜单外壳 |
| [头像](http://127.0.0.1:3000/#components/avatar) 与计数徽标 | 大字号、小间距 | 加大头像缩写、分组计数和多位计数的留白，单数字保持正圆 |
| [上传](http://127.0.0.1:3000/#components/drop-zone) 与 [富文本编辑器](http://127.0.0.1:3000/#components/rich-text-editor) | Stone，360 px，最大间距和字号 | 上传与复制按钮的长标签可换行，图标、文字和控件高度一起适配 |
| [个人资料](http://127.0.0.1:3000/#templates/profile) | 点击 Show in directory 标签 | 示例恢复原来的默认关闭状态，点击后开启，保存和取消仍由示例草稿控制 |

## 交互和导出

- 六款主题的 Primary 按钮分别检查浅色、深色下的默认、悬停、按下、键盘焦点，共 48 个状态。最低为 Butter 浅色悬停和按下时的 4.69∶1。
- 另测 viaim 品牌橙。白字与 #FF3B0F 的 3.57∶1 只记为项目 Primary 品牌特例。悬停和按下时为 4.55∶1。普通字号按 4.5∶1、大字按 3∶1 检查。
- Select 示例实际展开 36 次，确认 DOM 选项、箭头位置、浮层边界与 Esc 后焦点返回。另测 320 至 1085 px 的长选项、键盘首尾移动、鼠标悬停与真实选择。测试使用项目脚本和 viaim 的 auditWebSelect。
- 独立 ZIP 中的共享组件源码与工作区逐文件比较，同时核对预设、手动按钮形状、组件设置与安装清单。Gothic 另测胶囊按钮开启时 Brand 色板的内外圆角与文字边界。
- 扫描按渲染后的 DOM、行框、纯色与可合成的透明背景计算。滚动区边界、隐藏读屏文字、数字动画占位和有意省略的文本另行复核。图片、渐变、禁用状态、全部属性排列和所有弹层交互未纳入对比度全量统计。此记录不构成完整的无障碍认证。

## 重跑

启动本地 Studio 后在仓库根目录执行。默认使用本机 Chrome 和 3000 端口，可通过 STUDIO_ORIGIN 指定其他地址。每个 JSONL 文件按主题和宽度记录路径、模式、抽样值和异常。STRICT=1 会在发现候选问题时返回失败，需结合页面复核。

```sh
for mode in default alternate compact roomy native
do
  export AUDIT_DIR="output/playwright/matrix/$mode"
  unset FLIP STRESS NATIVE WIDTHS
  case "$mode" in
    alternate) export FLIP=1 ;;
    compact|roomy) export STRESS="$mode" WIDTHS=360 ;;
    native) export NATIVE=1 WIDTHS=1520 ;;
  esac
  node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tests/theme-matrix.mjs || exit 1
done
node tests/standalone.mjs
```
