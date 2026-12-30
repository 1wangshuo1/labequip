---
name: factory-theme
description: 工厂工业主题（Factory Industrial Theme 2.0）——蓝灰钢质感 + 青色信号色的工厂 / 工业系统设计规范与落地指南。用于为工厂、车间、实验室、设备管理、MES / WMS / 能源 / 安环等工业系统设计或改版界面：后台管理平台、监控大屏、看板与数据页。包含完整 CSS Token、语义状态色、KPI 读数条、表格 / 表单 / 弹窗 / 抽屉 / 图表规范、可点击下钻与设备详情抽屉等交互模式，以及交付前审查清单。Use when building or restyling factory, industrial, manufacturing, lab-equipment or MES-style platforms, dashboards or admin consoles with the factory industrial theme.
metadata:
  version: "2.0"
  owner: 1wangshuo1
  updated: "2026-12-30"
---

# Factory Industrial Theme 2.0 · 工厂工业主题

一套已经过真实页面验证的工厂主题规范：**蓝灰钢质感画布 + 青色信号色 + 语义状态色**。
版本 2.0 修正了 1.0「过深、像纯换色」的问题：画布从近黑 `#071019` 抬升到蓝灰 `#102131`，并通过可下钻 KPI、全局搜索、设备详情抽屉、快速筛选等交互，让界面**美观且直观**。

> 参考实现（直接读代码 / 截图）：
> - 平台后台：`styles.css`、`app.js`、`index.html`（LabEquip 实验室设备管理平台）
> - 展示大屏：`factory-demo/line-monitor.html`
> - 截图：`ui-preview/industrial-v2/`、`factory-demo/shots/`
> - Token 文件：`references/tokens.css`；交互与代码骨架：`references/patterns.md`

---

## 1. 什么时候用

- **适用**：工厂 / 车间 / 实验室 / 设备管理 / 仓储 / 能源 / 安环等工业系统的**后台管理平台**、**监控大屏**、**数据看板**。
- **不适用**：偏消费级、营销落地页、电商导购等不需要"工业可信感"的界面。
- **形态区分**（不要混用）：
  - **后台平台**：响应式布局（侧栏 + 顶栏 + 内容区），通用 Token（本文件默认），可写、有表单与弹窗、有确认流程。
  - **监控大屏**：固定 1920×1080 画布等比缩放，深色画布 `#071019`，详见 `industrial-dashboard` Skill 与 `factory-demo/line-monitor.html`。
  - **现场单机操作屏（HMI / LCP）**：微拟物工业质感与安全联锁，交给 `industrial-local-control-panel`；控制类终端交给 `industrial-scada`。

---

## 2. 设计语言（方向 A · 蓝灰钢工业面板）

| 维度 | 规则 |
|---|---|
| 画布 | `#102131` 蓝灰渐变 + 顶部青色 / 薄荷微光 + 极细扫描线，**禁止再用近乎纯黑的 `#071019` 大面积铺底** |
| 面板 | `#172b3e → #13263a` 渐变、1px `#2b4a63` 描边、顶部 `rgba(255,255,255,.07)` 亮边、圆角 **8px** |
| 内嵌 | 输入框 / 表头 / 提醒卡 / 抽屉内卡块用 `#112233` |
| 主色 | 青蓝 `#36c2ff`（主数据、主操作、选中、活水流向）；**白字不能放亮青底上**，主按钮用青色底 + 深色字 `#04121c` |
| 语义色 | 绿 `#35d07f` 正常/运行/达标；琥珀 `#ffb547` 预警/待机/计划中；红 `#ff5d5d` 报警/故障/逾期；灰 `#708594` 离线/停用/未知；紫 `#a78bfa` 计划中；玫瑰 `#f472b6` 维修/安全防护 |
| 规则 | **颜色只表达一种语义**；红不用于普通按钮或装饰；状态不能只靠颜色，必须带文字（badge / 标签 / 图标） |
| 文字 | 三级：`#f2f7fa` 主文字与数值、`#b9cddf` 次要说明、`#9db6cb` 辅助元信息（`#88a3b9` 仅用于占位、单位、最弱提示）；不额外引入第四种灰 |
| 字体 | 中文 `"Microsoft YaHei" / "PingFang SC"` 系；数字、编号、日期用 `"Bahnschrift","DIN Alternate",Consolas` + `font-variant-numeric: tabular-nums` |
| 字号 | 页面标题 19–22、卡片标题 15、KPI 数值 28–48（响应式）、正文 13.5–14.5、辅助 12–13；数字比文字大一级 |
| 圆角 | 卡片 / 输入 / 按钮 / 提醒统一 8px；徽章 / 小标签 4–5px；弹窗 12px；不用 16px+ 的大圆角 SaaS 风 |
| 阴影 | 只用"顶部内高光 + 底部深投影"的收敛阴影；卡片默认轻阴影，抽屉 / 弹窗才用大投影 |
| 栅格 | 间距 8 / 10 / 12 / 14 / 16 / 18 / 20 / 22 / 24 / 32；卡片内边距 20×22 |

完整 CSS 变量见 `references/tokens.css`。

---

## 3. 组件规范

| 组件 | 关键规则 |
|---|---|
| **侧边栏** | 深蓝钢渐变 `#11273b → #0c1c2c` + 顶部青色微光；品牌标 = 半透明青底 + 青描边 + 青色图标；导航选中 = 左侧 3px 发光青色竖条 + 青色渐变底 + 1px 青描边；宽度 248px，≤1024 收起为抽屉 |
| **顶栏** | 半透明蓝灰毛玻璃 + 底部青色渐变发丝线；左侧页面标题 + 副标题；右侧日期芯片 + 每页**唯一主操作按钮**；中间可放全局搜索（`/` 聚焦，`<input type="search">` + kbd 提示） |
| **卡片 / 面板** | 渐变面板 + 1px 描边；`.card-title` 前统一加 3px 青色发光竖条；副标题用 `#9db6cb`；卡片头部左侧放标题、右侧放"查看全部 / 主操作" |
| **KPI 读数条** | 5 格合并成一个整体面板（`gap:1px` + 背景色作分隔线），**不要做成五张漂浮卡**；每格可点击（`<button data-kpi>`），hover 提亮底色、右上角箭头右移变青，点击跳转到对应视图并自动套用筛选；数值按语义着色（主数据青、空闲绿、在借薄荷、维修琥珀、提醒珊瑚红）；≤1279 变 3 列且末格跨 2 列，≤640 变 2 列 |
| **徽章 / 状态点** | 语义色 13–16% 透明底 + 亮色文字 + 30% 同色内描边 + 发光圆点（6px `box-shadow: 0 0 6px currentColor`）；圆角 5px |
| **按钮** | 主按钮：青底深字 + 微光，hover 提亮、按下内凹；次按钮：内嵌深色底 + 灰蓝描边，hover 青色描边；危险按钮只用于确认弹窗内的最终确认（红底深字）；小按钮 `.sm` 高 30px 左右；禁用态 opacity .45 |
| **表格** | 表头 `#112233` + 1px 上下描边，行分割线 `#203a50`、hover `rgba(60,200,255,.06)`；第一列主名称白色加粗 + 第二行编号/型号弱化；状态列用徽章；操作列右对齐图标按钮（查看 / 借用 / 编辑 / 删除，hover 分别青 / 青 / 灰蓝 / 红）；可点击整行进入详情（`tr.row-click`） |
| **表单 / 弹窗** | 输入框 `#112233` + `#2b4a63` 描边 + 8px 圆角；聚焦青色描边 + 3px 光环；错误输入红边 + 淡红底；弹窗 `#1d364d → #152b3f` 渐变、1px `#447295` 描边、12px 圆角；错误提示条为半透明红底 + 亮红字；底部按钮右对齐 |
| **设备详情抽屉** | 右侧滑出，宽 460px（移动端 100vw），背景 `#1f3a54 → #122538`，左侧 1px `#447295` 描边；头部青色微光 + 位号 / 名称 / 徽章；正文分「基本信息（KV 网格）」「当前借用」「最近记录（时间线）」；底部固定「登记借用 / 编辑档案 / 关闭」；Esc / 点击遮罩关闭；打开时锁定页面滚动 |
| **图表** | 背景透明，坐标轴 `#284355`，刻度文字 `#8fa4b5` 13px，网格 `rgba(168,186,200,.08)`；一图最多突出两条主序列；主序列 `#36c2ff`，阈值虚线 `#ffb547`；色板：青 / 绿 / 琥珀 / 紫 / 粉 / 灰 |
| **Toast / 空状态** | Toast 深色浮层 `#1f3a52`（或 `#132536`）+ 青色描边 + 语义图标色；空状态 60px 虚线图标框 + 标题 + 一句引导 + 明确操作按钮 |

---

## 4. 让界面"直观"的交互模式（2.0 新增）

1. **KPI 可下钻**：读数卡不是装饰，是可点击入口。
   - 设备总数 → 设备台账（清空筛选）
   - 空闲可用 → 设备台账 + 状态=空闲可用
   - 借出使用中 → 借还记录 + 借出中标签页
   - 维修保养中 → 维护保养 + 进行中标签页
   - 校准提醒 → 设备台账 + 校准状态=提醒（30 天内 / 已逾期）
2. **图表与列表可下钻**：环形图图例 → 设备台账按分类筛选；区域条形 → 设备台账按位置搜索；最近动态 → 借还记录按借用人搜索。可点击元素要有 hover 底色 / 下划线 / cursor 提示，并写明在卡片副标题里（"点击图例查看…"）。
3. **全局搜索**：顶栏常驻搜索框，输入设备名 / 编号 / 负责人 / 位置后回车 → 跳设备台账并套用关键词；键盘 `/` 聚焦；`Esc` 清空失焦；进入设备台账时搜索框值与当前 `q` 同步；≤1024 隐藏（避免顶栏拥挤）。
4. **设备详情抽屉**：整行或名称可点开，展示完整档案 + 校准提醒横幅 + 当前借用（头像、部门、应还日、状态徽章）+ 借用 / 归还 / 保养 / 校准 / 维修合并时间线（最多 6 条）；底部提供下一步动作，不把用户困在详情里。
5. **单一主操作**：每个视图只保留一个主按钮；仪表盘主按钮在顶栏，其余视图藏在卡片头部，非仪表盘页面隐藏顶栏主按钮。
6. **筛选可撤销**：任何筛选生效时显示"重置筛选 / 清空筛选"，并显示"筛选出 N / 总数 台"。
7. **危险动作二次确认**：删除、重置等用 `openConfirm` 弹窗，确认按钮为红色实心；普通保存 / 提交走青色主按钮。
8. **状态诚实**：离线显示"离线 / 通信中断 / 未接入"，不要伪装成 0 或正常；演示页面必须显著标注"离线演示 · 未接现场 I/O"。

代码骨架与事件分发写法见 `references/patterns.md`。

---

## 5. 动效与可访问性

- 过渡 150–250ms ease；抽屉 280ms `cubic-bezier(.22,1,.36,1)`；视图进入 340ms 上移 8px；条形图增长 700ms；仅点击 / 状态变化才动，装饰性动画一律不要。
- `prefers-reduced-motion: reduce` 时全局关闭动画与过渡；`focus-visible` 统一 2px 青色 outline；侧边栏深色底上的 outline 用更亮的 `#7fb0ff`。
- 深色对比度须 ≥ 4.5:1（本主题已验：ink 15.8、ink-2 8.5、muted 7.0、faint 5.4；对齐 `#36c2ff` 底必须配深色字，约 9.3:1）。
- 图标按钮必须有 `aria-label` / `title`；弹窗 `role="dialog" aria-modal="true"`；抽屉打开后焦点移入面板，Esc 可关闭；表单错误聚焦到第一个出错字段。
- 触控目标 ≥ 32px（主要按钮 38–42px）；表格横向滚动保留 `-webkit-overflow-scrolling: touch`。

---

## 6. 与其他 Skill 的协作

| 任务 | 先用 / 搭配 |
|---|---|
| 新界面方向探索、截图评审、方向对比 | `oil-ui`、`frontend-design` |
| 仪表盘信息层级、KPI / 图表 / 布局方法论 | `dashboard-design` |
| 工业监控大屏（1920×1080，Vue3 + ECharts 本地资源） | `industrial-dashboard` |
| SCADA 操作终端（SBO、Faceplate、告警生命周期、审计） | `industrial-scada` |
| 现场单机触控屏 / 微拟物物理面板 | `industrial-local-control-panel` |
| 动效手感、转场、微交互 | `oil-motion-effect` |
| 图表审查（是否误导、配色、图例） | `roast-my-chart` |
| 无障碍审查与 WCAG 2.2 AA 修复 | `accessibility-engineering`、`frontend-ui-engineering` |
| 强制检查表格 / 表单 / 缺失状态、去 AI 味 | `no-slop-ui`、`refactoring-ui` |
| 单色工业风（Nothing 风格）替代方向 | `nothing-design`（需显式点名） |

推荐工作流：
1. `oil-ui` / `dashboard-design` 定信息架构与页面层级 →
2. 套用本主题 Token 与组件规范实现 →
3. `oil-motion-effect` 打磨 2–3 处关键动效 →
4. `roast-my-chart` 审图表、`no-slop-ui` 审表格表单 →
5. `accessibility-engineering` 审无障碍 → 截图回归 → 交付。

---

## 7. 交付前检查清单

- [ ] 画布 / 面板 / 内嵌 / 描边使用 2.0 Token，未回退到近黑 `#071019` 大面积背景（大屏除外）
- [ ] 语义色未混用；状态均有文字，不只靠颜色
- [ ] 正文对比度 ≥ 4.5:1；白字没有放在亮青底上
- [ ] 每个视图只有一个主操作按钮
- [ ] KPI 下钻、图例 / 区域条 / 动态下钻、全局搜索、详情抽屉、校准筛选全部可用
- [ ] 1440 / 1024 / 390 三个宽度截图检查：无截断、无横向溢出、统计条在窄屏自动跨列
- [ ] 键盘 Tab 可见焦点；Esc 能关闭弹窗 / 抽屉；`prefers-reduced-motion` 生效
- [ ] 控制台 0 报错；新增 / 编辑 / 校验 / 取消 / 删除 / 筛选流程回归通过
- [ ] 空状态、Toast、确认弹窗样式一致
- [ ] 演示数据页面标注"离线演示"，说明未接真实 PLC / DCS / 后端

---

## 8. 主题变体 B：Finance Light（金融浅色）

除本文件的默认方向（A · 工业蓝灰钢深色）外，同一套 Skill 也沉淀了第二套主题语言 **Finance Light**：高保真桌面端金融仪表盘风，浅色低饱和、白色卡片 + 1px 细描边 + 柔和浅阴影、固定 8px 栅格、240px 侧栏三组彩色图标导航、余额总览 + 点阵迷你趋势图 + Tabs + 红/绿状态标签的账单卡片。

- 何时改用：财务 / 运营后台、需要"干净、可信、可落地"的浅色桌面端管理平台；对比展示时可与方向 A 并存。
- 完整 Token、组件规则与禁止项见 `references/finance-light.md`。
- 参考实现：`finance-demo/index.html`；截图：`finance-demo/shots/`。

## 9. 来源与致谢

本 Skill 是团队对以下公开方法论在「工厂主题」上的整合与再提炼（非原文复制）：
`frontend-design`（anthropics/skills）、`refactoring-ui`（edisonmbli/refactoring-ui-skill）、`dashboard-design`（abdiraimov-otabek/dashboard-design-skill）、`no-slop-ui`（LeoStehlik/no-slop-ui）、`oil-ui` / `oil-motion-effect`（oil-oil/oil-ui）、`industrial-dashboard` / `industrial-scada` / `industrial-local-control-panel`（Migeking/industrial-dashboard-studio）、`accessibility-engineering` / `frontend-ui-engineering`（addyosmani/agent-skills）、`roast-my-chart`（holtzy/dataviz-skills）、`nothing-design`（dominikmartn/nothing-design-skill）。
