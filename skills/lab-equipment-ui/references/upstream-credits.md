# 来源、署名与许可

本包 `lab-equipment-ui` 是基于用户提供的 `lab-equipment-ui-kit`（2026-12-31）与 LabEquip 项目实测修订整合而成的自包含 v1.1 版本。关键规则来自以下上游开源 Skill；原始署名与许可继续适用：

| 上游 Skill | 来源 / 作者 | 许可 | 本包中的角色 |
|---|---|---|---|
| **apple-design-craft** | https://github.com/RsGoksel/apple-design-craft | MIT | Apple 设计语言的正向构建（Web 组合、产品页构图、组件、foundations）。Independent project; not endorsed by Apple. |
| **interface-design** | https://github.com/Dammyjay93/interface-design | MIT | 产品界面的层级、系统一致性、状态与工艺细节。 |
| **frontend-design** | https://github.com/anthropics/skills · `frontend-design` | Apache License 2.0 | 对外页的艺术方向与非模板化构图。 |
| **unslop** | https://github.com/heydamir/unslop · Damir Sokolovsky（[@heydamir](https://x.com/heydamir)） | CC BY 4.0 | 去 AI 味红线、九轮修法与中文界面规则。**必须保留署名。** |
| **web-design-guidelines** | https://github.com/vercel-labs/agent-skills · `web-design-guidelines` | MIT（按上游 README） | 键盘、焦点、表单、浮层、状态与长文本可用性审查。 |
| **product-ui-craft** | 用户提供的 `product-ui-craft.zip`（未标注上游来源） | 以原包说明为准 | 任务先于页面、中文界面文案、范围与验收方法。 |

**unslop 必需署名原文**：

> unslop was created by Damir Sokolovsky (@heydamir), who started the Unslopping series on X. It is licensed under CC BY 4.0, so keep this credit in any copy or adaptation.

## 本包原创 / 项目实测修订

- 将上游规则重新组织为面向实验室设备借用网站的单一自包含工作流；
- 新增浅色默认原则、去黑底图片规则、桌面预约导轨、身份选择弹层、移动端菜单与绝对日期等修订（见 `references/page-blueprints.md` 与 `references/tokens.css`）；
- 随包 `PROMPT.md`、`references/` 与 `README.md` 为本包整理。

## 商标声明

Apple、macOS、iOS、Safari、SF 等是 Apple Inc. 的商标。本包是独立社区资源整合，未获 Apple Inc. 的赞助、认可或合作；不包含 Apple 的字体文件、Logo、官方图片或样式表。
