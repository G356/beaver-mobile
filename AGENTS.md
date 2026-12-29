# Beaver uni-app（H5 / 微信小程序）：给协作者的入口

这不是全仓摘要。本仓定位为 **H5 + 微信小程序**客户端（原生 App 见 `beaver-flutter`，桌面端见 `beaver-desktop`）。跨端**业务与架构的事实源**优先读 [beaver-flutter/docs/README.md](../beaver-flutter/docs/README.md)；本仓只补充 **uni-app 落点、路由映射与对齐差异**。
本仓 `docs/`、`src/`、`package.json`、`upload.js` 是 uni 侧事实源。

## 变更策略

- 与 Flutter **功能对齐**：`beaver-flutter/lib/router/routes.dart`、`lib/features/**` 为路由与能力参照；Flutter 没有的能力不擅自加；产品明确要求的分叉在 [功能对齐](docs/10-workflow/01-与flutter功能对齐.md) 记录。
- **H5 与小程序不特殊化**：同一业务能力须两端同时交付，或两端同时关闭（如外链统一走 `pages/common/webview` + `web-view`）；禁止「仅 H5 可 X / 仅小程序可 Y」的产品差异。
- **不可绕过**：双语 Apache-2.0 版权头、`src/component/ui` 优先用已有 UI、页面与 Vue 文件 **小写驼峰开头**、环境地址单一来源（构建注入 `src/env.json`，业务直接 import）。
- **文档分工**：网络 / 同步 / WS / Drift 等通用工程规范以 Flutter 手册为准；uni 只写目录映射、pages.json、Pinia、uni 构建与差异表，不复制整套 1–11 章正文。

## 不可漏掉的要求

1. 技术栈：**Vue 3 + Pinia + uni-app**；交付目标仅 H5 与微信小程序，`npm run build:h5` / `npm run build:mp-weixin` 作为基础编译检查。
2. 环境：打包前 `node upload.js dev|test|prod` 写入 `src/env.json`；API/WS 直接 `import { baseUrl, ws } from '@/env.json'`。H5 无开发者改址入口。
3. HTTP：`src/utils/request/request.ts`；`code === 0` 为成功；公参在 `src/common/config/header.ts`；登录态 key（如 `token`、`userId`）经 `src/utils/storage/storageUtil.ts` 读写。
4. 本地数据：`src/core/database`（`services` + `dsStore`）+ `src/pinia`，按 userId 隔离；改表/同步逻辑对照 Flutter `06-data`。
5. WS：`src/ws-manager/` + `src/core/message/`；新 command 在分发层登记，不在连接层写业务。
6. 路由：字面量 `` `/pages/...` ``，集中登记在 `src/pages.json`；与 Flutter 路径对照见 `docs/directory.md`。
7. UI：`src/component/ui/`（Layout、Dialog、Button、Image、Avatar、Toast 等）；页面内业务组件放 `pages/<域>/.../components/`，不混入 `ui/`。
8. 日志：`src/utils/logger/`（`logger.ts` 业务入口，`log/` 批量上传）；`text` 中文 + `data` 结构化，与 Flutter `08-logging` 一致。
9. 不擅自提交/推送/改他人环境；不输出密钥与真实凭据。

## 任务入口

| 任务 | 先读 |
|---|---|
| 文件在哪、能否改 | [工程目录](docs/directory.md) |
| 与 Flutter 差什么 | [功能对齐](docs/10-workflow/01-与flutter功能对齐.md) |
| 环境 / 开发者页 | [3 配置与环境](docs/03-config/) |
| 分层 / UI / 命名 | [2 目录与命名](docs/02-layout/) |
| HTTP / WS / 同步 / 库 | [Flutter 手册](../beaver-flutter/docs/README.md) 第 4–7 章 |
| 验证 | `npm run build:h5`、`npm run build:mp-weixin` |

普通任务：搜符号 → 对应 `src/pages` 或 `src/pinia` → 对照 Flutter 同域 feature → 必要时改 API/types。