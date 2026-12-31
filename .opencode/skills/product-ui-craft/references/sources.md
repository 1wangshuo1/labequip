# 辅助 Skill 怎么选

下面按能解决的问题列出上游资料。此包独立编写，只包含本地 Markdown。日常使用无需下载仓库。以下是规则阅读和适用性判断，未运行第三方安装器、脚本或钩子。上游会更新，另行引入前请核对版本、许可及操作范围。

## 企业软件与旧项目优先看

| 来源 | 适用问题 | 本包取舍 |
|---|---|---|
| [Interface Design](https://github.com/Dammyjay93/interface-design/blob/main/.claude/skills/interface-design/SKILL.md) 和同仓库的 [design-deslop 命令](https://github.com/Dammyjay93/interface-design/blob/main/.claude/commands/design-deslop.md) | 后台各区同样显眼、无法看出是哪个岗位在工作。存量页面只想局部优化 | 用领域证据决定主次，先看渲染再定位代码。保留既有设计决定，避免固定的色彩配比和全局改名 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 页面堆叠装饰、弱层级、交互缺少细节，需要系统评审 | 将常见套路当作复查线索，按任务影响取舍。按需参考 critique、audit 等能力 |
| [Vercel Web Design Guidelines](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) 及[检查规则](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/references/command.md) | 视觉完成后检查键盘、输入、浮层、长文本和状态恢复 | 评审定位到组件与行号。按中文习惯和既有路由处理大小写、标点和状态保存 |
| [Anti-AI Copy](https://github.com/yzfly/skills/blob/main/skills/anti-ai-copy/SKILL.md) | 中文按钮、提示、弹窗和错误消息像宣传稿 | 仅作中文工具选型参考。上游标注 CC BY-NC 4.0，企业商用前应核实授权。本包不分发该 Skill、模板或词库 |

## 新项目和品牌页可补充

| 来源 | 适用问题 | 本包取舍 |
|---|---|---|
| [Anthropic Frontend Design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | 新页面缺乏主题，多个项目换色后仍像同一个模板 | 从内容和受众选首屏主角，装饰传达信息。品牌展示允许视觉表现力，日常工作页优先任务 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 多个官网重复同一首屏，桌面与移动端缺少实机复核 | 参考其跨页面构图比较与真实素材检查。仓库中的浏览器工具属于另外的可选能力，未集成自动截图和相似度分析 |
| [Frontend Design Deslop](https://github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/SKILL.md) | 新项目缺少持续一致的设计约定 | 先查项目已有规范，检查去掉颜色后的结构。保留系统中文字体选项，按需形成设计文档 |

## Apple 的参考边界

- [Apple 设计原则](https://developer.apple.com/design/human-interface-guidelines/design-principles)、[按钮指南](https://developer.apple.com/design/human-interface-guidelines/buttons)和[材质采用指南](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass)用于判断内容、操作和导航的关系。
- [Apple Food Truck 订单视图](https://github.com/apple/sample-food-truck/blob/main/App/Orders/OrdersView.swift)展示同一批订单怎样适应可用宽度。Web 端按实际数据选择表格、分组或详情，避免强制模拟 iOS 外观。
- [Apple HIG Skills](https://github.com/CarlosZiegler/apple-hig-skills)是社区整理。需要 SwiftUI 原生代码实践时另见 [SwiftUI Agent Skill](https://github.com/twostraws/swiftui-agent-skill)。

## 调用示例

- `使用 product-ui-craft，只评审当前首页。指出最影响操作的三处模板感，说明哪些设计应该保留。`
- `使用 product-ui-craft，局部优化设备派单页。保留组件库、字段、排序、权限与行为，改完验证窄屏和键盘。`
- `使用 product-ui-craft，做一页知识库检索结果，重点让工程师能核对有效版本和原始段落。`
- `使用 product-ui-craft，只改提交和失败提示，逐条核对实际状态，保留协议值和提示词。`
