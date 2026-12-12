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

import { userDatasync } from '@/core/datasync/user/user'
import { chatDatasync } from '@/core/datasync/chat/index'
import { friendDatasync } from '@/core/datasync/friend/friend'
import { groupDatasync } from '@/core/datasync/group/group'
import { notificationDatasync } from '@/core/datasync/notification/notification'
import { circleDatasync } from '@/core/datasync/circle/circle'
import { emojiSync } from '@/core/datasync/emoji/sync'
import { datasyncService } from '@/core/database/services/datasync/datasync'

export type DataSyncLifecycleStatus = 'syncing' | 'ready' | 'error'

type StatusListener = (status: DataSyncLifecycleStatus) => void

class DataSyncManager {
  private isSyncing = false
  private lastSyncTime = 0
  private statusListeners = new Set<StatusListener>()

  get syncing() {
    return this.isSyncing
  }

  onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener)
    return () => this.statusListeners.delete(listener)
  }

  private emitStatus(status: DataSyncLifecycleStatus) {
    for (const listener of this.statusListeners) {
      listener(status)
    }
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

    try {
      if (!isBackground) {
        this.emitStatus('syncing')
      }
      this.isSyncing = true
      datasyncService.runCleanup()
      await userDatasync.checkAndSync()
      await chatDatasync.checkAndSync()
      await friendDatasync.checkAndSync()
      await groupDatasync.checkAndSync()
      await notificationDatasync.checkAndSync()
      await circleDatasync.checkAndSync()
      await emojiSync.checkAndSync()
      this.lastSyncTime = Date.now()
      if (!isBackground) {
        this.emitStatus('ready')
      }
    } catch (e) {
      console.error('全量同步失败:', e)
      if (!isBackground) {
        this.emitStatus('error')
      }
      throw e
    } finally {
      this.isSyncing = false
    }
  }
}

export const syncManager = new DataSyncManager()