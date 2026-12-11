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

import { userSync } from '@/core/datasync/user/userSync'
import { chatDatasync } from '@/core/datasync/chat/index'
import { friendSync } from '@/core/datasync/friend/friendSync'
import { friendVerifySync } from '@/core/datasync/friend/friendVerifySync'
import { groupSync } from '@/core/datasync/group/groupSync'
import { groupMemberSync } from '@/core/datasync/group/groupMemberSync'
import { groupJoinRequestSync } from '@/core/datasync/group/groupJoinRequestSync'
import { notificationSync } from '@/core/datasync/notification/notificationSync'
import { DsStore } from '@/storage/dsStore'

class DataSyncManager {
  private isSyncing = false
  private lastSyncTime = 0

  get syncing() {
    return this.isSyncing
  }

  async autoSync(options?: { isBackground?: boolean }): Promise<void> {
    const isBackground = options?.isBackground ?? false
    if (this.isSyncing) {
      return
    }
    const now = Date.now()
    if (isBackground && now - this.lastSyncTime < 60_000) {
      return
    }
    this.isSyncing = true
    try {
      DsStore.runCleanup()
      await userSync.checkAndSync()
      await chatDatasync.checkAndSync()
      await friendSync.checkAndSync()
      await friendVerifySync.checkAndSync()
      await groupSync.checkAndSync()
      await groupMemberSync.checkAndSync()
      await groupJoinRequestSync.checkAndSync()
      await notificationSync.checkAndSync()
      this.lastSyncTime = Date.now()
    } finally {
      this.isSyncing = false
    }
  }
}

export const syncManager = new DataSyncManager()