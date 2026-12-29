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

import type { IChatMessageItem } from '@/types/api/chat'
import type { IMessage } from '@/types/ajax/chat'
import { chatMessageService } from '@/core/database/services/chat/message'
import { chatMessageItemToIMessage } from '@/core/business/chat/messageConvert'

export const messageBusiness = {
  applySyncedMessages(messages: IChatMessageItem[]): void {
    const byConv = new Map<string, IChatMessageItem[]>()
    for (const m of messages) {
      const list = byConv.get(m.conversationId) || []
      list.push(m)
      byConv.set(m.conversationId, list)
    }
    byConv.forEach((list, conversationId) => {
      chatMessageService.merge(conversationId, list)
    })
  },

  getUiMessages(conversationId: string): IMessage[] {
    return chatMessageService.list(conversationId).map(chatMessageItemToIMessage)
  },

  applyWsMessage(payload: {
    messageId: string
    conversationId: string
    id?: number
    msg: IMessage['msg']
    sender: IMessage['sender']
    create_at: string
  }): IMessage {
    const createdAt = Math.floor(new Date(payload.create_at).getTime() / 1000)
    const item: IChatMessageItem = {
      messageId: payload.messageId,
      conversationId: payload.conversationId,
      conversationType: 1,
      sendUserId: payload.sender.userId,
      msgType: payload.msg?.type ?? 1,
      msgPreview: '',
      msg: JSON.stringify(payload.msg),
      seq: payload.id || createdAt,
      createdAt,
      sender: {
        nickName: payload.sender.nickname,
        avatar: payload.sender.fileName,
      },
    }
    chatMessageService.merge(payload.conversationId, [item])
    return chatMessageItemToIMessage(item)
  },

  removeMessagesLocal(conversationId: string, messageIds: string[]) {
    chatMessageService.remove(conversationId, messageIds)
  },

  applyWithdraw(conversationId: string, messageId: string) {
    chatMessageService.applyWithdraw(conversationId, messageId)
  },

  clearHistory(conversationId: string) {
    chatMessageService.clearConversation(conversationId)
  },
}