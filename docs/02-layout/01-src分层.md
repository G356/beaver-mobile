# 2.1 src 分层

[返回全书目录](../README.md) · [本章首页](README.md)

对照 Flutter `lib/`：

| Flutter | uni-app |
|---|---|
| `lib/features/<域>/` | `src/pages/<域>/` |
| `lib/router/routes.dart` | `src/pages.json` + 页面内 `uni.navigateTo` 字面量 |
| `lib/api/` | `src/api/` |
| `lib/types/` | `src/types/` |
| `lib/store/` | `src/pinia/` |
| `lib/core/datasync/` | `src/core/datasync/`（7 个子域 + `manager`） |
| `lib/core/database/` | `src/core/database/`（`services/` + `dsStore`） |
| `lib/core/message/` | `src/core/message/` |
| `lib/common/`（request、config 等） | `src/utils/request`、`src/common/config/header.ts`、`src/common/upload` |
| `lib/common/websocket/` | `src/ws-manager/` |
| `lib/shared/utils/` | `src/utils/`（storage、file、emoji、invite、time、function） |
| `lib/shared/ui/` | `src/component/ui/` |
| `lib/core/business/<域>/` | `src/core/business/chat|group|friend|notification/` |
| `lib/core/datasync/` 等 | `src/core/datasync/` |
| `features/ai/utils/` | `src/pages/ai/home/utils/` |
| 应用壳 tab 角标 | `src/app/tabBar/` |

页面内组件放在 `pages/<域>/.../components/`，文件名 **小写驼峰**（如 `messageList.vue`、`inputBar.vue`）。