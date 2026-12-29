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

import { userDatasync } from '@/core/datasync/user/user'
import { chatDatasync } from '@/core/datasync/chat/index'
import { friendDatasync } from '@/core/datasync/friend/friend'
import { groupDatasync } from '@/core/datasync/group/group'
import { notificationDatasync } from '@/core/datasync/notification/notification'
import { circleDatasync } from '@/core/datasync/circle/circle'
import { emojiSync } from '@/core/datasync/emoji/sync'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { StorageUtil } from '@/utils/storage/storageUtil'

export type DataSyncLifecycleStatus = 'syncing' | 'ready' | 'error'

type StatusListener = (status: DataSyncLifecycleStatus) => void
type SyncCompleteListener = () => void | Promise<void>

const SYNC_STEPS = [
  userDatasync.checkAndSync,
  chatDatasync.checkAndSync,
  friendDatasync.checkAndSync,
  groupDatasync.checkAndSync,
  notificationDatasync.checkAndSync,
  circleDatasync.checkAndSync,
  emojiSync.checkAndSync,
]

/**
 * 数据同步管理器：负责本地库落盘，不依赖任何 Pinia Store。
 * 同步返回后保证本地库已是最新；内存 Store 由组合根通过 onSyncComplete 统一重载。
 * 账号切换 / 登出时必须调用 reset()：作废在途同步并重置节流，避免上一个账号的
 * 同步结果或节流窗口影响下一个账号。
 */
class DataSyncManager {
  private syncPromise: Promise<void> | null = null
  private lastSyncTime = 0
  private generation = 0
  private statusListeners = new Set<StatusListener>()
  private syncCompleteListeners = new Set<SyncCompleteListener>()

  get syncing() {
    return this.syncPromise !== null
  }

  /** 账号会话边界：作废在途同步、重置节流，下一个账号的首次同步必然执行 */
  reset(): void {
    this.generation += 1
    this.lastSyncTime = 0
    this.syncPromise = null
  }

  private isCurrent(generation: number, accountId: string): boolean {
    return this.generation === generation && StorageUtil.getString('userId') === accountId
  }

  onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener)
    return () => this.statusListeners.delete(listener)
  }

  onSyncComplete(listener: SyncCompleteListener): () => void {
    this.syncCompleteListeners.add(listener)
    return () => this.syncCompleteListeners.delete(listener)
  }

  private emitStatus(status: DataSyncLifecycleStatus) {
    for (const listener of this.statusListeners) {
      listener(status)
    }
  }

  private async notifySyncComplete(): Promise<void> {
    for (const listener of this.syncCompleteListeners) {
      await listener()
    }
  }

  /** 并发调用合并为同一次同步，调用方统一等到本次同步与 Store 重载完成 */
  async autoSync(options?: { isBackground?: boolean }): Promise<void> {
    if (this.syncPromise) {
      return this.syncPromise
    }
    const isBackground = options?.isBackground ?? false
    const now = Date.now()
    if (isBackground && this.lastSyncTime > 0 && now - this.lastSyncTime < 60_000) {
      await this.notifySyncComplete()
      return
    }
    const task = this.runSync(isBackground)
    this.syncPromise = task
    try {
      await task
    } finally {
      if (this.syncPromise === task) {
        this.syncPromise = null
      }
    }
  }

  private async runSync(isBackground: boolean): Promise<void> {
    const generation = this.generation
    const accountId = StorageUtil.getString('userId')
    if (!accountId) {
      return
    }
    try {
      if (!isBackground) {
        this.emitStatus('syncing')
      }
      datasyncService.runCleanup()
      for (const step of SYNC_STEPS) {
        if (!this.isCurrent(generation, accountId)) {
          return
        }
        await step()
      }
      if (!this.isCurrent(generation, accountId)) {
        return
      }
      this.lastSyncTime = Date.now()
      await this.notifySyncComplete()
      if (!isBackground) {
        this.emitStatus('ready')
      }
    } catch (e) {
      if (!this.isCurrent(generation, accountId)) {
        return
      }
      console.error('全量同步失败:', e)
      if (!isBackground) {
        this.emitStatus('error')
      }
      throw e
    }
  }
}

export const syncManager = new DataSyncManager()
