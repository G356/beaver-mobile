/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { muteChatApi, pinnedChatApi } from '@/api/chat'
import { messageBusiness } from '@/core/business/messageBusiness'
import { DsStore } from '@/storage/dsStore'
import { useMessageStore } from '@/pinia/message/message'
import { useConversationStore } from '@/pinia/conversation/conversation'

export interface IChatSettingView {
  conversationId: string
  nickname: string
  avatarFileName: string
  isTop: boolean
  isMuted: boolean
}

function buildSettingView(conversationId: string): IChatSettingView | null {
  const conv = DsStore.getConversations().find(c => c.conversationId === conversationId)
  if (!conv) return null
  const uc = DsStore.getUserConversations().find(u => u.conversationId === conversationId)
  const ui = DsStore.buildConversationListForUi().find(c => c.conversationId === conversationId)
  return {
    conversationId,
    nickname: ui?.nickname || conv.title || '',
    avatarFileName: ui?.fileName || conv.avatar || '',
    isTop: !!uc?.isPinned,
    isMuted: !!uc?.isMuted,
  }
}

export const conversationBusiness = {
  getSettingView(conversationId: string) {
    return buildSettingView(conversationId)
  },

  async togglePin(conversationId: string, isPinned: boolean) {
    const res = await pinnedChatApi({ conversationId, isPinned })
    if (res.code !== 0) {
      throw new Error(res.msg || '操作失败')
    }
    DsStore.patchUserConversation(conversationId, { isPinned })
    const conversationStore = useConversationStore()
    conversationStore.loadFromLocal()
    void conversationStore.refreshFromServer()
  },

  async toggleMute(conversationId: string, isMuted: boolean) {
    const res = await muteChatApi({ conversationId, isMuted })
    if (res.code !== 0) {
      throw new Error(res.msg || '操作失败')
    }
    DsStore.patchUserConversation(conversationId, { isMuted })
    const conversationStore = useConversationStore()
    conversationStore.loadFromLocal()
    void conversationStore.refreshFromServer()
  },

  async clearHistory(conversationId: string) {
    messageBusiness.clearHistory(conversationId)
    const messageStore = useMessageStore()
    messageStore.clearConversationMessages(conversationId)
    useConversationStore().loadFromLocal()
  },

  async deleteChat(conversationId: string) {
    DsStore.deleteConversationLocal(conversationId)
    const messageStore = useMessageStore()
    messageStore.clearConversationMessages(conversationId)
    useConversationStore().loadFromLocal()
  },
}