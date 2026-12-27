# 10.1 与 Flutter 功能对齐

[返回全书目录](../README.md) · [本章首页](README.md)

最后核对依据：`beaver-flutter/lib/router/routes.dart`、`lib/features/**` 与当前 `beaver-uniapp/src/pages.json`。  
状态说明：**已完成** = 主流程可用；**部分** = 有缺口或仅 H5；**未做** = 无页面或故意不做；**分叉** = 产品明确要求与 Flutter 不一致。

## 路由与模块

| 模块 | 状态 | 说明 |
|---|---|---|
| 认证 / 注册 / 忘记密码 / 引导 / 开发者 | 已完成 | |
| 会话列表 / 详情 / 设置 / 转发 / 合并转发 | 已完成 | 路由别名 `chat/forward`、`chat/share`；名称旁 `ChatTypeBadge` 对齐 Electron / Flutter |
| 联系人 / 搜索 / 添加 / 详情 / 机器人 | 已完成 | |
| 通知 inbox | 已完成 | 统一好友/群通知流 |
| 朋友圈 | 已完成 | list/detail/post/messages |
| 群组 | 已完成 | 群主键 `groupId`，头像字段 `avatar` 对齐服务端 |
| 圈子 | 已完成 | 列表弹窗创建（选图即上传，与 Flutter 一致）；本地圈子表、圈子同步、Store、会话映射与跳转齐备 |
| 表情商城 | 已完成 | |
| 发现 | 已完成 | 空列表，同 Flutter DiscoverRepository |
| 工作台 / webview | 已完成 | `common/webview` |
| 实体分享 | 已完成 | `common/share` + 选会话 |
| 设置全套 | 已完成 | 含设备管理、开源致谢等 |
| 我的 / 资料 / 二维码 / 配置 | 已完成 | 二维码为展示分享，非扫码 |
| 通话来电 / 房间 | 未做（两端一致关闭） | `core/message/receivers/call/callPolicy`；待小程序+H5 同时接入后再开 |
| 通话记录 `/calls` | 已完成 | 与 Flutter CallsPage 同为**占位**；Flutter 另有 CallHistory 未挂路由 |
| AI Tab | 部分 | 对话/模型/电脑/空间/artifact 已接；侧栏自动化/余额等多为 Flutter `_soon`，uni 同步占位 |
| 扫码 `/common/scan` | 分叉 | 用户要求移除，Flutter 仍有 |
| OAuth 扫码确认 | 分叉 | 同上 |

## 消息类型（聊天气泡）

| 类型 | 状态 |
|---|---|
| 文本 / 图片 / 视频 / 文件 / 语音 / 表情 / 回复 | 已完成 |
| 合并转发 | 已完成 | `FORWARD` + forwardDetail |
| 链接 / Markdown(云文档) | 已完成 |
| 名片 / 通话记录气泡 / 撤回 / 通知 | 已完成 | 名片预览对齐 preview_dialog |
| 群聊 @ 提及 | 分叉 | 对齐桌面端：输入 `@` 选成员/`@所有人`（仅群主/管理员），发送带 `atUserIds` / `atAll`，气泡按元数据高亮；Flutter 暂无 |
| 未知类型 | 已完成 | unknown 占位 |

## 基础设施

| 能力 | 状态 | uni 落点 |
|---|---|---|
| 环境三件套 | 已完成 | `env.ts` + `upload.js` |
| HTTP + 公参 | 已完成 | `utils/request`、`common/config/header` |
| WS + 分发 | 已完成 | `ws-manager`、`core/message` |
| 数据同步 | 部分 | `autoSync()` 返回即本地库与内存 Store 最新；单账号缓存归属校验、账号切换 generation 防串写、圈子同步已接入；其余继续对照 Flutter `06-data` 对齐 |
| 日志 | 部分 | `utils/logger/`（含 `log/` 上传），规范同 Flutter |
| 组件库分层 | 已完成 | `component/ui/` |

## 建议后续（未强制）

1. App / 小程序端 LiveKit 与推送（若要做非 H5 通话）。
2. AI 侧栏与 Flutter 同时放开时补齐自动化/余额等（避免单侧自由发挥）。
3. 若恢复扫码，需同步 OAuth 与 manifest 模块，并与产品确认与 Flutter 分叉策略。

验证：`npm run build:h5`；关键流程真机点检登录、会话、发送消息、通知、圈子、AI 发一条、H5 通话。