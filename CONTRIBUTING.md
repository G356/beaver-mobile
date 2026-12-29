# 🤝 贡献指南（Beaver IM UniApp · H5 / 微信小程序）

移动端请使用 Flutter 版本：[beaver-flutter](https://github.com/beaver-im/beaver-flutter)。本仓库为 UniApp 历史实现，欢迎围绕现有页面与链路提交修正。

## 📋 目录

- [如何贡献](#如何贡献)
- [开发环境](#开发环境)
- [编码规范](#编码规范)
- [提交规范](#提交规范)
- [Pull Request 流程](#pull-request-流程)

## 🎯 如何贡献

### 🐛 报告 Bug

提交前请先搜索已有 Issue，避免重复。

**Bug 报告模板：**

```markdown
## Bug 描述
简要说明问题

## 复现步骤
1. ...
2. ...

## 期望行为
应该发生什么

## 实际行为
实际发生了什么

## 环境
- OS / 平台: [H5 / 微信小程序 / App]
- Node Version: [如 20.x]
- Beaver UniApp Version: [VERSION 文件版本]

## 附加信息
日志、截图等
```

### 💡 功能建议

```markdown
## 问题背景
希望解决什么问题

## 建议方案
描述期望实现

## 替代方案
其他可行思路（可选）
```

### 🔧 代码贡献

1. **Fork** 仓库
2. **创建** 特性分支
3. **开发** 并自测
4. **提交** Pull Request

## 🛠️ 开发环境

### 环境要求

- Node.js >= 20.0.0
- HBuilderX / 微信开发者工具（用于 H5 与微信小程序调试）
- Git

### 本地启动

```bash
git clone https://github.com/YOUR_USERNAME/beaver-uniapp.git
cd beaver-uniapp
npm install
npm run dev:h5
```

添加上游远程：

```bash
git remote add upstream https://github.com/beaver-im/beaver-uniapp.git
```

### 常用命令

```bash
node upload.js dev|test|prod   # 写入 src/env.json（环境事实源）
npm run dev:h5                 # 启动 H5 开发服务
npm run dev:mp-weixin          # 启动微信小程序开发
npm run build:h5               # 构建 H5
npm run build:mp-weixin        # 构建微信小程序
npm run type-check             # TypeScript 检查
```

> 微信小程序构建/上传前，需在 `src/manifest.json` 中填写自己的 `mp-weixin.appid`。

## 📝 编码规范

- 遵循 Vue 3 Composition API 与仓库现有风格，使用 TypeScript 保持类型安全
- 状态管理使用 Pinia，数据同步与存储分层放在 `src/core/`，不依赖 Pinia
- 服务端契约字段以 `beaver-server` 的 `.api` 定义为事实源，不写兼容层
- UI 与交互对齐 [beaver-flutter](https://github.com/beaver-im/beaver-flutter) 对应页面
- 接口与公参统一走 `src/utils/request` 与 `src/common/config/header`，业务代码不硬编码域名
- 修改实现后同步更新相关文档（`README.md`、`docs/`），不留与实现打架的说明

### 目录结构（简要）

```
src/
├── api/              # 接口定义
├── common/           # 公共配置
├── component/        # 通用组件
├── core/             # 同步、存储、消息与业务能力
├── pages/            # 页面
├── pinia/            # 状态管理
├── static/           # 静态资源
├── types/            # TypeScript 类型
└── utils/            # 工具函数
```

## 📝 提交规范

建议使用 `[type] 描述` 格式，与仓库历史保持一致：

```
[feat] 补齐圈子会话与类型标记
[fix] 修复群头像字段错位
[docs] 更新 README 链接
[refactor] 整理数据同步入口
```

## 🔄 Pull Request 流程

### 提交前检查

- [ ] `npm run build:h5` 构建通过
- [ ] 相关功能已在目标平台自测（H5 / 微信小程序至少其一）
- [ ] 未引入无关改动或兼容代码
- [ ] 必要时更新 README、docs 或 VERSION

### PR 描述

```markdown
## 变更说明
简要描述改动内容与动机

## 变更类型
- [ ] Bug 修复
- [ ] 新功能
- [ ] 重构
- [ ] 文档

## 测试说明
说明如何验证本次改动
```

## 🆘 获取帮助

- **Issues**: [GitHub Issues](https://github.com/beaver-im/beaver-uniapp/issues)
- **Email**: [751135385@qq.com](mailto:751135385@qq.com)
- **QQ 群**: [1013328597](https://qm.qq.com/q/82rbf7QBzO)

---

感谢为 Beaver IM UniApp 做出贡献！🦫