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

import { datasyncGetSyncChatUserConversationsApi } from '@/api/datasync'
import { getUserConversationSettingsListByIdsApi } from '@/api/chat'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { chatUserConversationService } from '@/core/database/services/chat/userConversation'
import { chatSyncStatusService } from '@/core/database/services/chat/syncStatus'
import { StorageUtil } from '@/utils/storage/storageUtil'

export const userConversationSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('chat_user_conversations')
    const lastSyncTime = localCursor?.updatedAt ?? 0
    const res = await datasyncGetSyncChatUserConversationsApi({ since: lastSyncTime })
    if (res.code !== 0 || !res.result) {
      return
    }
    const versions = res.result.userConversationVersions
    const need = versions.filter((v) => {
      const local = chatSyncStatusService.get('user_conversation', v.conversationId)
      return (local?.version ?? 0) < v.version
    })
    if (need.length) {
      const batchSize = 50
      for (let i = 0; i < need.length; i += batchSize) {
        const ids = need.slice(i, i + batchSize).map(n => n.conversationId)
        const detail = await getUserConversationSettingsListByIdsApi({ conversationIds: ids })
        if (detail.code === 0 && detail.result?.userConversationSettings?.length) {
          chatUserConversationService.save(detail.result.userConversationSettings)
          for (const row of detail.result.userConversationSettings) {
            chatSyncStatusService.upsert('user_conversation', row.conversationId, { version: row.version })
          }
        }
      }
    }
    datasyncService.upsert('chat_user_conversations', -1, res.result.serverTimestamp)
  },

  async syncUserConversationVersion(conversationId: string, version: number): Promise<void> {
    const local = chatSyncStatusService.get('user_conversation', conversationId)
    if ((local?.version ?? 0) >= version) {
      return
    }
    const detail = await getUserConversationSettingsListByIdsApi({ conversationIds: [conversationId] })
    if (detail.code !== 0 || !detail.result?.userConversationSettings?.length) {
      return
    }
    chatUserConversationService.save(detail.result.userConversationSettings)
    for (const row of detail.result.userConversationSettings) {
      chatSyncStatusService.upsert('user_conversation', row.conversationId, { version: row.version })
    }
  },
}