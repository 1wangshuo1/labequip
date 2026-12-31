/* =========================================================
   LabEquip · 实验室设备管理平台
   纯前端实现（原生 JS，无外部依赖），数据保存在 localStorage
   ========================================================= */
(() => {
  'use strict';

  /* ========================================================
     一、常量
     ======================================================== */
  const STORAGE_KEY = 'lab-equip-mgmt-v1';

  const CATEGORIES = ['分析仪器', '通用设备', '计量器具', '计算机类', '安全防护', '其他'];
  const CATEGORY_COLORS = {
    '分析仪器': '#4F7FB8',
    '通用设备': '#3E9488',
    '计量器具': '#B58A4A',
    '计算机类': '#6A6FC0',
    '安全防护': '#B25E79',
    '其他': '#94A0B3',
  };

  const EQ_STATUS = {
    available: { label: '空闲可用', cls: 'ok' },
    borrowed: { label: '借出中', cls: 'info' },
    maintenance: { label: '维修保养', cls: 'warn' },
    retired: { label: '已停用', cls: 'muted' },
  };

  const MAINT_TYPES = ['校准', '保养', '维修'];
  const MAINT_TYPE_CLS = { '校准': 'info', '保养': 'teal', '维修': 'rose' };
  const MAINT_STATUS = {
    planned: { label: '计划中', cls: 'violet' },
    ongoing: { label: '进行中', cls: 'warn' },
    done: { label: '已完成', cls: 'ok' },
  };

  const VIEW_META = {
    dashboard: { title: '工作台', sub: '今日待办与设备状态' },
    stats: { title: '资产统计', sub: '资产总值、借还流转与设备分布' },
    equipment: { title: '设备台账', sub: '设备档案与当前状态' },
    borrow: { title: '借还记录', sub: '登记借用、归还与逾期跟踪' },
    maintenance: { title: '维护保养', sub: '校准、保养与维修工单' },
  };

  const DEPARTMENTS = ['化学化工学院', '生命科学学院', '材料学院', '环境学院', '物理学院', '信息中心'];
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  /* ========================================================
     二、通用工具
     ======================================================== */
  const pad2 = n => String(n).padStart(2, '0');
  const toISO = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayStr = () => toISO(new Date());

  function parseDate(s) {
    const [y, m, d] = String(s).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
  }
  function shiftDays(n, base) {
    const d = base ? parseDate(base) : new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return toISO(d);
  }
  function daysBetween(from, to) {
    return Math.round((parseDate(to) - parseDate(from)) / 86400000);
  }
  function formatTodayCN() {
    const n = new Date();
    return `${n.getFullYear()}年${n.getMonth() + 1}月${n.getDate()}日 · ${WEEKDAYS[n.getDay()]}`;
  }
  const shortDate = s => (s ? String(s).slice(5) : '—');

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ESC_MAP[c]);

  const fmtMoney = n => '¥' + Number(n || 0).toLocaleString('zh-CN');
  const fmtWan = n => {
    const v = Number(n || 0);
    return v >= 10000 ? `¥${(v / 10000).toFixed(1)} 万` : fmtMoney(v);
  };

  function uid(prefix, list) {
    const max = list.reduce((m, it) => {
      const n = parseInt(String(it.id).replace(/\D/g, ''), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    return `${prefix}-${max + 1}`;
  }

  function avatar(name, size = 34) {
    const s = String(name || '?').trim() || '?';
    const ch = Array.from(s)[0];
    let h = 0;
    for (const c of s) h = (h * 31 + c.codePointAt(0)) % 360;
    return `<span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px;background:hsl(${h} 48% 92%);color:hsl(${h} 42% 36%)">${esc(ch)}</span>`;
  }

  /* ========================================================
     三、内联 SVG 图标
     ======================================================== */
  const ICON_PATHS = {
    menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    dashboard: '<rect width="7" height="9" x="3" y="3" rx="1.5"/><rect width="7" height="5" x="14" y="3" rx="1.5"/><rect width="7" height="9" x="14" y="12" rx="1.5"/><rect width="7" height="5" x="3" y="16" rx="1.5"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    equipment: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
    borrow: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    maintenance: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.2A10.5 10.5 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    trendUp: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1 1 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  };

  function icon(name, size = 20) {
    const p = ICON_PATHS[name];
    if (!p) return '';
    return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  function hydrateIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach(el => {
      el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 20);
    });
  }

  /* ========================================================
     四、状态与数据
     ======================================================== */
  const state = {
    view: 'dashboard',
    equipment: [],
    borrows: [],
    maintenance: [],
    assetHidden: false,
    filters: {
      equipment: { q: '', category: '', status: '', cal: '' },
      borrow: { q: '', tab: 'all' },
      maintenance: { tab: 'all' },
    },
  };

  function seedData() {
    const day = n => shiftDays(n);

    const equipment = [
      { id: 'SB-1001', name: '高效液相色谱仪', category: '分析仪器', model: 'Agilent 1260 Infinity II', serial: 'DE-AG12-88421', location: 'A栋 302 分析室', owner: '张明远', status: 'available', purchaseDate: '2022-03-15', price: 428000, calibrationDue: day(12), note: '用于药物含量与有关物质分析，需定期更换泵头密封圈。' },
      { id: 'SB-1002', name: '气相色谱-质谱联用仪', category: '分析仪器', model: 'Shimadzu GCMS-QP2020 NX', serial: 'JP-2280-1077', location: 'A栋 302 分析室', owner: '张明远', status: 'borrowed', purchaseDate: '2021-09-08', price: 586000, calibrationDue: day(75), note: '用于挥发性有机物定性定量分析，需使用高纯氦气。' },
      { id: 'SB-1003', name: '电子分析天平', category: '计量器具', model: 'METTLER TOLEDO ME204', serial: 'CH-MT20-4410', location: 'B栋 210 计量室', owner: '周静', status: 'available', purchaseDate: '2023-05-22', price: 28600, calibrationDue: day(25), note: '精度 0.1 mg，称量前需预热 30 分钟。' },
      { id: 'SB-1004', name: '紫外可见分光光度计', category: '分析仪器', model: 'Shimadzu UV-2600i', serial: 'JP-UV26-3092', location: 'A栋 302 分析室', owner: '陈子昂', status: 'available', purchaseDate: '2022-11-03', price: 96500, calibrationDue: day(96), note: '' },
      { id: 'SB-1005', name: '台式高速冷冻离心机', category: '通用设备', model: 'Eppendorf 5424 R', serial: 'DE-EP54-88213', location: 'A栋 105 样本处理室', owner: '王雪', status: 'maintenance', purchaseDate: '2021-06-18', price: 63800, calibrationDue: day(40), note: '最高转速 21,130 rpm，需配套转子使用。' },
      { id: 'SB-1006', name: '超纯水系统', category: '通用设备', model: 'Millipore Milli-Q IQ 7000', serial: 'FR-MQ70-5521', location: 'A栋 105 样本处理室', owner: '王雪', status: 'available', purchaseDate: '2023-02-27', price: 88600, calibrationDue: day(150), note: '产水电阻率 18.2 MΩ·cm，需定期更换纯化柱。' },
      { id: 'SB-1007', name: '生物安全柜', category: '安全防护', model: 'Thermo 1300 Series A2', serial: 'US-TH13-20784', location: 'A栋 105 样本处理室', owner: '王雪', status: 'available', purchaseDate: '2020-12-10', price: 82000, calibrationDue: day(-4), note: 'II 级 A2 型，年度校准已到期，请尽快安排。' },
      { id: 'SB-1008', name: '二氧化碳培养箱', category: '通用设备', model: 'Thermo Heracell 150i', serial: 'US-HC15-66103', location: 'A栋 108 细胞培养室', owner: '刘洋', status: 'available', purchaseDate: '2022-07-19', price: 54000, calibrationDue: day(60), note: '每日检查 CO₂ 浓度与培养箱水位。' },
      { id: 'SB-1009', name: '倒置荧光显微镜', category: '分析仪器', model: 'Olympus IX73', serial: 'JP-IX73-11028', location: 'A栋 108 细胞培养室', owner: '刘洋', status: 'borrowed', purchaseDate: '2021-04-26', price: 218000, calibrationDue: day(110), note: '配 DP80 相机与 U-RFL-T 荧光光源。' },
      { id: 'SB-1010', name: '精密鼓风干燥箱', category: '通用设备', model: '上海一恒 DHG-9140A', serial: 'SH-YH91-33071', location: 'B栋 201 通用实验室', owner: '孙浩', status: 'available', purchaseDate: '2023-08-14', price: 8600, calibrationDue: day(180), note: '' },
      { id: 'SB-1011', name: '箱式电阻炉', category: '通用设备', model: '合肥科晶 KSL-1200X', serial: 'AH-KJ12-0908', location: 'B栋 201 通用实验室', owner: '孙浩', status: 'available', purchaseDate: '2023-03-30', price: 12800, calibrationDue: day(130), note: '最高温度 1200 ℃，使用后需自然降温至 200 ℃ 以下再开炉门。' },
      { id: 'SB-1012', name: '移液器套装', category: '计量器具', model: 'Eppendorf Research plus', serial: 'DE-EPRP-77310', location: 'B栋 210 计量室', owner: '周静', status: 'available', purchaseDate: '2024-01-12', price: 15600, calibrationDue: day(6), note: '含 0.5–10 μL、10–100 μL、100–1000 μL 三支。' },
      { id: 'SB-1013', name: '超低温冰箱', category: '通用设备', model: 'Thermo Forma 8600', serial: 'US-FM86-31027', location: 'A栋 105 样本处理室', owner: '王雪', status: 'available', purchaseDate: '2020-05-21', price: 112000, calibrationDue: day(55), note: '-86 ℃ 样本储存，取放样品请做好防护。' },
      { id: 'SB-1014', name: '服务器机柜', category: '计算机类', model: 'Dell PowerEdge R750', serial: 'CN-PE75-44210', location: 'C栋 401 机房', owner: '林可', status: 'available', purchaseDate: '2023-10-09', price: 76000, calibrationDue: '', note: '实验室数据存储与计算节点，配备 UPS 供电。' },
      { id: 'SB-1015', name: '图形工作站', category: '计算机类', model: 'Dell Precision 7960', serial: 'CN-PR79-20817', location: 'C栋 401 机房', owner: '林可', status: 'borrowed', purchaseDate: '2024-04-02', price: 39800, calibrationDue: '', note: '用于显微图像三维重建与数据分析。' },
      { id: 'SB-1016', name: '紧急喷淋洗眼器', category: '安全防护', model: '博化 BH-6612', serial: 'ZJ-BH66-1288', location: 'C栋 102 安全器材库', owner: '郑海', status: 'available', purchaseDate: '2022-05-16', price: 6800, calibrationDue: day(45), note: '每周放水检查一次，确保出水通畅。' },
      { id: 'SB-1017', name: '数显恒温水浴锅', category: '通用设备', model: '上海精宏 DK-S24', serial: 'SH-JH24-0567', location: 'B栋 201 通用实验室', owner: '孙浩', status: 'retired', purchaseDate: '2015-04-20', price: 3200, calibrationDue: '', note: '已达使用年限，控温异常，已申请报废并停用。' },
    ];

    const borrows = [
      { id: 'BR-3001', equipmentId: 'SB-1002', borrower: '李思雨', department: '化学化工学院', borrowDate: day(-5), dueDate: day(3), returnDate: null, note: '用于环境水样中挥发性有机物检测。' },
      { id: 'BR-3002', equipmentId: 'SB-1009', borrower: '赵一鸣', department: '生命科学学院', borrowDate: day(-9), dueDate: day(-2), returnDate: null, note: '细胞转染效率观察。' },
      { id: 'BR-3003', equipmentId: 'SB-1015', borrower: '吴桐', department: '信息中心', borrowDate: day(-1), dueDate: day(6), returnDate: null, note: '显微图像三维重建计算。' },
      { id: 'BR-3004', equipmentId: 'SB-1003', borrower: '何佳', department: '材料学院', borrowDate: day(-12), dueDate: day(-5), returnDate: day(-6), note: '' },
      { id: 'BR-3008', equipmentId: 'SB-1006', borrower: '高远', department: '生命科学学院', borrowDate: day(-40), dueDate: day(-33), returnDate: day(-34), note: '' },
      { id: 'BR-3005', equipmentId: 'SB-1010', borrower: '郑凯', department: '环境学院', borrowDate: day(-20), dueDate: day(-13), returnDate: day(-13), note: '' },
      { id: 'BR-3006', equipmentId: 'SB-1004', borrower: '马晓', department: '化学化工学院', borrowDate: day(-15), dueDate: day(-8), returnDate: day(-9), note: '' },
      { id: 'BR-3007', equipmentId: 'SB-1012', borrower: '何佳', department: '材料学院', borrowDate: day(-30), dueDate: day(-23), returnDate: day(-22), note: '' },
    ];

    const maintenance = [
      { id: 'MT-2001', equipmentId: 'SB-1005', type: '维修', date: day(-2), status: 'ongoing', technician: '王建国', cost: 0, note: '离心机运行异响并伴随震动，初步判断为驱动轴承磨损，等待配件到货后更换。', completedDate: '' },
      { id: 'MT-2002', equipmentId: 'SB-1001', type: '保养', date: day(-25), status: 'done', technician: '王建国', cost: 1800, note: '更换泵头密封圈与在线过滤器，完成流路清洗及压力测试。', completedDate: day(-24) },
      { id: 'MT-2003', equipmentId: 'SB-1008', type: '校准', date: day(9), status: 'planned', technician: '市计量检定院', cost: 1500, note: '年度温度与 CO₂ 浓度校准，需提前清空培养箱并断电。', completedDate: '' },
      { id: 'MT-2004', equipmentId: 'SB-1003', type: '保养', date: day(-60), status: 'done', technician: '周静', cost: 450, note: '内部除尘、水平调整及称量重复性核查，结果合格。', completedDate: day(-60) },
      { id: 'MT-2005', equipmentId: 'SB-1013', type: '保养', date: day(20), status: 'planned', technician: '王建国', cost: 900, note: '冷凝器除尘，检查压缩机运行状态与门封条密封性。', completedDate: '' },
    ];

    return { equipment, borrows, maintenance };
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        equipment: state.equipment,
        borrows: state.borrows,
        maintenance: state.maintenance,
      }));
    } catch (e) { /* 存储不可用时静默降级为内存模式 */ }
  }

  function hydrate() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { data = null; }
    if (data && Array.isArray(data.equipment) && Array.isArray(data.borrows) && Array.isArray(data.maintenance)) {
      state.equipment = data.equipment;
      state.borrows = data.borrows;
      state.maintenance = data.maintenance;
    } else {
      Object.assign(state, seedData());
      persist();
    }
  }

  /* ========================================================
     五、业务派生
     ======================================================== */
  const eqById = id => state.equipment.find(e => e.id === id);
  const eqName = id => {
    const e = eqById(id);
    return e ? e.name : '未知设备';
  };

  function borrowInfo(b) {
    if (b.returnDate) return { key: 'returned', label: '已归还', cls: 'ok' };
    const diff = daysBetween(todayStr(), b.dueDate);
    if (diff < 0) return { key: 'overdue', label: `逾期 ${-diff} 天`, cls: 'danger' };
    if (diff === 0) return { key: 'active', label: '今日到期', cls: 'warn' };
    return { key: 'active', label: '借出中', cls: 'info' };
  }

  function calibrationInfo(eq) {
    if (!eq.calibrationDue || eq.status === 'retired') return null;
    const diff = daysBetween(todayStr(), eq.calibrationDue);
    if (diff < 0) return { level: 'overdue', diff, label: `已逾期 ${-diff} 天` };
    if (diff === 0) return { level: 'soon', diff, label: '今日到期' };
    if (diff <= 30) return { level: 'soon', diff, label: `${diff} 天后到期` };
    return { level: 'ok', diff, label: '' };
  }

  const MAINT_ORDER = { ongoing: 0, planned: 1, done: 2 };
  function sortMaintenance(list) {
    return [...list].sort((a, b) => {
      const oa = MAINT_ORDER[a.status] ?? 9;
      const ob = MAINT_ORDER[b.status] ?? 9;
      if (oa !== ob) return oa - ob;
      if (a.status === 'done') {
        return String(b.completedDate || b.date).localeCompare(String(a.completedDate || a.date));
      }
      return String(a.date).localeCompare(String(b.date));
    });
  }

  function activeBorrowOf(equipmentId) {
    return state.borrows.find(b => b.equipmentId === equipmentId && !b.returnDate);
  }
  function ongoingMaintOf(equipmentId) {
    return state.maintenance.find(m => m.equipmentId === equipmentId && m.status === 'ongoing');
  }

  /* ========================================================
     六、Toast
     ======================================================== */
  function toast(message, type = 'success') {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const iconName = { success: 'checkCircle', info: 'info', warn: 'alert', error: 'alert' }[type] || 'checkCircle';
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `${icon(iconName, 17)}<span>${esc(message)}</span>`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  /* ========================================================
     七、Modal 系统
     ======================================================== */
  const modalRoot = document.getElementById('modalRoot');
  let modalOpen = false;

  function openModal({ title, subtitle = '', body = '', foot = '', size = 'md', onSubmit, onMount, backdropClose = true }) {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-backdrop>
        <div class="modal modal-${size}" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <form id="modalForm" novalidate autocomplete="off">
            <div class="modal-head">
              <div>
                <h3 id="modalTitle">${esc(title)}</h3>
                ${subtitle ? `<p>${subtitle}</p>` : ''}
              </div>
              <button type="button" class="icon-btn" data-close aria-label="关闭">${icon('x', 18)}</button>
            </div>
            <div class="modal-body">${body}</div>
            <div class="modal-foot">${foot}</div>
          </form>
        </div>
      </div>`;

    const backdrop = modalRoot.firstElementChild;
    const form = backdrop.querySelector('#modalForm');
    document.body.classList.add('modal-open');
    modalOpen = true;
    requestAnimationFrame(() => backdrop.classList.add('show'));

    backdrop.addEventListener('mousedown', e => {
      if (e.target === backdrop && backdropClose) closeModal();
    });
    backdrop.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', closeModal));
    form.addEventListener('input', e => {
      if (e.target && e.target.classList) e.target.classList.remove('invalid');
    });

    // 不依赖原生表单提交（部分内嵌预览沙箱会拦截），统一由按钮点击 / 回车触发
    const submitForm = () => {
      const data = Object.fromEntries(new FormData(form).entries());
      const keepOpen = onSubmit ? onSubmit(data, form) === false : false;
      if (!keepOpen) closeModal();
    };
    form.addEventListener('submit', e => { e.preventDefault(); submitForm(); });
    backdrop.querySelectorAll('[data-submit]').forEach(btn => btn.addEventListener('click', submitForm));
    form.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target) return;
      const t = e.target;
      if (t.tagName === 'INPUT' && t.type !== 'checkbox' && t.type !== 'radio' && t.type !== 'submit') {
        e.preventDefault();
        submitForm();
      }
    });

    if (onMount) onMount(backdrop, form);

    setTimeout(() => {
      if (!modalOpen) return;
      const target = backdrop.querySelector('[autofocus]') ||
        backdrop.querySelector('.modal-body input:not([type=radio]):not([disabled]), .modal-body select:not([disabled]), .modal-body textarea');
      if (target) target.focus({ preventScroll: true });
    }, 80);
  }

  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    document.body.classList.remove('modal-open');
    const backdrop = modalRoot.querySelector('.modal-backdrop');
    if (!backdrop) { modalRoot.innerHTML = ''; return; }
    backdrop.classList.remove('show');
    setTimeout(() => { if (!modalOpen) modalRoot.innerHTML = ''; }, 230);
  }

  /** 在表单中显示错误，并高亮对应字段 */
  function formError(form, msg, fieldName) {
    const box = form.querySelector('.form-error');
    if (box) {
      box.innerHTML = `${icon('alert', 16)}<span>${esc(msg)}</span>`;
      box.classList.add('show');
    }
    form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
    if (fieldName) {
      const field = form.elements[fieldName];
      if (field && field.focus) {
        field.focus();
        if (field.classList) field.classList.add('invalid');
      }
    }
    return false;
  }

  /** 确认弹窗（message 可包含受信任的 HTML 片段） */
  function openConfirm({ title, message, confirmText = '确认', cancelText = '取消', tone = 'primary', onConfirm }) {
    openModal({
      title,
      size: 'sm',
      body: `<div class="form-error" role="alert"></div><p class="confirm-text">${message}</p>`,
      foot: `<button type="button" class="btn ghost" data-close autofocus>${esc(cancelText)}</button><button type="button" data-submit class="btn ${tone === 'danger' ? 'danger' : 'primary'}">${esc(confirmText)}</button>`,
      onSubmit() {
        if (onConfirm) onConfirm();
        return true;
      },
    });
  }

  /* ========================================================
     七·补、设备详情抽屉（右侧滑出）
     ======================================================== */
  const drawerRoot = document.getElementById('drawerRoot');
  let drawerOpen = false;

  function closeDrawer() {
    if (!drawerOpen || !drawerRoot) return;
    drawerOpen = false;
    document.body.classList.remove('drawer-open');
    const bd = drawerRoot.querySelector('.drawer-backdrop');
    if (!bd) { drawerRoot.innerHTML = ''; return; }
    bd.classList.remove('show');
    setTimeout(() => { if (!drawerOpen) drawerRoot.innerHTML = ''; }, 260);
  }

  function drawerTimeline(eq) {
    const events = [];
    state.borrows.filter(b => b.equipmentId === eq.id).forEach(b => {
      events.push({
        date: b.borrowDate, kind: '借用', cls: 'info',
        title: `${b.borrower} 借用${b.department ? ` · ${b.department}` : ''}`,
        desc: `借出 ${b.borrowDate} · 应还 ${b.dueDate}${b.returnDate ? ` · 已归还` : ''}`,
      });
      if (b.returnDate) events.push({
        date: b.returnDate, kind: '归还', cls: 'ok',
        title: `${b.borrower} 归还设备`, desc: `实际归还 ${b.returnDate}`,
      });
    });
    state.maintenance.filter(m => m.equipmentId === eq.id).forEach(m => {
      const st = MAINT_STATUS[m.status] || MAINT_STATUS.planned;
      events.push({
        date: m.completedDate || m.date, kind: m.type, cls: MAINT_TYPE_CLS[m.type] || 'info',
        title: `${m.type} · ${st.label}`,
        desc: `${m.date}${m.completedDate ? ` → ${m.completedDate}` : ''} · ${m.technician || '未指派人员'}${m.cost ? ` · ${fmtMoney(m.cost)}` : ''}`,
      });
    });
    events.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (!events.length) return '<p class="drawer-empty">这台设备还没有借用或维护记录。</p>';
    return `<ol class="timeline">${events.slice(0, 6).map(ev => `
      <li class="timeline-item">
        <span class="tl-dot ${ev.cls}"></span>
        <div class="tl-main">
          <div class="tl-top"><span class="tl-kind ${ev.cls}">${esc(ev.kind)}</span><span class="tl-date mono">${esc(ev.date)}</span></div>
          <div class="tl-title">${esc(ev.title)}</div>
          <div class="tl-desc">${esc(ev.desc)}</div>
        </div>
      </li>`).join('')}</ol>`;
  }

  function openEquipmentDrawer(id) {
    if (!drawerRoot) return;
    const e = eqById(id);
    if (!e) { toast('设备不存在或已被删除', 'warn'); return; }
    const st = EQ_STATUS[e.status] || EQ_STATUS.available;
    const cal = calibrationInfo(e);
    const catColor = CATEGORY_COLORS[e.category] || CATEGORY_COLORS['其他'];
    const active = activeBorrowOf(e.id);
    const calWarn = !!(cal && cal.level !== 'ok');
    const calText = e.calibrationDue ? `${e.calibrationDue}${calWarn ? `（${cal.label}）` : ''}` : '无需校准 / 未设置';
    const kv = (label, value, cls = '') => `<div class="kv-item${cls ? ' ' + cls : ''}"><dt>${label}</dt><dd>${value}</dd></div>`;
    const borrowHTML = active
      ? `<div class="borrow-now">
           ${avatar(active.borrower, 36)}
           <div class="borrow-info"><b>${esc(active.borrower)} 正在使用</b><span>${esc(active.department || '未填写部门')} · 借出 ${esc(active.borrowDate)} · 应还 ${esc(active.dueDate)}</span></div>
           <span class="badge ${borrowInfo(active).cls}"><i class="dot"></i>${esc(borrowInfo(active).label)}</span>
         </div>`
      : `<p class="drawer-empty">${e.status === 'available' ? '当前未被借用，可登记借用。' : e.status === 'maintenance' ? '设备正在维修保养中，暂不可借用。' : '设备已停用，不参与借用。'}</p>`;
    const actions = [
      e.status === 'available' ? `<button type="button" class="btn primary sm" data-action="drawer-borrow" data-id="${esc(e.id)}">${icon('borrow', 15)}<span>登记借用</span></button>` : '',
      `<button type="button" class="btn ghost sm" data-action="drawer-edit" data-id="${esc(e.id)}">${icon('edit', 15)}<span>编辑档案</span></button>`,
      `<button type="button" class="btn ghost sm" data-drawer-close>关闭</button>`,
    ].join('');

    drawerRoot.innerHTML = `
      <div class="drawer-backdrop" data-drawer-backdrop>
        <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle" tabindex="-1">
          <header class="drawer-head">
            <div class="drawer-head-main">
              <span class="drawer-kicker mono">设备档案 · ${esc(e.id)}</span>
              <h3 id="drawerTitle">${esc(e.name)}</h3>
              <div class="drawer-tags">
                ${statusBadge(st.cls, st.label)}
                <span class="cat-tag"><i style="background:${catColor}"></i>${esc(e.category)}</span>
                ${e.model ? `<span class="drawer-model mono">${esc(e.model)}</span>` : ''}
              </div>
            </div>
            <button type="button" class="icon-btn" data-drawer-close aria-label="关闭设备详情">${icon('x', 18)}</button>
          </header>
          <div class="drawer-body">
            ${calWarn ? `<div class="drawer-alert ${cal.level}">${icon('clock', 16)}<span>校准提醒：${esc(cal.label)}（到期日 ${esc(e.calibrationDue)}）</span></div>` : ''}
            <section class="drawer-sec">
              <h4>基本信息</h4>
              <dl class="kv-grid">
                ${kv('存放位置', esc(e.location || '—'))}
                ${kv('负责人', esc(e.owner || '—'))}
                ${kv('出厂编号', `<span class="mono">${esc(e.serial || '—')}</span>`)}
                ${kv('购置日期', esc(e.purchaseDate || '—'))}
                ${kv('购置金额', e.price ? fmtMoney(e.price) : '—')}
                ${kv('校准到期', esc(calText), cal && cal.level === 'overdue' ? 'warn' : calWarn ? 'soon' : '')}
                ${e.note ? kv('备注', esc(e.note), 'full') : ''}
              </dl>
            </section>
            <section class="drawer-sec">
              <h4>当前借用</h4>
              ${borrowHTML}
            </section>
            <section class="drawer-sec">
              <h4>最近记录 <span class="drawer-count">${state.borrows.filter(b => b.equipmentId === e.id).length} 条借用 · ${state.maintenance.filter(m => m.equipmentId === e.id).length} 条维护</span></h4>
              ${drawerTimeline(e)}
            </section>
          </div>
          <footer class="drawer-foot">${actions}</footer>
        </aside>
      </div>`;
    const bd = drawerRoot.querySelector('.drawer-backdrop');
    document.body.classList.add('drawer-open');
    drawerOpen = true;
    requestAnimationFrame(() => bd.classList.add('show'));
    const panel = bd.querySelector('.drawer');
    if (panel) panel.focus({ preventScroll: true });
    bd.addEventListener('mousedown', (ev) => { if (ev.target === bd) closeDrawer(); });
    bd.querySelectorAll('[data-drawer-close]').forEach((b) => b.addEventListener('click', closeDrawer));
  }

  /* ========================================================
     八、通用片段
     ======================================================== */
  function emptyState({ iconName = 'inbox', title, desc = '', action = '' }) {
    return `<div class="empty">
      <div class="empty-icon">${icon(iconName, 26)}</div>
      <h3>${esc(title)}</h3>
      ${desc ? `<p>${esc(desc)}</p>` : ''}
      ${action}
    </div>`;
  }

  function statusBadge(cls, label) {
    return `<span class="badge ${cls}"><i class="dot"></i>${esc(label)}</span>`;
  }

  /* ========================================================
     九、渲染 · 导航与路由
     ======================================================== */
  function renderNav() {
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });
    const overdue = state.borrows.filter(b => borrowInfo(b).key === 'overdue').length;
    const activeBorrows = state.borrows.filter(b => !b.returnDate).length;
    const ongoing = state.maintenance.filter(m => m.status === 'ongoing').length;

    document.getElementById('navCountEquipment').textContent = state.equipment.length;
    const bCount = document.getElementById('navCountBorrow');
    bCount.textContent = activeBorrows || '';
    bCount.classList.toggle('warn', overdue > 0);
    document.getElementById('navCountMaintenance').textContent = ongoing || '';
  }

  function renderAll() {
    renderNav();
    const todayLabel = document.getElementById('todayLabel');
    if (todayLabel) todayLabel.textContent = formatTodayCN();
    const meta = VIEW_META[state.view] || VIEW_META.dashboard;
    document.getElementById('pageTitle').textContent = meta.title;
    document.getElementById('pageSubtitle').textContent = meta.sub;
    document.title = `${meta.title} · LabEquip 实验室设备管理`;

    document.querySelectorAll('.view').forEach(v => {
      v.classList.toggle('active', v.id === `view-${state.view}`);
    });
    document.body.dataset.view = state.view;
    const gsInput = document.getElementById('globalSearch');
    if (gsInput && document.activeElement !== gsInput) {
      gsInput.value = state.view === 'equipment' ? (state.filters.equipment.q || '') : '';
    }

    if (state.view === 'dashboard') renderDashboard();
    else if (state.view === 'stats') renderStats();
    else if (state.view === 'equipment') renderEquipment();
    else if (state.view === 'borrow') renderBorrow();
    else if (state.view === 'maintenance') renderMaintenance();
  }

  function viewFromHash() {
    const m = location.hash.match(/^#\/([a-z]+)/);
    return m && VIEW_META[m[1]] ? m[1] : 'dashboard';
  }

  function navigate(view) {
    if (!VIEW_META[view]) view = 'dashboard';
    closeSidebar();
    const target = `#/${view}`;
    if (location.hash === target) {
      state.view = view;
      renderAll();
    } else {
      location.hash = target;
    }
    window.scrollTo({ top: 0 });
  }

  /* ========================================================
     十、渲染 · 工作台
     ======================================================== */
  function donutSVG(data, total) {
    const r = 54, cx = 70, cy = 70, C = 2 * Math.PI * r;
    let acc = 0;
    const circles = data.map(d => {
      const len = total ? (d.value / total) * C : 0;
      const gap = data.length > 1 ? Math.min(4, len * 0.35) : 0;
      const dash = Math.max(len - gap, 0.6);
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${d.color}" stroke-width="15" stroke-dasharray="${dash.toFixed(2)} ${(C - dash).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}"/>`;
      acc += len;
      return seg;
    }).join('');
    return `<svg viewBox="0 0 140 140" role="img" aria-label="设备分类分布环形图">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EEF1F5" stroke-width="15"/>
      <g transform="rotate(-90 ${cx} ${cy})">${circles}</g>
    </svg>`;
  }

  /* 点阵迷你趋势图：点 5px + 间距 3px = 8px 栅格节距；values 为每列亮起的点数（0–rows） */
  function renderDots(el, values, rows = 5) {
    if (!el) return;
    el.style.gridTemplateColumns = `repeat(${values.length}, 5px)`;
    let html = '';
    for (const v of values) {
      for (let r = 0; r < rows; r++) html += `<i${r >= rows - v ? ' class="on"' : ''}></i>`;
    }
    el.innerHTML = html;
  }

  /** 待办队列：每条包含真实状态、对象、依据和下一步动作 */
  function buildReminders() {
    const today = todayStr();
    const items = [];

    // 1. 逾期未还
    state.borrows.filter(b => borrowInfo(b).key === 'overdue').forEach(b => {
      const diff = daysBetween(today, b.dueDate);
      items.push({
        rank: 1, tag: '逾期未还', tagCls: 'bad', action: 'return', borrowId: b.id, eqId: b.equipmentId,
        title: `${eqName(b.equipmentId)} · ${b.borrower}`,
        desc: `应还 ${b.dueDate}，已逾期 ${-diff} 天${b.department ? ` · ${b.department}` : ''}`,
      });
    });

    // 2. 校准到期
    state.equipment.forEach(e => {
      const c = calibrationInfo(e);
      if (!c) return;
      if (c.level === 'overdue') {
        items.push({
          rank: 2, tag: '校准逾期', tagCls: 'bad', action: 'view-equipment', eqId: e.id,
          title: e.name,
          desc: `${e.location || '未填写位置'} · ${e.calibrationDue} 到期，已逾期 ${-c.diff} 天`,
        });
      } else if (c.level === 'soon') {
        items.push({
          rank: 4, tag: '校准临期', tagCls: 'warn', action: 'view-equipment', eqId: e.id,
          title: e.name,
          desc: `${e.location || '未填写位置'} · ${c.diff === 0 ? '今天到期' : `${c.diff} 天后到期`}（${e.calibrationDue}）`,
        });
      }
    });

    // 3. 维护任务
    state.maintenance.forEach(m => {
      if (m.status === 'ongoing') {
        items.push({
          rank: 6, tag: `${m.type}进行中`, tagCls: 'info', action: 'view-maint', tab: 'ongoing',
          title: `${eqName(m.equipmentId)} · ${m.type}`,
          desc: `${m.technician || '未指派人员'} · 自 ${m.date} 开始`,
        });
      } else if (m.status === 'planned') {
        const diff = daysBetween(today, m.date);
        if (diff < 0) {
          items.push({
            rank: 3, tag: '计划超期', tagCls: 'bad', action: 'view-maint', tab: 'planned',
            title: `${eqName(m.equipmentId)} · ${m.type}`,
            desc: `计划 ${m.date}，已超过 ${-diff} 天尚未开始`,
          });
        } else if (diff <= 14) {
          items.push({
            rank: 5, tag: '计划临近', tagCls: 'info', action: 'view-maint', tab: 'planned',
            title: `${eqName(m.equipmentId)} · ${m.type}`,
            desc: `${m.technician || '未指派人员'} · 计划 ${m.date}（${diff === 0 ? '今天' : `${diff} 天后`}）`,
          });
        }
      }
    });

    return items.sort((a, b) => a.rank - b.rank);
  }

  function renderDashboard() {
    const el = document.getElementById('view-dashboard');
    const eq = state.equipment;

    const total = eq.length;
    const available = eq.filter(e => e.status === 'available').length;
    const borrowed = eq.filter(e => e.status === 'borrowed').length;
    const maintenance = eq.filter(e => e.status === 'maintenance').length;

    const reminders = buildReminders();
    const overdueTasks = reminders.filter(it => it.tagCls === 'bad').length;

    /* 设备清单：按“需关注程度”排序——逾期借用 > 维修中 > 空闲但校准异常 > 正常借出 > 正常空闲 > 停用；同档按校准到期升序 */
    const activeBorrowOfId = (id) => state.borrows.find(b => b.equipmentId === id && !b.returnDate);
    const overdueBorrowOfId = (id) => state.borrows.find(b => b.equipmentId === id && !b.returnDate && borrowInfo(b).key === 'overdue');
    function attentionRank(e) {
      const c = calibrationInfo(e);
      if (e.status === 'borrowed' && overdueBorrowOfId(e.id)) return 1;
      if (e.status === 'maintenance') return 2;
      if (e.status === 'available' && c && c.level !== 'ok') return 3;
      if (e.status === 'borrowed') return 4;
      if (e.status === 'available') return 5;
      return 6;
    }
    const calTs = (e) => (e.calibrationDue ? String(e.calibrationDue) : '9999-99-99');
    const ordered = [...eq].sort((a, b) => attentionRank(a) - attentionRank(b) || calTs(a).localeCompare(calTs(b)) || a.id.localeCompare(b.id));

    function statusCell(e) {
      const st = EQ_STATUS[e.status] || EQ_STATUS.available;
      return statusBadge(st.cls, st.label);
    }
    function calCell(e) {
      if (!e.calibrationDue) return '<span class="muted">—</span>';
      const c = calibrationInfo(e);
      if (c && c.level === 'overdue') return `<div class="cal-date">${esc(e.calibrationDue)}</div><div class="cal-note overdue">${esc(c.label)}</div>`;
      if (c && c.level === 'soon') return `<div class="cal-date">${esc(e.calibrationDue)}</div><div class="cal-note soon">${esc(c.label)}</div>`;
      return `<div class="cal-date">${esc(e.calibrationDue)}</div>`;
    }
    function occCell(e) {
      const ab = activeBorrowOfId(e.id);
      if (ab) {
        const info = borrowInfo(ab);
        const over = info.key === 'overdue';
        return `<div class="cell-title">${esc(ab.borrower)}</div><div class="cell-sub">应还 ${esc(ab.dueDate)}${over ? ` · <span class="text-danger fw-600">${esc(info.label)}</span>` : ''}</div>`;
      }
      const om = ongoingMaintOf(e.id);
      if (om) {
        return `<div class="cell-title">${esc(om.technician || '未指派人员')}</div><div class="cell-sub">${esc(om.type)}进行中 · 自 ${esc(om.date)}</div>`;
      }
      return `<div class="cell-title">${esc(e.owner || '—')}</div><div class="cell-sub">负责人</div>`;
    }
    function rowActions(e) {
      const ab = activeBorrowOfId(e.id);
      let primary = '';
      if (e.status === 'available') primary = `<button type="button" class="btn soft sm" data-action="borrow-equipment" data-id="${esc(e.id)}">登记借用</button>`;
      else if (ab) primary = `<button type="button" class="btn ghost sm" data-action="borrow-return" data-id="${esc(ab.id)}">登记归还</button>`;
      return `<div class="row-actions">${primary}<button type="button" class="btn ghost sm" data-action="equipment-view" data-id="${esc(e.id)}">详情</button></div>`;
    }

    const wbRows = ordered.map(e => {
      const ab = activeBorrowOfId(e.id);
      const hay = [e.id, e.name, e.model, e.category, e.location, e.owner, e.serial, e.note,
        ...(ab ? [ab.borrower, ab.department || ''] : [])].join(' ').toLowerCase();
      return `<tr class="row-click" data-action="equipment-view" data-id="${esc(e.id)}" data-status="${esc(e.status)}" data-text="${esc(hay)}" title="查看「${esc(e.name)}」完整档案">
        <td>
          <div class="cell-title">${esc(e.name)}</div>
          <div class="cell-sub"><span class="mono">${esc(e.id)}</span>${e.location ? `<span class="sep">·</span><span>${esc(e.location)}</span>` : ''}</div>
        </td>
        <td>${statusCell(e)}</td>
        <td>${calCell(e)}</td>
        <td>${occCell(e)}</td>
        <td>${rowActions(e)}</td>
      </tr>`;
    }).join('');

    /* 待办队列：每条带对象、依据与直接动作 */
    const taskHTML = reminders.length
      ? `<ul class="task-list">${reminders.map(it => {
          let act = '';
          if (it.action === 'return') act = `<button type="button" class="btn ghost sm" data-action="borrow-return" data-id="${esc(it.borrowId)}">登记归还</button>`;
          else if (it.action === 'view-equipment') act = `<button type="button" class="btn ghost sm" data-action="equipment-view" data-id="${esc(it.eqId)}">查看设备</button>`;
          else if (it.action === 'view-maint') act = `<button type="button" class="btn ghost sm" data-goto="maintenance" data-tab="${esc(it.tab || 'all')}">查看工单</button>`;
          return `<li class="task">
            <span class="tag ${it.tagCls}">${esc(it.tag)}</span>
            <div class="task-main"><b>${esc(it.title)}</b><p>${esc(it.desc)}</p></div>
            ${act ? `<div class="task-act">${act}</div>` : ''}
          </li>`;
        }).join('')}</ul>`
      : `<div class="task-empty">${icon('checkCircle', 18)}<span>今天没有待办</span></div>`;

    const dayline = reminders.length
      ? `<p>今天有 <b class="num">${reminders.length}</b> 项待办${overdueTasks ? `，其中 <span class="tag bad">${overdueTasks} 项已超期</span>` : ''}</p>`
      : `<p>今天没有待办</p>`;

    el.innerHTML = `
      <div class="dayline">
        ${dayline}
        <button type="button" class="card-link" data-goto="stats">查看资产统计</button>
      </div>

      <div class="wb-grid">
        <section class="card wb-card" aria-label="设备清单">
          <div class="wb-head">
            <div>
              <h2 class="card-title">设备清单</h2>
              <p class="card-sub">优先显示借用逾期、维修保养与校准异常设备</p>
            </div>
            <div class="wb-tools">
              <div class="tabs" id="wbTabs" role="tablist" aria-label="按状态筛选设备">
                ${[['all', '全部', total], ['available', '空闲可用', available], ['borrowed', '借出中', borrowed], ['maintenance', '维修保养', maintenance]].map(([k, label, count]) => `<button type="button" class="tab${k === 'all' ? ' active' : ''}" role="tab" aria-selected="${k === 'all'}" data-wb-tab="${k}">${label} <span class="tab-count">${count}</span></button>`).join('')}
              </div>
              <label class="search-box wb-search">
                ${icon('search', 15)}
                <input id="wbSearch" type="search" placeholder="搜索设备、编号、位置或借用人" aria-label="搜索设备清单" autocomplete="off" />
              </label>
            </div>
          </div>
          <div class="table-scroll">
            <table class="data wb-table">
              <thead>
                <tr><th>设备与位置</th><th>状态</th><th>校准到期</th><th>当前借用 / 负责人</th><th class="th-actions">操作</th></tr>
              </thead>
              <tbody id="wbBody">${wbRows}</tbody>
            </table>
          </div>
          <div class="wb-foot"><span id="wbCount">显示 ${ordered.length} / ${total} 台设备</span></div>
        </section>

        <section class="card task-card" aria-label="待办">
          <div class="wb-head task-head">
            <h2 class="card-title">待办 <span class="count-pill">${reminders.length}</span></h2>
          </div>
          ${taskHTML}
        </section>
      </div>`;

    /* 设备清单筛选与搜索 */
    let wbFilter = 'all';
    let wbQuery = '';
    const wbTabs = document.getElementById('wbTabs');
    const wbSearch = document.getElementById('wbSearch');
    const wbBody = document.getElementById('wbBody');
    const wbCount = document.getElementById('wbCount');

    function applyWorkbench() {
      const q = wbQuery.trim().toLowerCase();
      let shown = 0;
      wbBody.querySelectorAll('tr[data-status]').forEach((tr) => {
        const ok = (wbFilter === 'all' || tr.dataset.status === wbFilter) && (!q || tr.dataset.text.includes(q));
        tr.hidden = !ok;
        if (ok) shown++;
      });
      wbCount.textContent = (wbFilter === 'all' && !q)
        ? `显示 ${ordered.length} / ${total} 台设备`
        : `筛选结果 ${shown} 台 · 共 ${total} 台`;
      let empty = wbBody.querySelector('.wb-empty-row');
      if (!shown) {
        if (!empty) {
          empty = document.createElement('tr');
          empty.className = 'wb-empty-row';
          empty.innerHTML = `<td colspan="5"><div class="empty wb-empty"><h3>没有符合条件的设备</h3><p>试试更换关键词或切换状态标签</p><button type="button" class="btn soft sm" data-wb-reset>清除筛选</button></div></td>`;
          wbBody.appendChild(empty);
        }
      } else if (empty) empty.remove();
    }
    wbTabs.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-wb-tab]');
      if (!btn || btn.dataset.wbTab === wbFilter) return;
      wbFilter = btn.dataset.wbTab;
      wbTabs.querySelectorAll('[data-wb-tab]').forEach((b) => {
        const on = b.dataset.wbTab === wbFilter;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      applyWorkbench();
    });
    wbSearch.addEventListener('input', () => { wbQuery = wbSearch.value; applyWorkbench(); });
    wbBody.addEventListener('click', (ev) => {
      if (!ev.target.closest('[data-wb-reset]')) return;
      wbFilter = 'all'; wbQuery = ''; wbSearch.value = '';
      wbTabs.querySelectorAll('[data-wb-tab]').forEach((b) => {
        const on = b.dataset.wbTab === 'all';
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      const empty = wbBody.querySelector('.wb-empty-row');
      if (empty) empty.remove();
      applyWorkbench();
    });
  }

  /* ========================================================
     十·补、渲染 · 资产统计（资产总值、借还流转、分类与区域分布）
     ======================================================== */
  function renderStats() {
    const el = document.getElementById('view-stats');
    const today = todayStr();
    const eq = state.equipment;

    const total = eq.length;
    const available = eq.filter(e => e.status === 'available').length;
    const retired = eq.filter(e => e.status === 'retired').length;
    const totalValue = eq.filter(e => e.status !== 'retired').reduce((s, e) => s + (Number(e.price) || 0), 0);
    const availRate = total ? Math.round((available / total) * 100) : 0;

    const overdueBorrows = state.borrows.filter(b => borrowInfo(b).key === 'overdue').length;
    const ongoingMaint = state.maintenance.filter(m => m.status === 'ongoing').length;
    const returnedCount = state.borrows.filter(b => b.returnDate).length;
    const totalBorrows = state.borrows.length || 1;
    const returnedPct = Math.round((returnedCount / totalBorrows) * 100);
    const overduePct = overdueBorrows ? Math.max(4, Math.round((overdueBorrows / totalBorrows) * 100)) : 0;

    const series14 = [];
    for (let d = 13; d >= 0; d--) {
      const ref = shiftDays(-d, today);
      series14.push(state.borrows.filter(b => String(b.borrowDate) <= ref && (!b.returnDate || String(b.returnDate) > ref)).length);
    }
    const maxSeries = Math.max(1, ...series14);
    const dotValues = series14.map(c => (c === 0 ? 0 : Math.max(1, Math.round((c / maxSeries) * 5))));
    const activeNow = state.borrows.filter(b => !b.returnDate).length;
    const assetDisplay = Number(totalValue || 0).toLocaleString('zh-CN');

    /* 分类环图 */
    const catData = CATEGORIES
      .map(c => ({ label: c, value: eq.filter(e => e.category === c).length, color: CATEGORY_COLORS[c] }))
      .filter(d => d.value > 0);
    const catTotal = catData.reduce((s, d) => s + d.value, 0);
    const donutHTML = catData.length
      ? `<div class="donut-wrap">
          <div class="donut">
            ${donutSVG(catData, catTotal)}
            <div class="donut-center"><strong>${catTotal}</strong><span>台设备</span></div>
          </div>
          <div class="donut-legend">
            ${catData.map(d => `<button type="button" class="legend-item" data-goto="equipment" data-category="${esc(d.label)}" title="查看「${esc(d.label)}」设备" aria-label="查看「${esc(d.label)}」设备">
              <span class="legend-dot" style="background:${d.color}"></span>
              <span class="legend-name">${esc(d.label)}</span>
              <span class="legend-val">${d.value} 台</span>
              <span class="legend-pct">${Math.round((d.value / catTotal) * 100)}%</span>
            </button>`).join('')}
          </div>
        </div>`
      : `<div class="mini-empty">${icon('box', 24)}<span>暂无设备数据</span></div>`;

    /* 区域分布 */
    const locMap = new Map();
    eq.forEach(e => {
      const loc = e.location || '未填写位置';
      locMap.set(loc, (locMap.get(loc) || 0) + 1);
    });
    const locData = [...locMap.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'zh-CN'));
    const maxLoc = Math.max(1, ...locData.map(d => d.value));
    const barsHTML = locData.length
      ? `<div class="bar-list">${locData.map(d => `
          <button type="button" class="bar-row bar-btn" data-goto="equipment" data-q="${esc(d.label)}" title="查看位于「${esc(d.label)}」的设备">
            <span class="bar-meta"><span>${esc(d.label)}</span><b>${d.value} 台</b></span>
            <span class="bar-track"><span class="bar-fill" style="width:${((d.value / maxLoc) * 100).toFixed(1)}%"></span></span>
          </button>`).join('')}</div>`
      : `<div class="mini-empty">${icon('box', 24)}<span>暂无位置数据</span></div>`;

    el.innerHTML = `
      <div class="stats-nav">
        <button type="button" class="card-link" data-goto="dashboard">← 返回工作台</button>
      </div>
      <div class="overview-row">
        <article class="card balance-card" aria-label="在用资产总值">
          <div class="balance-main">
            <div class="balance-top">
              <span class="metric-label">在用资产总值</span>
              <span class="chip-soft">可用率 ${availRate}%</span>
            </div>
            <div class="balance-line">
              <span class="currency">¥</span>
              <strong class="num" id="assetTotalVal" data-real="${esc(assetDisplay)}" data-mask="••••••••">${state.assetHidden ? '••••••••' : esc(assetDisplay)}</strong>
              <button type="button" class="eye-btn" id="assetEyeBtn" aria-label="${state.assetHidden ? '显示金额' : '隐藏金额'}" title="${state.assetHidden ? '显示金额' : '隐藏金额'}">${icon(state.assetHidden ? 'eyeOff' : 'eye', 17)}</button>
            </div>
            <div class="balance-meta">
              <div class="meta-item"><span>在册设备</span><b class="num">${total} 台</b></div>
              <i class="v-sep" aria-hidden="true"></i>
              <div class="meta-item"><span>空闲可用</span><b class="num">${available} 台</b></div>
              <i class="v-sep" aria-hidden="true"></i>
              <div class="meta-item"><span>停用设备</span><b class="num">${retired} 台</b></div>
            </div>
          </div>
          <div class="balance-spark">
            <div class="spark-top">
              <span>近 14 天在借设备走势</span>
              <b class="num">今日在借 ${activeNow} 台</b>
            </div>
            <div class="dots" id="borrowDots" role="img" aria-label="近 14 天在借设备走势，今日在借 ${activeNow} 台"></div>
            <div class="spark-axis"><span>13 天前</span><span>7 天前</span><span>今天</span></div>
          </div>
        </article>

        <article class="card flow-card" aria-label="借还流转概览">
          <div class="card-head-row">
            <h2 class="card-title">借还流转</h2>
            <span class="chip-soft">共 ${state.borrows.length} 条记录</span>
          </div>
          <div class="flow-list">
            <div class="flow-item">
              <div class="flow-top">
                <span class="flow-label"><i class="flow-dot g" aria-hidden="true"></i>已归还</span>
                <b class="num flow-amt in">${returnedCount} 次</b>
              </div>
              <div class="bar" aria-hidden="true"><i class="fill-green" style="width:${returnedPct}%"></i></div>
            </div>
            <div class="flow-item">
              <div class="flow-top">
                <span class="flow-label"><i class="flow-dot r" aria-hidden="true"></i>逾期未还</span>
                <b class="num flow-amt">${overdueBorrows} 条</b>
              </div>
              <div class="bar" aria-hidden="true"><i class="fill-red" style="width:${overduePct}%"></i></div>
            </div>
          </div>
          <div class="flow-foot">
            <div class="flow-net"><span>维修进行中</span><b class="num">${ongoingMaint} 项</b></div>
            <span class="trend-tag ${overdueBorrows ? 'down' : 'up'}">${overdueBorrows ? `逾期 ${overdueBorrows} 条` : '全部按期'}</span>
          </div>
        </article>
      </div>

      <div class="insight-row">
        <section class="card dash-card" aria-label="设备分类分布">
          <div class="card-head">
            <div>
              <h2 class="card-title">设备分类分布</h2>
              <p class="card-sub">点击分类查看对应设备</p>
            </div>
          </div>
          ${donutHTML}
        </section>
        <section class="card dash-card" aria-label="各区域设备数量">
          <div class="card-head">
            <div>
              <h2 class="card-title">各区域设备数量</h2>
              <p class="card-sub">点击位置查看对应设备</p>
            </div>
          </div>
          ${barsHTML}
        </section>
      </div>`;

    renderDots(document.getElementById('borrowDots'), dotValues, 5);

    const eyeBtn = document.getElementById('assetEyeBtn');
    const totalEl = document.getElementById('assetTotalVal');
    if (eyeBtn && totalEl) {
      eyeBtn.addEventListener('click', () => {
        state.assetHidden = !state.assetHidden;
        totalEl.textContent = state.assetHidden ? (totalEl.dataset.mask || '••••••••') : totalEl.dataset.real;
        eyeBtn.innerHTML = icon(state.assetHidden ? 'eyeOff' : 'eye', 17);
        const label = state.assetHidden ? '显示金额' : '隐藏金额';
        eyeBtn.setAttribute('aria-label', label);
        eyeBtn.title = label;
      });
    }
  }

  /* ========================================================
     十一、渲染 · 设备台账
     ======================================================== */
  function filteredEquipment() {
    const f = state.filters.equipment;
    const q = f.q.trim().toLowerCase();
    return state.equipment.filter(e => {
      if (f.category && e.category !== f.category) return false;
      if (f.status && e.status !== f.status) return false;
      if (f.cal === 'attention') {
        const c = calibrationInfo(e);
        if (!c || (c.level !== 'soon' && c.level !== 'overdue')) return false;
      }
      if (q) {
        const hay = [e.id, e.name, e.model, e.owner, e.location, e.serial, e.category, e.note].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderEquipment() {
    const el = document.getElementById('view-equipment');
    const f = state.filters.equipment;
    el.innerHTML = `
      <div class="card table-card">
        <div class="card-head">
          <div>
            <h2 class="card-title">设备台账 <span class="count-pill">${state.equipment.length}</span></h2>
            <p class="card-sub">点击任意行查看完整档案与历史记录</p>
          </div>
          <button type="button" class="btn primary" data-action="equipment-add">${icon('plus', 17)}<span>新增设备</span></button>
        </div>
        <div class="filter-bar">
          <label class="search-box">
            ${icon('search', 17)}
            <input id="eqSearch" type="search" placeholder="搜索名称、编号、型号、负责人或位置" value="${esc(f.q)}" aria-label="搜索设备" />
          </label>
          <select id="eqCategory" class="select" aria-label="按分类筛选">
            <option value="">全部分类</option>
            ${CATEGORIES.map(c => `<option value="${esc(c)}"${f.category === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          <select id="eqStatus" class="select" aria-label="按状态筛选">
            <option value="">全部状态</option>
            ${Object.entries(EQ_STATUS).map(([k, v]) => `<option value="${k}"${f.status === k ? ' selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <select id="eqCal" class="select" aria-label="按校准状态筛选">
            <option value="">全部校准状态</option>
            <option value="attention"${f.cal === 'attention' ? ' selected' : ''}>校准提醒（30 天内 / 已逾期）</option>
          </select>
          <button type="button" class="btn ghost sm" data-action="equipment-reset" id="eqResetBtn" hidden>${icon('reset', 15)}<span>重置筛选</span></button>
          <span class="filter-result" id="eqResultCount"></span>
        </div>
        <div class="table-scroll" id="equipmentTableWrap"></div>
      </div>`;

    const search = el.querySelector('#eqSearch');
    search.addEventListener('input', () => {
      f.q = search.value;
      renderEquipmentTable();
    });
    el.querySelector('#eqCategory').addEventListener('change', e => {
      f.category = e.target.value;
      renderEquipmentTable();
    });
    el.querySelector('#eqStatus').addEventListener('change', e => {
      f.status = e.target.value;
      renderEquipmentTable();
    });
    el.querySelector('#eqCal').addEventListener('change', e => {
      f.cal = e.target.value;
      renderEquipmentTable();
    });

    renderEquipmentTable();
  }

  function renderEquipmentTable() {
    const wrap = document.getElementById('equipmentTableWrap');
    if (!wrap) return;
    const f = state.filters.equipment;
    const total = state.equipment.length;
    const filtering = !!(f.q || f.category || f.status || f.cal);
    const list = filteredEquipment();

    const resetBtn = document.getElementById('eqResetBtn');
    if (resetBtn) resetBtn.hidden = !filtering;
    const countEl = document.getElementById('eqResultCount');
    if (countEl) countEl.textContent = filtering ? `筛选出 ${list.length} / ${total} 台` : '';

    if (!list.length) {
      wrap.innerHTML = emptyState({
        iconName: 'search',
        title: total ? '没有找到匹配的设备' : '还没有设备',
        desc: total ? '试试调整搜索关键词或筛选条件' : '点击「新增设备」登记第一台仪器',
        action: total ? `<button type="button" class="btn soft sm" data-action="equipment-reset">清空筛选</button>` : '',
      });
      return;
    }

    wrap.innerHTML = `<table class="data">
      <thead>
        <tr>
          <th>设备</th><th>分类</th><th>存放位置</th><th>负责人</th><th>校准到期</th><th>状态</th><th class="th-actions">操作</th>
        </tr>
      </thead>
      <tbody>${list.map(equipmentRow).join('')}</tbody>
    </table>`;
  }

  function equipmentRow(e) {
    const st = EQ_STATUS[e.status] || EQ_STATUS.available;
    const cal = calibrationInfo(e);
    let calCell = '<span class="muted">—</span>';
    if (e.calibrationDue) {
      const note = cal && cal.level !== 'ok' ? `<div class="cal-note ${cal.level}">${cal.label}</div>` : '';
      calCell = `<div class="cal-date">${esc(e.calibrationDue)}</div>${note}`;
    }
    const catColor = CATEGORY_COLORS[e.category] || CATEGORY_COLORS['其他'];

    return `<tr class="row-click" data-action="equipment-view" data-id="${esc(e.id)}" title="点击查看「${esc(e.name)}」完整档案">
      <td>
        <div class="cell-title with-more"><span>${esc(e.name)}</span><span class="row-more" aria-hidden="true">${icon('arrowRight', 13)}</span></div>
        <div class="cell-sub"><span class="mono">${esc(e.id)}</span>${e.model ? `<span class="sep">·</span><span>${esc(e.model)}</span>` : ''}</div>
      </td>
      <td><span class="cat-tag"><i style="background:${catColor}"></i>${esc(e.category)}</span></td>
      <td>${esc(e.location || '—')}</td>
      <td>${esc(e.owner || '—')}</td>
      <td>${calCell}</td>
      <td>${statusBadge(st.cls, st.label)}</td>
      <td>
        <div class="row-actions">
          <button type="button" class="icon-btn sm act-view" data-action="equipment-view" data-id="${esc(e.id)}" title="查看详情" aria-label="查看 ${esc(e.name)} 详情">${icon('eye', 17)}</button>
          ${e.status === 'available' ? `<button type="button" class="icon-btn sm act-borrow" data-action="borrow-equipment" data-id="${esc(e.id)}" title="登记借用" aria-label="登记借用 ${esc(e.name)}">${icon('borrow', 17)}</button>` : ''}
          <button type="button" class="icon-btn sm act-edit" data-action="equipment-edit" data-id="${esc(e.id)}" title="编辑" aria-label="编辑 ${esc(e.name)}">${icon('edit', 17)}</button>
          <button type="button" class="icon-btn sm act-del" data-action="equipment-delete" data-id="${esc(e.id)}" title="删除" aria-label="删除 ${esc(e.name)}">${icon('trash', 17)}</button>
        </div>
      </td>
    </tr>`;
  }

  /* ========================================================
     十二、表单 · 新增 / 编辑设备
     ======================================================== */
  function openEquipmentForm(id) {
    const editing = id ? eqById(id) : null;
    const isEdit = !!editing;
    if (isEdit && !editing) { toast('设备不存在或已被删除', 'warn'); return; }

    const e = editing || {
      name: '', category: '分析仪器', model: '', serial: '', location: '', owner: '',
      status: 'available', purchaseDate: todayStr(), price: '', calibrationDue: '', note: '',
    };

    // 借出中 / 维修中的状态由借还、维护流程自动维护
    const activeBorrow = isEdit ? activeBorrowOf(e.id) : null;
    const ongoingMaint = isEdit ? ongoingMaintOf(e.id) : null;
    const lockedStatus = activeBorrow ? 'borrowed' : ongoingMaint ? 'maintenance' : null;

    let statusField;
    if (lockedStatus) {
      statusField = `<select class="select" id="f-status" disabled><option selected>${EQ_STATUS[lockedStatus].label}</option></select>
        <span class="field-hint">该状态${lockedStatus === 'borrowed' ? '由未归还的借用记录' : '由进行中的维护任务'}自动维护，完成后会自动恢复</span>`;
    } else {
      const current = e.status === 'retired' ? 'retired' : 'available';
      statusField = `<select class="select" id="f-status" name="status">
          <option value="available"${current === 'available' ? ' selected' : ''}>空闲可用</option>
          <option value="retired"${current === 'retired' ? ' selected' : ''}>已停用</option>
        </select>
        <span class="field-hint">借出、维修保养状态由对应流程自动维护</span>`;
    }

    const locOptions = [...new Set(state.equipment.map(x => x.location).filter(Boolean))]
      .map(l => `<option value="${esc(l)}"></option>`).join('');

    openModal({
      title: isEdit ? '编辑设备' : '新增设备',
      subtitle: isEdit ? `${esc(e.id)} · 修改设备档案信息` : '登记一台新的仪器设备，带 * 的为必填项',
      size: 'lg',
      body: `<div class="form-error" role="alert"></div>
        <div class="form-grid">
          <div class="field">
            <label for="f-name">设备名称 <span class="req">*</span></label>
            <input class="input" id="f-name" name="name" maxlength="40" placeholder="如：高效液相色谱仪" value="${esc(e.name)}" />
          </div>
          <div class="field">
            <label for="f-category">设备分类 <span class="req">*</span></label>
            <select class="select" id="f-category" name="category">
              ${CATEGORIES.map(c => `<option${e.category === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="f-model">规格型号</label>
            <input class="input" id="f-model" name="model" maxlength="60" placeholder="如：Agilent 1260 Infinity II" value="${esc(e.model || '')}" />
          </div>
          <div class="field">
            <label for="f-serial">出厂编号</label>
            <input class="input" id="f-serial" name="serial" maxlength="40" placeholder="选填" value="${esc(e.serial || '')}" />
          </div>
          <div class="field">
            <label for="f-location">存放位置 <span class="req">*</span></label>
            <input class="input" id="f-location" name="location" list="locList" maxlength="40" placeholder="如：A栋 302 分析室" value="${esc(e.location || '')}" />
            <datalist id="locList">${locOptions}</datalist>
          </div>
          <div class="field">
            <label for="f-owner">负责人 <span class="req">*</span></label>
            <input class="input" id="f-owner" name="owner" maxlength="20" placeholder="设备管理人姓名" value="${esc(e.owner || '')}" />
          </div>
          <div class="field">
            <label for="f-purchase">购置日期</label>
            <input class="input" id="f-purchase" name="purchaseDate" type="date" value="${esc(e.purchaseDate || '')}" />
          </div>
          <div class="field">
            <label for="f-price">购置金额（元）</label>
            <input class="input" id="f-price" name="price" type="number" min="0" step="0.01" placeholder="选填" value="${e.price !== '' && e.price != null ? esc(e.price) : ''}" />
          </div>
          <div class="field">
            <label for="f-cal">下次校准日期</label>
            <input class="input" id="f-cal" name="calibrationDue" type="date" value="${esc(e.calibrationDue || '')}" />
            <span class="field-hint">到期前 30 天会进入仪表盘的校准提醒</span>
          </div>
          <div class="field">
            <label for="f-status">设备状态 <span class="req">*</span></label>
            ${statusField}
          </div>
          <div class="field full">
            <label for="f-note">备注</label>
            <textarea class="textarea" id="f-note" name="note" maxlength="200" placeholder="用途、配件、注意事项等（选填）">${esc(e.note || '')}</textarea>
          </div>
        </div>`,
      foot: `<button type="button" class="btn ghost" data-close>取消</button>
        <button type="button" data-submit class="btn primary">${isEdit ? '保存修改' : '确认新增'}</button>`,
      onSubmit(data, form) {
        const name = data.name.trim();
        const location = data.location.trim();
        const owner = data.owner.trim();
        if (!name) return formError(form, '请填写设备名称', 'name');
        if (!location) return formError(form, '请填写存放位置', 'location');
        if (!owner) return formError(form, '请填写负责人', 'owner');
        const price = data.price === '' ? 0 : Number(data.price);
        if (!Number.isFinite(price) || price < 0) return formError(form, '购置金额需为不小于 0 的数字', 'price');
        if (data.purchaseDate && data.calibrationDue && data.calibrationDue < data.purchaseDate) {
          return formError(form, '下次校准日期不能早于购置日期', 'calibrationDue');
        }

        let status;
        if (lockedStatus) {
          status = lockedStatus;
        } else {
          status = data.status === 'retired' ? 'retired' : 'available';
        }

        const payload = {
          name,
          category: CATEGORIES.includes(data.category) ? data.category : '其他',
          model: (data.model || '').trim(),
          serial: (data.serial || '').trim(),
          location,
          owner,
          status,
          purchaseDate: data.purchaseDate || '',
          price,
          calibrationDue: data.calibrationDue || '',
          note: (data.note || '').trim(),
        };

        if (isEdit) {
          Object.assign(editing, payload);
          persist(); renderAll();
          toast(`已保存「${name}」的修改`);
        } else {
          state.equipment.unshift({ id: uid('SB', state.equipment), ...payload });
          persist(); renderAll();
          toast(`已新增设备「${name}」`);
        }
        return true;
      },
    });
  }

  function deleteEquipment(id) {
    const e = eqById(id);
    if (!e) return;
    if (activeBorrowOf(id)) {
      toast('该设备正在借出中，请先登记归还后再删除', 'warn');
      return;
    }
    const bCnt = state.borrows.filter(b => b.equipmentId === id).length;
    const mCnt = state.maintenance.filter(m => m.equipmentId === id).length;
    const extra = (bCnt || mCnt)
      ? `<span class="confirm-sub">同时会删除关联的 ${bCnt} 条借还记录和 ${mCnt} 条维护记录，且无法恢复。</span><br>`
      : `<span class="confirm-sub">删除后无法恢复。</span><br>`;
    openConfirm({
      title: '删除设备',
      message: `确定要删除设备 <strong>${esc(e.name)}</strong>（${esc(e.id)}）吗？<br>${extra}`,
      confirmText: '确认删除',
      tone: 'danger',
      onConfirm() {
        state.equipment = state.equipment.filter(x => x.id !== id);
        state.borrows = state.borrows.filter(b => b.equipmentId !== id);
        state.maintenance = state.maintenance.filter(m => m.equipmentId !== id);
        persist(); renderAll();
        toast(`已删除「${e.name}」`, 'info');
      },
    });
  }

  /* ========================================================
     十三、渲染与操作 · 借还记录
     ======================================================== */
  function borrowCounts() {
    const c = { all: state.borrows.length, active: 0, overdue: 0, returned: 0 };
    state.borrows.forEach(b => {
      const k = borrowInfo(b).key;
      if (k === 'returned') c.returned++;
      else {
        c.active++;
        if (k === 'overdue') c.overdue++;
      }
    });
    return c;
  }

  const BORROW_TABS = [
    { key: 'all', label: '全部', cls: '' },
    { key: 'active', label: '借出中', cls: '' },
    { key: 'overdue', label: '已逾期', cls: 'danger' },
    { key: 'returned', label: '已归还', cls: '' },
  ];

  function renderBorrow() {
    const el = document.getElementById('view-borrow');
    const f = state.filters.borrow;
    const counts = borrowCounts();

    el.innerHTML = `
      <div class="card table-card">
        <div class="card-head">
          <div>
            <h2 class="card-title">借还记录 <span class="count-pill">${state.borrows.length}</span></h2>
            <p class="card-sub">逾期记录会自动提醒</p>
          </div>
          <button type="button" class="btn primary" data-action="borrow-add">${icon('plus', 17)}<span>登记借用</span></button>
        </div>
        <div class="filter-bar">
          <div class="tabs" role="tablist" aria-label="借用状态筛选">
            ${BORROW_TABS.map(t => `<button type="button" class="tab${f.tab === t.key ? ' active' : ''}" data-borrow-tab="${t.key}" role="tab" aria-selected="${f.tab === t.key}">${t.label}<span class="tab-count ${t.cls}">${counts[t.key]}</span></button>`).join('')}
          </div>
          <label class="search-box push-right">
            ${icon('search', 17)}
            <input id="borrowSearch" type="search" placeholder="搜索设备、借用人或部门" value="${esc(f.q)}" aria-label="搜索借还记录" />
          </label>
        </div>
        <div class="table-scroll" id="borrowTableWrap"></div>
      </div>`;

    const search = el.querySelector('#borrowSearch');
    search.addEventListener('input', () => {
      f.q = search.value;
      renderBorrowTable();
    });
    el.querySelectorAll('[data-borrow-tab]').forEach(btn => btn.addEventListener('click', () => {
      f.tab = btn.dataset.borrowTab;
      el.querySelectorAll('[data-borrow-tab]').forEach(b => {
        const on = b.dataset.borrowTab === f.tab;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderBorrowTable();
    }));

    renderBorrowTable();
  }

  function filteredBorrows() {
    const f = state.filters.borrow;
    const q = f.q.trim().toLowerCase();
    return state.borrows
      .filter(b => {
        const key = borrowInfo(b).key;
        if (f.tab === 'active' && key === 'returned') return false;
        if (f.tab === 'overdue' && key !== 'overdue') return false;
        if (f.tab === 'returned' && key !== 'returned') return false;
        if (q) {
          const hay = [b.id, b.borrower, b.department, b.equipmentId, eqName(b.equipmentId), b.note].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => String(b.borrowDate).localeCompare(String(a.borrowDate)) || String(b.id).localeCompare(String(a.id)));
  }

  function renderBorrowTable() {
    const wrap = document.getElementById('borrowTableWrap');
    if (!wrap) return;
    const list = filteredBorrows();
    const total = state.borrows.length;

    if (!list.length) {
      wrap.innerHTML = emptyState({
        iconName: 'borrow',
        title: total ? '没有符合条件的记录' : '暂无借还记录',
        desc: total ? '试试切换状态标签或更换搜索关键词' : '点击「登记借用」为设备办理借用登记',
        action: total ? `<button type="button" class="btn soft sm" data-action="borrow-reset">清空筛选</button>` : '',
      });
      return;
    }

    wrap.innerHTML = `<table class="data">
      <thead>
        <tr>
          <th>设备</th><th>借用人</th><th>借出日期</th><th>应还日期</th><th>归还日期</th><th>状态</th><th class="th-actions">操作</th>
        </tr>
      </thead>
      <tbody>${list.map(borrowRow).join('')}</tbody>
    </table>`;
  }

  function borrowRow(b) {
    const info = borrowInfo(b);
    const eq = eqById(b.equipmentId);
    const active = !b.returnDate;
    const overdue = info.key === 'overdue';

    return `<tr>
      <td>
        <div class="cell-title">${eq ? `<button type="button" class="cell-link" data-action="equipment-view" data-id="${esc(eq.id)}" title="查看「${esc(eq.name)}」设备档案">${esc(eq.name)}</button>` : '已删除设备'}</div>
        <div class="cell-sub">
          <span class="mono">${esc(b.equipmentId)}</span>
          ${eq && eq.location ? `<span class="sep">·</span><span>${esc(eq.location)}</span>` : ''}
        </div>
      </td>
      <td>
        <div class="person">
          ${avatar(b.borrower, 28)}
          <div>
            <div class="cell-title">${esc(b.borrower)}</div>
            ${b.department ? `<div class="cell-sub">${esc(b.department)}</div>` : ''}
          </div>
        </div>
      </td>
      <td class="mono">${esc(b.borrowDate)}</td>
      <td class="mono${overdue ? ' text-danger fw-600' : ''}">${esc(b.dueDate)}</td>
      <td class="mono">${b.returnDate ? esc(b.returnDate) : '<span class="muted">—</span>'}</td>
      <td>${statusBadge(info.cls, info.label)}</td>
      <td>
        <div class="row-actions">
          ${active
            ? `<button type="button" class="btn soft sm" data-action="borrow-return" data-id="${esc(b.id)}">${icon('undo', 15)}<span>归还</span></button>`
            : `<button type="button" class="icon-btn sm act-del" data-action="borrow-delete" data-id="${esc(b.id)}" title="删除记录" aria-label="删除借用记录">${icon('trash', 17)}</button>`}
        </div>
      </td>
    </tr>`;
  }

  function openBorrowForm(preselectId) {
    const available = state.equipment.filter(e => e.status === 'available');
    if (!available.length) {
      toast('当前没有空闲可借的设备', 'warn');
      return;
    }
    const pre = available.find(e => e.id === preselectId);

    openModal({
      title: '登记借用',
      subtitle: '选择空闲设备并填写借用人信息，登记后设备状态将自动变为「借出中」',
      body: `<div class="form-error" role="alert"></div>
        <div class="form-grid">
          <div class="field full">
            <label for="bf-eq">借用设备 <span class="req">*</span></label>
            <select class="select" id="bf-eq" name="equipmentId">
              <option value="">请选择空闲设备…</option>
              ${available.map(e => `<option value="${esc(e.id)}"${pre && pre.id === e.id ? ' selected' : ''}>${esc(e.name)}（${esc(e.id)}）· ${esc(e.location)}</option>`).join('')}
            </select>
            <span class="field-hint">仅显示当前状态为空闲可用的设备</span>
          </div>
          <div class="field">
            <label for="bf-name">借用人 <span class="req">*</span></label>
            <input class="input" id="bf-name" name="borrower" maxlength="20" placeholder="请输入姓名" />
          </div>
          <div class="field">
            <label for="bf-dept">所属部门 / 课题组</label>
            <input class="input" id="bf-dept" name="department" list="deptList" maxlength="30" placeholder="如：化学化工学院" />
            <datalist id="deptList">${DEPARTMENTS.map(d => `<option value="${esc(d)}"></option>`).join('')}</datalist>
          </div>
          <div class="field">
            <label for="bf-bdate">借出日期 <span class="req">*</span></label>
            <input class="input" id="bf-bdate" name="borrowDate" type="date" value="${todayStr()}" />
          </div>
          <div class="field">
            <label for="bf-due">预计归还日期 <span class="req">*</span></label>
            <input class="input" id="bf-due" name="dueDate" type="date" value="${shiftDays(7)}" />
          </div>
          <div class="field full">
            <label for="bf-note">用途说明</label>
            <input class="input" id="bf-note" name="note" maxlength="80" placeholder="选填，如：用于样品前处理实验" />
          </div>
        </div>`,
      foot: `<button type="button" class="btn ghost" data-close>取消</button>
        <button type="button" data-submit class="btn primary">确认借用</button>`,
      onSubmit(data, form) {
        const eq = eqById(data.equipmentId);
        if (!eq) return formError(form, '请选择要借用的设备', 'equipmentId');
        if (eq.status !== 'available') {
          return formError(form, `设备「${eq.name}」当前${EQ_STATUS[eq.status] ? EQ_STATUS[eq.status].label : '不可用'}，无法借用，请重新选择`, 'equipmentId');
        }
        const borrower = (data.borrower || '').trim();
        if (!borrower) return formError(form, '请填写借用人姓名', 'borrower');
        if (!data.borrowDate) return formError(form, '请选择借出日期', 'borrowDate');
        if (!data.dueDate) return formError(form, '请选择预计归还日期', 'dueDate');
        if (data.dueDate < data.borrowDate) return formError(form, '预计归还日期不能早于借出日期', 'dueDate');

        state.borrows.unshift({
          id: uid('BR', state.borrows),
          equipmentId: eq.id,
          borrower,
          department: (data.department || '').trim(),
          borrowDate: data.borrowDate,
          dueDate: data.dueDate,
          returnDate: null,
          note: (data.note || '').trim(),
        });
        eq.status = 'borrowed';
        persist(); renderAll();
        toast(`已登记借用：${eq.name} → ${borrower}`);
        return true;
      },
    });
  }

  function returnBorrow(id) {
    const b = state.borrows.find(x => x.id === id);
    if (!b || b.returnDate) return;
    const eq = eqById(b.equipmentId);
    const diff = daysBetween(todayStr(), b.dueDate);

    openConfirm({
      title: '确认归还',
      message: `确认 <strong>${esc(b.borrower)}</strong> 归还 <strong>${esc(eq ? eq.name : b.equipmentId)}</strong>？<br>
        <span class="confirm-sub">归还日期将记录为 ${todayStr()}${diff < 0 ? `，本次借用已逾期 ${-diff} 天` : ''}。${eq && eq.status === 'borrowed' ? '归还后设备状态恢复为「空闲可用」。' : ''}</span>`,
      confirmText: '确认归还',
      onConfirm() {
        b.returnDate = todayStr();
        if (eq && eq.status === 'borrowed') eq.status = 'available';
        persist(); renderAll();
        toast(`已归还：${eq ? eq.name : b.equipmentId}`);
      },
    });
  }

  function deleteBorrow(id) {
    const b = state.borrows.find(x => x.id === id);
    if (!b) return;
    if (!b.returnDate) {
      toast('设备尚未归还，无法删除该借用记录', 'warn');
      return;
    }
    const eq = eqById(b.equipmentId);
    openConfirm({
      title: '删除借用记录',
      message: `确定删除 <strong>${esc(b.borrower)}</strong> 借用 <strong>${esc(eq ? eq.name : b.equipmentId)}</strong> 的历史记录吗？<br><span class="confirm-sub">删除后无法恢复。</span>`,
      confirmText: '确认删除',
      tone: 'danger',
      onConfirm() {
        state.borrows = state.borrows.filter(x => x.id !== id);
        persist(); renderAll();
        toast('已删除借用记录', 'info');
      },
    });
  }

  /* ========================================================
     十四、渲染与操作 · 维护保养
     ======================================================== */
  function maintCounts() {
    const c = { all: state.maintenance.length, planned: 0, ongoing: 0, done: 0 };
    state.maintenance.forEach(m => {
      if (c[m.status] != null) c[m.status]++;
    });
    return c;
  }

  const MAINT_TABS = [
    { key: 'all', label: '全部' },
    { key: 'planned', label: '计划中' },
    { key: 'ongoing', label: '进行中' },
    { key: 'done', label: '已完成' },
  ];

  function renderMaintenance() {
    const el = document.getElementById('view-maintenance');
    const f = state.filters.maintenance;
    const counts = maintCounts();

    el.innerHTML = `
      <div class="card table-card">
        <div class="card-head">
          <div>
            <h2 class="card-title">维护保养 <span class="count-pill">${state.maintenance.length}</span></h2>
            <p class="card-sub">按状态筛选校准、保养与维修工单</p>
          </div>
          <button type="button" class="btn primary" data-action="maint-add">${icon('plus', 17)}<span>新建维护</span></button>
        </div>
        <div class="filter-bar">
          <div class="tabs" role="tablist" aria-label="维护状态筛选">
            ${MAINT_TABS.map(t => `<button type="button" class="tab${f.tab === t.key ? ' active' : ''}" data-maint-tab="${t.key}" role="tab" aria-selected="${f.tab === t.key}">${t.label}<span class="tab-count">${counts[t.key]}</span></button>`).join('')}
          </div>
        </div>
        <div class="table-scroll" id="maintTableWrap"></div>
      </div>`;

    el.querySelectorAll('[data-maint-tab]').forEach(btn => btn.addEventListener('click', () => {
      f.tab = btn.dataset.maintTab;
      el.querySelectorAll('[data-maint-tab]').forEach(b => {
        const on = b.dataset.maintTab === f.tab;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderMaintenanceTable();
    }));

    renderMaintenanceTable();
  }

  function filteredMaintenance() {
    const tab = state.filters.maintenance.tab;
    return sortMaintenance(state.maintenance.filter(m => tab === 'all' || m.status === tab));
  }

  function renderMaintenanceTable() {
    const wrap = document.getElementById('maintTableWrap');
    if (!wrap) return;
    const list = filteredMaintenance();
    const total = state.maintenance.length;

    if (!list.length) {
      wrap.innerHTML = emptyState({
        iconName: 'wrench',
        title: total ? '该状态下暂无维护任务' : '暂无维护任务',
        desc: total ? '切换其他状态标签查看' : '点击「新建维护」安排设备的校准、保养或维修',
        action: total && state.filters.maintenance.tab !== 'all'
          ? `<button type="button" class="btn soft sm" data-action="maint-reset">查看全部</button>` : '',
      });
      return;
    }

    wrap.innerHTML = `<table class="data wide">
      <thead>
        <tr>
          <th>设备 / 维护说明</th><th>类型</th><th>计划 / 开始日期</th><th>技术人员</th><th>费用</th><th>状态</th><th class="th-actions">操作</th>
        </tr>
      </thead>
      <tbody>${list.map(maintRow).join('')}</tbody>
    </table>`;
  }

  function maintRow(m) {
    const eq = eqById(m.equipmentId);
    const st = MAINT_STATUS[m.status] || MAINT_STATUS.planned;
    const typeCls = MAINT_TYPE_CLS[m.type] || 'info';
    const diff = daysBetween(todayStr(), m.date);

    let dateSub = '';
    if (m.status === 'done') {
      dateSub = `<div class="cell-sub">完成于 ${esc(m.completedDate || m.date)}</div>`;
    } else if (m.status === 'ongoing') {
      dateSub = `<div class="cell-sub">${diff < 0 ? `已进行 ${-diff} 天` : '今天开始'}</div>`;
    } else if (diff < 0) {
      dateSub = `<div class="cal-note overdue">已超期 ${-diff} 天</div>`;
    } else if (diff === 0) {
      dateSub = `<div class="cal-note soon">今天</div>`;
    } else {
      dateSub = `<div class="cell-sub">${diff} 天后</div>`;
    }

    let actionBtn = '';
    if (m.status === 'planned') {
      actionBtn = `<button type="button" class="btn soft sm" data-action="maint-start" data-id="${esc(m.id)}">${icon('play', 13)}<span>开始</span></button>`;
    } else if (m.status === 'ongoing') {
      actionBtn = `<button type="button" class="btn soft-green sm" data-action="maint-complete" data-id="${esc(m.id)}">${icon('check', 15)}<span>完成</span></button>`;
    }

    return `<tr>
      <td>
        <div class="cell-title">${eq ? `<button type="button" class="cell-link" data-action="equipment-view" data-id="${esc(eq.id)}" title="查看「${esc(eq.name)}」设备档案">${esc(eq.name)}</button>` : '已删除设备'}</div>
        <div class="cell-sub"><span class="mono">${esc(m.id)}</span><span class="sep">·</span><span class="mono">${esc(m.equipmentId)}</span></div>
        ${m.note ? `<div class="cell-note" title="${esc(m.note)}">${esc(m.note)}</div>` : ''}
      </td>
      <td><span class="badge ${typeCls}">${esc(m.type)}</span></td>
      <td>
        <div class="cal-date">${esc(m.date)}</div>
        ${dateSub}
      </td>
      <td>${esc(m.technician || '—')}</td>
      <td class="mono">${m.cost ? fmtMoney(m.cost) : '<span class="muted">—</span>'}</td>
      <td>${statusBadge(st.cls, st.label)}</td>
      <td>
        <div class="row-actions">
          ${actionBtn}
          <button type="button" class="icon-btn sm act-del" data-action="maint-delete" data-id="${esc(m.id)}" title="删除" aria-label="删除维护记录">${icon('trash', 17)}</button>
        </div>
      </td>
    </tr>`;
  }

  function openMaintenanceForm() {
    const eligible = state.equipment.filter(e => e.status === 'available');
    if (!eligible.length) {
      toast('当前没有可安排维护的空闲设备', 'warn');
      return;
    }

    openModal({
      title: '新建维护任务',
      subtitle: '安排设备的校准、保养或维修，并跟踪执行进度',
      body: `<div class="form-error" role="alert"></div>
        <div class="form-grid">
          <div class="field full">
            <label for="mf-eq">设备 <span class="req">*</span></label>
            <select class="select" id="mf-eq" name="equipmentId">
              <option value="">请选择设备…</option>
              ${eligible.map(e => `<option value="${esc(e.id)}">${esc(e.name)}（${esc(e.id)}）· ${esc(e.location)}</option>`).join('')}
            </select>
            <span class="field-hint">仅显示当前空闲可用的设备；借出中的设备请归还后再安排</span>
          </div>
          <div class="field full">
            <label>维护类型 <span class="req">*</span></label>
            <div class="seg">
              ${MAINT_TYPES.map((t, i) => `<label><input type="radio" name="type" value="${t}"${i === 0 ? ' checked' : ''} />${t}</label>`).join('')}
            </div>
          </div>
          <div class="field">
            <label for="mf-date">计划 / 开始日期 <span class="req">*</span></label>
            <input class="input" id="mf-date" name="date" type="date" value="${todayStr()}" />
          </div>
          <div class="field">
            <label for="mf-tech">技术人员 / 机构</label>
            <input class="input" id="mf-tech" name="technician" maxlength="30" placeholder="如：王建国 / 市计量检定院" />
          </div>
          <div class="field">
            <label for="mf-cost">预计费用（元）</label>
            <input class="input" id="mf-cost" name="cost" type="number" min="0" step="0.01" placeholder="选填" />
          </div>
          <div class="field">
            <label for="mf-status">初始状态</label>
            <select class="select" id="mf-status" name="status">
              <option value="planned">计划中（稍后开始）</option>
              <option value="ongoing">进行中（立即开始）</option>
            </select>
            <span class="field-hint">「进行中」会将设备标记为维修保养并暂停借用</span>
          </div>
          <div class="field full">
            <label for="mf-note">维护说明</label>
            <textarea class="textarea" id="mf-note" name="note" maxlength="200" placeholder="维护内容、更换配件或注意事项（选填）"></textarea>
          </div>
        </div>`,
      foot: `<button type="button" class="btn ghost" data-close>取消</button>
        <button type="button" data-submit class="btn primary">创建任务</button>`,
      onSubmit(data, form) {
        const eq = eqById(data.equipmentId);
        if (!eq) return formError(form, '请选择设备', 'equipmentId');
        if (eq.status !== 'available') {
          return formError(form, `设备「${eq.name}」当前${EQ_STATUS[eq.status] ? EQ_STATUS[eq.status].label : '不可用'}，无法安排维护`, 'equipmentId');
        }
        if (!MAINT_TYPES.includes(data.type)) return formError(form, '请选择维护类型', 'type');
        if (!data.date) return formError(form, '请选择计划或开始日期', 'date');
        const cost = data.cost === '' ? 0 : Number(data.cost);
        if (!Number.isFinite(cost) || cost < 0) return formError(form, '费用需为不小于 0 的数字', 'cost');

        const status = data.status === 'ongoing' ? 'ongoing' : 'planned';
        state.maintenance.unshift({
          id: uid('MT', state.maintenance),
          equipmentId: eq.id,
          type: data.type,
          date: data.date,
          status,
          technician: (data.technician || '').trim(),
          cost,
          note: (data.note || '').trim(),
          completedDate: '',
        });
        if (status === 'ongoing') eq.status = 'maintenance';
        persist(); renderAll();
        toast(status === 'ongoing' ? `维护已开始：${eq.name} 已标记为「维修保养」` : `已创建${data.type}计划：${eq.name}`);
        return true;
      },
    });
  }

  function startMaintenance(id) {
    const m = state.maintenance.find(x => x.id === id);
    if (!m || m.status !== 'planned') return;
    const eq = eqById(m.equipmentId);
    if (!eq) {
      toast('关联设备不存在，无法开始维护', 'error');
      return;
    }
    if (eq.status !== 'available') {
      toast(`设备「${eq.name}」当前${EQ_STATUS[eq.status] ? EQ_STATUS[eq.status].label : '不可用'}，无法开始维护`, 'warn');
      return;
    }
    openConfirm({
      title: '开始维护',
      message: `确认开始 <strong>${esc(eq.name)}</strong> 的「${esc(m.type)}」任务？<br><span class="confirm-sub">开始后设备将标记为「维修保养」并暂停借用，直到维护完成。</span>`,
      confirmText: '开始维护',
      onConfirm() {
        m.status = 'ongoing';
        m.date = todayStr();
        eq.status = 'maintenance';
        persist(); renderAll();
        toast(`已开始维护：${eq.name}`, 'info');
      },
    });
  }

  function openCompleteMaintenance(id) {
    const m = state.maintenance.find(x => x.id === id);
    if (!m || m.status !== 'ongoing') return;
    const eq = eqById(m.equipmentId);

    openModal({
      title: '完成维护',
      subtitle: `${esc(eq ? eq.name : m.equipmentId)} · ${esc(m.type)}`,
      size: 'sm',
      body: `<div class="form-error" role="alert"></div>
        <div class="form-grid">
          <div class="field">
            <label for="cf-cost">实际费用（元）</label>
            <input class="input" id="cf-cost" name="cost" type="number" min="0" step="0.01" value="${m.cost ? esc(m.cost) : ''}" placeholder="选填" />
          </div>
          <div class="field">
            <label for="cf-date">完成日期</label>
            <input class="input" id="cf-date" type="date" value="${todayStr()}" disabled />
          </div>
          <div class="field full">
            <label for="cf-note">维护记录</label>
            <textarea class="textarea" id="cf-note" name="note" maxlength="200" rows="3">${esc(m.note || '')}</textarea>
            <span class="field-hint">记录处理过程、更换配件或校准结论</span>
          </div>
        </div>`,
      foot: `<button type="button" class="btn ghost" data-close>取消</button>
        <button type="button" data-submit class="btn primary">${icon('check', 16)}<span>确认完成</span></button>`,
      onSubmit(data, form) {
        const cost = data.cost === '' ? 0 : Number(data.cost);
        if (!Number.isFinite(cost) || cost < 0) return formError(form, '费用需为不小于 0 的数字', 'cost');
        m.cost = cost;
        m.note = (data.note || '').trim();
        m.status = 'done';
        m.completedDate = todayStr();
        if (eq && eq.status === 'maintenance') eq.status = 'available';
        persist(); renderAll();
        toast(`维护已完成${eq ? '：' + eq.name : ''}，设备已恢复空闲可用`);
        return true;
      },
    });
  }

  function deleteMaintenance(id) {
    const m = state.maintenance.find(x => x.id === id);
    if (!m) return;
    const eq = eqById(m.equipmentId);
    const ongoing = m.status === 'ongoing';
    openConfirm({
      title: '删除维护任务',
      message: `确定删除 <strong>${esc(eq ? eq.name : m.equipmentId)}</strong> 的「${esc(m.type)}」记录吗？${ongoing ? '<br><span class="confirm-sub">该任务正在进行中，删除后设备将恢复为「空闲可用」。</span>' : ''}`,
      confirmText: '确认删除',
      tone: 'danger',
      onConfirm() {
        state.maintenance = state.maintenance.filter(x => x.id !== id);
        if (ongoing && eq && eq.status === 'maintenance') eq.status = 'available';
        persist(); renderAll();
        toast('已删除维护记录', 'info');
      },
    });
  }

  /* ========================================================
     十五、导出 / 重置
     ======================================================== */
  function exportData() {
    const payload = {
      app: 'LabEquip',
      exportedAt: new Date().toISOString(),
      equipment: state.equipment,
      borrows: state.borrows,
      maintenance: state.maintenance,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lab-equipment-${todayStr()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('数据已导出为 JSON 文件');
  }

  function resetDemo() {
    openConfirm({
      title: '重置演示数据',
      message: '确定要将所有数据恢复为初始演示状态吗？<br><span class="confirm-sub">你新增或修改的设备、借还记录与维护任务都会被清空，此操作无法撤销。</span>',
      confirmText: '确认重置',
      tone: 'danger',
      onConfirm() {
        Object.assign(state, seedData());
        state.filters = {
          equipment: { q: '', category: '', status: '', cal: '' },
          borrow: { q: '', tab: 'all' },
          maintenance: { tab: 'all' },
        };
        state.assetHidden = false;
        persist(); renderAll();
        toast('已重置为演示数据', 'info');
      },
    });
  }

  /* ========================================================
     十六、事件分发
     ======================================================== */
  const ACTIONS = {
    'equipment-add': () => openEquipmentForm(),
    'equipment-view': ({ id }) => openEquipmentDrawer(id),
    'drawer-edit': ({ id }) => { closeDrawer(); openEquipmentForm(id); },
    'drawer-borrow': ({ id }) => { closeDrawer(); openBorrowForm(id); },
    'equipment-edit': ({ id }) => openEquipmentForm(id),
    'equipment-delete': ({ id }) => deleteEquipment(id),
    'equipment-reset': () => {
      state.filters.equipment = { q: '', category: '', status: '', cal: '' };
      renderEquipment();
    },
    'borrow-equipment': ({ id }) => openBorrowForm(id),
    'borrow-add': () => openBorrowForm(),
    'borrow-return': ({ id }) => returnBorrow(id),
    'borrow-delete': ({ id }) => deleteBorrow(id),
    'borrow-reset': () => {
      state.filters.borrow = { q: '', tab: 'all' };
      renderBorrow();
    },
    'maint-add': () => openMaintenanceForm(),
    'maint-start': ({ id }) => startMaintenance(id),
    'maint-complete': ({ id }) => openCompleteMaintenance(id),
    'maint-delete': ({ id }) => deleteMaintenance(id),
    'maint-reset': () => {
      state.filters.maintenance.tab = 'all';
      renderMaintenance();
    },
  };

  function handleClick(e) {
    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const fn = ACTIONS[actionEl.dataset.action];
      if (fn) fn(actionEl.dataset);
      return;
    }
    const gotoEl = e.target.closest('[data-goto]');
    if (gotoEl) {
      const ds = gotoEl.dataset;
      const view = ds.goto;
      if (view === 'borrow') {
        state.filters.borrow = { tab: ds.tab || 'all', q: ds.q || '' };
      } else if (view === 'maintenance') {
        state.filters.maintenance = { tab: ds.tab || 'all' };
      } else if (view === 'equipment') {
        const hasFilter = ds.category !== undefined || ds.status !== undefined || ds.cal !== undefined || ds.q !== undefined;
        state.filters.equipment = hasFilter
          ? { q: ds.q || '', category: ds.category || '', status: ds.status || '', cal: ds.cal || '' }
          : { q: '', category: '', status: '', cal: '' };
      }
      navigate(view);
    }
  }

  function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').classList.add('show');
  }
  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('show');
  }

  /* ========================================================
     十七、初始化
     ======================================================== */
  function init() {
    hydrate();
    hydrateIcons(document);

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });
    const brand = document.querySelector('.brand');
    if (brand) brand.addEventListener('click', closeSidebar);

    document.getElementById('quickAddBtn').addEventListener('click', () => openBorrowForm());
    document.getElementById('exportBtn').addEventListener('click', exportData);
    document.getElementById('resetBtn').addEventListener('click', resetDemo);
    document.getElementById('menuBtn').addEventListener('click', openSidebar);
    document.getElementById('sidebarBackdrop').addEventListener('click', closeSidebar);

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (modalOpen) closeModal();
        else if (drawerOpen) closeDrawer();
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const t = e.target;
        const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
        if (typing || modalOpen || drawerOpen) return;
        const gi = document.getElementById('globalSearch');
        if (gi && gi.offsetParent !== null) { e.preventDefault(); gi.focus(); gi.select(); }
      }
    });

    /* 全局搜索：输入设备 / 编号 / 负责人等，回车跳转设备台账并筛选 */
    const gsForm = document.getElementById('globalSearchForm');
    const gsInput = document.getElementById('globalSearch');
    if (gsForm && gsInput) {
      gsForm.addEventListener('submit', e => {
        e.preventDefault();
        const q = gsInput.value.trim();
        state.filters.equipment = { q, category: '', status: '', cal: '' };
        navigate('equipment');
      });
      gsInput.addEventListener('keydown', e => {
        if (e.key === 'Escape') { gsInput.value = ''; gsInput.blur(); }
      });
    }
    window.addEventListener('hashchange', () => {
      state.view = viewFromHash();
      closeSidebar();
      renderAll();
    });

    state.view = viewFromHash();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
