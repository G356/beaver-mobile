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

import WsManager from '@/ws-manager/ws'
import { messageManager } from '@/core/message'
import { syncManager } from '@/core/datasync/manager'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { useAppStore } from '@/pinia/app/app'
import { startAuthPolling, verifySessionOnce } from '@/app/authSession'
import { StorageUtil } from '@/utils/storage/storageUtil'

/**
 * 已登录启动链（对标 Flutter main：开 WS + AppStore.initApp，入口不阻塞 UI 时可 void）
 * 账号会话边界：校验本地缓存归属 → 重置同步管理器 → 从本地库秒开 → 拉一次增量并重载 Store，
 * 保证登录 / 切换账号后不依赖页面刷新或 WS 建连才拿到数据。
 */
export async function runLoggedInBootstrap(): Promise<void> {
  const token = StorageUtil.getString('token')
  const userId = StorageUtil.getString('userId')
  if (!token || !userId) {
    throw new Error('No token found')
  }

  syncManager.reset()
  datasyncService.ensureAccountCache(userId)
  await verifySessionOnce()
  messageManager.getInstance()
  void WsManager.initSocket().catch((err) => {
    console.error('WebSocket 连接失败:', err)
  })
  await useAppStore().initApp()
  try {
    await syncManager.autoSync()
  } catch (err) {
    // 同步失败不阻塞登录 / 启动：本地缓存已加载，后续 onShow / WS 重连会重试
    console.error('启动同步失败:', err)
  }
  startAuthPolling()
}