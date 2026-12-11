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

import { datasyncGetSyncChatConversationsApi } from '@/api/datasync'
import { getConversationsListByIdsApi } from '@/api/chat'
import { DsStore } from '@/storage/dsStore'
import { StorageUtil } from '@/shared/utils/storageUtil'

export const conversationMetaSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = DsStore.getCursor('chat_conversations')
    const lastSyncVersion = localCursor?.version ?? 0
    const res = await datasyncGetSyncChatConversationsApi({ since: lastSyncVersion })
    if (res.code !== 0 || !res.result) {
      return
    }
    const need = res.result.conversationVersions.filter((v) => {
      const local = DsStore.getSyncStatus('conversation', v.conversationId)
      return (local?.version ?? 0) < v.version
    })
    if (need.length) {
      const batchSize = 50
      for (let i = 0; i < need.length; i += batchSize) {
        const ids = need.slice(i, i + batchSize).map(n => n.conversationId)
        const detail = await getConversationsListByIdsApi({ conversationIds: ids })
        if (detail.code === 0 && detail.result?.conversations?.length) {
          DsStore.saveConversations(detail.result.conversations)
          for (const row of detail.result.conversations) {
            DsStore.upsertSyncStatus('conversation', row.conversationId, { version: row.version })
          }
        }
      }
    }
    DsStore.upsertCursor('chat_conversations', -1, res.result.serverTimestamp)
  },

  async syncConversationVersion(conversationId: string, version: number): Promise<void> {
    const local = DsStore.getSyncStatus('conversation', conversationId)
    if ((local?.version ?? 0) >= version) {
      return
    }
    const detail = await getConversationsListByIdsApi({ conversationIds: [conversationId] })
    if (detail.code !== 0 || !detail.result?.conversations?.length) {
      return
    }
    DsStore.saveConversations(detail.result.conversations)
    for (const row of detail.result.conversations) {
      DsStore.upsertSyncStatus('conversation', row.conversationId, { version: row.version })
    }
  },
}