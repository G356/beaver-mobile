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

/** 与桌面端 / Flutter MessageType 数值一致 */
export enum MessageType {
  TEXT = 1,
  IMAGE = 2,
  VIDEO = 3,
  FILE = 4,
  VOICE = 5,
  EMOJI = 6,
  NOTIFICATION = 7,
  AUDIO_FILE = 8,
  CALL = 9,
  WITHDRAW = 10,
  REPLY = 11,
  FORWARD = 12,
  MARKDOWN = 13,
  LINK = 14,
  CLOUD_DOC = 15,
  CARD = 16,
}

export enum MessageStatus {
  SENDING = 'sending',
  SENT = 'sent',
  FAILED = 'failed',
  RECEIVED = 'received',
}

export interface IMessageCacheItem {
  timestamp: number
  messages: any[]
}

export interface IMessageStoreState {
  chatHistory: Map<string, any[]>
  messageSendingStatus: Map<string, MessageStatus>
  messageCache: Map<string, IMessageCacheItem>
  loadingStates: Map<string, boolean>
}

export interface ILastMessage {
  content: string
  timestamp: string
}