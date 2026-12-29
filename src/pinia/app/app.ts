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
import WsManager from '@/ws-manager/ws'
import { syncManager } from '@/core/datasync/manager'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { StorageUtil } from '@/utils/storage/storageUtil'
import { messageManager } from '@/core/message'
import { stopAuthPolling } from '@/app/authSession'
import {
  loadBusinessStoresFromLocal,
  resetAllBusinessStores,
} from '@/pinia/businessStores'

export type AppLifecycleStatus = 'connecting' | 'syncing' | 'ready' | 'error'

function wireSyncToAppStore() {
  syncManager.onStatusChange((status) => {
    const appStore = useAppStore()
    if (status === 'syncing') {
      appStore.$patch({ status: 'syncing' })
    } else if (status === 'ready') {
      appStore.$patch({ status: 'ready', isInitComplete: true })
    } else if (status === 'error') {
      appStore.$patch({ status: 'error' })
    }
  })
  // 同步完成 ⇒ 本地库最新 ⇒ 统一重载内存 Store（含当前用户资料）
  syncManager.onSyncComplete(() => loadBusinessStoresFromLocal({ preloadGroupAvatars: true }))
}

wireSyncToAppStore()

/** 对标 Flutter lib/store/app AppStore */
export const useAppStore = defineStore('useAppStore', {
  state: () => ({
    status: 'connecting' as AppLifecycleStatus,
    isInitComplete: false,
    errorMessage: null as string | null,
  }),

  actions: {
    /**
     * 从本地库灌全局业务 Store（可多次调用，sync ready 时会再次触发）
     */
    async initApp() {
      this.status = 'syncing'
      this.errorMessage = null
      try {
        await loadBusinessStoresFromLocal()
        this.status = 'ready'
        this.isInitComplete = true
      } catch (e) {
        this.status = 'error'
        this.errorMessage = e instanceof Error ? e.message : 'Init failed'
        throw e
      }
    },

    /** 刷新数据：同步返回即代表本地库与内存 Store 均已刷新 */
    async refreshData() {
      await syncManager.autoSync({ isBackground: true })
    },

    async logout() {
      stopAuthPolling()
      syncManager.reset()
      resetAllBusinessStores()
      messageManager.getInstance().cleanup()
      WsManager.disconnect()
      // 本地库按 userId 分桶，登出只清当前会话凭证与内存态，保留该账号的离线缓存
      StorageUtil.remove('token')
      StorageUtil.remove('userId')
      this.$reset()
      this.status = 'connecting'
      this.isInitComplete = false
    },

    async clearLocalData() {
      syncManager.reset()
      datasyncService.clearUserData()
      resetAllBusinessStores()
      await syncManager.autoSync()
      this.isInitComplete = true
      this.status = 'ready'
    },
  },
})