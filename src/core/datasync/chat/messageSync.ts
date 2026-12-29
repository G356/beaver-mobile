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

import { datasyncGetSyncChatMessagesApi } from '@/api/datasync'
import { chatSyncApi } from '@/api/chat'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { chatSyncStatusService } from '@/core/database/services/chat/syncStatus'
import { chatConversationService } from '@/core/database/services/chat/conversation'
import { chatMessageService } from '@/core/database/services/chat/message'
import { messageBusiness } from '@/core/business/chat/message'
import { StorageUtil } from '@/utils/storage/storageUtil'

export const messageSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('chat_messages')
    const lastSyncVersion = localCursor?.version ?? 0
    const res = await datasyncGetSyncChatMessagesApi({ since: lastSyncVersion })
    if (res.code !== 0 || !res.result) {
      return
    }
    const serverMap = new Map<string, number>()
    for (const item of res.result.messageVersions) {
      const cur = serverMap.get(item.conversationId) ?? 0
      if (item.seq > cur) {
        serverMap.set(item.conversationId, item.seq)
      }
    }
    const tasks: Array<{ conversationId: string; serverSeq: number }> = []
    serverMap.forEach((serverSeq, conversationId) => {
      const localSeq = chatSyncStatusService.get('message', conversationId)?.seq ?? 0
      if (serverSeq > localSeq) {
        tasks.push({ conversationId, serverSeq })
      }
    })
    for (const task of tasks) {
      await this.syncConversationMessages(task.conversationId, task.serverSeq)
    }
    datasyncService.upsert('chat_messages', -1, res.result.serverTimestamp)
  },

  async syncConversationMessages(conversationId: string, toSeq: number): Promise<void> {
    const localSeq = chatSyncStatusService.get('message', conversationId)?.seq ?? 0
    let currentSeq = localSeq + 1
    while (currentSeq <= toSeq) {
      const chunkEnd = Math.min(currentSeq + 99, toSeq)
      const res = await chatSyncApi({
        conversationId,
        fromSeq: currentSeq,
        toSeq: chunkEnd,
        limit: 100,
      })
      if (res.code !== 0 || !res.result?.messages?.length) {
        break
      }
      messageBusiness.applySyncedMessages(res.result.messages)
      currentSeq = chunkEnd + 1
    }
    chatSyncStatusService.upsert('message', conversationId, { seq: toSeq })
  },

  async openConversation(conversationId: string): Promise<void> {
    const conv = chatConversationService.list().find(c => c.conversationId === conversationId)
    const toSeq = conv?.maxSeq ?? 0
    const localSeq = chatSyncStatusService.get('message', conversationId)?.seq ?? 0
    if (toSeq > localSeq) {
      await this.syncConversationMessages(conversationId, toSeq)
    }
  },

  /** 向上加载更早消息（seq 更小），对标 Flutter loadMore */
  async loadOlderMessages(
    conversationId: string,
    pageSize = 50,
  ): Promise<{ loaded: number; hasMore: boolean }> {
    const local = chatMessageService.list(conversationId)
    if (!local.length) {
      return { loaded: 0, hasMore: false }
    }
    const minSeq = Math.min(...local.map(m => m.seq))
    if (minSeq <= 1) {
      return { loaded: 0, hasMore: false }
    }
    const toSeq = minSeq - 1
    const fromSeq = Math.max(1, toSeq - pageSize + 1)
    const res = await chatSyncApi({
      conversationId,
      fromSeq,
      toSeq,
      limit: pageSize,
    })
    if (res.code !== 0 || !res.result?.messages?.length) {
      return { loaded: 0, hasMore: false }
    }
    messageBusiness.applySyncedMessages(res.result.messages)
    const loaded = res.result.messages.length
    const hasMore = fromSeq > 1 && loaded >= pageSize
    return { loaded, hasMore }
  },
}