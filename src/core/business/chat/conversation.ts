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

import { messageBusiness } from '@/core/business/chat/message'
import { chatConversationService } from '@/core/database/services/chat/conversation'
import { useMessageStore } from '@/pinia/message/message'
import { useConversationStore } from '@/pinia/conversation/conversation'

/** 会话类型（与服务端 ChatConversationMeta.Type 一致，见 beaver-desktop ChatType） */
export enum ChatType {
  PRIVATE = 1,
  GROUP = 2,
  CIRCLE = 3,
  DIGITAL = 4,
  BOT = 5,
}

/** 两人会话形态（普通私聊 / 数字伙伴 / 机器人） */
export const isP2PChatType = (chatType?: number): boolean =>
  chatType === ChatType.PRIVATE ||
  chatType === ChatType.DIGITAL ||
  chatType === ChatType.BOT

/** 多人会话形态（群聊 / 圈子） */
export const isGroupChatType = (chatType?: number): boolean =>
  chatType === ChatType.GROUP || chatType === ChatType.CIRCLE

export const parsePrivatePeerId = (
  conversationId: string,
  currentUserId: string,
): string | null => {
  const parts = conversationId.split('_')
  if (parts.length < 3 || parts[0] !== 'private') {
    return null
  }
  const userId1 = parts[1]
  const userId2 = parts[2]
  if (userId1 === currentUserId) {
    return userId2
  }
  if (userId2 === currentUserId) {
    return userId1
  }
  return userId1
}

export const buildPrivateConversationId = (
  currentUserId: string,
  peerId: string,
): string => {
  const ids = [currentUserId, peerId].sort()
  return `private_${ids[0]}_${ids[1]}`
}

export const parseConversation = (conversationID: string, userId: string) => {
  const peer = parsePrivatePeerId(conversationID, userId)
  if (peer) {
    return peer
  }
  if (conversationID.includes('_')) {
    return conversationID.replace(/_/g, '').replace(userId, '').trim()
  }
  return conversationID
}

export const getChatType = (conversationId: string): 'single' | 'group' => {
  if (conversationId.startsWith('group_')) {
    return 'group'
  }
  if (conversationId.startsWith('circle_')) {
    return 'group'
  }
  if (conversationId.startsWith('private_')) {
    return 'single'
  }
  return 'single'
}

/** 对标 Flutter `ConversationBusiness`（uni 当前为会话级操作子集） */
export const conversationBusiness = {
  async clearHistory(conversationId: string) {
    messageBusiness.clearHistory(conversationId)
    const messageStore = useMessageStore()
    messageStore.clearConversationMessages(conversationId)
    useConversationStore().loadFromLocal()
  },

  async deleteChat(conversationId: string) {
    chatConversationService.deleteLocal(conversationId)
    const messageStore = useMessageStore()
    messageStore.clearConversationMessages(conversationId)
    useConversationStore().loadFromLocal()
  },
}