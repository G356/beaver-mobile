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

import { defineStore } from 'pinia'
import { notificationInboxService } from '@/core/database/services/notification/inbox'
import { friendVerifyService } from '@/core/database/services/friend/friendVerify'
import { groupJoinRequestService } from '@/core/database/services/group/groupJoinRequest'
import { markReadByCategoryApi } from '@/api/notification'
import { StorageUtil } from '@/utils/storage/storageUtil'

export const useNotificationStore = defineStore('useNotificationStore', {
  state: () => ({
    unreadByCategory: {} as Record<string, number>,
    unreadCount: 0,
    applyUnread: 0,
  }),

  getters: {
    categoryUnread: (state) => (category: string) => state.unreadByCategory[category] ?? 0,
    momentUnread: (state) => state.unreadByCategory.moment ?? 0,
    contactInboxUnread: (state) => state.applyUnread,
  },

  actions: {
    refreshFromLocal() {
      const rows = notificationInboxService.list().filter(i => !i.isDeleted && !i.silent)
      const byCat: Record<string, number> = {}
      let total = 0
      for (const row of rows) {
        if (row.isRead) continue
        if (row.category !== 'moment') continue
        byCat[row.category] = (byCat[row.category] ?? 0) + 1
        total += 1
      }
      this.unreadByCategory = byCat
      this.unreadCount = total

      const selfId = StorageUtil.getString('userId')
      const pendingFriends = friendVerifyService.list().filter(
        v => v.revUserId === selfId && v.status === 0,
      ).length
      const pendingGroups = groupJoinRequestService.list().filter(
        r => r.status === 0 && r.applicantUserId !== selfId,
      ).length
      this.applyUnread = pendingFriends + pendingGroups
    },

    async markCategoryAsViewed(category: string, force = false) {
      if (category !== 'moment') {
        return
      }
      if (!force && (this.unreadByCategory[category] ?? 0) === 0) {
        return
      }
      const res = await markReadByCategoryApi({ category })
      if (res.code === 0) {
        const list = notificationInboxService.list()
        for (const row of list) {
          if (row.category === category && !row.isRead) {
            notificationInboxService.patch(row.eventId, { isRead: true })
          }
        }
        this.refreshFromLocal()
      }
    },

    reset() {
      this.unreadByCategory = {}
      this.unreadCount = 0
      this.applyUnread = 0
    },
  },
})
