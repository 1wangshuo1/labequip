# lab-equipment-ui · 实验室设备共享 / 借用网站 UI Skill

**版本**：v1.1（2026-12-31）  
**定位**：把「实验室设备借用网站」做成像 Apple 官网一样有秩序、以设备为主角、同时像优秀工具一样三步就能借到设备的网站。

以用户提供的 `lab-equipment-ui-kit` 为基础，融合 `apple-design-craft`、`interface-design`、`frontend-design`、`unslop`、`web-design-guidelines`、`product-ui-craft` 的关键规则，并加入 LabEquip 项目实测修订（浅色默认、去黑底图片、桌面预约导轨、身份选择弹层、绝对日期、移动端菜单等）。

## 包内容

```
lab-equipment-ui/
├── SKILL.md                              # 自包含总控 Skill（核心）
├── PROMPT.md                             # 可直接粘贴到下一个平台的提示词（含极简版）
├── README.md                             # 本文件
├── references/
│   ├── tokens.css                        # 浅色 Token 与基础组件起点
│   ├── page-blueprints.md                # 页面 / 预约导轨 / 身份弹层 / 管理端落地细节
│   ├── acceptance-checklist.md           # 交付前验收清单与自测脚本要点
│   └── upstream-credits.md               # 上游来源、署名与许可
└── licenses/                             # 上游许可证原文（见 upstream-credits.md）
```

## 在下一个平台怎么用

### 方式 A：平台支持 Agent Skills（Claude Code / Codex / OpenCode 等）

1. 复制整个 `lab-equipment-ui/` 文件夹到平台的 skills 目录：
   - **OpenCode**：项目的 `.opencode/skills/`
   - **Claude Code**：项目的 `.claude/skills/` 或用户级 `~/.claude/skills/`
   - 其他工具：放入它读取 skills 的目录
2. 新开会话（让平台重新扫描 Skill）。
3. 打开 `PROMPT.md`，复制「提示词正文」，按需替换方括号占位符，发送。

### 方式 B：平台不支持 Skill（普通对话 / 不支持目录上传）

把 `SKILL.md` 作为附件或上下文提供（若无法上传附件，直接把它全文粘贴到提示词前面），再粘贴 `PROMPT.md` 的「提示词正文」。`PROMPT.md` 末尾有「极简版」，适合提示词长度受限的平台。

## v1.1 相对原 kit 的关键修订

- **默认始终浅色**：不跟随系统自动变黑；首页禁止全黑 Hero；设备图 / 媒体面板用浅底 `#eef0f3`，禁止黑底图片面板。
- **详情预约面板改为预约导轨**：桌面对齐标题顶部的透明左发丝线导轨 + 取用 / 归还时间节点，不再用浮起白卡；移动端卡片 + 底部粘性条。
- **身份选择弹层修复**：重置原生 `<dialog>` 默认边框 / 内边距（消除双边框）；选项改为两行信息结构（姓名 | 角色 / 院系 · 可做事项）；底部说明 + 取消。
- **日期**：列表最早可借改为绝对日期；相对日期需同行附绝对日期。
- **移动导航**：始终保留「管理端」入口。
- **全对话框统一**：重置原生样式、淡入、Esc 关闭并归还焦点。

## 许可

原创部分可随项目自由使用；上游内容继续遵循各自许可（MIT / Apache-2.0 / CC BY 4.0）。使用或再分发时请保留 `references/upstream-credits.md` 与 `licenses/` 中的署名与许可，特别是 unslop 的 CC BY 4.0 署名。
