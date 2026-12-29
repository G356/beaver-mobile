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

import { friendService } from '@/core/database/services/friend/friend'
import { chatUserConversationService } from '@/core/database/services/chat/userConversation'
import { userService } from '@/core/database/services/user/user'
import { StorageUtil } from '@/utils/storage/storageUtil'
import type { IFriendInfo } from '@/types/ajax/friend'
import type { IFriendSyncItem } from '@/types/api/friend'
import type { IUserConversationSettingItem } from '@/types/api/chat'
import {
  buildPrivateConversationId,
  parsePrivatePeerId,
} from '@/core/business/chat/conversation'

export const friendBusiness = {
  buildFriendList(): IFriendInfo[] {
    const selfId = StorageUtil.getString('userId')
    if (!selfId) {
      return []
    }
    const records = friendService.listRecords().filter(r => !r.isDeleted)
    const userConversations = chatUserConversationService.list()
    return records.map((record) => this.mapRecord(record, selfId, userConversations))
  },

  mapRecord(
    record: IFriendSyncItem,
    selfId: string,
    userConversations: IUserConversationSettingItem[],
  ): IFriendInfo {
    const peerId = record.sendUserId === selfId ? record.revUserId : record.sendUserId
    const user = userService.get(peerId)
    const notice = record.sendUserId === selfId ? record.sendUserNotice : record.revUserNotice
    let conversationId = ''
    for (const uc of userConversations) {
      const peer = parsePrivatePeerId(uc.conversationId, selfId)
      if (peer === peerId) {
        conversationId = uc.conversationId
        break
      }
    }
    if (!conversationId) {
      conversationId = buildPrivateConversationId(selfId, peerId)
    }
    return {
      userId: peerId,
      nickname: user?.nickName || '',
      fileName: user?.avatar || '',
      abstract: user?.abstract || '',
      notice: notice || '',
      isFriend: true,
      conversationId,
      email: user?.email || '',
      source: record.source,
      userType: user?.userType ?? 1,
    }
  },

  refreshFriendsCache(): void {
    const list = this.buildFriendList()
    friendService.saveUi(list)
  },
}