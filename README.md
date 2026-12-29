# 🦫 Beaver IM - 海狸即时通讯（H5 / 小程序）

> 本仓库专注 **H5 与微信小程序**，基于 Vue3 + UniApp 构建。
> 原生 App 请用 [beaver-flutter](https://github.com/beaver-im/beaver-flutter)，桌面端请用 [beaver-desktop](https://github.com/beaver-im/beaver-desktop)。

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Vue](https://img.shields.io/badge/vue-3.x-brightgreen.svg)](https://vuejs.org/)
[![UniApp](https://img.shields.io/badge/UniApp-3.x-orange.svg)](https://uniapp.dcloud.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![QQ群](https://img.shields.io/badge/QQ群-1013328597-blue.svg)](https://qm.qq.com/q/82rbf7QBzO)

> 🚀 **现代化即时通讯应用** - 基于 Vue3 + UniApp 构建，面向 H5 与微信小程序，提供完整的社交聊天体验。

海狸即时通讯 UniApp 端历史实现。移动端推荐使用 Flutter 版本。

核心闭环独立可用：`beaver-flutter` 与 [beaver-server](https://github.com/beaver-im/beaver-server) 自身即构成完整的即时通讯闭环；`beaver-server-package/` 与 `beaver-desktop-package/` 均为独立可选的增值服务/能力包，不部署也不影响核心 IM 正常使用。

**当前版本：[3.1.0](VERSION)**（以仓库根目录 [`VERSION`](VERSION) 为准，与 `package.json` 同步）

[English](README_EN.md) | [中文](README.md)

---

## 核心功能

- 🔐 **安全认证** - 用户注册、登录、密码找回
- 💬 **即时通讯** - 私聊、群聊支持文本、图片、表情
- 👥 **社交功能** - 好友管理、二维码添加、朋友圈、圈子
- 🖼️ **多媒体支持** - 图片发送、头像上传（七牛云）
- 📱 **多端同步** - 与桌面端、原生 App 数据实时同步
- 🔄 **实时通信** - WebSocket 长连接保证消息实时性
- 🎨 **现代化UI** - 简洁美观的用户界面

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **UniApp** - 跨平台应用开发框架
- **TypeScript** - 类型安全
- **Pinia** - 状态管理
- **WebSocket** - 实时通信

---

## 功能展示

### 用户认证
<div align="center">
  <img src="./static/mobile/login.jpg" width="200" alt="登录界面"/>
  <img src="./static/mobile/register.jpg" width="200" alt="注册界面"/>
  <img src="./static/mobile/find-password.jpg" width="200" alt="找回密码"/>
</div>

### 聊天功能
<div align="center">
  <img src="./static/mobile/message.jpg" width="200" alt="消息主界面"/>
  <img src="./static/mobile/private-chat.jpg" width="200" alt="私聊聊天"/>
  <img src="./static/mobile/group-chat.jpg" width="200" alt="群聊聊天"/>
  <img src="./static/mobile/send-text.jpg" width="200" alt="发送文字"/>
  <img src="./static/mobile/send-emoji.jpg" width="200" alt="发送表情"/>
  <img src="./static/mobile/chat-details.jpg" width="200" alt="聊天详情"/>
</div>

### 社交功能
<div align="center">
  <img src="./static/mobile/friend.jpg" width="200" alt="好友列表"/>
  <img src="./static/mobile/new-friends.jpg" width="200" alt="新的朋友"/>
  <img src="./static/mobile/friend-info.jpg" width="200" alt="好友资料"/>
  <img src="./static/mobile/edit-remark.jpg" width="200" alt="编辑备注"/>
</div>

### 朋友圈与群组
<div align="center">
  <img src="./static/mobile/moments.jpg" width="200" alt="朋友圈"/>
  <img src="./static/mobile/send-moments.jpg" width="200" alt="发布朋友圈"/>
  <img src="./static/mobile/group-list.jpg" width="200" alt="群聊列表"/>
  <img src="./static/mobile/create-group.jpg" width="200" alt="创建群聊"/>
  <img src="./static/mobile/group-details.jpg" width="200" alt="群聊详情"/>
  <img src="./static/mobile/add-members.jpg" width="200" alt="添加成员"/>
</div>

### 个人中心
<div align="center">
  <img src="./static/mobile/mine.jpg" width="200" alt="我的主界面"/>
  <img src="./static/mobile/profile-edit.jpg" width="200" alt="编辑个人资料"/>
  <img src="./static/mobile/qcode.jpg" width="200" alt="二维码功能"/>
</div>

### 系统功能
<div align="center">
  <img src="./static/mobile/settings.jpg" width="200" alt="设置"/>
  <img src="./static/mobile/update.jpg" width="200" alt="更新"/>
  <img src="./static/mobile/feedback.jpg" width="200" alt="反馈"/>
  <img src="./static/mobile/about.jpg" width="200" alt="关于"/>
  <img src="./static/mobile/statement.jpg" width="200" alt="声明"/>
</div>

---

## 快速开始

### 环境要求

- Node.js >= 20.0.0
- HBuilderX 或支持 UniApp 的 IDE

### 安装步骤

```bash
# 克隆项目
git clone https://github.com/beaver-im/beaver-uniapp.git
cd beaver-uniapp

# 安装依赖
npm install

# 写入环境配置（dev | test | prod）
node upload.js test

# 运行 / 构建 H5
npm run dev:h5
npm run build:h5

# 运行 / 构建微信小程序
npm run dev:mp-weixin
npm run build:mp-weixin
```

> 微信小程序构建/上传前，需在 `src/manifest.json` 中填写自己的 `mp-weixin.appid`。

---

## 相关项目

以下仓库均位于 GitHub `beaver-im` 组织。核心客户端与核心后端自身即完整闭环；`beaver-server-package/` 与 `beaver-desktop-package/` 均为独立可选的增值服务/能力包。

| 类别 | 项目 | 仓库地址 | 说明 |
|------|------|----------|------|
| 核心端 | beaver-flutter | [GitHub](https://github.com/beaver-im/beaver-flutter) | 移动端（Flutter，推荐） |
| | beaver-desktop | [GitHub](https://github.com/beaver-im/beaver-desktop) | 桌面端核心（Electron） |
| | beaver-server | [GitHub](https://github.com/beaver-im/beaver-server) | 后端微服务核心仓（自身即完整闭环） |
| | beaver-uniapp | [GitHub](https://github.com/beaver-im/beaver-uniapp) | 移动端（UniApp，历史实现，本仓库） |
| 周边门户 / SDK / 文档 | beaver-web-manager | [GitHub](https://github.com/beaver-im/beaver-web-manager) | 后台管理系统 |
| | beaver-web-open | [GitHub](https://github.com/beaver-im/beaver-web-open) | 开放平台门户 |
| | beaver-web-oauth | [GitHub](https://github.com/beaver-im/beaver-web-oauth) | OAuth 授权登录 |
| | beaver-sdk | [GitHub](https://github.com/beaver-im/beaver-sdk) | JS SDK & OpenClaw 插件 |
| | beaver-docs | [GitHub](https://github.com/beaver-im/beaver-docs) | 官方文档站点 |
| 可选服务端增值包 | beaver-server-package | [beaver-server-ai](https://github.com/beaver-im/beaver-server-ai) · [backend](https://github.com/beaver-im/beaver-server-backend) · [call](https://github.com/beaver-im/beaver-server-call) · [observability](https://github.com/beaver-im/beaver-server-observability) · [online](https://github.com/beaver-im/beaver-server-online) · [open](https://github.com/beaver-im/beaver-server-open) · [social](https://github.com/beaver-im/beaver-server-social) | 独立可选增值服务（不部署不影响核心 IM） |
| 可选桌面增值包 | beaver-desktop-package | [beaver-desktop-ai](https://github.com/beaver-im/beaver-desktop-ai) · [online](https://github.com/beaver-im/beaver-desktop-online) | 桌面端独立可选能力包 |

## 文档与帮助

- **详细文档**：[Beaver IM 文档](https://beaver-im.github.io/beaver-docs/)
- **视频教程**：[B站教程](https://www.bilibili.com/video/BV1HrrKYeEB4/)
- **体验包下载**：[海狸IM Android体验包](https://github.com/beaver-im/beaver-docs/releases/download/lastest/latest.apk)（原生 App 见 `beaver-flutter`）
- **QQ群**：
  - [1013328597](https://qm.qq.com/q/82rbf7QBzO) - 群一
  - [1044762885](https://qm.qq.com/q/82rbf7QBzO) - 群二
  - [1003121259](https://qm.qq.com/q/82rbf7QBzO) - 群三

## 贡献指南

欢迎通过 Issue 或 Pull Request 参与贡献。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 支持项目

如果这个项目对你有帮助，欢迎给我们点一个 Star。

## 赞助支持

如果这个项目对你有帮助，欢迎请作者喝杯咖啡：

<div align="center">
  <img src="./static/sponsor/wechat.jpg" width="200" alt="微信赞助码"/>
  <img src="./static/sponsor/zhifubao.jpg" width="200" alt="支付宝赞助码"/>
</div>

## 开源协议

本项目基于 [Apache-2.0](LICENSE) 协议开源。

## Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=beaver-im/beaver-uniapp&type=Date)](https://star-history.com/#beaver-im/beaver-uniapp&Date)

---

<div align="center">
  <strong>Made with ❤️ by Beaver IM Team</strong><br>
  <em>企业级即时通讯平台</em>
</div>