# Beaver uni-app 工程手册

给人顺着读、给 AI 按任务查。与 Flutter 客户端**共用后端契约与业务模型**；协议、同步、WS 分层请以 [beaver-flutter/docs/README.md](../../beaver-flutter/docs/README.md) 为主手册。

**定位**：海狸 IM 的 **H5 + 微信小程序**客户端（原生 App 见 `beaver-flutter`，桌面端见 `beaver-desktop`）；`src/`、`pages.json`、`upload.js` 是 uni 侧事实源。

## 文档结构

1. 章目录带序号：`01-architecture/`、`02-layout/` …
2. 章入口为 `README.md`；正文为 `01-….md`。
3. 不重复 Flutter 已有长文：需要时写「见 Flutter x.x」+ uni 落点一两段。

变更策略见 [AGENTS.md](../AGENTS.md)。

## 目录

### 参考

- [工程目录](directory.md)
- [术语](glossary.md)

### 章与小节

1. [架构与工具链](01-architecture/)
   - [1.1 项目与工具链](01-architecture/01-项目与工具链.md)

2. [目录与命名](02-layout/)
   - [2.1 src 分层](02-layout/01-src分层.md)
   - [2.2 组件与 UI](02-layout/02-组件与UI.md)

3. [配置与环境](03-config/)
   - [3.1 环境与地址](03-config/01-环境与地址.md)

10. [实施与对齐](10-workflow/)
   - [10.1 与 Flutter 功能对齐](10-workflow/01-与flutter功能对齐.md)
   - [10.2 H5 与小程序一致](10-workflow/02-多端一致.md)