# Beaver IM (UniApp)

# 移动端请使用flutter的版本。
地址： https://github.com/wsrh8888/beaver-flutter

Legacy UniApp client for Beaver IM, built with Vue 3 and UniApp. For mobile, please use the Flutter version.

Core Closed Loop: `beaver-flutter` paired with [beaver-server](https://github.com/beaver-im/beaver-server) forms a complete IM closed loop. `beaver-server-package/` and `beaver-desktop-package/` are independent, optional value-added services and capability packs—core IM works normally without them.

**Current version: [3.1.0](VERSION)** (source of truth: [`VERSION`](VERSION), kept in sync with `package.json`)

[English](README_EN.md) | [中文](README.md)

---

## Core Features

- **Authentication**: Registration, login, password recovery
- **Instant Messaging**: Private chat, group chat, text, images, emojis
- **Social Features**: Friend management, QR code adding, moments, circles
- **Multimedia**: Image sending, avatar upload
- **Multi-device Sync**: Real-time sync with desktop
- **Real-time Transport**: WebSocket long connection

## Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **UniApp** - Cross-platform application framework
- **TypeScript** - Type safety
- **Pinia** - State management
- **WebSocket** - Real-time communication

---

## Screenshots

### Authentication
<div align="center">
  <img src="./static/mobile/login.jpg" width="200" alt="Login"/>
  <img src="./static/mobile/register.jpg" width="200" alt="Register"/>
  <img src="./static/mobile/find-password.jpg" width="200" alt="Password recovery"/>
</div>

### Chat
<div align="center">
  <img src="./static/mobile/message.jpg" width="200" alt="Conversations"/>
  <img src="./static/mobile/private-chat.jpg" width="200" alt="Private chat"/>
  <img src="./static/mobile/group-chat.jpg" width="200" alt="Group chat"/>
  <img src="./static/mobile/send-text.jpg" width="200" alt="Text message"/>
  <img src="./static/mobile/send-emoji.jpg" width="200" alt="Emoji"/>
  <img src="./static/mobile/chat-details.jpg" width="200" alt="Chat details"/>
</div>

### Social
<div align="center">
  <img src="./static/mobile/friend.jpg" width="200" alt="Friends"/>
  <img src="./static/mobile/new-friends.jpg" width="200" alt="New friends"/>
  <img src="./static/mobile/friend-info.jpg" width="200" alt="Friend profile"/>
  <img src="./static/mobile/edit-remark.jpg" width="200" alt="Edit remark"/>
</div>

### Moments and Groups
<div align="center">
  <img src="./static/mobile/moments.jpg" width="200" alt="Moments"/>
  <img src="./static/mobile/send-moments.jpg" width="200" alt="New moment"/>
  <img src="./static/mobile/group-list.jpg" width="200" alt="Group list"/>
  <img src="./static/mobile/create-group.jpg" width="200" alt="Create group"/>
  <img src="./static/mobile/group-details.jpg" width="200" alt="Group details"/>
  <img src="./static/mobile/add-members.jpg" width="200" alt="Add members"/>
</div>

### Profile
<div align="center">
  <img src="./static/mobile/mine.jpg" width="200" alt="Profile"/>
  <img src="./static/mobile/profile-edit.jpg" width="200" alt="Edit profile"/>
  <img src="./static/mobile/qcode.jpg" width="200" alt="QR code"/>
</div>

### Settings
<div align="center">
  <img src="./static/mobile/settings.jpg" width="200" alt="Settings"/>
  <img src="./static/mobile/update.jpg" width="200" alt="Update"/>
  <img src="./static/mobile/feedback.jpg" width="200" alt="Feedback"/>
  <img src="./static/mobile/about.jpg" width="200" alt="About"/>
  <img src="./static/mobile/statement.jpg" width="200" alt="Statement"/>
</div>

---

## Quick Start

### Requirements

- Node.js >= 20.0.0
- HBuilderX or an IDE with UniApp support

Import this repository in your UniApp IDE and run it.

---

## Related Projects

All repositories below live under the GitHub `beaver-im` organization. Core clients and the core backend form a complete closed loop on their own; `beaver-server-package/` and `beaver-desktop-package/` are independent, optional value-added packs.

| Category | Project | Repository | Description |
|----------|---------|------------|-------------|
| Core | beaver-flutter | [GitHub](https://github.com/beaver-im/beaver-flutter) | Mobile (Flutter, recommended) |
| | beaver-desktop | [GitHub](https://github.com/beaver-im/beaver-desktop) | Desktop core (Electron) |
| | beaver-server | [GitHub](https://github.com/beaver-im/beaver-server) | Backend microservices core (complete closed loop) |
| | beaver-uniapp | [GitHub](https://github.com/beaver-im/beaver-uniapp) | Mobile (UniApp, legacy, this repository) |
| Portals / SDK / Docs | beaver-web-manager | [GitHub](https://github.com/beaver-im/beaver-web-manager) | Admin console |
| | beaver-web-open | [GitHub](https://github.com/beaver-im/beaver-web-open) | Open platform portal |
| | beaver-web-oauth | [GitHub](https://github.com/beaver-im/beaver-web-oauth) | OAuth login |
| | beaver-sdk | [GitHub](https://github.com/beaver-im/beaver-sdk) | JS SDK & OpenClaw plugin |
| | beaver-docs | [GitHub](https://github.com/beaver-im/beaver-docs) | Official documentation |
| Optional server packs | beaver-server-package | [beaver-server-ai](https://github.com/beaver-im/beaver-server-ai) · [backend](https://github.com/beaver-im/beaver-server-backend) · [call](https://github.com/beaver-im/beaver-server-call) · [observability](https://github.com/beaver-im/beaver-server-observability) · [online](https://github.com/beaver-im/beaver-server-online) · [open](https://github.com/beaver-im/beaver-server-open) · [social](https://github.com/beaver-im/beaver-server-social) | Optional value-added services |
| Optional desktop packs | beaver-desktop-package | [beaver-desktop-ai](https://github.com/beaver-im/beaver-desktop-ai) · [online](https://github.com/beaver-im/beaver-desktop-online) | Optional desktop capability packs |

## Documentation and Help

- **Documentation**: [Beaver IM Docs](https://beaver-im.github.io/beaver-docs/)
- **Video Tutorial**: [Bilibili](https://www.bilibili.com/video/BV1HrrKYeEB4/)
- **Android APK**: [Download](https://github.com/beaver-im/beaver-docs/releases/download/lastest/latest.apk)
- **QQ Groups**:
  - [1013328597](https://qm.qq.com/q/82rbf7QBzO) - Group 1
  - [1044762885](https://qm.qq.com/q/82rbf7QBzO) - Group 2
  - [1003121259](https://qm.qq.com/q/82rbf7QBzO) - Group 3

## Contributing

Contributions via issues or pull requests are welcome.

1. Fork this repository
2. Create a feature branch (`git checkout -b feature/my-change`)
3. Commit your changes (`git commit -m 'Describe your change'`)
4. Push to the branch (`git push origin feature/my-change`)
5. Open a Pull Request

## Support

If this project helps you, please give it a Star.

## Sponsor

<div align="center">
  <img src="./static/sponsor/wechat.jpg" width="200" alt="WeChat Pay"/>
  <img src="./static/sponsor/zhifubao.jpg" width="200" alt="Alipay"/>
</div>

## License

Released under the [MIT](LICENSE) license.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=beaver-im/beaver-uniapp&type=Date)](https://star-history.com/#beaver-im/beaver-uniapp&Date)
