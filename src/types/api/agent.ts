/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

export interface IAgentConversationItem {
  conversationId: string
  title: string
  module: string
  latestTopicId: string
  preview: string
  updatedAt: number
  workspaceId?: string
}

export interface IAgentWorkspaceItem {
  workspaceId: string
  deviceId: string
  name: string
  path: string
}

export interface IListAgentConversationsRes {
  list: IAgentConversationItem[]
  workspaces?: IAgentWorkspaceItem[]
}

export interface IAgentMessageItem {
  messageId: string
  role: string
  text: string
  createdAt: number
}

export interface IListAgentMessagesRes {
  list: IAgentMessageItem[]
}

export interface ISendAgentMessageReq {
  conversationId?: string
  topicId?: string
  parts: { type: string; text: string }[]
  module?: string
  clientMsgId?: string
  targetDeviceId?: string
  workspaceId?: string
  workspacePath?: string
  modelId?: string
  modelSource?: string
}

export interface ISendAgentMessageRes {
  conversationId: string
  topicId: string
  messageId: string
  status: string
}

export interface IAgentModelItem {
  modelId: string
  name: string
  source: string
  provider?: string
  tier?: string
}

export interface IListAgentModelsRes {
  official: IAgentModelItem[]
  custom: IAgentModelItem[]
}

export interface IAgentTopicItem {
  topicId: string
  title: string
}

export interface IListAgentTopicsRes {
  list: IAgentTopicItem[]
}