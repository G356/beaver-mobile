# 工程目录

[返回全书目录](README.md)

uni 页面域对标 `beaver-flutter/lib/features/`；路由常量见 Flutter `lib/router/routes.dart`，uni 登记在 `src/pages.json`。

## 顶层

| 路径 | 职责 |
|---|---|
| `src/pages/` | 页面（按业务域分子目录，与 Flutter features 同名） |
| `src/pages.json` | 路由与 tabBar |
| `src/component/ui/` | 通用 UI（Layout、Dialog、Button、Image、Avatar、Toast） |
| `src/component/` | 非 UI 全局组件（如 `call/incomingCallBanner`、`menus`） |
| `src/pinia/` | 全局状态 |
| `src/api/` | HTTP 声明 |
| `src/types/` | DTO（`api/`、`ajax/`、`store/`） |
| `src/core/message/` | WS 消息收发与分发（对标 Flutter `core/message`） |
| `src/core/database/` | 本地库：`services/` + `dsStore`（底层 `uni.storage`） |
| `src/core/datasync/` | 7 域：`chat`、`friend`、`group`、`notification`、`user`、`circle`、`emoji` |
| `src/ws-manager/` | WS 连接 |
| `src/common/` | 出站基础设施：`config/header.ts`、`upload/` |
| `src/utils/` | 跨端工具：`request/`、`storage/`、`file/`、`emoji/`、`invite/`、`time/`、`function/`、`logger/` |
| `src/core/business/` | 业务层（对标 Flutter `lib/core/business/`，按域分子目录，见下表） |
| `src/app/tabBar/` | 自定义 tabBar 选中与角标 |
| `src/env.json` | 构建时环境（`upload.js` 写入）；业务直接 import |
| `upload.js` | 按 Flutter env 写 `env.json` |
| `AGENTS.md` | 协作者入口 |

## 路由映射（Flutter → uni）

| Flutter `AppRoutes` | uni 页面路径 | 备注 |
|---|---|---|
| `/login` … `/developer` | `pages/auth/login` 等 | 忘记密码 `pages/auth/forget` |
| `/guide` | `pages/auth/guide` | |
| `/chat/list` | `pages/chat/list` | |
| `/chat/detail` | `pages/chat/detail` | query `id` |
| `/chat/setting/private|group` | `pages/chat/setting/private|group` | |
| `/chat/forward` | `pages/chat/forward` → `forwardPicker` | 别名页 |
| `/chat/forward/detail` | `pages/chat/forwardDetail` | |
| `/chat/share` | `pages/chat/share` → `selectConversation` | 别名页 |
| `/common/select_conversation` | `pages/common/selectConversation` | |
| `/common/select_friend` | `pages/common/selectFriend` | |
| `/contact/*` | `pages/contact/*` | 无独立 newFriends 页，通知走 inbox |
| `/notification/inbox` | `pages/notification/inbox` | |
| `/moment/*` | `pages/moment/*` | |
| `/group/*` | `pages/group/*` | |
| `/calls` | `pages/calls/list` | 与 Flutter CallsPage 同为占位 |
| `/call/incoming` | `pages/calls/incoming` | |
| （通话房间） | `pages/calls/room` | 与 H5/小程序一致占位；开关见 `core/message/receivers/call/callPolicy.ts` |
| `/discover` | `pages/discover/main` | 空列表，同 Flutter repository |
| `/workbench` | `pages/workbench/home` | |
| `/circle/*` | `pages/circle/*` | 创建为列表弹窗，无独立 create 路由 |
| `/setting/*` | `pages/setting/*` | 路径驼峰见 pages.json |
| `/user/*` | `pages/user/*` | |
| `/emoji/*` | `pages/emoji/*` | |
| `/common/webview` | `pages/common/webview` | workbench webview 重定向至此 |
| `/common/share` | `pages/common/share` | |
| `/common/scan` | — | **刻意未做**（产品要求） |
| `/oauth/scan-confirm` | — | **刻意未做** |
| （AI Tab） | `pages/ai/home` | Flutter `features/ai`，底栏入口 |

## core/business（对标 Flutter）

| 子目录 | uni 落点 | Flutter |
|---|---|---|
| `base/` | `base` | `base/base.dart` |
| `chat/` | `conversation`、`userConversation`、`message`、`messageConvert`、`messagePreview`、`chatDraft`、`chatNotificationText` | `conversation.dart`、`user_conversation.dart`、`message.dart` |
| `group/` | `group`、`groupMember` | `group.dart`、`group_member.dart` |
| `friend/` | `friend` | `friend.dart` |
| `notification/` | `inbox` | `inbox.dart` 等 |
| 聚合导出 | `index.ts` | `index.dart` |
| （暂无 uni 实现） | — | `circle/`、`emoji/`、`media/`、`user/`、`friend_verify`、`group_join_request`、`notification/event`、`read_cursor`（通话 WS 见 `core/message/receivers/call`） |

## 改动落点速查

| 要改什么 | 去哪 |
|---|---|
| 环境 URL | `upload.js`、`src/env.json` |
| 小程序开发者页（只读 env） | `pages/developer/developer.vue` |
| 新页面 | `src/pages/<域>/` + `pages.json` |
| 全局 UI | `src/component/ui/` |
| 接口 | `src/api/` + `src/types/` |
| WS 新业务 | `src/core/message/receivers/` |
| 会话/消息状态 | `src/pinia/` |