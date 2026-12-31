# 页面蓝图与关键组件配方（项目实测版）

本文件记录在 LabEquip 项目中已落地并验证的布局 / 组件细节，作为“别重新踩坑”的参考。

## 1. 首页（浅色 Hero）

- 结构：`header` → 浅色 `.hero`（`#eef0f3` 或 `#f5f5f7`，`border-bottom: 1px solid var(--line)`）→ 白色「借用流程」→ `#f5f5f7` 精选设备 → 白色「可信信息 + 借用规则」→ footer。
- Hero：桌面两列（文案 42% / 浅色技术图 58%），标题 `clamp(44px, 5.6vw, 84px)`、字重 500–600、`letter-spacing: -.03em`、最多两行；一句说明；蓝色主按钮 `#0066cc` + 白底描边次按钮；下方一行 3 项事实（在册设备 / 当前可借 / 开放档期 14 天）。
- Hero 图片：浅色底技术示意图（浅底 `#eef0f3` + 深灰线条 + 淡蓝灰填充 + 蓝色状态点），或真实设备照片。**禁止黑底 Hero 与黑底图片面板。**
- 流程：真实序列 01/02/03，标题 21px，说明 15px，每步一句。
- 精选设备：一主三辅；主卡全宽 16:10 图片，侧卡 4:3 缩略图（136px × 102px）+ 两行信息；整卡 `<a>`，hover 只换下划线 / 边框。

## 2. 设备目录（紧凑清单，优于等权卡片墙）

- 页面白底，标题 + 右侧一行统计：`在册 10 台 · 可借 5 台 · 已借出 4 台 · 维护中 1 台`。
- 工具条粘在顶栏下：搜索框（`flex: 1 1 260px`，左侧搜索图标）、分类 `<select>`、位置 `<select>`、可借状态分段按钮（全部 / 可借 / 已借出 / 维护中）、清除筛选（有筛选时才显示）。
- 列表行网格（桌面）：
  `104px | minmax(0,1.5fr) | minmax(186px,.95fr) | minmax(138px,.7fr) | 108px | 132px`
  = 缩略图（92×69，圆角 10，浅底）| 设备名 + 型号 | 状态 + 最早可借 | 位置 | 资产编号铭牌 | 操作「查看并预约 ›」。
- 移动端（≤900px）行变三层：左 80×60 缩略图，右主区 + 状态 / 位置 / 铭牌堆叠，CTA 右上。
- 最早可借一律写绝对日期：`最早 1月2日 09:00`；不要只写「最早明天」。
- 首次进入展示 6 行骨架；空态 = 标题 + 一句说明 + 清除筛选按钮。

## 3. 详情页：布局与预约导轨

```css
.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(300px, .72fr);
  grid-template-areas:
    "head panel"
    "media panel"
    "body panel";
  column-gap: 44px;
  row-gap: 0;
  align-items: start;
}
.detail-head { grid-area: head; padding: 4px 0 20px; }
.detail-media { grid-area: media; aspect-ratio: 16 / 10; border-radius: 20px; background: #eef0f3; overflow: hidden; }
.detail-body { grid-area: body; }

/* 预约导轨：不是浮起白卡 */
.detail-grid .booking-panel {
  grid-area: panel;
  align-self: start;
  position: sticky;
  top: calc(56px + 20px);
  background: transparent;
  border: 0;
  border-left: 1px solid var(--line);
  border-radius: 0;
  padding: 2px 0 2px 28px;
  box-shadow: none;
}
```

面板内容：

1. 标题行：`预约借用`（20px / 500）+ 右侧 `.asset-plate`（SB-1001）。
2. `.booking-range`：相对定位，左侧竖线 `::before` + 每行 9px 圆点（起 / 止），行内：
   - 标签 `取用时间` / `归还时间`（13px，`--text-2`）
   - `.datetime-row`：`grid-template-columns: minmax(0,1fr) 104px; gap: 8px;` → 日期 `<input type="date">` + 时间 `<select>`（08:00–20:00，30 分钟步长）。
3. 校验行 `.slot-line`：成功绿色 / 冲突红色，含图标与「该时段可预约 · 共 9 小时」。
4. 主按钮 `.panel-submit` 全宽：`预约借用`。
5. 按钮下一行 12px 居中：`提交后由管理员审核`。

响应式：

- `≤ 900px`：网格变 `"head" "media" "panel" "body"`；面板恢复实体浅色卡片（`background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 18px 20px 20px;`），取消 sticky。
- `≤ 760px`：隐藏面板内提交按钮与辅助说明，显示底部粘性操作条 `.mobile-book-bar`（时间摘要 + 可预约 / 冲突原因 + 预约借用按钮），页面底部留 92–96px 防遮挡。

时间轴：

- 14 列网格，单元格 min-width 44px、min-height 84px；文字：`周一 / 12 / 可借`；状态：可借（绿）/ 已占用（灰）/ 维护（琥珀）/ 已过（灰）。
- 必须有文字图例（形状 + 文字），不能只有红绿。
- 点选可借日期回填 09:00–18:00；若选的是今天，开始时间取下一个可预约半小时并确保结束时间晚于开始。

## 4. 身份选择弹层（替代丑陋的“登录框”）

**必须先重置浏览器原生 dialog 样式**，否则出现黑框套白卡的「双层边框」：

```css
dialog.dialog:not(.drawer-dialog) {
  padding: 0;
  border: 0;
  background: transparent;
  max-width: none;
  max-height: none;
  overflow: visible;
  color: var(--text);
}
dialog::backdrop { background: rgba(15, 16, 18, .4); }
.dialog-card {
  width: min(520px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 26px 26px 22px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: 0 24px 64px -16px rgba(0, 0, 0, .22), 0 2px 6px rgba(0, 0, 0, .05);
}
.dialog-card.dialog-sm { width: min(440px, calc(100vw - 32px)); }
```

身份选项：

```html
<div class="identity-options">
  <button type="button" class="identity-option is-current" data-identity="lin" aria-pressed="true">
    <span class="identity-avatar" aria-hidden="true">林</span>
    <span class="identity-option-main">
      <span class="identity-option-title">
        <span class="identity-option-name">林晓</span>
        <span class="identity-option-role">借用人</span>
        <span class="identity-option-current">当前</span>
      </span>
      <span class="identity-option-desc">化学化工学院 · 可预约设备、查看我的借用</span>
    </span>
    <span class="identity-option-go" aria-hidden="true">›</span>
  </button>
</div>
```

- `.identity-option` 高 ≥ 76px，padding `13px 14px 13px 16px`，圆角 14px；hover `--surface-2`；当前身份 `--surface-2` + 加粗边。
- 关键：`.identity-option-main` 必须是 `display:flex; flex-direction:column; gap:4px;`，姓名 / 角色 / 说明分属独立的块或 flex 行，不能把姓名与说明都当 inline span 挤在一行。
- 底部：左侧 12px 提示（可在右上角随时切换身份 / 身份只保存在本机浏览器），右侧 `取消` 按钮；右上 44px 关闭按钮。
- 原生 `<dialog>` 自带焦点圈定与 Esc；关闭时手动把焦点还给触发按钮（`document.contains` 检查后 `.focus({preventScroll:true})`）。
- 面板后遮罩用纯色半透明深灰，不叠厚重 `backdrop-filter`；避免背景文字模糊一片。

## 5. 管理端待办与台账

- 顶部标题 + 右侧一行紧凑摘要（可借 / 已借出 / 维护中），下面只放「今日待办」面板。
- 待办面板白色圆角 14px，分组头浅灰底（`--surface-2`），组内每项 16–18px 竖向 padding，左侧：状态（图标 + 文字）+ 设备名 + 资产铭牌 + 两行说明（借用人 / 院系 / 时间 / 用途 / 逾期天数）；右侧按钮：`通过预约` / `拒绝预约` / `登记取用` / `登记归还`；拒绝弹窗里原因必填并就地报错。
- 台账：搜索、状态 `<select>`、结果计数；表格列顺序 `设备 | 资产编号 | 状态 | 位置 | 当前借用人 | 到期时间 | 操作`；行 hover 变浅灰，名称按钮可打开右侧设备抽屉；行内动作只有当前可用项（设为维护中 / 登记归还 / 结束维护）。
- ≤ 760px 表格转卡片：隐藏 `thead`（用视觉隐藏保留语义），`td` 通过 `data-label` 显示标签，设备名称独占一行。
- 所有危险 / 状态变更（设为维护中、结束维护、取消预约、重置演示数据）必须确认并说明影响；借用人取消预约用就地确认条，不弹窗套弹窗。

## 6. 关键修复记录（防止下一平台重蹈覆辙）

1. **不要自动深色**：`prefers-color-scheme` 不应用于整站自动切换；本产品默认始终浅色。
2. **不要黑底图片**：媒体容器 `background: #0c0d0f` 与 SVG 内黑底会让界面像“全黑系统”；一律浅底 `#eef0f3` + 深灰线条。
3. **原生 dialog 必须 reset**：否则浏览器默认边框会露出，和自定义卡片形成双框；所有 modal / 确认框 / 移动菜单统一修复。
4. **身份选项两行布局**：姓名 + 角色一行（角色用发丝线分隔），说明单独一行；不要把说明拼在姓名同一行。
5. **预约面板不要做成浮起白卡**：桌面用导轨（透明底、左侧发丝线、与标题顶部对齐）；移动端再回落到卡片 + 底部粘性条。
6. **日期不只用相对词**：目录里的最早可借时间写绝对日期（`最早 1月2日 09:00`），避免「明天」过时与歧义。
7. **移动菜单不要漏掉管理端**：非管理员也需要看到「管理端」入口，进入后展示身份门说明。
