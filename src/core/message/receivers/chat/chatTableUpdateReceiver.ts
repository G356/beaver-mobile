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

import { messageSync } from '@/core/datasync/chat/messageSync'
import { conversationMetaSync } from '@/core/datasync/chat/conversationMetaSync'
import { userConversationSync } from '@/core/datasync/chat/userConversationSync'
import { useMessageStore } from '@/pinia/message/message'
import { useConversationStore } from '@/pinia/conversation/conversation'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'

type TableUpdate = {
  table?: string
  conversationId?: string
  userId?: string
  data?: Array<{ seq?: number; version?: number }>
}

export class ChatTableUpdateReceiver {
  async handleAggregateBody(tableUpdatesBody: { tableUpdates?: TableUpdate[] }) {
    const updates = tableUpdatesBody?.tableUpdates || []
    const messageConvs = new Set<string>()
    let metaTouched = false
    let userConvTouched = false

    for (const update of updates) {
      const table = update.table
      if (table === 'messages') {
        for (const row of update.data || []) {
          const seq = Number(row?.seq || 0)
          const cid = update.conversationId
          if (!cid || seq <= 0) continue
          try {
            await messageSync.syncConversationMessages(cid, seq)
            messageConvs.add(cid)
          } catch (e) {
            console.warn('WS 同步消息失败', cid, seq, e)
          }
        }
      } else if (table === 'conversations') {
        for (const row of update.data || []) {
          const version = Number(row?.version || 0)
          const cid = update.conversationId
          if (!cid || version <= 0) continue
          try {
            await conversationMetaSync.syncConversationVersion(cid, version)
            metaTouched = true
          } catch (e) {
            console.warn('WS 同步会话元数据失败', cid, e)
          }
        }
      } else if (table === 'user_conversations') {
        for (const row of update.data || []) {
          const version = Number(row?.version || 0)
          const cid = update.conversationId
          if (!cid || version <= 0) continue
          try {
            await userConversationSync.syncUserConversationVersion(cid, version)
            userConvTouched = true
          } catch (e) {
            console.warn('WS 同步用户会话失败', cid, e)
          }
        }
      }
    }

    if (metaTouched || userConvTouched) {
      useConversationStore().loadFromLocal()
      refreshTabBarBadges()
    }
    const msgStore = useMessageStore()
    messageConvs.forEach(cid => {
      if (msgStore.chatHistory.has(cid)) {
        msgStore.loadFromLocal(cid)
      }
    })
  }
}