# Factory Industrial Theme 2.0 · 交互与代码骨架

以下片段来自 LabEquip v2 的已验证实现（完整代码见仓库根目录 `app.js` / `styles.css`），可直接迁移到原生 JS、Vue 或 React。

---

## 1. 可下钻 KPI 读数卡

```js
// 生成：button 而不是 div，整格可点
function statCard({ key, bg, fg, iconName, label, value, unit, foot }) {
  return `<button type="button" class="stat-card" data-kpi="${key}"
      style="--kpi-color:${fg}" aria-label="${label}：点击查看">
    <span class="stat-top">
      <span class="stat-icon" style="background:${bg};color:${fg}">…icon…</span>
      <span class="stat-go">→</span>
    </span>
    <span class="stat-label">${label}</span>
    <span class="stat-value">${value}<small>${unit}</small></span>
    <span class="stat-foot">${foot}</span>
  </button>`;
}
```

```js
// 点击分发（事件委托）
const kpiMap = {
  total:       () => { filters.equipment = { q: '', category: '', status: '', cal: '' }; navigate('equipment'); },
  available:   () => { filters.equipment = { q: '', category: '', status: 'available', cal: '' }; navigate('equipment'); },
  borrowed:    () => { filters.borrow = { tab: 'active', q: '' }; navigate('borrow'); },
  maintenance: () => { filters.maintenance = { tab: 'ongoing' }; navigate('maintenance'); },
  calibration: () => { filters.equipment = { q: '', category: '', status: '', cal: 'attention' }; navigate('equipment'); },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-kpi]');
  if (el) kpiMap[el.dataset.kpi]?.();
});
```

要点：按钮默认样式需重置（`font:inherit; color:inherit; text-align:left; border:0; cursor:pointer`），hover 提亮底色 + 箭头右移变青，`focus-visible` 内缩 2px 青色描边；`.stats-grid` 用 `gap:1px; background:var(--line)` 做格间发丝线。

---

## 2. 图表 / 列表下钻（`data-goto` 参数化）

```html
<!-- 环形图图例 -->
<button class="legend-item" data-goto="equipment" data-category="分析仪器">…</button>
<!-- 区域条形 -->
<button class="bar-row bar-btn" data-goto="equipment" data-q="A栋 302 分析室">…</button>
<!-- 最近动态 -->
<button class="activity" data-goto="borrow" data-q="吴桐">…</button>
<!-- 待办提醒（无参数 = 清空该视图筛选） -->
<button class="reminder" data-goto="borrow" data-tab="overdue">…</button>
```

```js
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-goto]');
  if (!el) return;
  const ds = el.dataset;
  if (ds.goto === 'borrow') filters.borrow = { tab: ds.tab || 'all', q: ds.q || '' };
  else if (ds.goto === 'maintenance') filters.maintenance = { tab: ds.tab || 'all' };
  else if (ds.goto === 'equipment') {
    const hasFilter = ['category', 'status', 'cal', 'q'].some(k => ds[k] !== undefined);
    filters.equipment = hasFilter
      ? { q: ds.q || '', category: ds.category || '', status: ds.status || '', cal: ds.cal || '' }
      : { q: '', category: '', status: '', cal: '' };
  }
  navigate(ds.goto);
});
```

不要给 `<button>` 里嵌 `<div>`（不合规），内部一律用 `<span>` + `display:flex/block`。

---

## 3. 顶栏全局搜索 + `/` 快捷键

```html
<form class="global-search" id="globalSearchForm" role="search">
  <svg class="ic">…</svg>
  <input id="globalSearch" type="search" placeholder="搜索设备、编号、负责人…" autocomplete="off" />
  <kbd>/</kbd>
</form>
```

```js
form.addEventListener('submit', (e) => {
  e.preventDefault();
  filters.equipment = { q: input.value.trim(), category: '', status: '', cal: '' };
  navigate('equipment');
});

document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  if (typing || modalOpen || drawerOpen) return;
  e.preventDefault();
  input.focus(); input.select();
});
```

在 `renderAll()` 中同步输入框：非聚焦时 `input.value = view === 'equipment' ? filters.equipment.q : ''`。≤1024px 隐藏搜索框。

---

## 4. 设备详情抽屉

结构（原生 JS 版，模式可直接搬到 Vue / React 组件）：

```
.drawer-backdrop[data-show]
  └─ aside.drawer[role=dialog][aria-modal=true][tabindex=-1]
      ├─ header.drawer-head   → 位号 kicker / 名称 h3 / 徽章+分类+型号 / 关闭按钮
      ├─ div.drawer-body
      │   ├─ .drawer-alert(.soon|.overdue)  → 校准提醒横幅（可选）
      │   ├─ section 基本信息  → dl.kv-grid > .kv-item（dt 标签 / dd 值；.warn 红、.soon 琥珀，备注 .full）
      │   ├─ section 当前借用  → .borrow-now（头像 + 借用人 + 部门/日期 + 状态徽章）或 .drawer-empty
      │   └─ section 最近记录  → ol.timeline > li.timeline-item（.tl-dot 语义色 + .tl-kind 标签 + 日期 + 标题 + 描述，最多 6 条）
      └─ footer.drawer-foot   → 登记借用（仅空闲可用）/ 编辑档案 / 关闭
```

关键行为：
- 触发器：设备表格行 `<tr class="row-click" data-action="equipment-view" data-id="...">`、独立"眼睛"按钮、借还/维护表格中的设备名称 `.cell-link`。
- 打开：渲染 HTML → `body.classList.add('drawer-open')` → 下一帧加 `.show` → 焦点移到 `.drawer`。
- 关闭：`Esc`（优先关弹窗，再关抽屉）、点遮罩、关闭按钮；关闭时移除 `.show`，等 260ms 后再清空 DOM，避免打断动画。
- 抽屉底部操作先关闭抽屉再打开弹窗 / 表单；不直接修改数据。
- 样式：宽 `min(460px, 100vw)`，`transform: translateX(28px)` + `opacity:.6` → `.show` 后归位；`body.drawer-open { overflow: hidden; }`。

---

## 5. 校准快筛与筛选约定

```js
// 设备筛选对象统一四字段
filters.equipment = { q: '', category: '', status: '', cal: '' };

// cal === 'attention'：只保留 30 天内到期或已逾期的设备
if (f.cal === 'attention') {
  const c = calibrationInfo(e);
  if (!c || (c.level !== 'soon' && c.level !== 'overdue')) return false;
}
```

任何"重置 / 清空筛选"入口都要重置全部四个字段；有筛选生效时显示重置按钮与"筛选出 N / 总数 台"。

---

## 6. ECharts 工业主题

```js
echarts.registerTheme('industrial', {
  backgroundColor: 'transparent',
  color: ['#36c2ff', '#35d07f', '#ffb547', '#ff5d5d', '#a78bfa'],
  textStyle: { color: '#b9cddf' },
  categoryAxis: {
    axisLine: { lineStyle: { color: '#284355' } },
    axisTick: { show: false },
    axisLabel: { color: '#8fa4b5', fontSize: 13 },
    splitLine: { show: false }
  },
  valueAxis: {
    axisLine: { show: false },
    axisLabel: { color: '#8fa4b5', fontSize: 13 },
    splitLine: { lineStyle: { color: 'rgba(168,186,200,.08)' } }
  },
  legend: { textStyle: { color: '#b9cddf', fontSize: 12.5 } },
  tooltip: {
    backgroundColor: 'rgba(9,20,31,.96)',
    borderColor: '#31566d',
    textStyle: { color: '#f2f7fa' }
  }
});
const chart = echarts.init(el, 'industrial');
```

规则：一张图最多两条主序列；主序列 `#36c2ff` 实线，阈值用 `#ffb547` 虚线；控制在 2–3 个刻度内；所有容器必须有明确高度（大屏场景 `safeInit` + 空值保护 + 错误捕获）。

---

## 7. 危险动作确认

```js
openConfirm({
  title: '重置演示数据',
  message: '确定要将所有数据恢复为初始演示状态吗？<span class="confirm-sub">…</span>',
  confirmText: '确认重置',
  tone: 'danger',           // 红色实心按钮
  onConfirm: () => { /* 执行 */ }
});
```

- 危险动作永远不放在页面主按钮位置；主按钮只做"新增 / 登记"这类正向操作。
- 普通弹窗确认按钮用 `.btn.primary`（青底深字）；取消按钮 `.btn.ghost`。
