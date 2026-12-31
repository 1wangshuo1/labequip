/* =========================================================
   LabEquip · 实验室设备共享与借用平台
   纯前端静态站（无外部依赖），数据保存在 localStorage
   ========================================================= */
(() => {
  'use strict';

  /* ========================================================
     一、常量与工具
     ======================================================== */
  const STORAGE_KEY = 'labequip-booking-v2';
  const IDENTITY_KEY = 'labequip-identity-v2';

  const CATEGORIES = ['分析仪器', '通用设备', '计量器具', '安全防护'];
  const DEPARTMENTS = ['化学化工学院', '生命科学学院', '材料学院', '环境学院', '物理学院', '信息中心'];
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const IDENTITIES = {
    lin: { id: 'u-lin', role: 'borrower', name: '林晓', department: '化学化工学院', roleLabel: '借用人' },
    chen: { id: 'u-chen', role: 'admin', name: '陈静', department: '设备管理室', roleLabel: '设备管理员' },
  };

  const EQUIP_STATUS = {
    available: { label: '可借', cls: 'status-available', icon: 'checkCircle' },
    borrowed: { label: '已借出', cls: 'status-borrowed', icon: 'clock' },
    maintenance: { label: '维护中', cls: 'status-maintenance', icon: 'wrench' },
  };

  const BOOKING_STATUS = {
    pending: { label: '待审核', cls: 'status-pending', icon: 'hourglass' },
    confirmed: { label: '待取用', cls: 'status-confirmed', icon: 'calendar' },
    borrowed: { label: '借用中', cls: 'status-borrowing', icon: 'clock' },
    overdue: { label: '已逾期', cls: 'status-overdue', icon: 'alert' },
    returned: { label: '已归还', cls: 'status-returned', icon: 'checkCircle' },
    cancelled: { label: '已取消', cls: 'status-cancelled', icon: 'circleX' },
  };

  const BOOKING_BUCKETS = [
    { key: 'upcoming', label: '即将取用' },
    { key: 'active', label: '借用中' },
    { key: 'due', label: '待归还' },
    { key: 'history', label: '历史' },
  ];

  const TIME_OPTIONS = [];
  for (let h = 8; h <= 20; h++) {
    TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 20) TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:30`);
  }

  const ICON_PATHS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3v3a5 5 0 0 0 5 5 5 5 0 0 0 5-5V3M7 21v-3a5 5 0 0 1 5-5 5 5 0 0 1 5 5v3"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clipboard: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 7.8 8 9 4.5-1.2 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    circleX: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  };

  function icon(name, size = 18, cls = '') {
    const p = ICON_PATHS[name] || ICON_PATHS.info;
    return `<svg class="icon${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);

  const pad2 = (n) => String(n).padStart(2, '0');
  const prefersReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function dateInput(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function dtInput(d) {
    return `${dateInput(d)}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function parseLocal(value) {
    if (!value) return null;
    const s = String(value);
    const [datePart, timePart = '00:00'] = s.split('T');
    const [y, m, d] = datePart.split('-').map(Number);
    const [hh, mm] = timePart.split(':').map(Number);
    if (!y || !m || !d) return null;
    const dt = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  function shiftDate(n, base) {
    const d = base ? new Date(base) : new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return dateInput(d);
  }
  const at = (n, time) => `${shiftDate(n)}T${time}`;

  function formatDateCN(value) {
    const d = parseLocal(value);
    if (!d) return '—';
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS[d.getDay()]}`;
  }
  function formatDateTimeCN(value) {
    const d = parseLocal(value);
    if (!d) return '—';
    return `${formatDateCN(value)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function formatRangeCN(start, end) {
    const s = parseLocal(start);
    const e = parseLocal(end);
    if (!s || !e) return '—';
    if (sameDay(s, e)) {
      return `${formatDateCN(start)} ${pad2(s.getHours())}:${pad2(s.getMinutes())}–${pad2(e.getHours())}:${pad2(e.getMinutes())}`;
    }
    return `${formatDateTimeCN(start)} – ${formatDateTimeCN(end)}`;
  }
  function formatCompactRange(start, end) {
    const s = parseLocal(start);
    const e = parseLocal(end);
    if (!s || !e) return '请选择时间';
    const sd = `${s.getMonth() + 1}月${s.getDate()}日 ${pad2(s.getHours())}:${pad2(s.getMinutes())}`;
    if (sameDay(s, e)) return `${sd}–${pad2(e.getHours())}:${pad2(e.getMinutes())}`;
    return `${sd} – ${e.getMonth() + 1}月${e.getDate()}日 ${pad2(e.getHours())}:${pad2(e.getMinutes())}`;
  }
  function formatDuration(start, end) {
    const s = parseLocal(start);
    const e = parseLocal(end);
    if (!s || !e || e <= s) return '—';
    const mins = Math.round((e - s) / 60000);
    const days = Math.floor(mins / 1440);
    const hours = Math.floor((mins % 1440) / 60);
    const rem = mins % 60;
    const parts = [];
    if (days) parts.push(`${days} 天`);
    if (hours) parts.push(`${hours} 小时`);
    if (rem && !days) parts.push(`${rem} 分钟`);
    return parts.join(' ') || '不足 1 分钟';
  }
  function timePart(value) {
    const d = parseLocal(value);
    return d ? `${pad2(d.getHours())}:${pad2(d.getMinutes())}` : '09:00';
  }
  function datePart(value) {
    return String(value || '').slice(0, 10);
  }
  function daysOverdue(end) {
    const d = parseLocal(end);
    if (!d) return 0;
    return Math.max(1, Math.ceil((Date.now() - d.getTime()) / 86400000));
  }
  function dueSoonLabel(end) {
    const e = parseLocal(end);
    if (!e) return '';
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    if (sameDay(e, today)) return '今天到期';
    if (sameDay(e, tomorrow)) return '明天到期';
    return '即将到期';
  }
  function isDueSoon(b, now = new Date()) {
    const e = parseLocal(b.end);
    if (!e || e < now) return false;
    const end = new Date(now);
    end.setDate(end.getDate() + 1);
    end.setHours(23, 59, 59, 999);
    return e <= end;
  }

  /* ========================================================
     二、数据与持久化
     ======================================================== */
  function seedData() {
    const equipment = [
      {
        id: 'SB-1001', name: '高效液相色谱仪', model: 'Agilent 1260 Infinity II', category: '分析仪器',
        location: 'A栋 302 分析室', owner: '张明远', image: 'assets/img/eq-hplc.svg',
        summary: '用于药物含量与有关物质分析，需定期更换泵头密封圈。',
        specs: [['检测器', '二极管阵列检测器（DAD）'], ['泵', '四元低压梯度泵'], ['流速范围', '0.001–10 mL/min'], ['柱温箱', '室温 +10 °C 至 80 °C'], ['进样器', '自动进样器，100 位样品盘']],
      },
      {
        id: 'SB-1002', name: '气相色谱-质谱联用仪', model: 'Shimadzu GCMS-QP2020 NX', category: '分析仪器',
        location: 'A栋 302 分析室', owner: '张明远', image: 'assets/img/eq-gcms.svg',
        summary: '用于挥发性有机物定性定量分析，需使用高纯氦气。',
        specs: [['质量范围', 'm/z 1.5–1090'], ['离子化方式', 'EI'], ['柱温箱', '室温 +4 °C 至 450 °C'], ['进样方式', '自动进样器'], ['载气', '高纯氦气']],
      },
      {
        id: 'SB-1005', name: '台式高速冷冻离心机', model: 'Eppendorf 5424 R', category: '通用设备',
        location: 'A栋 105 样本处理室', owner: '王雪', image: 'assets/img/eq-centrifuge.svg',
        summary: '最高转速 21,130 rpm，需配套转子使用。',
        specs: [['最高转速', '21,130 rpm'], ['最大容量', '24 × 1.5/2.0 mL'], ['温控范围', '−10 °C 至 +40 °C'], ['转子', 'FA-45-24-11']],
      },
      {
        id: 'SB-1003', name: '电子分析天平', model: 'METTLER TOLEDO ME204', category: '计量器具',
        location: 'B栋 210 计量室', owner: '周静', image: 'assets/img/eq-balance.svg',
        summary: '精度 0.1 mg，称量前需预热 30 分钟。',
        specs: [['最大称量', '220 g'], ['可读性', '0.1 mg'], ['秤盘直径', 'Ø 90 mm'], ['校准方式', '内部校准']],
      },
      {
        id: 'SB-1007', name: '生物安全柜', model: 'Thermo 1300 Series A2', category: '安全防护',
        location: 'A栋 105 样本处理室', owner: '王雪', image: 'assets/img/eq-biosafety.svg',
        summary: 'II 级 A2 型生物安全柜，用于无菌操作与样本防护。',
        specs: [['类型', 'II 级 A2 型'], ['工作区宽度', '1200 mm'], ['过滤', '送风与排风 HEPA 过滤'], ['工作区高度', '可调前窗']],
      },
      {
        id: 'SB-1009', name: '倒置荧光显微镜', model: 'Olympus IX73', category: '分析仪器',
        location: 'A栋 108 细胞培养室', owner: '刘洋', image: 'assets/img/eq-microscope.svg',
        summary: '配 DP80 相机与 U-RFL-T 荧光光源。',
        specs: [['观察方式', '明场、相差、荧光'], ['相机', 'Olympus DP80'], ['荧光光源', 'U-RFL-T'], ['物镜', '4× / 10× / 20× / 40×']],
      },
      {
        id: 'SB-1008', name: '二氧化碳培养箱', model: 'Thermo Heracell 150i', category: '通用设备',
        location: 'A栋 108 细胞培养室', owner: '刘洋', image: 'assets/img/eq-incubator.svg',
        summary: '每日检查 CO₂ 浓度与培养箱水位。',
        specs: [['有效容积', '150 L'], ['CO₂ 范围', '0–20%'], ['温度范围', '室温 +3 °C 至 50 °C'], ['内胆', '不锈钢']],
      },
      {
        id: 'SB-1006', name: '超纯水系统', model: 'Millipore Milli-Q IQ 7000', category: '通用设备',
        location: 'A栋 105 样本处理室', owner: '王雪', image: 'assets/img/eq-water.svg',
        summary: '产水电阻率 18.2 MΩ·cm，需定期更换纯化柱。',
        specs: [['电阻率', '18.2 MΩ·cm（25 °C）'], ['产水量', '2 L/min'], ['总有机碳', '≤ 5 ppb'], ['取水方式', '定量取水臂']],
      },
      {
        id: 'SB-1004', name: '紫外可见分光光度计', model: 'Shimadzu UV-2600i', category: '分析仪器',
        location: 'A栋 302 分析室', owner: '陈子昂', image: 'assets/img/eq-uvvis.svg',
        summary: '用于液体样品吸光度与透过率测定。',
        specs: [['波长范围', '185–900 nm'], ['光谱带宽', '1 nm'], ['光学系统', '双光束'], ['样品室', '标准 10 mm 比色皿']],
      },
      {
        id: 'SB-1012', name: '移液器套装', model: 'Eppendorf Research plus', category: '计量器具',
        location: 'B栋 210 计量室', owner: '周静', image: 'assets/img/eq-pipettes.svg',
        summary: '含 0.5–10 μL、10–100 μL、100–1000 μL 三支。',
        specs: [['量程', '0.5–10 μL / 10–100 μL / 100–1000 μL'], ['支数', '3 支'], ['灭菌', '可整支高温高压灭菌']],
      },
    ];

    const bookings = [
      { id: 'BK-4001', equipmentId: 'SB-1001', userId: 'u-lin', borrower: '林晓', department: '化学化工学院', purpose: '药物含量与有关物质分析', start: at(1, '09:00'), end: at(1, '18:00'), status: 'pending', createdAt: `${shiftDate(0)}T08:40` },
      { id: 'BK-4002', equipmentId: 'SB-1004', userId: 'u-lin', borrower: '林晓', department: '化学化工学院', purpose: '水样吸光度测定', start: at(2, '09:00'), end: at(2, '17:00'), status: 'confirmed', createdAt: `${shiftDate(-1)}T15:10`, reviewedAt: `${shiftDate(-1)}T16:00` },
      { id: 'BK-4003', equipmentId: 'SB-1012', userId: 'u-lin', borrower: '林晓', department: '化学化工学院', purpose: '样品前处理移液', start: at(-1, '09:00'), end: at(5, '18:00'), status: 'borrowed', createdAt: `${shiftDate(-2)}T10:00`, reviewedAt: `${shiftDate(-2)}T10:30`, pickedUpAt: at(-1, '09:05') },
      { id: 'BK-4004', equipmentId: 'SB-1006', userId: 'u-lin', borrower: '林晓', department: '化学化工学院', purpose: '配制流动相', start: at(-10, '09:00'), end: at(-9, '18:00'), status: 'returned', createdAt: `${shiftDate(-11)}T11:00`, reviewedAt: `${shiftDate(-11)}T11:20`, pickedUpAt: at(-10, '09:00'), returnedAt: at(-9, '16:20') },
      { id: 'BK-4005', equipmentId: 'SB-1008', userId: 'u-lin', borrower: '林晓', department: '化学化工学院', purpose: '细胞培养', start: at(-2, '09:00'), end: at(1, '12:00'), status: 'borrowed', createdAt: `${shiftDate(-3)}T09:10`, reviewedAt: `${shiftDate(-3)}T09:30`, pickedUpAt: at(-2, '09:00') },
      { id: 'BK-4006', equipmentId: 'SB-1009', userId: 'u-zhao', borrower: '赵一鸣', department: '生命科学学院', purpose: '细胞转染效率观察', start: at(-9, '09:00'), end: at(-2, '18:00'), status: 'borrowed', createdAt: `${shiftDate(-10)}T14:00`, reviewedAt: `${shiftDate(-10)}T14:30`, pickedUpAt: at(-9, '09:10') },
      { id: 'BK-4007', equipmentId: 'SB-1007', userId: 'u-gao', borrower: '高远', department: '生命科学学院', purpose: '无菌操作与样本处理', start: at(3, '09:00'), end: at(3, '13:00'), status: 'pending', createdAt: `${shiftDate(0)}T09:15` },
      { id: 'BK-4008', equipmentId: 'SB-1006', userId: 'u-gao', borrower: '高远', department: '生命科学学院', purpose: '制备超纯水', start: at(1, '14:00'), end: at(1, '17:00'), status: 'confirmed', createdAt: `${shiftDate(-1)}T09:00`, reviewedAt: `${shiftDate(-1)}T09:40` },
      { id: 'BK-4009', equipmentId: 'SB-1003', userId: 'u-wang', borrower: '王雪', department: '材料学院', purpose: '标准品称量', start: at(4, '09:00'), end: at(4, '12:00'), status: 'confirmed', createdAt: `${shiftDate(-1)}T16:20`, reviewedAt: `${shiftDate(-1)}T16:50` },
      { id: 'BK-4010', equipmentId: 'SB-1002', userId: 'u-li', borrower: '李思雨', department: '化学化工学院', purpose: '环境水样 VOCs 检测', start: at(-25, '09:00'), end: at(-20, '18:00'), status: 'returned', createdAt: `${shiftDate(-26)}T10:00`, reviewedAt: `${shiftDate(-26)}T10:30`, pickedUpAt: at(-25, '09:00'), returnedAt: at(-20, '17:00') },
      { id: 'BK-4011', equipmentId: 'SB-1002', userId: 'u-li', borrower: '李思雨', department: '化学化工学院', purpose: '环境水样中挥发性有机物检测', start: at(-5, '09:00'), end: at(3, '18:00'), status: 'borrowed', createdAt: `${shiftDate(-6)}T10:00`, reviewedAt: `${shiftDate(-6)}T10:30`, pickedUpAt: at(-5, '09:00') },
    ];

    const maintenance = [
      { id: 'MT-2001', equipmentId: 'SB-1005', status: 'ongoing', start: at(-2, '10:30'), end: '', note: '离心机运行异响并伴随震动，等待配件到货后更换。', technician: '王建国' },
      { id: 'MT-2002', equipmentId: 'SB-1001', status: 'done', start: at(-25, '09:00'), end: at(-24, '16:00'), note: '更换泵头密封圈与在线过滤器，完成流路清洗及压力测试。', technician: '王建国' },
    ];

    return { equipment, bookings, maintenance, nextSeq: 4012 };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = seedData();
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded)); } catch (e) { /* 静默降级为内存 */ }
        return { data: seeded, error: false };
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.equipment) || !Array.isArray(parsed.bookings) || !Array.isArray(parsed.maintenance)) {
        throw new Error('bad shape');
      }
      if (!parsed.nextSeq) parsed.nextSeq = 4012;
      return { data: parsed, error: false };
    } catch (e) {
      return { data: seedData(), error: true };
    }
  }

  function loadIdentity() {
    try {
      const key = localStorage.getItem(IDENTITY_KEY);
      return key && IDENTITIES[key] ? key : null;
    } catch (e) {
      return null;
    }
  }

  const state = {
    data: seedData(),
    dataError: false,
    identityId: null,
    route: { name: 'home', params: new URLSearchParams() },
    catalog: { q: '', category: '', location: '', availability: 'all' },
    catalogLoaded: false,
    catalogTimer: null,
    confirmCancelId: null,
    pendingScroll: null,
    panelSlot: null,
    bookingDraft: null,
    bookingDraftKey: null,
    bookingErrors: {},
    bookingSubmitting: false,
    bookingSuccess: null,
    storageWarned: false,
  };

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    } catch (e) {
      if (!state.storageWarned) {
        state.storageWarned = true;
        toast('无法写入本机浏览器，数据仅在本次会话保留', 'error');
      }
    }
  }

  function getIdentity() {
    return state.identityId ? IDENTITIES[state.identityId] : null;
  }
  function setIdentity(key) {
    if (!IDENTITIES[key]) return;
    state.identityId = key;
    try { localStorage.setItem(IDENTITY_KEY, key); } catch (e) { /* ignore */ }
    renderIdentityButton();
  }

  /* ========================================================
     三、业务派生
     ======================================================== */
  const findEquipment = (id) => state.data.equipment.find((e) => e.id === id);
  const eqName = (id) => {
    const e = findEquipment(id);
    return e ? e.name : '设备已删除';
  };
  const findBooking = (id) => state.data.bookings.find((b) => b.id === id);
  const activeStatuses = ['pending', 'confirmed', 'borrowed'];

  function ongoingMaintenance(eqId) {
    return state.data.maintenance.find((m) => m.equipmentId === eqId && m.status === 'ongoing');
  }
  function currentBorrow(eqId) {
    return state.data.bookings.find((b) => b.equipmentId === eqId && b.status === 'borrowed');
  }
  function equipmentStatus(eq) {
    if (ongoingMaintenance(eq.id)) return { key: 'maintenance', ...EQUIP_STATUS.maintenance };
    if (currentBorrow(eq.id)) return { key: 'borrowed', ...EQUIP_STATUS.borrowed };
    return { key: 'available', ...EQUIP_STATUS.available };
  }
  function bookingPhase(b) {
    if (b.status === 'borrowed' && parseLocal(b.end) && parseLocal(b.end).getTime() < Date.now()) return 'overdue';
    return b.status;
  }
  function bookingBucket(b) {
    const phase = bookingPhase(b);
    if (phase === 'pending' || phase === 'confirmed') return 'upcoming';
    if (phase === 'overdue') return 'due';
    if (phase === 'borrowed') return isDueSoon(b) ? 'due' : 'active';
    return 'history';
  }
  function equipStatusHTML(key, small = false) {
    const s = EQUIP_STATUS[key] || EQUIP_STATUS.available;
    return `<span class="status ${s.cls}${small ? ' status-sm' : ''}">${icon(s.icon, small ? 15 : 16)}<span>${s.label}</span></span>`;
  }
  function bookingStatusHTML(b, small = false) {
    const key = bookingPhase(b);
    const s = BOOKING_STATUS[key] || BOOKING_STATUS.cancelled;
    return `<span class="status ${s.cls}${small ? ' status-sm' : ''}">${icon(s.icon, small ? 15 : 16)}<span>${s.label}</span></span>`;
  }
  function equipmentCounts() {
    const counts = { available: 0, borrowed: 0, maintenance: 0 };
    state.data.equipment.forEach((e) => { counts[equipmentStatus(e).key] += 1; });
    return { total: state.data.equipment.length, ...counts };
  }
  function equipmentSummaryLine() {
    const c = equipmentCounts();
    return `在册 ${c.total} 台 · 可借 ${c.available} 台 · 已借出 ${c.borrowed} 台 · 维护中 ${c.maintenance} 台`;
  }
  function catalogCountText(list, total, hasFilter) {
    if (!hasFilter) return '按可借优先排列';
    const available = list.filter((e) => equipmentStatus(e).key === 'available').length;
    return `显示 ${list.length} 台，其中可借 ${available} 台`;
  }
  function roundBookableSlot(d) {
    const dt = new Date(d);
    const mins = dt.getMinutes();
    if (mins === 0) { /* ok */ }
    else if (mins < 30) dt.setMinutes(30, 0, 0);
    else dt.setHours(dt.getHours() + 1, 0, 0, 0);
    if (dt.getHours() < 8) dt.setHours(8, 0, 0, 0);
    if (dt.getHours() >= 20) { dt.setDate(dt.getDate() + 1); dt.setHours(8, 0, 0, 0); }
    return dt;
  }
  function earliestText(eq) {
    const st = equipmentStatus(eq);
    if (st.key === 'maintenance') return '恢复时间待确认';
    const when = (d) => {
      if (!d) return '现在可借';
      const dd = new Date(d);
      dd.setHours(0, 0, 0, 0);
      const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
      return `最早 ${dd.getMonth() + 1}月${dd.getDate()}日 ${hm}`;
    };
    if (st.key === 'borrowed') {
      const b = currentBorrow(eq.id);
      const end = b ? parseLocal(b.end) : null;
      if (!end || end.getTime() < Date.now()) return '借用逾期，归还后可借';
      return when(roundBookableSlot(end));
    }
    const def = defaultAvailableRange(eq);
    return when(parseLocal(`${def.startDate}T${def.startTime}`));
  }

  function validateSlot(eq, startStr, endStr, opts = {}) {
    const start = parseLocal(startStr);
    const end = parseLocal(endStr);
    if (!start || !end) return { ok: false, code: 'invalid', message: '请选择取用和归还时间' };
    const now = new Date();
    if (start.getTime() < now.getTime() - 5 * 60000) return { ok: false, code: 'past', message: '取用时间需晚于现在' };
    if (end.getTime() <= start.getTime()) return { ok: false, code: 'order', message: '归还时间需晚于取用时间' };
    const windowEnd = new Date(now);
    windowEnd.setHours(23, 59, 0, 0);
    windowEnd.setDate(windowEnd.getDate() + 13);
    if (start > windowEnd || end > windowEnd) return { ok: false, code: 'window', message: '档期仅开放未来 14 天，请调整日期' };
    if (ongoingMaintenance(eq.id)) return { ok: false, code: 'maintenance', message: '维护中，恢复时间待确认' };
    const conflict = state.data.bookings.find((b) =>
      b.id !== opts.excludeId &&
      b.equipmentId === eq.id &&
      activeStatuses.includes(b.status) &&
      start < parseLocal(b.end) &&
      end > parseLocal(b.start)
    );
    if (conflict) {
      return { ok: false, code: 'conflict', message: `所选时段与已有预约冲突（${formatCompactRange(conflict.start, conflict.end)}），请调整时间` };
    }
    return { ok: true, code: 'ok', message: `该时段可预约 · 共 ${formatDuration(startStr, endStr)}` };
  }

  /* ========================================================
     四、路由与提示
     ======================================================== */
  function parseHash() {
    const raw = (location.hash || '#/').replace(/^#/, '') || '/';
    const qIdx = raw.indexOf('?');
    const pathPart = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    const queryPart = qIdx >= 0 ? raw.slice(qIdx + 1) : '';
    const seg = pathPart.split('/').filter(Boolean).map((s) => {
      try { return decodeURIComponent(s); } catch (e) { return s; }
    });
    const params = new URLSearchParams(queryPart);
    const route = { name: 'home', params };
    if (seg.length === 0) route.name = 'home';
    else if (seg[0] === 'equipment' && seg.length === 1) route.name = 'equipment';
    else if (seg[0] === 'equipment' && seg.length === 2) { route.name = 'detail'; route.id = seg[1]; }
    else if (seg[0] === 'book' && seg.length === 2) { route.name = 'book'; route.id = seg[1]; }
    else if (seg[0] === 'borrowings' && seg.length === 1) route.name = 'borrowings';
    else if (seg[0] === 'admin' && seg.length === 1) route.name = 'admin';
    else route.name = 'notfound';
    return route;
  }

  function navigate(hash) {
    if (location.hash === hash) {
      renderCurrent();
    } else {
      location.hash = hash;
    }
  }

  function toast(message, type = 'success') {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    const iconName = type === 'error' ? 'alert' : type === 'info' ? 'info' : 'checkCircle';
    el.innerHTML = `${icon(iconName, 17)}<span>${esc(message)}</span>`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  /* ========================================================
     五、对话框 / 抽屉
     ======================================================== */
  let dialogReturnFocus = null;

  function openDialog({ title, description = '', body = '', actions = '', size = 'md', variant = 'dialog', onMount }) {
    const root = document.getElementById('dialogRoot');
    dialogReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (variant === 'drawer') {
      root.innerHTML = `<dialog class="dialog drawer-dialog" aria-labelledby="dialogTitle">
        <div class="drawer-card">
          <div class="drawer-head">
            <div><h2 class="dialog-title" id="dialogTitle">${title}</h2>${description ? `<div class="dialog-desc">${description}</div>` : ''}</div>
            <button type="button" class="icon-btn dialog-close" data-dialog-close aria-label="关闭抽屉">${icon('x', 18)}</button>
          </div>
          <div class="drawer-body">${body}</div>
          ${actions ? `<div class="drawer-actions">${actions}</div>` : ''}
        </div>
      </dialog>`;
    } else {
      root.innerHTML = `<dialog class="dialog" aria-labelledby="dialogTitle">
        <div class="dialog-card${size === 'sm' ? ' dialog-sm' : ''}">
          <div class="dialog-head">
            <div><h2 class="dialog-title" id="dialogTitle">${title}</h2>${description ? `<div class="dialog-desc">${description}</div>` : ''}</div>
            <button type="button" class="icon-btn dialog-close" data-dialog-close aria-label="关闭对话框">${icon('x', 18)}</button>
          </div>
          <div class="dialog-body">${body}</div>
          ${actions ? `<div class="dialog-actions">${actions}</div>` : ''}
        </div>
      </dialog>`;
    }
    const dlg = root.querySelector('dialog');
    if (!dlg) return null;
    document.body.classList.add('dialog-open');
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(); });
    dlg.addEventListener('mousedown', (e) => { if (e.target === dlg) closeDialog(); });
    dlg.showModal();
    root.querySelectorAll('[data-dialog-close]').forEach((btn) => btn.addEventListener('click', closeDialog));
    if (onMount) onMount(dlg);
    return dlg;
  }

  function closeDialog() {
    const root = document.getElementById('dialogRoot');
    const dlg = root.querySelector('dialog');
    if (!dlg) return;
    try { dlg.close(); } catch (e) { /* ignore */ }
    root.innerHTML = '';
    document.body.classList.remove('dialog-open');
    const rf = dialogReturnFocus;
    dialogReturnFocus = null;
    if (rf && document.contains(rf)) {
      try { rf.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    } else {
      const main = document.getElementById('main');
      if (main) main.focus({ preventScroll: true });
    }
  }

  function openConfirm({ title, description, confirmLabel = '确认', cancelLabel = '取消', danger = false, onConfirm }) {
    openDialog({
      title: esc(title),
      description: description || '',
      size: 'sm',
      body: '',
      actions: `<button type="button" class="btn btn-ghost" data-cancel>${esc(cancelLabel)}</button><button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-confirm>${esc(confirmLabel)}</button>`,
      onMount(dlg) {
        const cancelBtn = dlg.querySelector('[data-cancel]');
        const confirmBtn = dlg.querySelector('[data-confirm]');
        cancelBtn.addEventListener('click', closeDialog);
        confirmBtn.addEventListener('click', () => {
          closeDialog();
          onConfirm();
        });
        (danger ? cancelBtn : confirmBtn).focus();
      },
    });
  }

  function openIdentityDialog({ mode = 'any', onPick }) {
    const roles = mode === 'borrower' ? ['borrower'] : mode === 'admin' ? ['admin'] : ['borrower', 'admin'];
    const keys = Object.keys(IDENTITIES).filter((k) => roles.includes(IDENTITIES[k].role));
    const title = mode === 'borrower' ? '选择借用人身份' : mode === 'admin' ? '选择管理员身份' : '选择演示身份';
    const desc = mode === 'borrower'
      ? '预约借用需要借用人身份。演示环境不连接真实登录。'
      : mode === 'admin'
        ? '管理端需要设备管理员身份。演示环境不连接真实登录。'
        : '演示环境不连接真实登录，选择一个身份继续。';
    const body = `<div class="identity-options">${keys.map((k) => {
      const idn = IDENTITIES[k];
      const detail = idn.role === 'borrower'
        ? `${idn.department} · 可预约设备、查看我的借用`
        : `${idn.department} · 审核预约、登记取用与归还`;
      const current = state.identityId === k;
      return `<button type="button" class="identity-option${current ? ' is-current' : ''}" data-identity="${k}"${current ? ' aria-pressed="true"' : ''}>
        <span class="identity-avatar" aria-hidden="true">${esc(idn.name.slice(0, 1))}</span>
        <span class="identity-option-main">
          <span class="identity-option-title">
            <span class="identity-option-name">${esc(idn.name)}</span>
            <span class="identity-option-role">${esc(idn.roleLabel)}</span>
            ${current ? '<span class="identity-option-current">当前</span>' : ''}
          </span>
          <span class="identity-option-desc">${esc(detail)}</span>
        </span>
        <span class="identity-option-go" aria-hidden="true">${icon('chevronRight', 18)}</span>
      </button>`;
    }).join('')}</div>`;
    openDialog({
      title,
      description: desc,
      body,
      actions: `<span class="dialog-foot-note">${mode === 'any' ? '可在右上角随时切换身份' : '身份只保存在本机浏览器'}</span><button type="button" class="btn btn-ghost btn-sm" data-dialog-close>取消</button>`,
      size: 'sm',
      onMount(dlg) {
        const options = [...dlg.querySelectorAll('[data-identity]')];
        options.forEach((btn) => btn.addEventListener('click', () => onPick(btn.dataset.identity)));
        const target = dlg.querySelector('[data-identity][aria-pressed="true"]') || options[0];
        if (target) target.focus();
      },
    });
  }

  function requireBorrower(action) {
    const identity = getIdentity();
    if (identity && identity.role === 'borrower') { action(); return; }
    openIdentityDialog({
      mode: 'borrower',
      onPick(key) {
        setIdentity(key);
        closeDialog();
        action();
      },
    });
  }

  function openMobileMenu() {
    const body = `<div class="mobile-menu-list">
      <a href="#/equipment">设备目录 ${icon('chevronRight', 18)}</a>
      <a href="#/" data-scroll="how">借用流程 ${icon('chevronRight', 18)}</a>
      <a href="#/borrowings">我的借用 ${icon('chevronRight', 18)}</a>
      <a href="#/admin">管理端 ${icon('chevronRight', 18)}</a>
    </div>`;
    openDialog({ title: '导航', size: 'sm', body, actions: '', onMount(dlg) { const first = dlg.querySelector('.mobile-menu-list a'); if (first) first.focus(); } });
  }

  function openEquipmentDrawer(id) {
    const eq = findEquipment(id);
    if (!eq) { toast('设备不存在或已被移除', 'error'); return; }
    const st = equipmentStatus(eq);
    const borrow = currentBorrow(eq.id);
    const maint = ongoingMaintenance(eq.id);
    const statusHTML = equipStatusHTML(st.key, true);
    const body = `
      <figure class="drawer-media"><img src="${esc(eq.image)}" width="1200" height="900" alt="${esc(eq.name)}（${esc(eq.model)}）设备图"></figure>
      <section class="drawer-section">
        <h3>设备信息</h3>
        <dl class="spec-grid">
          <div class="spec-item"><dt>资产编号</dt><dd><span class="asset-plate">${esc(eq.id)}</span></dd></div>
          <div class="spec-item"><dt>型号</dt><dd>${esc(eq.model)}</dd></div>
          <div class="spec-item"><dt>分类</dt><dd>${esc(eq.category)}</dd></div>
          <div class="spec-item"><dt>存放位置</dt><dd>${esc(eq.location)}</dd></div>
          <div class="spec-item"><dt>负责人</dt><dd>${esc(eq.owner)}</dd></div>
          <div class="spec-item"><dt>当前状态</dt><dd>${statusHTML}</dd></div>
        </dl>
      </section>
      <section class="drawer-section">
        <h3>当前借用</h3>
        ${borrow
          ? `<dl class="spec-grid">
              <div class="spec-item"><dt>借用人</dt><dd>${esc(borrow.borrower)} · ${esc(borrow.department)}</dd></div>
              <div class="spec-item"><dt>应还时间</dt><dd>${esc(formatDateTimeCN(borrow.end))}${parseLocal(borrow.end) < new Date() ? `（已逾期 ${daysOverdue(borrow.end)} 天）` : ''}</dd></div>
              <div class="spec-item"><dt>用途</dt><dd>${esc(borrow.purpose)}</dd></div>
            </dl>`
          : `<p>当前没有借用中的记录。</p>`}
      </section>
      ${maint ? `<section class="drawer-section"><h3>维护说明</h3><p>自 ${esc(formatDateTimeCN(maint.start))} 起维护中。${esc(maint.note || '维护说明 [待确认]')}</p></section>` : ''}
    `;
    const actionButtons = [];
    if (st.key === 'available') actionButtons.push(`<button type="button" class="btn btn-ghost" data-action="set-maintenance" data-id="${esc(eq.id)}">设为维护中</button>`);
    if (borrow) actionButtons.push(`<button type="button" class="btn btn-secondary" data-action="request-return" data-id="${esc(borrow.id)}">登记归还</button>`);
    if (st.key === 'maintenance' && maint) actionButtons.push(`<button type="button" class="btn btn-secondary" data-action="end-maintenance" data-id="${esc(maint.id)}">结束维护</button>`);
    actionButtons.push(`<a class="btn btn-secondary" href="#/equipment/${encodeURIComponent(eq.id)}">查看设备</a>`);
    openDialog({
      variant: 'drawer',
      title: esc(eq.name),
      description: `${statusHTML}<span class="asset-plate">${esc(eq.id)}</span>`,
      body,
      actions: actionButtons.join(''),
    });
  }

  /* ========================================================
     六、页面渲染 · 首页
     ======================================================== */
  function equipTileHTML(e, feature = false) {
    const st = equipmentStatus(e);
    return `<a class="device-tile${feature ? ' device-tile-feature' : ''}" href="#/equipment/${encodeURIComponent(e.id)}">
      <div class="device-tile-media"><img src="${esc(e.image)}" width="1200" height="900" alt="${esc(e.name)}（${esc(e.model)}）技术示意图" ${feature ? 'fetchpriority="low"' : 'loading="lazy"'}></div>
      <div class="device-tile-body">
        <div class="device-tile-heading">
          <h3 class="device-tile-title">${esc(e.name)}</h3>
          <p class="device-tile-model">${esc(e.model)}</p>
        </div>
        <div class="device-tile-meta">
          <span class="device-tile-status">${equipStatusHTML(st.key, true)}<span class="device-tile-earliest">${esc(earliestText(e))}</span></span>
          <span class="device-tile-loc">${icon('mapPin', 15)}<span>${esc(e.location)}</span></span>
        </div>
        <div class="device-tile-foot">
          <span class="asset-plate">${esc(e.id)}</span>
          <span class="device-tile-cta">${st.key === 'available' ? '查看并预约' : '查看设备'}${icon('chevronRight', 16)}</span>
        </div>
      </div>
    </a>`;
  }

  function viewHome() {
    const featured = ['SB-1001', 'SB-1007', 'SB-1009', 'SB-1005'].map(findEquipment).filter(Boolean);
    const main = featured[0];
    const side = featured.slice(1);
    const counts = equipmentCounts();
    return `<div class="home home-v2">
      <section class="hero" aria-labelledby="heroTitle">
        <div class="hero-inner">
          <div class="hero-copy">
            <h1 id="heroTitle">借一台设备，<br>做完这次实验。</h1>
            <p class="hero-lede">${counts.total} 台实验室设备，当前 ${counts.available} 台可借。查看位置、状态与未来 14 天档期，提交预约，审核通过后到指定实验室取用。</p>
            <div class="hero-actions">
              <a class="btn btn-primary btn-lg" href="#/equipment">浏览设备</a>
              <a class="btn btn-secondary btn-lg" href="#/" data-scroll="how">查看借用流程</a>
            </div>
            <dl class="hero-specs">
              <div><dt>在册设备</dt><dd>${counts.total} 台</dd></div>
              <div><dt>当前可借</dt><dd>${counts.available} 台</dd></div>
              <div><dt>开放档期</dt><dd>14 天</dd></div>
            </dl>
          </div>
          <figure class="hero-media">
            <img src="assets/img/hero.svg" width="1600" height="900" alt="高效液相色谱仪技术示意图" fetchpriority="high">
          </figure>
        </div>
      </section>

      <section class="section how-section" id="how" aria-labelledby="howTitle">
        <div class="container">
          <div class="section-head">
            <h2 class="section-title" id="howTitle">借用流程</h2>
          </div>
          <ol class="steps">
            <li class="step"><span class="step-no" aria-hidden="true">01</span><h3>选设备与时间</h3><p>在目录里按分类、位置或可借状态筛选，查看未来 14 天档期。</p></li>
            <li class="step"><span class="step-no" aria-hidden="true">02</span><h3>提交预约</h3><p>填写使用人与用途；管理员审核通过后，状态变为「待取用」。</p></li>
            <li class="step"><span class="step-no" aria-hidden="true">03</span><h3>取用与归还</h3><p>到设备所在实验室登记取用，用毕后在「我的借用」登记归还。</p></li>
          </ol>
        </div>
      </section>

      <section class="section featured-section" id="featured" aria-labelledby="featuredTitle">
        <div class="container">
          <div class="section-head-row">
            <div class="section-head"><h2 class="section-title" id="featuredTitle">精选设备</h2></div>
            <a class="text-link" href="#/equipment">查看全部设备 ${icon('chevronRight', 16)}</a>
          </div>
          <div class="featured-grid">
            ${main ? equipTileHTML(main, true) : ''}
            <div class="featured-side">${side.map((e) => equipTileHTML(e)).join('')}</div>
          </div>
        </div>
      </section>

      <section class="section trust-section" id="trust" aria-labelledby="trustTitle">
        <div class="container">
          <div class="trust-grid">
            <div class="trust-intro">
              <h2 class="section-title" id="trustTitle">借得明白，还得清楚</h2>
              <p class="section-lede">每台设备都有可核对的资产编号、位置和负责人；预约、审核、取用与归还记录保存在同一处。</p>
            </div>
            <div class="trust-points">
              <div class="trust-point"><strong>同一资产编号</strong><span>同一台设备在目录、详情、预约摘要和借用记录中使用同一个编号。</span></div>
              <div class="trust-point"><strong>先看档期再提交</strong><span>提交前可看到已占用时段，时间冲突会当场提示，不会产生重复预约。</span></div>
              <div class="trust-point"><strong>演示数据留在本机</strong><span>演示环境的预约与借用记录保存在当前浏览器，不连接真实账户或支付。</span></div>
            </div>
          </div>
          <div class="rules-block" id="rules">
            <h3>借用规则</h3>
            <dl class="rules-list">
              <div class="rule-row"><dt>培训或认证要求</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
              <div class="rule-row"><dt>押金</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
              <div class="rule-row"><dt>导师审批</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
              <div class="rule-row"><dt>借期上限与续借</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
              <div class="rule-row"><dt>逾期规则</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
              <div class="rule-row"><dt>联系方式</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
            </dl>
            <p class="note-line">规则由实验室确认后生效。演示环境中的预约提交后进入「待审核」，由管理员通过或拒绝。</p>
          </div>
        </div>
      </section>
    </div>`;
  }

  /* ========================================================
     七、页面渲染 · 设备目录
     ======================================================== */
  function sortedEquipment() {
    const rank = { available: 0, borrowed: 1, maintenance: 2 };
    return [...state.data.equipment].sort((a, b) => {
      const ra = rank[equipmentStatus(a).key];
      const rb = rank[equipmentStatus(b).key];
      return ra - rb || a.name.localeCompare(b.name, 'zh-CN');
    });
  }

  function filteredEquipment() {
    const f = state.catalog;
    const q = f.q.trim().toLowerCase();
    return sortedEquipment().filter((e) => {
      const st = equipmentStatus(e).key;
      if (f.availability !== 'all' && st !== f.availability) return false;
      if (f.category && e.category !== f.category) return false;
      if (f.location && e.location !== f.location) return false;
      if (q) {
        const hay = [e.id, e.name, e.model, e.category, e.location, e.summary, e.owner].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function equipmentRowHTML(e) {
    const st = equipmentStatus(e);
    return `<li class="eq-list-item"><a class="eq-row" href="#/equipment/${encodeURIComponent(e.id)}">
      <span class="eq-row-media"><img src="${esc(e.image)}" width="1200" height="900" alt="${esc(e.name)}（${esc(e.model)}）技术示意图" loading="lazy"></span>
      <span class="eq-row-main">
        <h2 class="eq-row-name">${esc(e.name)}</h2>
        <span class="eq-row-model">${esc(e.model)}</span>
      </span>
      <span class="eq-row-status">${equipStatusHTML(st.key, true)}<span class="eq-row-sub">${esc(earliestText(e))}</span></span>
      <span class="eq-row-loc">${icon('mapPin', 15)}<span>${esc(e.location)}</span></span>
      <span class="eq-row-plate"><span class="asset-plate">${esc(e.id)}</span></span>
      <span class="eq-row-cta">${st.key === 'available' ? '查看并预约' : '查看设备'}${icon('chevronRight', 16)}</span>
    </a></li>`;
  }

  function catalogResultsHTML() {
    const list = filteredEquipment();
    if (!list.length) {
      return `<div class="state-block">
        <div class="state-icon">${icon('search', 30)}</div>
        <h2>没有符合条件的设备</h2>
        <p>调整搜索词或筛选条件。</p>
        <div class="state-actions"><button type="button" class="btn btn-primary" data-action="catalog-clear">清除筛选</button></div>
      </div>`;
    }
    return `<div class="eq-list-head" aria-hidden="true">
        <span></span><span>设备</span><span>状态与可借时间</span><span>位置</span><span>资产编号</span><span>操作</span>
      </div>
      <ul class="equipment-list">${list.map(equipmentRowHTML).join('')}</ul>`;
  }

  function skeletonCardsHTML() {
    return `<div class="eq-list-skeleton" aria-hidden="true">${Array.from({ length: 6 }).map(() => `
      <div class="eq-row eq-row-skeleton">
        <span class="eq-skel-media"></span>
        <span class="eq-skel-main"><span class="skeleton-line title"></span><span class="skeleton-line short"></span></span>
        <span class="eq-skel-status"><span class="skeleton-line medium"></span><span class="skeleton-line short"></span></span>
        <span class="eq-skel-loc"><span class="skeleton-line medium"></span></span>
        <span class="eq-skel-plate"><span class="skeleton-line short"></span></span>
        <span class="eq-skel-cta"></span>
      </div>`).join('')}</div><p class="sr-only" role="status">正在加载设备…</p>`;
  }

  function selectOptionsHTML(values, selected, placeholder) {
    return `<option value="">${esc(placeholder)}</option>${values.map((v) => `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(v)}</option>`).join('')}`;
  }

  function catalogBodyHTML() {
    if (!state.catalogLoaded) return skeletonCardsHTML();
    const categories = [...new Set(state.data.equipment.map((e) => e.category))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    const locations = [...new Set(state.data.equipment.map((e) => e.location))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    const f = state.catalog;
    const hasFilter = !!(f.q.trim() || f.category || f.location || f.availability !== 'all');
    const total = state.data.equipment.length;
    const list = filteredEquipment();
    return `<div class="catalog-tools">
        <div class="catalog-toolbar-v2" role="search">
          <div class="search-wrap catalog-search">
            <span class="search-icon">${icon('search', 17)}</span>
            <input class="input" id="catalogSearch" name="q" type="search" aria-label="搜索设备" placeholder="搜索名称、型号或编号…" autocomplete="off" value="${esc(f.q)}">
          </div>
          <select class="select" id="catalogCategory" name="category" aria-label="分类">${selectOptionsHTML(categories, f.category, '全部分类')}</select>
          <select class="select" id="catalogLocation" name="location" aria-label="位置">${selectOptionsHTML(locations, f.location, '全部位置')}</select>
          <div class="segmented catalog-seg" role="group" aria-label="可借状态">
            ${[['all', '全部'], ['available', '可借'], ['borrowed', '已借出'], ['maintenance', '维护中']].map(([k, label]) => `<button type="button" data-action="catalog-availability" data-availability="${k}" aria-pressed="${f.availability === k}">${label}</button>`).join('')}
          </div>
          <button type="button" class="clear-filters" id="catalogClear" data-action="catalog-clear"${hasFilter ? '' : ' hidden'}>${icon('x', 15)}清除筛选</button>
        </div>
        <div class="catalog-meta">
          <p class="result-count" id="catalogCount" role="status" aria-live="polite">${esc(catalogCountText(list, total, hasFilter))}</p>
        </div>
        <div id="catalogResults">${catalogResultsHTML()}</div>
      </div>`;
  }

  function viewEquipment() {
    return `<div class="page catalog-page">
      <div class="container">
        <div class="catalog-head">
          <h1 class="page-title">设备目录</h1>
          <p class="catalog-summary">${esc(equipmentSummaryLine())}</p>
        </div>
        <div id="catalogBody">${catalogBodyHTML()}</div>
      </div>
    </div>`;
  }

  function syncCatalogURL() {
    const f = state.catalog;
    const params = new URLSearchParams();
    if (f.q.trim()) params.set('q', f.q.trim());
    if (f.category) params.set('category', f.category);
    if (f.location) params.set('location', f.location);
    if (f.availability !== 'all') params.set('availability', f.availability);
    const qs = params.toString();
    const hash = `#/equipment${qs ? '?' + qs : ''}`;
    try { history.replaceState(null, '', hash); } catch (e) { /* ignore */ }
  }

  function updateCatalogResults() {
    const results = document.getElementById('catalogResults');
    if (!results) return;
    results.innerHTML = catalogResultsHTML();
    const f = state.catalog;
    const list = filteredEquipment();
    const total = state.data.equipment.length;
    const hasFilter = !!(f.q.trim() || f.category || f.location || f.availability !== 'all');
    const count = document.getElementById('catalogCount');
    if (count) count.textContent = catalogCountText(list, total, hasFilter);
    const clear = document.getElementById('catalogClear');
    if (clear) clear.hidden = !hasFilter;
    document.querySelectorAll('[data-action="catalog-availability"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.availability === f.availability));
    });
  }

  function bindCatalogControls() {
    const search = document.getElementById('catalogSearch');
    if (search) {
      search.addEventListener('input', () => {
        state.catalog.q = search.value;
        syncCatalogURL();
        updateCatalogResults();
      });
    }
    const category = document.getElementById('catalogCategory');
    if (category) {
      category.addEventListener('change', () => {
        state.catalog.category = category.value;
        syncCatalogURL();
        updateCatalogResults();
      });
    }
    const locationSel = document.getElementById('catalogLocation');
    if (locationSel) {
      locationSel.addEventListener('change', () => {
        state.catalog.location = locationSel.value;
        syncCatalogURL();
        updateCatalogResults();
      });
    }
  }

  function setCatalogAvailability(value) {
    if (!['all', 'available', 'borrowed', 'maintenance'].includes(value)) return;
    state.catalog.availability = value;
    syncCatalogURL();
    updateCatalogResults();
  }

  function clearCatalogFilters(focusSearch = false) {
    state.catalog = { q: '', category: '', location: '', availability: 'all' };
    syncCatalogURL();
    const body = document.getElementById('catalogBody');
    if (body) {
      body.innerHTML = catalogBodyHTML();
      bindCatalogControls();
    }
    if (focusSearch) {
      const s = document.getElementById('catalogSearch');
      if (s) s.focus();
    }
  }

  /* ========================================================
     八、页面渲染 · 设备详情
     ======================================================== */
  function quickPickForDate(dateStr) {
    const now = new Date();
    if (dateStr !== dateInput(now)) return { startTime: '09:00', endTime: '18:00' };
    const start = roundBookableSlot(now);
    if (dateInput(start) !== dateStr) return null;
    const end = new Date(start);
    end.setHours(18, 0, 0, 0);
    if (end <= start) end.setHours(20, 0, 0, 0);
    if (end <= start) return null;
    return { startTime: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`, endTime: `${pad2(end.getHours())}:${pad2(end.getMinutes())}` };
  }

  function timelineDays(eq) {
    const maint = !!ongoingMaintenance(eq.id);
    const active = state.data.bookings.filter((b) => b.equipmentId === eq.id && activeStatuses.includes(b.status));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const next = new Date(d);
      next.setDate(d.getDate() + 1);
      let key = 'available';
      if (maint) key = 'maintenance';
      else if (active.some((b) => parseLocal(b.start) < next && parseLocal(b.end) > d)) key = 'occupied';
      else if (i === 0 && quickPickForDate(dateInput(d)) === null) key = 'past';
      return { dateStr: dateInput(d), date: d, key, isToday: i === 0 };
    });
  }

  function timelineHTML(eq) {
    const days = timelineDays(eq);
    const wordMap = { available: '可借', occupied: '已占用', maintenance: '维护', past: '已过' };
    return days.map((d) => {
      const word = wordMap[d.key];
      const label = `${formatDateCN(d.dateStr)}，${word}${d.key === 'available' ? '，选择该日期预约' : ''}`;
      if (d.key !== 'available') {
        return `<button type="button" class="timeline-day is-${d.key}${d.isToday ? ' is-today' : ''}" disabled aria-label="${esc(label)}"${d.isToday ? ' aria-current="date"' : ''}>
          <span class="dow">${WEEKDAYS[d.date.getDay()]}</span><span class="num">${d.date.getDate()}</span><span class="state-word">${word}</span>
        </button>`;
      }
      return `<button type="button" class="timeline-day is-available${d.isToday ? ' is-today' : ''}" data-pick-day="${d.dateStr}" aria-label="${esc(label)}"${d.isToday ? ' aria-current="date"' : ''}>
        <span class="dow">${WEEKDAYS[d.date.getDay()]}</span><span class="num">${d.date.getDate()}</span><span class="state-word">${word}</span>
      </button>`;
    }).join('');
  }

  function scheduleSummaryHTML(eq) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setDate(end.getDate() + 14);
    const list = state.data.bookings
      .filter((b) => b.equipmentId === eq.id && activeStatuses.includes(b.status) && parseLocal(b.end) > now && parseLocal(b.start) < end)
      .sort((a, b) => String(a.start).localeCompare(String(b.start)));
    if (!list.length) {
      return `<p class="schedule-empty">${icon('checkCircle', 15)} 未来 14 天没有已占用时段</p>`;
    }
    const shown = list.slice(0, 4);
    return `<ul class="schedule-list">${shown.map((b) => `<li>${icon('clock', 15)}<span>${esc(formatRangeCN(b.start, b.end))} 已被预约</span></li>`).join('')}${list.length > shown.length ? `<li class="schedule-empty">另有 ${list.length - shown.length} 条已占用时段</li>` : ''}</ul>`;
  }

  function timeOptionsHTML(selected, disabled = false) {
    return TIME_OPTIONS.map((t) => `<option value="${t}"${t === selected ? ' selected' : ''}>${t}</option>`).join('');
  }

  function defaultAvailableRange(eq) {
    const today = shiftDate(0);
    const maxDate = shiftDate(13);
    for (let i = 1; i <= 13; i++) {
      const d = shiftDate(i);
      if (validateSlot(eq, `${d}T09:00`, `${d}T18:00`).ok) {
        return { startDate: d, startTime: '09:00', endDate: d, endTime: '18:00', minDate: today, maxDate };
      }
    }
    return { startDate: shiftDate(1), startTime: '09:00', endDate: shiftDate(1), endTime: '18:00', minDate: today, maxDate };
  }

  function detailDefaults(eq, params) {
    const today = shiftDate(0);
    const maxDate = shiftDate(13);
    const from = params.get('from');
    const to = params.get('to');
    const validFrom = from && parseLocal(from);
    const validTo = to && parseLocal(to);
    if (validFrom && validTo) {
      return {
        startDate: datePart(from) || shiftDate(1),
        startTime: timePart(from),
        endDate: datePart(to) || shiftDate(1),
        endTime: timePart(to),
        minDate: today,
        maxDate,
      };
    }
    return defaultAvailableRange(eq);
  }

  function viewDetail(route) {
    const eq = findEquipment(route.id);
    if (!eq) {
      return messagePage({
        iconName: 'box',
        title: '未找到这台设备',
        message: '设备可能已被移除，或资产编号有误。返回设备目录查看当前可借设备。',
        actions: `<a class="btn btn-primary" href="#/equipment">浏览设备</a><a class="btn btn-ghost" href="#/">返回首页</a>`,
      });
    }
    const st = equipmentStatus(eq);
    const isMaint = st.key === 'maintenance';
    const def = detailDefaults(eq, route.params);
    const disabledAttr = isMaint ? ' disabled' : '';
    const specHTML = [
      ['分类', esc(eq.category)],
      ['存放位置', esc(eq.location)],
      ['负责人', esc(eq.owner)],
      ...eq.specs.map(([k, v]) => [esc(k), esc(v)]),
    ].map(([k, v]) => `<div class="spec-item"><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const initialSlot = isMaint
      ? { ok: false, message: '维护中，恢复时间待确认' }
      : validateSlot(eq, `${def.startDate}T${def.startTime}`, `${def.endDate}T${def.endTime}`);
    return `<div class="page detail-page">
      <div class="container">
        <a class="back-link" href="#/equipment">${icon('arrowLeft', 16)}设备目录</a>
        <div class="detail-grid" data-equipment-id="${esc(eq.id)}">
          <header class="detail-head">
            <div class="detail-status-row">${equipStatusHTML(st.key)}<span class="asset-plate">${esc(eq.id)}</span></div>
            <h1 class="detail-title">${esc(eq.name)}</h1>
            <p class="detail-model">${esc(eq.model)}</p>
            <p class="detail-loc">${icon('mapPin', 16)}<span>${esc(eq.location)} · 负责人 ${esc(eq.owner)}</span></p>
          </header>

          <figure class="detail-media">
            <img src="${esc(eq.image)}" width="1200" height="900" alt="${esc(eq.name)}（${esc(eq.model)}）技术示意图">
          </figure>

          <aside class="booking-panel" aria-labelledby="panelTitle">
            <div class="booking-panel-head">
              <h2 id="panelTitle">预约借用</h2>
              <span class="asset-plate">${esc(eq.id)}</span>
            </div>
            <div class="booking-range">
              <div class="range-row">
                <label class="range-label" for="panelStartDate">取用时间</label>
                <div class="datetime-row">
                  <input class="input" type="date" id="panelStartDate" name="startDate" min="${def.minDate}" max="${def.maxDate}" value="${esc(def.startDate)}"${disabledAttr}>
                  <select class="select" id="panelStartTime" name="startTime" aria-label="取用时间"${disabledAttr}>${timeOptionsHTML(def.startTime)}</select>
                </div>
              </div>
              <div class="range-row">
                <label class="range-label" for="panelEndDate">归还时间</label>
                <div class="datetime-row">
                  <input class="input" type="date" id="panelEndDate" name="endDate" min="${def.minDate}" max="${def.maxDate}" value="${esc(def.endDate)}"${disabledAttr}>
                  <select class="select" id="panelEndTime" name="endTime" aria-label="归还时间"${disabledAttr}>${timeOptionsHTML(def.endTime)}</select>
                </div>
              </div>
            </div>
            <div class="panel-form">
              <p class="slot-line ${isMaint ? 'error' : initialSlot.ok ? 'ok' : 'error'}" id="panelSlotLine" role="status" aria-live="polite">${icon(isMaint || !initialSlot.ok ? 'alert' : 'checkCircle', 15)}<span>${esc(initialSlot.message)}</span></p>
              <button type="button" class="btn btn-primary btn-block panel-submit" id="panelBookBtn"${isMaint || !initialSlot.ok ? ' disabled' : ''}>预约借用</button>
              <p class="panel-note">提交后由管理员审核</p>
            </div>
          </aside>

          <div class="detail-body">
            <section class="detail-section" aria-labelledby="specTitle">
              <h2 id="specTitle">规格与位置</h2>
              <dl class="spec-grid">${specHTML}</dl>
            </section>

            <section class="detail-section" aria-labelledby="slotsTitle">
              <h2 id="slotsTitle">可用档期</h2>
              <div class="timeline-head">
                <div class="timeline-legend" aria-label="图例">
                  <span class="legend-item"><span class="legend-mark available"></span>可借</span>
                  <span class="legend-item"><span class="legend-mark occupied"></span>已占用</span>
                  <span class="legend-item"><span class="legend-mark maintenance"></span>维护</span>
                  <span class="legend-item"><span class="legend-mark past"></span>已过</span>
                </div>
              </div>
              <div class="timeline" role="group" aria-label="未来 14 天档期，可左右滑动查看">${timelineHTML(eq)}</div>
              <div class="schedule-summary">${scheduleSummaryHTML(eq)}</div>
              <p class="note-line">点选可借日期会填入 09:00–18:00；提交时会再次校验时间冲突。</p>
            </section>

            <section class="detail-section" aria-labelledby="rulesTitle">
              <h2 id="rulesTitle">借用须知</h2>
              <dl class="rules-list plain">
                <div class="rule-row"><dt>培训或认证要求</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
                <div class="rule-row"><dt>押金</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
                <div class="rule-row"><dt>导师审批</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
                <div class="rule-row"><dt>借期上限与续借</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
                <div class="rule-row"><dt>逾期规则</dt><dd><span class="pending-flag">[待确认]</span></dd></div>
              </dl>
              <p class="note-line">设备说明：${esc(eq.summary)}</p>
            </section>
          </div>
        </div>
      </div>
      <div class="mobile-book-bar" id="mobileBookBar">
        <div class="mobile-bar-info">
          <div class="mobile-bar-times" id="mobileTimes">${esc(formatCompactRange(`${def.startDate}T${def.startTime}`, `${def.endDate}T${def.endTime}`))}</div>
          <div class="mobile-bar-reason${isMaint || !initialSlot.ok ? ' error' : ''}" id="mobileReason">${esc(initialSlot.message)}</div>
        </div>
        <button type="button" class="btn btn-primary" id="mobileBookBtn"${isMaint || !initialSlot.ok ? ' disabled' : ''}>预约借用</button>
      </div>
    </div>`;
  }

  function goBookWithSlot(eqId, start, end) {
    requireBorrower(() => {
      navigate(`#/book/${encodeURIComponent(eqId)}?from=${encodeURIComponent(start)}&to=${encodeURIComponent(end)}`);
    });
  }

  function bindDetailPanel(eq) {
    const startDate = document.getElementById('panelStartDate');
    const startTime = document.getElementById('panelStartTime');
    const endDate = document.getElementById('panelEndDate');
    const endTime = document.getElementById('panelEndTime');
    const slotLine = document.getElementById('panelSlotLine');
    const panelBookBtn = document.getElementById('panelBookBtn');
    const mobileBookBtn = document.getElementById('mobileBookBtn');
    const mobileTimes = document.getElementById('mobileTimes');
    const mobileReason = document.getElementById('mobileReason');
    if (!startDate || !endDate || !slotLine) return;

    function refresh() {
      const st = equipmentStatus(eq);
      if (st.key === 'maintenance') {
        slotLine.className = 'slot-line error';
        slotLine.innerHTML = `${icon('alert', 15)}<span>维护中，恢复时间待确认</span>`;
        if (panelBookBtn) panelBookBtn.disabled = true;
        if (mobileBookBtn) mobileBookBtn.disabled = true;
        if (mobileReason) { mobileReason.textContent = '维护中，恢复时间待确认'; mobileReason.className = 'mobile-bar-reason error'; }
        state.panelSlot = { start: '', end: '', ok: false };
        return;
      }
      const start = `${startDate.value}T${startTime.value}`;
      const end = `${endDate.value}T${endTime.value}`;
      const res = validateSlot(eq, start, end);
      slotLine.className = `slot-line ${res.ok ? 'ok' : 'error'}`;
      slotLine.innerHTML = `${icon(res.ok ? 'checkCircle' : 'alert', 15)}<span>${esc(res.message)}</span>`;
      if (panelBookBtn) panelBookBtn.disabled = !res.ok;
      if (mobileBookBtn) mobileBookBtn.disabled = !res.ok;
      if (mobileTimes) mobileTimes.textContent = formatCompactRange(start, end);
      if (mobileReason) {
        mobileReason.textContent = res.message;
        mobileReason.className = `mobile-bar-reason${res.ok ? '' : ' error'}`;
      }
      state.panelSlot = { start, end, ok: res.ok };
    }

    [startDate, startTime, endDate, endTime].forEach((el) => {
      el.addEventListener('change', refresh);
      el.addEventListener('input', refresh);
    });
    const go = () => {
      if (!state.panelSlot || !state.panelSlot.ok) return;
      goBookWithSlot(eq.id, state.panelSlot.start, state.panelSlot.end);
    };
    if (panelBookBtn) panelBookBtn.addEventListener('click', go);
    if (mobileBookBtn) mobileBookBtn.addEventListener('click', go);

    document.querySelectorAll('[data-pick-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const date = btn.dataset.pickDay;
        const pick = quickPickForDate(date);
        if (!pick) return;
        startDate.value = date;
        endDate.value = date;
        startTime.value = pick.startTime;
        endTime.value = pick.endTime;
        refresh();
        if (window.matchMedia('(max-width: 1024px)').matches) {
          const panel = document.querySelector('.booking-panel');
          if (panel) panel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
    refresh();
  }

  /* ========================================================
     九、页面渲染 · 预约确认
     ======================================================== */
  function messagePage({ iconName = 'box', title, message, actions = '' }) {
    return `<div class="page"><div class="container"><div class="state-block">
      <div class="state-icon">${icon(iconName, 32)}</div>
      <h1 class="state-title">${esc(title)}</h1>
      <p>${esc(message)}</p>
      <div class="state-actions">${actions}</div>
    </div></div></div>`;
  }

  function dataErrorPage() {
    return messagePage({
      iconName: 'alert',
      title: '设备数据读取失败',
      message: '本机浏览器里的演示数据格式异常。可以重试读取，或重置演示数据后继续。',
      actions: `<button type="button" class="btn btn-primary" data-action="retry-load">重试读取</button><button type="button" class="btn btn-ghost" data-action="reset-demo">重置演示数据</button>`,
    });
  }

  function buildBookingDraft(eq, route, identity) {
    const def = detailDefaults(eq, route.params);
    return {
      equipmentId: eq.id,
      startDate: def.startDate,
      startTime: def.startTime,
      endDate: def.endDate,
      endTime: def.endTime,
      department: identity.department,
      purpose: '',
    };
  }

  function bookingGateHTML(eq) {
    const identity = getIdentity();
    const isAdmin = identity && identity.role === 'admin';
    return `<div class="page booking-page"><div class="container">
      <a class="back-link" href="#/equipment/${encodeURIComponent(eq.id)}">${icon('arrowLeft', 16)}返回设备详情</a>
      <div class="page-head"><div><h1 class="page-title">预约确认</h1></div></div>
      <div class="gate-panel">
        <span class="state-icon">${icon('user', 24)}</span>
        <h2>${isAdmin ? '预约借用需使用借用人身份' : '选择借用人身份后继续'}</h2>
        <p>${isAdmin ? '当前为管理员（陈静）身份。切换为演示借用人身份后，可继续填写「' + esc(eq.name) + '」的预约。' : '演示环境不连接真实登录。预约需要使用借用人身份，可直接以演示借用人林晓继续。'}</p>
        <div class="state-actions">
          <button type="button" class="btn btn-primary" data-action="pick-borrower">以林晓（借用人）身份继续</button>
          <a class="btn btn-ghost" href="#/equipment/${encodeURIComponent(eq.id)}">返回设备详情</a>
        </div>
      </div>
    </div></div>`;
  }

  function bookingFormHTML(eq, draft, identity) {
    const start = `${draft.startDate}T${draft.startTime}`;
    const end = `${draft.endDate}T${draft.endTime}`;
    const slot = validateSlot(eq, start, end);
    const deptOptions = [...new Set([identity.department, ...DEPARTMENTS])];
    const today = shiftDate(0);
    const maxDate = shiftDate(13);
    const summaryPurpose = draft.purpose.trim() ? esc(draft.purpose.trim()) : '<span class="muted">待填写</span>';
    return `<div class="page booking-page">
      <div class="container">
        <a class="back-link" href="#/equipment/${encodeURIComponent(eq.id)}">${icon('arrowLeft', 16)}返回设备详情</a>
        <div class="page-head">
          <div><h1 class="page-title">预约确认</h1></div>
        </div>
        <div class="booking-grid">
          <div class="booking-main">
            <section class="form-section" aria-labelledby="bkTimeTitle">
              <h2 id="bkTimeTitle">取用与归还时间</h2>
              <div class="form-fields two-col">
                <div class="field">
                  <label class="field-label" for="bkStartDate">取用日期</label>
                  <div class="datetime-row">
                    <input class="input" type="date" id="bkStartDate" name="startDate" min="${today}" max="${maxDate}" value="${esc(draft.startDate)}">
                    <select class="select" id="bkStartTime" name="startTime" aria-label="取用时间">${timeOptionsHTML(draft.startTime)}</select>
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="bkEndDate">归还日期</label>
                  <div class="datetime-row">
                    <input class="input" type="date" id="bkEndDate" name="endDate" min="${today}" max="${maxDate}" value="${esc(draft.endDate)}">
                    <select class="select" id="bkEndTime" name="endTime" aria-label="归还时间">${timeOptionsHTML(draft.endTime)}</select>
                  </div>
                </div>
              </div>
            </section>

            <section class="form-section" aria-labelledby="bkInfoTitle">
              <h2 id="bkInfoTitle">使用信息</h2>
              <div class="form-fields">
                <div class="field">
                  <label class="field-label" for="bkBorrower">使用人</label>
                  <input class="input" type="text" id="bkBorrower" name="borrower" autocomplete="name" value="${esc(identity.name)}" readonly aria-readonly="true">
                  <span class="field-hint">取自当前演示身份；可在右上角切换。</span>
                </div>
                <div class="field">
                  <label class="field-label" for="bkDepartment">所属院系或课题组<span class="req">（必填）</span></label>
                  <select class="select" id="bkDepartment" name="department" aria-describedby="errDepartment">
                    ${deptOptions.map((d) => `<option value="${esc(d)}"${d === draft.department ? ' selected' : ''}>${esc(d)}</option>`).join('')}
                  </select>
                  <p class="field-error" id="errDepartment" hidden></p>
                </div>
                <div class="field">
                  <label class="field-label" for="bkPurpose">用途<span class="req">（必填）</span></label>
                  <textarea class="textarea" id="bkPurpose" name="purpose" maxlength="120" placeholder="例如：水样中药物残留含量测定…" aria-describedby="errPurpose">${esc(draft.purpose)}</textarea>
                  <p class="field-error" id="errPurpose" hidden></p>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-panel" aria-labelledby="summaryTitle">
            <h2 id="summaryTitle">预约摘要</h2>
            <div class="summary-equipment">
              <div class="summary-thumb"><img src="${esc(eq.image)}" width="1200" height="900" alt="${esc(eq.name)} 设备图"></div>
              <div class="summary-equip-text">
                <div class="summary-equip-name">${esc(eq.name)}</div>
                <div class="summary-equip-meta"><span class="asset-plate">${esc(eq.id)}</span><span>${esc(eq.location)}</span></div>
              </div>
            </div>
            <dl class="summary-list">
              <div class="summary-row"><dt>取用时间</dt><dd id="sumStart">${esc(formatDateTimeCN(start))}</dd></div>
              <div class="summary-row"><dt>归还时间</dt><dd id="sumEnd">${esc(formatDateTimeCN(end))}</dd></div>
              <div class="summary-row"><dt>时长</dt><dd id="sumDuration">${esc(formatDuration(start, end))}</dd></div>
              <div class="summary-row"><dt>使用人</dt><dd id="sumBorrower">${esc(identity.name)} · ${esc(draft.department)}</dd></div>
              <div class="summary-row"><dt>用途</dt><dd id="sumPurpose">${summaryPurpose}</dd></div>
            </dl>
            <p class="slot-line ${slot.ok ? 'ok' : 'error'}" id="bkSlotLine" role="status" aria-live="polite">${icon(slot.ok ? 'checkCircle' : 'alert', 15)}<span>${esc(slot.message)}</span></p>
            <div class="summary-actions summary-submit-wrap">
              <button type="button" class="btn btn-primary btn-block" id="bookingSubmitBtn"${slot.ok ? '' : ' disabled'}>确认预约</button>
            </div>
            <p class="summary-note">演示环境中提交后状态为「待审核」，由管理员通过或拒绝。</p>
          </aside>
        </div>
      </div>
      <div class="mobile-book-bar" id="bookingMobileBar">
        <div class="mobile-bar-info">
          <div class="mobile-bar-times" id="bkMobileTimes">${esc(formatCompactRange(start, end))}</div>
          <div class="mobile-bar-reason${slot.ok ? '' : ' error'}" id="bkMobileReason">${esc(slot.message)}</div>
        </div>
        <button type="button" class="btn btn-primary" id="bookingMobileBtn"${slot.ok ? '' : ' disabled'}>确认预约</button>
      </div>
    </div>`;
  }

  function bookingSuccessHTML(eq, booking) {
    return `<div class="page booking-page"><div class="container">
      <a class="back-link" href="#/equipment/${encodeURIComponent(eq.id)}">${icon('arrowLeft', 16)}返回设备详情</a>
      <div class="success-panel">
        <div class="success-icon">${icon('check', 30)}</div>
        <h1 class="success-title">预约已提交，等待管理员审核</h1>
        <p class="success-lede">管理员通过后，状态会变为「待取用」。请按预约时间到设备所在位置取用。</p>
        <div class="success-card">
          <dl class="summary-list">
            <div class="summary-row"><dt>预约编号</dt><dd><span class="booking-number">${esc(booking.id)}</span></dd></div>
            <div class="summary-row"><dt>设备</dt><dd>${esc(eq.name)} <span class="asset-plate">${esc(eq.id)}</span></dd></div>
            <div class="summary-row"><dt>取用时间</dt><dd>${esc(formatRangeCN(booking.start, booking.end))}</dd></div>
            <div class="summary-row"><dt>取用地点</dt><dd>${esc(eq.location)}</dd></div>
            <div class="summary-row"><dt>使用人</dt><dd>${esc(booking.borrower)} · ${esc(booking.department)}</dd></div>
            <div class="summary-row"><dt>用途</dt><dd>${esc(booking.purpose)}</dd></div>
            <div class="summary-row"><dt>当前状态</dt><dd>${bookingStatusHTML(booking, true)}</dd></div>
          </dl>
        </div>
        <div class="success-actions">
          <a class="btn btn-primary" href="#/borrowings">查看我的借用</a>
          <a class="btn btn-secondary" href="#/equipment">返回设备目录</a>
        </div>
      </div>
    </div></div>`;
  }

  function viewBook(route) {
    const eq = findEquipment(route.id);
    if (!eq) {
      return messagePage({
        iconName: 'box',
        title: '未找到这台设备',
        message: '无法为不存在的设备提交预约。返回设备目录重新选择。',
        actions: `<a class="btn btn-primary" href="#/equipment">浏览设备</a>`,
      });
    }
    if (state.bookingSuccess && state.bookingSuccess.equipmentId === eq.id) {
      const booking = findBooking(state.bookingSuccess.bookingId);
      if (booking) return bookingSuccessHTML(eq, booking);
    }
    const identity = getIdentity();
    if (!identity || identity.role !== 'borrower') return bookingGateHTML(eq);
    const routeKey = location.hash;
    if (!state.bookingDraft || state.bookingDraftKey !== routeKey || state.bookingDraft.equipmentId !== eq.id) {
      state.bookingDraft = buildBookingDraft(eq, route, identity);
      state.bookingDraftKey = routeKey;
      state.bookingErrors = {};
    }
    return bookingFormHTML(eq, state.bookingDraft, identity);
  }

  function showFieldError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = `${icon('alert', 15)}<span>${esc(message)}</span>`;
    el.hidden = false;
  }
  function clearFieldError(id) {
    const el = document.getElementById(id);
    if (el) { el.hidden = true; el.innerHTML = ''; }
  }

  function bindBookingForm(eq) {
    const startDate = document.getElementById('bkStartDate');
    const startTime = document.getElementById('bkStartTime');
    const endDate = document.getElementById('bkEndDate');
    const endTime = document.getElementById('bkEndTime');
    const dept = document.getElementById('bkDepartment');
    const purpose = document.getElementById('bkPurpose');
    const slotLine = document.getElementById('bkSlotLine');
    const submitBtn = document.getElementById('bookingSubmitBtn');
    const mobileBtn = document.getElementById('bookingMobileBtn');
    const mobileTimes = document.getElementById('bkMobileTimes');
    const mobileReason = document.getElementById('bkMobileReason');
    if (!startDate || !purpose || !slotLine) return;
    const draft = state.bookingDraft;
    const identity = getIdentity();

    function update() {
      draft.startDate = startDate.value;
      draft.startTime = startTime.value;
      draft.endDate = endDate.value;
      draft.endTime = endTime.value;
      draft.department = dept.value;
      draft.purpose = purpose.value;
      const start = `${startDate.value}T${startTime.value}`;
      const end = `${endDate.value}T${endTime.value}`;
      const slot = validateSlot(eq, start, end);
      slotLine.className = `slot-line ${slot.ok ? 'ok' : 'error'}`;
      slotLine.innerHTML = `${icon(slot.ok ? 'checkCircle' : 'alert', 15)}<span>${esc(slot.message)}</span>`;
      const sumStart = document.getElementById('sumStart');
      const sumEnd = document.getElementById('sumEnd');
      const sumDuration = document.getElementById('sumDuration');
      const sumBorrower = document.getElementById('sumBorrower');
      const sumPurpose = document.getElementById('sumPurpose');
      if (sumStart) sumStart.textContent = parseLocal(start) ? formatDateTimeCN(start) : '请选择';
      if (sumEnd) sumEnd.textContent = parseLocal(end) ? formatDateTimeCN(end) : '请选择';
      if (sumDuration) sumDuration.textContent = formatDuration(start, end);
      if (sumBorrower) sumBorrower.textContent = `${identity.name} · ${draft.department || '未选择院系'}`;
      if (sumPurpose) sumPurpose.innerHTML = draft.purpose.trim() ? esc(draft.purpose.trim()) : '<span class="muted">待填写</span>';
      if (submitBtn) submitBtn.disabled = !slot.ok || state.bookingSubmitting;
      if (mobileBtn) mobileBtn.disabled = !slot.ok || state.bookingSubmitting;
      if (mobileTimes) mobileTimes.textContent = formatCompactRange(start, end);
      if (mobileReason) {
        mobileReason.textContent = slot.message;
        mobileReason.className = `mobile-bar-reason${slot.ok ? '' : ' error'}`;
      }
      if (draft.purpose.trim()) clearFieldError('errPurpose');
      if (draft.department) clearFieldError('errDepartment');
    }

    [startDate, startTime, endDate, endTime].forEach((el) => {
      el.addEventListener('change', update);
      el.addEventListener('input', update);
    });
    dept.addEventListener('change', update);
    purpose.addEventListener('input', update);

    function submit() {
      if (state.bookingSubmitting) return;
      const start = `${draft.startDate}T${draft.startTime}`;
      const end = `${draft.endDate}T${draft.endTime}`;
      const slot = validateSlot(eq, start, end);
      let firstInvalid = null;
      clearFieldError('errPurpose');
      clearFieldError('errDepartment');
      purpose.removeAttribute('aria-invalid');
      dept.removeAttribute('aria-invalid');
      const p = draft.purpose.trim();
      if (!p) {
        showFieldError('errPurpose', '请填写用途，便于管理员审核');
        purpose.setAttribute('aria-invalid', 'true');
        firstInvalid = purpose;
      } else if (p.length < 2) {
        showFieldError('errPurpose', '用途至少写 2 个字');
        purpose.setAttribute('aria-invalid', 'true');
        firstInvalid = purpose;
      }
      if (!draft.department) {
        showFieldError('errDepartment', '请选择所属院系或课题组');
        dept.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || dept;
      }
      if (!slot.ok) {
        slotLine.className = 'slot-line error';
        slotLine.innerHTML = `${icon('alert', 15)}<span>${esc(slot.message)}</span>`;
        firstInvalid = firstInvalid || startDate;
      }
      if (firstInvalid) { firstInvalid.focus(); return; }
      state.bookingSubmitting = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '提交中…'; }
      if (mobileBtn) { mobileBtn.disabled = true; mobileBtn.textContent = '提交中…'; }
      setTimeout(() => {
        const seq = Number(state.data.nextSeq) || 4012;
        const id = `BK-${seq}`;
        state.data.nextSeq = seq + 1;
        const booking = {
          id,
          equipmentId: eq.id,
          userId: identity.id,
          borrower: identity.name,
          department: draft.department,
          purpose: p,
          start,
          end,
          status: 'pending',
          createdAt: dtInput(new Date()),
        };
        state.data.bookings.push(booking);
        saveData();
        state.bookingSubmitting = false;
        state.bookingDraft = null;
        state.bookingDraftKey = null;
        if (state.route.name === 'book' && state.route.id === eq.id) {
          state.bookingSuccess = { equipmentId: eq.id, bookingId: id };
          renderCurrent({ keepSuccess: true, focusMain: true });
          toast('预约已提交，等待管理员审核', 'success');
        } else {
          toast('预约已提交，等待管理员审核', 'success');
        }
      }, 380);
    }
    if (submitBtn) submitBtn.addEventListener('click', submit);
    if (mobileBtn) mobileBtn.addEventListener('click', submit);
    update();
  }

  /* ========================================================
     十、页面渲染 · 我的借用
     ======================================================== */
  function myBookings(userId) {
    return state.data.bookings.filter((b) => b.userId === userId);
  }

  function borrowingsGateHTML(identity) {
    const isAdmin = identity && identity.role === 'admin';
    return `<div class="gate-panel">
      <span class="state-icon">${icon('user', 24)}</span>
      <h2>${isAdmin ? '当前为管理员身份' : '选择身份后查看我的借用'}</h2>
      <p>${isAdmin ? '管理员身份（陈静）不查看个人借用。切换为演示借用人身份，可查看预约、借用与归还记录。' : '演示环境不连接真实登录。选择借用人身份后，可以查看自己的预约与借用记录。'}</p>
      <div class="state-actions">
        <button type="button" class="btn btn-primary" data-action="pick-borrower">以林晓（借用人）身份继续</button>
        ${isAdmin ? `<a class="btn btn-ghost" href="#/admin">进入管理端</a>` : `<a class="btn btn-ghost" href="#/admin">进入管理端</a>`}
      </div>
    </div>`;
  }

  function borrowingsListHTML() {
    const identity = getIdentity();
    if (!identity) return '';
    const tab = state.route.params.get('tab') || 'upcoming';
    const list = myBookings(identity.id).filter((b) => bookingBucket(b) === tab);
    list.sort((a, b) => {
      if (tab === 'history') return String(b.returnedAt || b.cancelledAt || b.end).localeCompare(String(a.returnedAt || a.cancelledAt || a.end));
      if (tab === 'due') {
        const ao = bookingPhase(a) === 'overdue' ? 0 : 1;
        const bo = bookingPhase(b) === 'overdue' ? 0 : 1;
        return ao - bo || String(a.end).localeCompare(String(b.end));
      }
      return String(a.start).localeCompare(String(b.start));
    });
    if (!list.length) {
      const copy = {
        upcoming: ['暂无即将取用的预约', '提交预约并通过审核后，会在这里显示取用时间与地点。'],
        active: ['当前没有借用中的设备', '取用登记后，借用中的设备会显示在这里。'],
        due: ['没有待归还的设备', '临近归还时间或已逾期的借用会显示在这里。'],
        history: ['还没有历史记录', '已归还或已取消的预约会保留在这里。'],
      }[tab] || ['暂无记录', '浏览设备并提交预约后，记录会显示在这里。'];
      return `<div class="state-block">
        <div class="state-icon">${icon('box', 30)}</div>
        <h2>${copy[0]}</h2>
        <p>${copy[1]}</p>
        <div class="state-actions"><a class="btn btn-primary" href="#/equipment">浏览设备</a></div>
      </div>`;
    }
    return `<div class="borrow-list">${list.map((b) => {
      const eq = findEquipment(b.equipmentId);
      const phase = bookingPhase(b);
      const canCancel = b.status === 'pending' || b.status === 'confirmed';
      const canReturn = b.status === 'borrowed';
      const assetId = eq ? eq.id : b.equipmentId;
      const name = eq ? eq.name : '设备已删除';
      const loc = eq ? eq.location : '—';
      let actions = '';
      if (canCancel) {
        actions = state.confirmCancelId === b.id
          ? `<div class="inline-confirm" role="group" aria-label="确认取消预约">
              <span class="inline-confirm-text">取消后该时段将释放，确认取消这笔预约？</span>
              <button type="button" class="btn btn-danger btn-sm" data-action="confirm-cancel" data-id="${esc(b.id)}">确认取消预约</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="keep-booking" data-id="${esc(b.id)}">保留预约</button>
            </div>`
          : `<button type="button" class="btn btn-ghost btn-sm" data-action="cancel-booking" data-id="${esc(b.id)}">取消预约</button>
             <a class="btn btn-secondary btn-sm" href="#/equipment/${encodeURIComponent(assetId)}">查看设备</a>`;
      } else if (canReturn) {
        actions = `<button type="button" class="btn btn-secondary btn-sm" data-action="request-return" data-id="${esc(b.id)}">归还登记</button>
          <a class="btn btn-ghost btn-sm" href="#/equipment/${encodeURIComponent(assetId)}">查看设备</a>`;
      } else {
        actions = `<a class="btn btn-secondary btn-sm" href="#/equipment/${encodeURIComponent(assetId)}">查看设备</a>`;
      }
      return `<article class="borrow-card" data-booking-id="${esc(b.id)}" aria-labelledby="borrowTitle-${esc(b.id)}">
        <div class="borrow-thumb"><img src="${eq ? esc(eq.image) : 'assets/img/eq-hplc.svg'}" width="1200" height="900" alt="${esc(name)} 设备图" loading="lazy"></div>
        <div class="borrow-main">
          <div class="borrow-top">
            <div class="borrow-title-row">
              <h2 class="borrow-title" id="borrowTitle-${esc(b.id)}"><a href="#/equipment/${encodeURIComponent(assetId)}">${esc(name)}</a></h2>
              <span class="asset-plate">${esc(assetId)}</span>
            </div>
            ${bookingStatusHTML(b, true)}
          </div>
          <div class="borrow-meta">
            <div>${icon('calendar', 15)}<span>取用 <strong>${esc(formatDateTimeCN(b.start))}</strong></span></div>
            <div>${icon('clock', 15)}<span>归还 <strong>${esc(formatDateTimeCN(b.end))}</strong>${phase === 'overdue' ? `（已逾期 ${daysOverdue(b.end)} 天）` : ''}</span></div>
            <div>${icon('mapPin', 15)}<span>取用地点 <strong>${esc(loc)}</strong></span></div>
            <div>${icon('clipboard', 15)}<span>用途 <strong>${esc(b.purpose)}</strong></span></div>
          </div>
          ${b.status === 'returned' && b.returnedAt ? `<p class="borrow-cancel-reason">归还时间：${esc(formatDateTimeCN(b.returnedAt))}</p>` : ''}
          ${b.status === 'cancelled' && b.cancelReason ? `<p class="borrow-cancel-reason">取消原因：${esc(b.cancelReason)}</p>` : ''}
          <div class="borrow-actions">${actions}</div>
        </div>
      </article>`;
    }).join('')}</div>`;
  }

  function viewBorrowings(route) {
    const identity = getIdentity();
    const head = `<div class="page borrowings-page"><div class="container">
      <div class="page-head">
        <div>
          <h1 class="page-title">我的借用</h1>
        </div>
        ${identity && identity.role === 'borrower' ? `<div class="identity-inline">${icon('user', 16)}<span>${esc(identity.name)} · ${esc(identity.department)}</span><button type="button" class="btn btn-ghost btn-sm" data-action="open-identity">切换身份</button></div>` : ''}
      </div>`;
    if (!identity || identity.role !== 'borrower') {
      return `${head}${borrowingsGateHTML(identity)}</div></div>`;
    }
    const tabParam = route.params.get('tab');
    const tab = BOOKING_BUCKETS.some((t) => t.key === tabParam) ? tabParam : 'upcoming';
    const mine = myBookings(identity.id);
    const counts = {};
    BOOKING_BUCKETS.forEach((t) => { counts[t.key] = mine.filter((b) => bookingBucket(b) === t.key).length; });
    const tabs = `<div class="borrow-tabs-wrap"><nav class="segmented" aria-label="借用状态">
      ${BOOKING_BUCKETS.map((t) => `<a href="#/borrowings?tab=${t.key}"${tab === t.key ? ' aria-current="page"' : ''}>${t.label}<span class="seg-count">${counts[t.key] || 0}</span></a>`).join('')}
    </nav></div>`;
    return `${head}
      ${tabs}
      <div id="borrowingsListWrap">${borrowingsListHTML()}</div>
    </div></div>`;
  }

  function refreshBorrowings(focusSelector) {
    const wrap = document.getElementById('borrowingsListWrap');
    if (!wrap) return;
    wrap.innerHTML = borrowingsListHTML();
    if (focusSelector) {
      const target = wrap.querySelector(focusSelector);
      if (target) target.focus({ preventScroll: true });
    }
  }

  /* ========================================================
     十一、页面渲染 · 管理端
     ======================================================== */
  function adminTodoData() {
    const now = new Date();
    const all = state.data.bookings;
    const pending = all.filter((b) => b.status === 'pending').sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    const pickup = all.filter((b) => b.status === 'confirmed').sort((a, b) => String(a.start).localeCompare(String(b.start)));
    const overdue = all.filter((b) => b.status === 'borrowed' && parseLocal(b.end) < now).sort((a, b) => String(a.end).localeCompare(String(b.end)));
    const dueSoon = all.filter((b) => b.status === 'borrowed' && parseLocal(b.end) >= now && isDueSoon(b, now)).sort((a, b) => String(a.start).localeCompare(String(b.start)));
    return { pending, pickup, overdue, dueSoon };
  }

  function adminSummaryLine() {
    const counts = equipmentCounts();
    return `可借 ${counts.available} 台 · 已借出 ${counts.borrowed} 台 · 维护中 ${counts.maintenance} 台`;
  }

  function todoPendingItemHTML(b) {
    const eq = findEquipment(b.equipmentId);
    const name = eq ? eq.name : '设备已删除';
    const assetId = eq ? eq.id : b.equipmentId;
    return `<li class="todo-item">
      <div class="todo-main">
        <div class="todo-title-row">
          <span class="status status-pending status-sm">${icon('hourglass', 15)}<span>待审核</span></span>
          <span class="todo-title">${esc(name)}</span>
          <span class="asset-plate">${esc(assetId)}</span>
        </div>
        <p class="todo-meta">${esc(b.borrower)} · ${esc(b.department)} · ${esc(formatRangeCN(b.start, b.end))}</p>
        <p class="todo-purpose">用途：${esc(b.purpose)}</p>
      </div>
      <div class="todo-actions">
        <button type="button" class="btn btn-primary btn-sm" data-action="approve-booking" data-id="${esc(b.id)}">通过预约</button>
        <button type="button" class="btn btn-ghost btn-sm" data-action="reject-booking" data-id="${esc(b.id)}">拒绝预约</button>
      </div>
    </li>`;
  }
  function todoPickupItemHTML(b) {
    const eq = findEquipment(b.equipmentId);
    const name = eq ? eq.name : '设备已删除';
    const assetId = eq ? eq.id : b.equipmentId;
    const blocked = eq ? !!ongoingMaintenance(eq.id) : false;
    return `<li class="todo-item">
      <div class="todo-main">
        <div class="todo-title-row">
          <span class="status status-confirmed status-sm">${icon('calendar', 15)}<span>待取用</span></span>
          <span class="todo-title">${esc(name)}</span>
          <span class="asset-plate">${esc(assetId)}</span>
        </div>
        <p class="todo-meta">${esc(b.borrower)} · ${esc(b.department)} · ${esc(formatRangeCN(b.start, b.end))}</p>
        <p class="todo-purpose">用途：${esc(b.purpose)}</p>
      </div>
      <div class="todo-actions">
        ${blocked
          ? `<button type="button" class="btn btn-primary btn-sm" disabled>登记取用</button><span class="pending-flag">设备维护中，暂不可取用</span>`
          : `<button type="button" class="btn btn-primary btn-sm" data-action="pickup-booking" data-id="${esc(b.id)}">登记取用</button>`}
      </div>
    </li>`;
  }
  function todoOverdueItemHTML(b) {
    const eq = findEquipment(b.equipmentId);
    const name = eq ? eq.name : '设备已删除';
    const assetId = eq ? eq.id : b.equipmentId;
    return `<li class="todo-item">
      <div class="todo-main">
        <div class="todo-title-row">
          <span class="status status-overdue status-sm">${icon('alert', 15)}<span>已逾期</span></span>
          <span class="todo-title">${esc(name)}</span>
          <span class="asset-plate">${esc(assetId)}</span>
        </div>
        <p class="todo-meta">借用人 ${esc(b.borrower)} · ${esc(b.department)} · 联系方式 <span class="pending-flag">[待确认]</span></p>
        <p class="todo-meta">应还 ${esc(formatDateTimeCN(b.end))} · 已逾期 ${daysOverdue(b.end)} 天</p>
        <p class="todo-purpose">用途：${esc(b.purpose)}</p>
      </div>
      <div class="todo-actions">
        <button type="button" class="btn btn-primary btn-sm" data-action="request-return" data-id="${esc(b.id)}">登记归还</button>
        <a class="btn btn-ghost btn-sm" href="#/equipment/${encodeURIComponent(assetId)}">查看设备</a>
      </div>
    </li>`;
  }
  function todoDueItemHTML(b) {
    const eq = findEquipment(b.equipmentId);
    const name = eq ? eq.name : '设备已删除';
    const assetId = eq ? eq.id : b.equipmentId;
    return `<li class="todo-item">
      <div class="todo-main">
        <div class="todo-title-row">
          <span class="status status-borrowing status-sm">${icon('clock', 15)}<span>借用中</span></span>
          <span class="todo-title">${esc(name)}</span>
          <span class="asset-plate">${esc(assetId)}</span>
        </div>
        <p class="todo-meta">借用人 ${esc(b.borrower)} · ${esc(b.department)} · 应还 ${esc(formatDateTimeCN(b.end))}（${dueSoonLabel(b.end)}）</p>
        <p class="todo-purpose">用途：${esc(b.purpose)}</p>
      </div>
      <div class="todo-actions">
        <button type="button" class="btn btn-primary btn-sm" data-action="request-return" data-id="${esc(b.id)}">登记归还</button>
        <a class="btn btn-ghost btn-sm" href="#/equipment/${encodeURIComponent(assetId)}">查看设备</a>
      </div>
    </li>`;
  }

  function todoGroupHTML(key, title, items) {
    if (!items.length) return '';
    return `<section class="todo-group" aria-labelledby="todoTitle-${key}">
      <div class="todo-group-head"><h3 class="todo-group-title" id="todoTitle-${key}">${title} <span class="todo-count">${items.length}</span></h3></div>
      <ul class="todo-list">${items.join('')}</ul>
    </section>`;
  }

  function ledgerRowHTML(eq) {
    const st = equipmentStatus(eq);
    const borrow = currentBorrow(eq.id);
    const maint = ongoingMaintenance(eq.id);
    const hay = [eq.id, eq.name, eq.model, eq.category, eq.location, eq.owner, borrow ? borrow.borrower : '', borrow ? borrow.department : ''].join(' ').toLowerCase();
    let action = '';
    if (st.key === 'available') action = `<button type="button" class="btn btn-ghost btn-sm" data-action="set-maintenance" data-id="${esc(eq.id)}">设为维护中</button>`;
    else if (st.key === 'borrowed' && borrow) action = `<button type="button" class="btn btn-secondary btn-sm" data-action="request-return" data-id="${esc(borrow.id)}">登记归还</button>`;
    else if (st.key === 'maintenance' && maint) action = `<button type="button" class="btn btn-secondary btn-sm" data-action="end-maintenance" data-id="${esc(maint.id)}">结束维护</button>`;
    return `<tr data-row-equipment="${esc(eq.id)}" data-equipment-id="${esc(eq.id)}" data-status-key="${st.key}" data-text="${esc(hay)}">
      <td data-label="设备">
        <div class="ledger-equip">
          <button type="button" class="row-name-btn" data-action="open-equipment-drawer" data-id="${esc(eq.id)}">${esc(eq.name)}</button>
          <span class="ledger-model">${esc(eq.model)}</span>
        </div>
      </td>
      <td data-label="资产编号"><span class="asset-plate">${esc(eq.id)}</span></td>
      <td data-label="状态">${equipStatusHTML(st.key, true)}</td>
      <td data-label="位置">${esc(eq.location)}</td>
      <td data-label="当前借用人">${borrow ? `<span class="ledger-person">${esc(borrow.borrower)}</span>` : '—'}</td>
      <td data-label="到期时间">${borrow ? esc(formatDateTimeCN(borrow.end)) : '—'}</td>
      <td data-label="操作"><div class="ledger-actions">${action}</div></td>
    </tr>`;
  }

  function adminMaintenanceHTML() {
    const ongoing = state.data.maintenance.filter((m) => m.status === 'ongoing').sort((a, b) => String(b.start).localeCompare(String(a.start)));
    const done = state.data.maintenance.filter((m) => m.status === 'done').sort((a, b) => String(b.end || b.start).localeCompare(String(a.end || a.start))).slice(0, 2);
    return `<section class="admin-section" id="admin-maintenance" aria-labelledby="maintTitle">
      <div class="admin-section-head">
        <h2 class="admin-section-title" id="maintTitle">维护</h2>
        <p class="admin-section-note">${ongoing.length ? `${ongoing.length} 台设备维护中` : '当前没有设备维护中'}</p>
      </div>
      <div class="maintenance-list">
        ${ongoing.length ? ongoing.map((m) => {
          const eq = findEquipment(m.equipmentId);
          const name = eq ? eq.name : '设备已删除';
          const assetId = eq ? eq.id : m.equipmentId;
          return `<div class="maintenance-item">
            <div class="maint-main">
              <div class="maint-title-row">
                <span class="status status-maintenance status-sm">${icon('wrench', 15)}<span>维护中</span></span>
                <span class="maint-title">${esc(name)}</span>
                <span class="asset-plate">${esc(assetId)}</span>
              </div>
              <p class="maint-meta">自 ${esc(formatDateTimeCN(m.start))} 起 · ${esc(m.note || '维护说明 [待确认]')}</p>
            </div>
            <div class="maint-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="end-maintenance" data-id="${esc(m.id)}">结束维护</button>
              <a class="btn btn-ghost btn-sm" href="#/equipment/${encodeURIComponent(assetId)}">查看设备</a>
            </div>
          </div>`;
        }).join('') : `<div class="empty-inline">当前没有设备处于维护中</div>`}
      </div>
      ${done.length ? `<h3 class="maint-history-title">最近完成</h3>
      <div class="maintenance-list">
        ${done.map((m) => {
          const eq = findEquipment(m.equipmentId);
          return `<div class="maintenance-item">
            <div class="maint-main">
              <div class="maint-title-row">
                <span class="status status-returned status-sm">${icon('checkCircle', 15)}<span>已完成</span></span>
                <span class="maint-title">${esc(eq ? eq.name : '设备已删除')}</span>
                <span class="asset-plate">${esc(eq ? eq.id : m.equipmentId)}</span>
              </div>
              <p class="maint-meta">${esc(formatDateTimeCN(m.start))} 至 ${esc(formatDateTimeCN(m.end || m.start))} · ${esc(m.note || '维护记录')}</p>
            </div>
          </div>`;
        }).join('')}
      </div>` : ''}
    </section>`;
  }

  function viewAdmin() {
    const identity = getIdentity();
    if (!identity || identity.role !== 'admin') {
      const isBorrower = identity && identity.role === 'borrower';
      return `<div class="page admin-page"><div class="container">
        <div class="page-head"><div><h1 class="page-title">管理端</h1></div></div>
        <div class="gate-panel">
          <span class="state-icon">${icon('shield', 24)}</span>
          <h2>管理端仅对设备管理员开放</h2>
          <p>${isBorrower ? '当前为借用人（林晓）身份。演示环境不连接真实登录，可切换为演示管理员查看管理端。' : '演示环境不连接真实登录。选择演示管理员身份后，可审核预约、登记取用与归还。'}</p>
          <div class="state-actions">
            <button type="button" class="btn btn-primary" data-action="become-admin">以陈静（设备管理员）身份查看</button>
            <a class="btn btn-ghost" href="#/equipment">返回设备目录</a>
          </div>
        </div>
      </div></div>`;
    }
    const todo = adminTodoData();
    const totalTodo = todo.pending.length + todo.pickup.length + todo.overdue.length + todo.dueSoon.length;
    const todoPanel = totalTodo === 0
      ? `<div class="todo-panel"><div class="admin-all-clear">${icon('checkCircle', 22)}<span>今天没有待办</span></div></div>`
      : `<div class="todo-panel">
          ${todoGroupHTML('pending', '待审核', todo.pending.map(todoPendingItemHTML))}
          ${todoGroupHTML('pickup', '待取用', todo.pickup.map(todoPickupItemHTML))}
          ${todoGroupHTML('overdue', '已逾期', todo.overdue.map(todoOverdueItemHTML))}
          ${todoGroupHTML('due', '待归还', todo.dueSoon.map(todoDueItemHTML))}
        </div>`;
    return `<div class="page admin-page"><div class="container">
      <div class="admin-head">
        <div>
          <h1 class="page-title">管理端</h1>
        </div>
        <p class="admin-summary">${esc(adminSummaryLine())}</p>
      </div>

      <section class="admin-section" id="admin-todo" aria-labelledby="todoTitle">
        <div class="admin-section-head">
          <h2 class="admin-section-title" id="todoTitle">今日待办</h2>
          <p class="admin-section-note">${totalTodo ? `共 ${totalTodo} 项待办` : '今日无待办'}</p>
        </div>
        ${todoPanel}
      </section>

      <section class="admin-section" id="admin-ledger" aria-labelledby="ledgerTitle">
        <div class="admin-section-head">
          <h2 class="admin-section-title" id="ledgerTitle">设备台账</h2>
        </div>
        <div class="ledger-panel">
          <div class="ledger-toolbar">
            <div class="field">
              <label class="field-label" for="adminEqSearch">搜索设备</label>
              <div class="search-wrap">
                <span class="search-icon">${icon('search', 17)}</span>
                <input class="input" id="adminEqSearch" name="equipmentQuery" type="search" placeholder="名称、编号、位置或借用人…" autocomplete="off">
              </div>
            </div>
            <div class="field select-field">
              <label class="field-label" for="adminEqStatus">状态</label>
              <select class="select" id="adminEqStatus" name="status">
                <option value="all">全部状态</option>
                <option value="available">可借</option>
                <option value="borrowed">已借出</option>
                <option value="maintenance">维护中</option>
              </select>
            </div>
          </div>
          <p class="ledger-result-note" id="ledgerCount">共 ${state.data.equipment.length} 台设备</p>
          <div class="ledger-table-wrap">
            <table class="ledger-table">
              <thead>
                <tr><th scope="col">设备</th><th scope="col">资产编号</th><th scope="col">状态</th><th scope="col">位置</th><th scope="col">当前借用人</th><th scope="col">到期时间</th><th scope="col">操作</th></tr>
              </thead>
              <tbody id="ledgerBody">${sortedEquipment().map(ledgerRowHTML).join('')}</tbody>
            </table>
          </div>
        </div>
      </section>

      ${adminMaintenanceHTML()}
    </div></div>`;
  }

  function bindAdminControls() {
    const search = document.getElementById('adminEqSearch');
    const statusSel = document.getElementById('adminEqStatus');
    if (!search && !statusSel) return;
    function applyFilter() {
      const q = (search ? search.value : '').trim().toLowerCase();
      const st = statusSel ? statusSel.value : 'all';
      const body = document.getElementById('ledgerBody');
      if (!body) return;
      let shown = 0;
      body.querySelectorAll('tr[data-equipment-id]').forEach((tr) => {
        const ok = (!q || (tr.dataset.text || '').includes(q)) && (st === 'all' || tr.dataset.statusKey === st);
        tr.hidden = !ok;
        if (ok) shown++;
      });
      const total = state.data.equipment.length;
      const count = document.getElementById('ledgerCount');
      if (count) count.textContent = (!q && st === 'all') ? `共 ${total} 台设备` : `筛选结果 ${shown} 台 · 共 ${total} 台`;
      let emptyRow = body.querySelector('.ledger-empty-row');
      if (!shown) {
        if (!emptyRow) {
          emptyRow = document.createElement('tr');
          emptyRow.className = 'ledger-empty-row';
          emptyRow.innerHTML = `<td colspan="7"><div class="ledger-empty">没有符合条件的设备，调整搜索词或状态筛选</div></td>`;
          body.appendChild(emptyRow);
        }
      } else if (emptyRow) {
        emptyRow.remove();
      }
    }
    if (search) search.addEventListener('input', applyFilter);
    if (statusSel) statusSel.addEventListener('change', applyFilter);
  }

  /* ========================================================
     十二、交互动作
     ======================================================== */
  function approveBooking(id) {
    const b = findBooking(id);
    if (!b || b.status !== 'pending') return;
    b.status = 'confirmed';
    b.reviewedAt = dtInput(new Date());
    saveData();
    renderCurrent({ preserveScroll: true, focusMain: true });
    toast(`已通过预约：${eqName(b.equipmentId)} · ${b.borrower}`, 'success');
  }

  function openRejectDialog(id) {
    const b = findBooking(id);
    if (!b || b.status !== 'pending') return;
    const eq = findEquipment(b.equipmentId);
    openDialog({
      title: '拒绝预约',
      description: `拒绝 ${esc(b.borrower)} 对「${esc(eq ? eq.name : b.equipmentId)}」的预约（${esc(formatRangeCN(b.start, b.end))}）。`,
      size: 'sm',
      body: `<div class="field">
        <label class="field-label" for="rejectReason">拒绝原因<span class="req">（必填）</span></label>
        <textarea class="textarea" id="rejectReason" name="rejectReason" maxlength="120" placeholder="例如：该时段设备正在校准，请改约其他时间…" aria-describedby="rejectError"></textarea>
        <p class="field-error" id="rejectError" hidden></p>
      </div>`,
      actions: `<button type="button" class="btn btn-ghost" data-cancel>保留预约</button><button type="button" class="btn btn-danger" data-confirm>拒绝预约</button>`,
      onMount(dlg) {
        const reason = dlg.querySelector('#rejectReason');
        const error = dlg.querySelector('#rejectError');
        const cancel = dlg.querySelector('[data-cancel]');
        const confirm = dlg.querySelector('[data-confirm]');
        cancel.addEventListener('click', closeDialog);
        confirm.addEventListener('click', () => {
          const val = reason.value.trim();
          if (!val) {
            error.innerHTML = `${icon('alert', 15)}<span>请填写拒绝原因，借用人会在「我的借用」看到该说明</span>`;
            error.hidden = false;
            reason.setAttribute('aria-invalid', 'true');
            reason.focus();
            return;
          }
          b.status = 'cancelled';
          b.cancelReason = val;
          b.cancelledAt = dtInput(new Date());
          b.reviewedAt = dtInput(new Date());
          saveData();
          closeDialog();
          renderCurrent({ preserveScroll: true, focusMain: true });
          toast(`已拒绝预约：${eq ? eq.name : b.equipmentId}`, 'info');
        });
        reason.addEventListener('input', () => {
          if (reason.value.trim()) { error.hidden = true; reason.removeAttribute('aria-invalid'); }
        });
        reason.focus();
      },
    });
    const reasonEl = document.getElementById('rejectReason');
    if (reasonEl) reasonEl.focus();
  }

  function pickupBooking(id) {
    const b = findBooking(id);
    if (!b || b.status !== 'confirmed') return;
    const eq = findEquipment(b.equipmentId);
    if (!eq) { toast('设备不存在或已被移除', 'error'); return; }
    if (ongoingMaintenance(eq.id)) {
      toast('设备处于维护中，暂不可登记取用，请先结束维护', 'error');
      return;
    }
    b.status = 'borrowed';
    b.pickedUpAt = dtInput(new Date());
    saveData();
    renderCurrent({ preserveScroll: true, focusMain: true });
    toast(`已登记取用：${eq.name} · ${b.borrower}`, 'success');
  }

  function returnBooking(id) {
    const b = findBooking(id);
    if (!b || b.status !== 'borrowed') return;
    b.status = 'returned';
    b.returnedAt = dtInput(new Date());
    saveData();
    renderCurrent({ preserveScroll: true, focusMain: true });
    toast(`已登记归还：${eqName(b.equipmentId)}`, 'success');
  }

  function requestReturn(id) {
    const b = findBooking(id);
    if (!b || b.status !== 'borrowed') return;
    const eq = findEquipment(b.equipmentId);
    if (document.querySelector('#dialogRoot dialog')) closeDialog();
    const overdue = parseLocal(b.end) < new Date();
    openConfirm({
      title: '登记归还',
      description: `<p>确认「${esc(eq ? eq.name : b.equipmentId)}」（<span class="asset-plate">${esc(b.equipmentId)}</span>）已归还至 ${esc(eq ? eq.location : '取用地点')}？</p>
        <p class="dialog-note">归还时间记录为 ${esc(formatDateTimeCN(dtInput(new Date())))}。${overdue ? `本次借用已逾期 ${daysOverdue(b.end)} 天。` : ''}归还后设备状态恢复为「可借」（如有其他借用记录除外）。</p>`,
      confirmLabel: '确认归还',
      onConfirm() { returnBooking(id); },
    });
  }

  function cancelBooking(id) {
    const b = findBooking(id);
    if (!b || !['pending', 'confirmed'].includes(b.status)) return;
    b.status = 'cancelled';
    b.cancelledAt = dtInput(new Date());
    b.cancelReason = '借用人自行取消';
    state.confirmCancelId = null;
    saveData();
    renderCurrent({ preserveScroll: true, focusMain: true });
    toast(`已取消预约：${eqName(b.equipmentId)}`, 'info');
  }

  function confirmSetMaintenance(eqId) {
    const eq = findEquipment(eqId);
    if (!eq) return;
    if (document.querySelector('#dialogRoot dialog')) closeDialog();
    const st = equipmentStatus(eq);
    if (st.key === 'maintenance') return;
    openConfirm({
      title: '设为维护中',
      description: `<p>将「${esc(eq.name)}」（<span class="asset-plate">${esc(eq.id)}</span>）设为维护中后，这台设备将暂停被预约。</p>
        <p class="dialog-note">已有的待取用预约不会被自动取消，但无法登记取用，需要你联系借用人改约。维护说明可在记录中补充。</p>`,
      confirmLabel: '设为维护中',
      onConfirm() {
        state.data.maintenance.push({
          id: `MT-${Date.now()}`,
          equipmentId: eq.id,
          status: 'ongoing',
          start: dtInput(new Date()),
          end: '',
          note: '',
          technician: '',
        });
        saveData();
        renderCurrent({ preserveScroll: true, focusMain: true });
        toast(`已设为维护中：${eq.name}`, 'info');
      },
    });
  }

  function confirmEndMaintenance(maintId) {
    const m = state.data.maintenance.find((x) => x.id === maintId);
    if (!m || m.status !== 'ongoing') return;
    const eq = findEquipment(m.equipmentId);
    const name = eq ? eq.name : m.equipmentId;
    if (document.querySelector('#dialogRoot dialog')) closeDialog();
    const hasBorrow = eq ? !!currentBorrow(eq.id) : false;
    openConfirm({
      title: '结束维护',
      description: `<p>确认结束「${esc(name)}」（<span class="asset-plate">${esc(eq ? eq.id : m.equipmentId)}</span>）的维护？</p>
        <p class="dialog-note">${hasBorrow ? '结束后这台设备将恢复为当前借用状态（已借出）。' : '结束后设备将恢复为「可借」，可被重新预约。'}</p>`,
      confirmLabel: '结束维护',
      onConfirm() {
        m.status = 'done';
        m.end = dtInput(new Date());
        saveData();
        renderCurrent({ preserveScroll: true, focusMain: true });
        toast(`已结束维护：${name}`, 'success');
      },
    });
  }

  function askResetDemo() {
    openConfirm({
      title: '重置演示数据',
      description: '<p>将清空你在本机浏览器中新增的预约、审核与维护记录，恢复为初始演示数据。身份选择会保留。</p>',
      confirmLabel: '重置演示数据',
      danger: true,
      onConfirm() {
        state.data = seedData();
        state.dataError = false;
        saveData();
        state.catalog = { q: '', category: '', location: '', availability: 'all' };
        state.catalogLoaded = true;
        state.confirmCancelId = null;
        state.bookingDraft = null;
        state.bookingDraftKey = null;
        state.bookingSuccess = null;
        state.bookingSubmitting = false;
        renderCurrent({ focusMain: false });
        toast('已重置为演示数据', 'info');
      },
    });
  }

  function retryLoad() {
    const res = loadData();
    state.dataError = res.error;
    if (!res.error) {
      state.data = res.data;
      renderCurrent({ preserveScroll: true, focusMain: false });
      toast('已重新读取设备数据', 'success');
    } else {
      toast('仍然无法读取设备数据，可以重置演示数据', 'error');
    }
  }

  function handleGenericIdentityPick(key) {
    setIdentity(key);
    closeDialog();
    updateNav(state.route);
    const routeName = state.route.name;
    if (['admin', 'borrowings', 'book'].includes(routeName)) {
      renderCurrent({ preserveScroll: true, focusMain: false, keepSuccess: routeName === 'book' && !!state.bookingSuccess });
    } else {
      toast(`已切换演示身份：${IDENTITIES[key].name}（${IDENTITIES[key].roleLabel}）`, 'info');
    }
  }

  function openGenericIdentityDialog() {
    openIdentityDialog({ mode: 'any', onPick: handleGenericIdentityPick });
  }

  function handleScrollTarget(target) {
    const scrollToEl = () => {
      const el = document.getElementById(target);
      if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    };
    if (state.route.name === 'home') {
      scrollToEl();
    } else {
      state.pendingScroll = target;
      navigate('#/');
    }
  }

  /* ========================================================
     十三、事件分发与渲染入口
     ======================================================== */
  const ACTIONS = {
    'reset-demo': () => askResetDemo(),
    'retry-load': () => retryLoad(),
    'catalog-clear': () => clearCatalogFilters(true),
    'catalog-availability': (ds) => setCatalogAvailability(ds.availability),
    'open-identity': () => openGenericIdentityDialog(),
    'pick-borrower': () => {
      setIdentity('lin');
      renderCurrent({ preserveScroll: false, focusMain: true });
    },
    'become-admin': () => {
      setIdentity('chen');
      renderCurrent({ preserveScroll: false, focusMain: true });
    },
    'become-borrower': () => {
      setIdentity('lin');
      renderCurrent({ preserveScroll: false, focusMain: true });
    },
    'approve-booking': (ds) => approveBooking(ds.id),
    'reject-booking': (ds) => openRejectDialog(ds.id),
    'pickup-booking': (ds) => pickupBooking(ds.id),
    'request-return': (ds) => requestReturn(ds.id),
    'cancel-booking': (ds) => { state.confirmCancelId = ds.id; refreshBorrowings(`[data-action="confirm-cancel"][data-id="${ds.id}"]`); },
    'keep-booking': (ds) => { state.confirmCancelId = null; refreshBorrowings(`[data-action="cancel-booking"][data-id="${ds.id}"]`); },
    'confirm-cancel': (ds) => cancelBooking(ds.id),
    'open-equipment-drawer': (ds) => openEquipmentDrawer(ds.id),
    'set-maintenance': (ds) => confirmSetMaintenance(ds.id),
    'end-maintenance': (ds) => confirmEndMaintenance(ds.id),
  };

  function handleGlobalClick(e) {
    const skipEl = e.target.closest('[data-skip-main]');
    if (skipEl) {
      e.preventDefault();
      const mainEl = document.getElementById('main');
      if (mainEl) {
        mainEl.focus({ preventScroll: true });
        mainEl.scrollIntoView({ block: 'start' });
      }
      return;
    }
    const scrollEl = e.target.closest('[data-scroll]');
    if (scrollEl) {
      e.preventDefault();
      const target = scrollEl.dataset.scroll;
      if (document.querySelector('#dialogRoot dialog')) closeDialog();
      handleScrollTarget(target);
      return;
    }
    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const fn = ACTIONS[actionEl.dataset.action];
      if (fn) {
        fn(actionEl.dataset, actionEl, e);
        return;
      }
    }
    const row = e.target.closest('[data-row-equipment]');
    if (row && !e.target.closest('button, a, input, select, textarea, label')) {
      openEquipmentDrawer(row.dataset.rowEquipment);
    }
  }

  function renderIdentityButton() {
    const content = document.getElementById('identityBtnContent');
    const btn = document.getElementById('identityBtn');
    if (!content || !btn) return;
    const identity = getIdentity();
    if (identity) {
      content.innerHTML = `${icon('user', 16)}<span class="identity-label">${esc(identity.name)}</span><span class="identity-role">${esc(identity.roleLabel)}</span>`;
      btn.setAttribute('aria-label', `当前演示身份：${identity.name}（${identity.roleLabel}）。点击切换`);
    } else {
      content.innerHTML = `${icon('user', 16)}<span class="identity-label">选择身份</span>`;
      btn.setAttribute('aria-label', '选择演示身份');
    }
  }

  function updateNav(route) {
    const map = { equipment: 'equipment', detail: 'equipment', book: 'equipment', borrowings: 'borrowings', admin: 'admin' };
    const identity = getIdentity();
    const isAdmin = identity && identity.role === 'admin';
    document.querySelectorAll('[data-nav="admin"]').forEach((a) => { a.hidden = !isAdmin; });
    document.querySelectorAll('.site-nav a[data-nav]').forEach((a) => {
      if (map[route.name] === a.dataset.nav) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function syncCatalogFromRoute(route) {
    const p = route.params;
    state.catalog = {
      q: p.get('q') || '',
      category: p.get('category') || '',
      location: p.get('location') || '',
      availability: p.get('availability') || 'all',
    };
    if (!['all', 'available', 'borrowed', 'maintenance'].includes(state.catalog.availability)) state.catalog.availability = 'all';
  }

  function renderCurrent({ preserveScroll = false, focusMain = true, keepSuccess = false } = {}) {
    const route = parseHash();
    state.route = route;
    if (!keepSuccess) state.bookingSuccess = null;
    if (state.catalogTimer) { clearTimeout(state.catalogTimer); state.catalogTimer = null; }
    if (state.dataError) {
      updateNav(route);
      renderIdentityButton();
      const mainEl = document.getElementById('main');
      mainEl.innerHTML = dataErrorPage();
      document.body.dataset.route = 'error';
      document.body.classList.remove('route-home');
      document.title = '数据读取失败 · LabEquip';
      if (!preserveScroll) window.scrollTo(0, 0);
      return;
    }
    if (route.name !== 'book') state.bookingSubmitting = false;
    document.body.classList.toggle('route-home', route.name === 'home');
    document.body.dataset.route = route.name === 'detail' || route.name === 'equipment' || route.name === 'book' ? 'equipment' : route.name;
    updateNav(route);
    renderIdentityButton();
    const mainEl = document.getElementById('main');
    let html = '';
    let title = 'LabEquip · 实验室设备共享与预约平台';
    if (route.name === 'home') {
      html = viewHome();
      title = 'LabEquip · 实验室设备共享平台';
    } else if (route.name === 'equipment') {
      syncCatalogFromRoute(route);
      if (!state.catalogLoaded) {
        state.catalogTimer = setTimeout(() => {
          state.catalogTimer = null;
          state.catalogLoaded = true;
          if (state.route.name === 'equipment') {
            const body = document.getElementById('catalogBody');
            if (body) {
              body.innerHTML = catalogBodyHTML();
              bindCatalogControls();
            }
          }
        }, 280);
      }
      html = viewEquipment();
      title = '设备目录 · LabEquip';
    } else if (route.name === 'detail') {
      const eq = findEquipment(route.id);
      html = viewDetail(route);
      title = `${eq ? eq.name : '未找到设备'} · LabEquip`;
    } else if (route.name === 'book') {
      const eq = findEquipment(route.id);
      html = viewBook(route);
      title = state.bookingSuccess ? '预约已提交 · LabEquip' : `${eq ? '预约 ' + eq.name : '预约'} · LabEquip`;
    } else if (route.name === 'borrowings') {
      html = viewBorrowings(route);
      title = '我的借用 · LabEquip';
    } else if (route.name === 'admin') {
      html = viewAdmin();
      title = '管理端 · LabEquip';
    } else {
      html = messagePage({
        iconName: 'box',
        title: '页面不存在',
        message: '链接可能已失效，或地址输入有误。',
        actions: `<a class="btn btn-primary" href="#/equipment">浏览设备</a><a class="btn btn-ghost" href="#/">返回首页</a>`,
      });
      title = '页面不存在 · LabEquip';
    }
    mainEl.innerHTML = html;
    document.title = title;
    if (route.name === 'equipment' && state.catalogLoaded) bindCatalogControls();
    if (route.name === 'detail') {
      const eq = findEquipment(route.id);
      if (eq) bindDetailPanel(eq);
    }
    if (route.name === 'book') bindBookingFormRoute(route);
    if (route.name === 'admin') bindAdminControls();
    if (state.pendingScroll) {
      const target = state.pendingScroll;
      state.pendingScroll = null;
      requestAnimationFrame(() => {
        const el = document.getElementById(target);
        if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      });
    } else if (!preserveScroll) {
      window.scrollTo(0, 0);
    }
    if (focusMain) {
      try { mainEl.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  function bindBookingFormRoute(route) {
    if (state.bookingSuccess) return;
    const identity = getIdentity();
    if (!identity || identity.role !== 'borrower') return;
    const eq = findEquipment(route.id);
    if (!eq) return;
    bindBookingForm(eq);
  }

  function init() {
    state.identityId = loadIdentity();
    const loaded = loadData();
    state.data = loaded.data;
    state.dataError = loaded.error;
    state.catalogLoaded = false;

    document.getElementById('identityBtn').addEventListener('click', openGenericIdentityDialog);
    document.getElementById('menuBtn').addEventListener('click', openMobileMenu);
    document.addEventListener('click', handleGlobalClick);

    window.addEventListener('hashchange', () => {
      if (document.querySelector('#dialogRoot dialog')) closeDialog();
      state.confirmCancelId = null;
      state.bookingSubmitting = false;
      renderCurrent({ focusMain: true });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.querySelector('#dialogRoot dialog')) {
        e.preventDefault();
        closeDialog();
      }
    });

    renderCurrent({ focusMain: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
