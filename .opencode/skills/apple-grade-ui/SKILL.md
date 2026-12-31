---
name: apple-grade-ui
description: >-
  苹果级体验 + 去 AI 味的融合设计规范（Apple-grade, de-slopped UI）。把 Apple HIG 的正向工法（客户任务优先、信息层级、8pt 栅格、系统字体与系统色、克制的材质与动效、平台控件惯例）与去 AI 味红线（eyebrow 小标、装饰编号/徽章/图标、渐变光晕、假状态点、模板文案、等权卡片墙等）合成一套工作流：先按客户真正想看到的内容重组信息架构，再用 Apple 原则构建，最后用去 AI 味红线验收。Use when designing, redesigning, reviewing or de-AI-ing web/desktop product UIs (admin consoles, dashboards, lab/factory management systems) that should feel deliberate, human-designed, Apple-grade and free of generic AI tells.
metadata:
  version: "1.0"
  updated: "2026-12-31"
  fusion-of: "apple-design + apple-hig-designer + macos-design + apple-hig-macos + unslop-ui + unslop + no-slop-ui"
---

# Apple-Grade, De-Slopped UI · 苹果级体验 × 去 AI 味

**一句话：先对客户有用，再像一个有品味的人设计的，最后才谈「苹果味」的皮。**

三个来源各管一段，互不抢权：

| 来源 | 角色 | 回答的问题 |
|---|---|---|
| **客户任务**（用户/业务事实） | 决策者 | 客户来这一屏要完成什么？先看什么？ |
| **Apple HIG 正向工法**（`apple-design` / `apple-hig-designer` / `macos-design` / `apple-hig-macos`） | 构建者 | 应该做成什么样：层级、栅格、字体、颜色、控件、材质边界、动效 |
| **去 AI 味红线**（`unslop-ui` / `unslop` / `no-slop-ui`） | 审查者 / 底线 | 哪里露馅了：什么是多余的、假的、模板化的，应当删除或改成什么 |

- **Apple 是工法，不是皮肤**：交通灯、毛玻璃、大圆角只是它 AppKit / Liquid Glass 的具体产物，不是目标。
- **去 AI 味是底线，不是风格**：它只负责删/改「AI 默认套路」，不会替你做出好设计；方向仍由客户任务和正向工法给出。
- 参考文件：
  - `references/apple-positive.md`：正向规范（tokens、类型、颜色、间距、组件、材质边界、动效、无障碍）
  - `references/anti-slop-redlines.md`：融合后的红线清单（含规则编号 U1–U37 等）
  - `references/fusion-workflow.md`：以 LabEquip 为例的完整走查与报告样例

---

## 一、适用与不适用

**适用**：后台管理平台、仪表盘、桌面端 Web 应用、B2B 内部系统、实验室 / 工厂 / 金融等运营界面；任何「看起来像 AI 生成的模板」的页面翻新。

**不适用**：品牌营销落地页（改用 `taste-skill` / `frontend-design` 的传播向工法）、纯视觉插画、原生 SwiftUI 编码（改用 `SwiftUI-Agent-Skill` / `liquid-glass-skill`）。

---

## 二、六步融合流程

每一步都有明确产出，**不要跳步直接写 CSS**。

### Step 0 · 任务取证（客户先于页面）

- 写清：谁用、在什么场景、要做的 3 个最高频任务、每个任务的**成功标准**（例如：找到逾期设备 ≤ 5 秒；登记一次借用 ≤ 3 次点击）。
- 只列任务，不列现有模块名。产出「角色 × 问题 × 必须看到的信息 × 下一步动作」小表。

### Step 1 · 内容清点与信息重组

- 把当前页面**每一个元素**列出来，逐条标注：它服务哪个任务？属于 P0（一眼看到）/ P1（顺手可见）/ P2（二级或收起）？
- 动作只有四个：**保留、合并、下沉（移到二级/统计页）、删除**。删除的只能是装饰、重复、无人使用的信息；P0/P1 信息不得以「简洁」为名删掉。
- 按客户视线顺序重排：**顶部一句话状态 + 唯一主操作 → 主区最高频任务（列表/表格/工作区）→ 侧栏待办/上下文 → 统计下沉**。
- 产出：一屏只回答一个主问题的**灰度线框**（可 ASCII）。细节见 `references/fusion-workflow.md` 的 LabEquip 走查。

### Step 2 · 灰度定层级

- 不碰颜色、圆角、阴影。只用字号、字重、留白、对齐把 P0/P1/P2 拉开。
- 8pt 间距体系；**组内间距 < 组间间距**（如 8px vs 32px）；同职责的兄弟元素同高、同 padding。
- 灰度验收：去掉所有颜色后，仍能一眼看出「最重要 → 其次 → 可忽略」。

### Step 3 · Apple 正向工法（构建）

按 Apple HIG 的四根支柱（Clarity / Deference / Depth / Consistency）落地，取原则不照搬道具：

- **字体**：系统字体栈（`-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "PingFang SC", "Microsoft YaHei", "Segoe UI", "Helvetica Neue", Arial, sans-serif`），不内嵌字体；macOS 正文 13px、iOS 正文 17px 的尺度按场景取；数字用等宽数字；标题负字距，小字不缩小字距。
- **颜色**：中性色阶 5–7 级 + 1 个强调色（系统蓝或产品品牌色），**颜色只表达状态与交互**（主操作、选中、成功、警告、危险、离线）；浅/深色独立调色，不做简单反色。语义色用 Apple 系统色或产品自己的低饱和语义色。
- **空间与形状**：4/8/12/16/20/24/32；桌面控件 28–36px，触控 44px；圆角按尺度（卡片 8–12、模态 12、胶囊按钮用于明确的主动作、输入 6–12 — 见 `apple-positive.md`）。
- **深度**：`0 0 0 .5px` 发丝描边 + 小范围分层阴影；不做多重霓虹光晕；抬升来自表面色阶而不是大阴影。
- **材质边界**：毛玻璃 / 半透明材质**只用于侧栏、工具栏、导航、浮层控件**（且要提供 `prefers-reduced-transparency` 的实体回落）；**内容卡片永远是实体背景**。
- **平台模式优先**：桌面 Web → 侧栏 + 工具栏 + 表格/列表 + 右侧检查器；窄屏/iPadOS → 大标题 + 分组卡片 + 浮动标签栏。**Web 后台不要画交通灯、不要仿 macOS 窗口壳**，除非产品本身就是桌面壳容器。
- **动效**：150–300ms、只对 `transform/opacity/背景色` 生效，服务反馈（按压、展开、抽屉、页面进入）；`prefers-reduced-motion` 下全部关闭。
- **无障碍**：正文对比度 ≥ 4.5:1；每个图标按钮有可访问名称；`:focus-visible` 可见；状态不只靠颜色。

### Step 4 · 去 AI 味红线审查（负向）

逐条对照 `references/anti-slop-redlines.md`，按文件/区块列出命中项（带规则编号），并给判定：

- **Heavy**：多数类别都有命中，或同一模式反复出现 → 需成轮次修。
- **Light**：少量命中，只改命中的。
- **None**：什么都不改，如实说。

修复原则：**默认是删**；只保留能指出真实状态、真实数据、真实操作的东西。每条命中记录 `规则 | 发现 | 已修 | 特意保留（原因）`。

**绝不能做**：删除真实按钮/链接/表单标签；删掉 `aria-label/alt/title`；编造数据来填满版面；以「简洁」为由删掉 P0/P1 信息；把品牌/主题的既定风格当 slop 清掉（记录下来让业主决定）。

### Step 5 · 任务化验收（别问「好不好看」）

- [ ] **5 秒测试**：给不熟悉的人看 5 秒——「这页是干什么的？最该先看什么？」答不对就回 Step 1/2。
- [ ] **3 次点击测试**：最高频任务从首页出发 ≤ 3 次点击；关键信息 ≤ 5 秒可找到。
- [ ] **灰度测试**：去色后层级仍成立。
- [ ] **真实内容**：没有 Lorem / 示例 A / 随机数；合计=分项；日期、状态自洽；无数据写「未填写」而非画假进度。
- [ ] **状态齐全**：空、加载、错误、禁用、hover、focus-visible、选中。
- [ ] **渲染回归**：390 / 768 / 1440 宽度截图无截断/溢出；`prefers-reduced-motion` 生效；控制台 0 报错。
- [ ] 每项修改都能追溯到规则编号（Apple 条款 或 U 编号）；整页复查一遍再交付。

---

## 三、冲突裁决（融合的关键）

1. **客户任务 > 一切**：Apple 的留白审美或去 AI 味的极简，若挡住高频任务，以任务为先。
2. **Apple 表层道具 vs 去 AI 味红线**：只有当道具承担**真实功能或平台环境**时才保留。
   - 例：macOS 窗口壳里的交通灯 → 保留；Web 后台里画的交通灯 → 删（无功能、纯模仿）。
   - 例：侧栏 / 浮动标签栏的玻璃材质 → 可留；内容卡片上的玻璃 → 删（U17 / 材质边界）。
   - 例：紫色渐变、光晕、渐变标题、彩色外发光 → 一律删。
3. **Apple 系统色 vs 每卡一色**：系统色是语义与交互工具，不是装饰轮换；每个卡片一个彩色图标方块 + 彩色标题属于 U29「无意义上色」，删。
4. **Apple 大标题/大留白 vs 运营后台的密度**：后台首屏优先把 P0 放进第一屏（U33）；留白用来分组，不用来撑海报感。
5. **去 AI 味精简 vs 必要信息**：只删装饰、冗余、重复和无人使用的信息；P0/P1、真实状态、法律与可访问性文本保留。
6. **先后顺序**：Step 1 的结构问题不能指望红线阶段修补——若红线修复累积成「需要新结构」，立刻停下回到 Step 1 重组。正向构建 → 负向审查 → 再正向修补。

---

## 四、交付报告格式

```markdown
## 一、任务与重组
- 角色 / 3 个高频任务 / 成功标准
- 内容 P0 / P1 / P2 表；保留 / 合并 / 下沉 / 删除 清单
- 新布局（灰度线框）

## 二、Apple 正向工法应用
- 字体 / 颜色 / 间距 / 圆角 / 阴影 / 材质边界 / 平台模式 / 动效 / 无障碍

## 三、去 AI 味红线审查
| 规则 | 发现 | 修复 | 特意保留（原因） |
|---|---|---|---|
| U11 装饰图标 | 5 处 | 删 4 处（列表与标题图标），保留工具栏图标 | 工具栏每个动作都有图标 |

## 四、任务化验收
- 5 秒测试 / 3 点击测试 / 灰度 / 状态 / 宽度截图 / 控制台

## 五、遗留任务（Task）
- [ ] 未验证的数据声明、需要产品确认的取舍
```

---

## 五、与其他 Skill 的协作

| 任务 | 搭配 |
|---|---|
| 深入无障碍审查 | `accessibility-engineering` |
| 图表审查（是否误导、配色） | `roast-my-chart` |
| 动效手感 / 页面转场 | `oil-motion-effect`、`genjutsu` |
| 后台表格 / 表单专项 | `no-slop-ui`、`refactoring-ui` |
| 设计系统 / 主题落地（工厂蓝灰钢、金融浅色） | `factory-theme` |
| 独立的去 AI 味深度审查 | `unslop`（整屏 redline）、`unslop-ui`（U1–U37 逐条）、`no-slop-ui`（审查清单） |
| 苹果平台原始细则 | `apple-design`、`apple-hig-designer`、`macos-design`、`apple-hig-macos` |

---

## 六、来源与致谢

本 Skill 是对以下公开 Skill 的**融合、交叉映射与再组织**，不是原文复制；各原始规则的署名与许可仍归原仓库：

- 正向（Apple HIG）：`dickwu/apple-design-skill`（MIT，tokens / web-build / 五镜头审查）、`axiaoge2/Apple-Hig-Designer`（MIT，HIG 规范与组件）、`ceorkm/macos-design-skill`（macOS 原生设计系统）、`ehmo/platform-design-skills`> macOS（MIT）。
- 负向（去 AI 味）：`felipebasurto/unslop-ui`（MIT，U1–U37 规则 + 文案写作规则）、`heydamir/unslop`（CC-BY-4.0，Damir Sokolovsky，signs / 九轮修法）、`LeoStehlik/no-slop-ui`（MIT，后台表格/表单审查清单）。
