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

import { muteChatApi, pinnedChatApi, updateReadSeqApi } from '@/api/chat'
import { isP2PChatType, parsePrivatePeerId } from '@/core/business/chat/conversation'
import { chatConversationService } from '@/core/database/services/chat/conversation'
import { chatUserConversationService } from '@/core/database/services/chat/userConversation'
import { friendService } from '@/core/database/services/friend/friend'
import { userService } from '@/core/database/services/user/user'
import { useConversationStore } from '@/pinia/conversation/conversation'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'
import { StorageUtil } from '@/utils/storage/storageUtil'

export interface IChatSettingView {
  conversationId: string
  peerUserId: string
  nickname: string
  avatarFileName: string
  isTop: boolean
  isMuted: boolean
}

function buildSettingView(conversationId: string): IChatSettingView | null {
  const conv = chatConversationService.list().find(c => c.conversationId === conversationId)
  if (!conv) return null
  const uc = chatUserConversationService.list().find(u => u.conversationId === conversationId)
  const ui = chatConversationService.buildListForUi().find(c => c.conversationId === conversationId)

  const selfId = StorageUtil.getString('userId') || ''
  const peerUserId = parsePrivatePeerId(conversationId, selfId) || ''
  let nickname = ui?.nickname || conv.title || ''
  let avatarFileName = ui?.fileName || conv.avatar || ''

  if (isP2PChatType(conv.conversationType) && peerUserId) {
    const friend =
      friendService.listUi().find(f => f.userId === peerUserId)
      || friendService.listUi().find(f => f.conversationId === conversationId)
    if (friend) {
      nickname = friend.notice || friend.nickname || nickname
      avatarFileName = friend.fileName || avatarFileName
    } else {
      const peer = userService.list().find(u => u.userId === peerUserId)
      if (peer) {
        nickname = peer.nickName || nickname
        avatarFileName = peer.avatar || avatarFileName
      }
    }
  }

  return {
    conversationId,
    peerUserId,
    nickname,
    avatarFileName,
    isTop: !!uc?.isPinned,
    isMuted: !!uc?.isMuted,
  }
}

/** 对标 Flutter `UserConversationBusiness` */
export const userConversationBusiness = {
  getSettingView(conversationId: string) {
    return buildSettingView(conversationId)
  },

  async togglePin(conversationId: string, isPinned: boolean) {
    const res = await pinnedChatApi({ conversationId, isPinned })
    if (res.code !== 0) {
      throw new Error(res.msg || '操作失败')
    }
    chatUserConversationService.patch(conversationId, { isPinned })
    const conversationStore = useConversationStore()
    conversationStore.loadFromLocal()
    void conversationStore.refreshFromServer()
  },

  async toggleMute(conversationId: string, isMuted: boolean) {
    const res = await muteChatApi({ conversationId, isMuted })
    if (res.code !== 0) {
      throw new Error(res.msg || '操作失败')
    }
    chatUserConversationService.patch(conversationId, { isMuted })
    const conversationStore = useConversationStore()
    conversationStore.loadFromLocal()
    void conversationStore.refreshFromServer()
  },

  /** 对标 Flutter `UserConversationBusiness.markAsRead`：本地游标 + 按需 HTTP 同步 */
  async markAsRead(conversationId: string) {
    const conv = chatConversationService.list().find(c => c.conversationId === conversationId)
    if (!conv) return
    const maxSeq = conv.maxSeq || 0
    if (maxSeq <= 0) return

    const uc = chatUserConversationService.list().find(u => u.conversationId === conversationId)
    if (uc && uc.userReadSeq >= maxSeq) return

    chatUserConversationService.patch(conversationId, { userReadSeq: maxSeq })
    const conversationStore = useConversationStore()
    conversationStore.loadFromLocal()
    refreshTabBarBadges()

    try {
      await updateReadSeqApi({ conversationId, readSeq: maxSeq })
    } catch {
      // 离线时仅本地已读，下次有网再进会话或收到新消息时会再推进游标
    }
  },
}